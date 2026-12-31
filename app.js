import {read,write,clear,defaults,changeCategory,removeCategory} from './model.mjs';
const $=id=>document.getElementById(id);
let storage;
try{storage=window.localStorage;}catch{}
let {state,ok:storageOK}=read(storage);
const announce=message=>{$('notice').textContent=message;};
function apply(){
  if(state.theme==='system')delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme=state.theme;
  document.documentElement.dataset.density=state.density;
  $('theme').value=state.theme; $('density').value=state.density;
  $('storageStatus').textContent=storageOK?'Enregistrées dans ce navigateur':'Stockage indisponible : modifications temporaires';
  document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
}
function save(next,message){
  state=next;storageOK=write(storage,state);apply();renderCategories();
  announce(storageOK?message:message+' Stockage indisponible : non enregistré.');
}
function makeButton(label,action){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',action);return b;
}
function renderCategories(){
  const list=$('categoryList');list.replaceChildren();
  $('categoryCount').textContent=state.categories.length+' catégorie(s)';
  if(!state.categories.length){const li=document.createElement('li');li.textContent='Aucune catégorie. Ajoute un libellé pour commencer.';list.append(li);}
  state.categories.forEach((name,index)=>{
    const li=document.createElement('li');li.className='card';
    const label=document.createElement('strong');label.textContent=name;
    const actions=document.createElement('div');actions.className='actions';
    const edit=makeButton('Modifier',()=>{
      const input=document.createElement('input');input.maxLength=40;input.value=name;input.setAttribute('aria-label','Nouveau nom');
      const commit=()=>{const result=changeCategory(state,input.value,index);if(result.error){announce(result.error);input.focus();return;}save(result.state,'Catégorie modifiée.');$('categoryName').focus();};
      const submit=makeButton('Enregistrer',commit);
      const cancel=makeButton('Annuler',()=>{renderCategories();$('categoryName').focus();});
      input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commit();}else if(e.key==='Escape'){e.preventDefault();cancel.click();}});
      li.replaceChildren(input,submit,cancel);input.focus();
    });
    edit.setAttribute('aria-label','Modifier '+name);
    const remove=makeButton('Supprimer',()=>{save(removeCategory(state,index),'Catégorie supprimée.');$('categoryName').focus();});
    remove.setAttribute('aria-label','Supprimer '+name);
    actions.append(edit,remove);li.append(label,actions);list.append(li);
  });
}
$('categoryForm').addEventListener('submit',e=>{
  e.preventDefault();const result=changeCategory(state,$('categoryName').value);
  if(result.error){announce(result.error);return;}
  save(result.state,'Catégorie ajoutée.');$('categoryName').value='';$('categoryName').focus();
});
$('theme').addEventListener('change',()=>save({...state,theme:$('theme').value},'Thème mis à jour.'));
$('density').addEventListener('change',()=>save({...state,density:$('density').value},'Densité mise à jour.'));
$('reset').addEventListener('click',()=>$('confirmDialog').showModal());
$('confirmDialog').addEventListener('close',()=>{
  if($('confirmDialog').returnValue!=='reset')return;
  storageOK=clear(storage);state=defaults();apply();renderCategories();
  announce(storageOK?'Données v2 réinitialisées.':'Réinitialisation en mémoire uniquement : stockage indisponible.');
  $('confirmDialog').returnValue='';
});
const validViews=['home','categories','settings'];
function navigate(focus=false){
  const requested=location.hash.slice(1);
  if(requested==='content'){$('content').focus();return;}
  const view=validViews.includes(requested)?requested:'home';
  document.querySelectorAll('[data-panel]').forEach(p=>{p.hidden=p.id!==view;});
  document.querySelectorAll('[data-view]').forEach(a=>{if(a.dataset.view===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  document.title=({home:'Accueil',categories:'Catégories',settings:'Réglages'})[view]+' — PWHub';
  announce('');if(focus)$('content').focus();
}
window.addEventListener('hashchange',()=>navigate(true));
function connection(){
  $('connection').toggleAttribute('data-offline',!navigator.onLine);
  $('connectionText').textContent=navigator.onLine?'En ligne':'Hors ligne';
}
window.addEventListener('online',connection);window.addEventListener('offline',connection);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',apply);
let installEvent;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installEvent=event;$('install').hidden=false;});
$('install').addEventListener('click',async()=>{
  if(!installEvent)return;
  try{await installEvent.prompt();await installEvent.userChoice;}catch{announce('Installation non disponible.');}
  finally{installEvent=null;$('install').hidden=true;}
});
window.addEventListener('appinstalled',()=>{$('install').hidden=true;announce('Application installée.');});
async function register(){
  if(!('serviceWorker' in navigator)){$('offlineStatus').textContent='Non disponible dans ce navigateur.';return;}
  try{
    const registration=await navigator.serviceWorker.register('./sw.js');
    const showUpdate=()=>{$('updatePanel').hidden=false;};
    if(registration.waiting)showUpdate();
    registration.addEventListener('updatefound',()=>{
      const worker=registration.installing;
      worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)showUpdate();});
    });
    let refreshing=false;
    $('update').addEventListener('click',()=>{if(registration.waiting){refreshing=true;registration.waiting.postMessage({type:'ACTIVATE'});}});
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshing)location.reload();});
    await navigator.serviceWorker.ready;
    $('offlineStatus').textContent='Interface disponible hors ligne.';
  }catch{$('offlineStatus').textContent='Cache indisponible. Recharge la page en ligne.';}
}
apply();renderCategories();navigate();connection();register();
