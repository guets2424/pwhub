export const KEY = 'pwhub:v2';
const themes = ['system','dark','oled','light'];
const densities = ['comfortable','compact'];
export const DEFAULT = Object.freeze({theme:'system',density:'comfortable',categories:Object.freeze(['Culture','Sciences','Sport'])});
export const defaults = () => ({theme:DEFAULT.theme,density:DEFAULT.density,categories:[...DEFAULT.categories]});
export const cleanName = value => typeof value === 'string' ? value.trim().replace(/\s+/gu,' ').slice(0,40) : '';
const canonical = value => value.normalize('NFKC').toLocaleLowerCase('fr');
export function sanitize(value){
  const result = defaults();
  if (!value || typeof value !== 'object') return result;
  if (themes.includes(value.theme)) result.theme=value.theme;
  if (densities.includes(value.density)) result.density=value.density;
  if (Array.isArray(value.categories)){
    const seen=new Set();
    result.categories=[];
    for (const raw of value.categories.slice(0,100)){
      const name=cleanName(raw), key=canonical(name);
      if(name && !seen.has(key)){seen.add(key);result.categories.push(name);}
    }
  }
  return result;
}
export function read(storage){
  try {return {state:sanitize(JSON.parse(storage.getItem(KEY) ?? 'null')),ok:true};}
  catch{return {state:defaults(),ok:false};}
}
export function write(storage,state){
  try{storage.setItem(KEY,JSON.stringify(sanitize(state)));return true;}catch{return false;}
}
export function clear(storage){try{storage.removeItem(KEY);return true;}catch{return false;}}
export function changeCategory(state,name,index=null){
  name=cleanName(name);
  if(!name)return {error:'Saisis un nom de catégorie.'};
  if(index!==null && (!Number.isInteger(index)||index<0||index>=state.categories.length))return {error:'Catégorie introuvable.'};
  if(state.categories.some((item,i)=>i!==index&&canonical(item)===canonical(name)))return {error:'Ce nom existe déjà.'};
  if(index===null && state.categories.length>=100)return {error:'Limite de 100 catégories atteinte.'};
  const categories=[...state.categories];
  if(index===null)categories.push(name);else categories[index]=name;
  return {state:{...state,categories}};
}
export function removeCategory(state,index){
  if(!Number.isInteger(index)||index<0||index>=state.categories.length)return state;
  return {...state,categories:state.categories.filter((_,i)=>i!==index)};
}
