import {test} from 'node:test';
import assert from 'node:assert/strict';
import {KEY,defaults,sanitize,read,write,clear,changeCategory,removeCategory} from '../model.mjs';
function memory(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
test('default state isolated',()=>{const a=defaults();a.categories.push('X');assert.equal(defaults().categories.length,3);});
test('invalid input, duplicate and oversized text',()=>{
 const state=sanitize({theme:'bad',density:3,categories:['  Culture ','culture',null,'','A'.repeat(60)]});
 assert.equal(state.theme,'system');assert.equal(state.density,'comfortable');assert.deepEqual(state.categories,['Culture','A'.repeat(40)]);
});
test('add, rename, duplicate and remove',()=>{
 let state=changeCategory(defaults(),'  Astronomie  ').state;assert.equal(state.categories.at(-1),'Astronomie');
 assert.ok(changeCategory(state,'astronomie').error);
 state=changeCategory(state,'Ciel',3).state;assert.equal(state.categories[3],'Ciel');
 assert.deepEqual(removeCategory(state,3).categories,defaults().categories);
 assert.ok(changeCategory(state,'X',99).error);
});
test('limit 100',()=>assert.ok(changeCategory({...defaults(),categories:Array.from({length:100},(_,i)=>'C'+i)},'Nouvelle').error));
test('persist and reset only v2 key',()=>{
 const storage=memory();storage.setItem('pwhub:legacy','keep');storage.setItem('other','keep');
 const state={...defaults(),theme:'oled'};assert.equal(write(storage,state),true);
 assert.deepEqual(read(storage),{state,ok:true});assert.equal(clear(storage),true);
 assert.equal(storage.getItem(KEY),null);assert.equal(storage.getItem('pwhub:legacy'),'keep');assert.equal(storage.getItem('other'),'keep');
});
test('corrupt, denied or missing storage',()=>{
 const storage=memory();storage.setItem(KEY,'not JSON');assert.equal(read(storage).ok,false);
 assert.equal(read(undefined).ok,false);assert.equal(write(undefined,defaults()),false);assert.equal(clear(undefined),false);
});
