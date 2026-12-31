import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const script=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const scope='https://example.test/pwhub/';
function setup(){
 const handlers=new Map(), buckets=new Map(), removed=[], calls=[];
 let skip=0,claim=0;
 const self={registration:{scope},clients:{claim:async()=>{claim++;}},skipWaiting:async()=>{skip++;},addEventListener:(name,fn)=>handlers.set(name,fn)};
 const caches={
  open:async name=>{if(!buckets.has(name))buckets.set(name,new Map());const bucket=buckets.get(name);
   return {addAll:async requests=>{for(const r of requests){const path=new URL(r.url).pathname.slice('/pwhub/'.length)||'index.html';assert.ok(existsSync(new URL('../'+path,import.meta.url)),path);bucket.set(r.url,'cached:'+path);}},match:async req=>bucket.get(req.url)};},
  keys:async()=>[...buckets.keys()],
  delete:async name=>{removed.push(name);return buckets.delete(name);}
 };
 vm.runInNewContext(script,{self,caches,URL,Request,Set,fetch:async req=>{calls.push(req.url);return 'network';}});
 async function life(name,data={}){let promise;handlers.get(name)({...data,waitUntil:p=>{promise=p;}});await promise;}
 async function fetchEvent(url,method='GET'){let promise;handlers.get('fetch')({request:{url,method},respondWith:p=>{promise=p;}});return promise?await promise:null;}
 return {buckets,removed,calls,life,fetchEvent,counts:()=>({skip,claim})};
}
test('install caches complete shell; activate only removes old scoped versions',async()=>{
 const sw=setup();sw.buckets.set('unrelated-app',new Map());sw.buckets.set('pwhub-shell:https://example.test/other/:old',new Map());sw.buckets.set('pwhub-shell:'+scope+':old',new Map());
 await sw.life('install');await sw.life('activate');
 assert.deepEqual(sw.removed,['pwhub-shell:'+scope+':old']);
 assert.equal(sw.counts().claim,1);
 assert.equal(await sw.fetchEvent(scope),'cached:index.html');
 assert.equal(await sw.fetchEvent(scope+'model.mjs'),'cached:model.mjs');
 assert.equal(sw.calls.length,0);
});
test('unknown paths, external resources and non-GET ignored',async()=>{
 const sw=setup();await sw.life('install');
 for(const url of [scope+'unknown',scope+'?q=x','https://outside.test/index.html'])assert.equal(await sw.fetchEvent(url),null);
 assert.equal(await sw.fetchEvent(scope,'POST'),null);assert.equal(sw.calls.length,0);
});
test('update activation explicit only',async()=>{
 const sw=setup();await sw.life('install');await sw.life('message',{data:{type:'OTHER'}});
 assert.equal(sw.counts().skip,0);await sw.life('message',{data:{type:'ACTIVATE'}});assert.equal(sw.counts().skip,1);
});
test('manifest paths and document restrictions',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'));
 for(const icon of manifest.icons)assert.ok(existsSync(new URL('../'+icon.src,import.meta.url)));
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/default-src 'none'/);assert.match(html,/frame-src 'none'/);assert.match(html,/referrer" content="no-referrer"/);
 assert.doesNotMatch(html,/<iframe|<video|https?:\/\//i);
});
