import { getCollection, type CollectionEntry } from 'astro:content';
export type Article=CollectionEntry<'articles'>;
export async function getPublishedArticles(){
  const rows=await getCollection('articles', e=>!e.data.draft && e.data.date.getTime()<=Date.now());
  for(const entry of rows){
    if(!/^[a-z0-9][a-z0-9-]*$/.test(entry.id)||/^\d+$/.test(entry.id))throw Error('Use a flat, non-numeric article slug: '+entry.id);
  }
  return rows.sort((a,b)=>+b.data.date- +a.data.date || a.id.localeCompare(b.id));
}
export const url=(e:Article)=>'/articles/'+e.id+'/';
export const minutes=(e:Article)=>Math.max(1,Math.ceil((e.body||'').trim().split(/\s+/).length/220));
export const day=(e:Article)=>e.data.date.toISOString().slice(0,10);
export const thumb=(e:Article)=>e.data.cover?.replace('/cover.webp','/thumb.webp');
export const axes={projects:'project',series:'series',topics:'category'} as const;
export type Axis=keyof typeof axes;
export const slug=(s:string)=>encodeURIComponent(s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
export function groups(rows:Article[],axis:Axis){
  const map=new Map<string,Article[]>();
  for(const entry of rows){
    const name=entry.data[axes[axis]];
    if(!name)continue;
    if(!map.has(name))map.set(name,[]);
    map.get(name)!.push(entry);
  }
  const seen=new Set<string>();
  return [...map].map(([name,items])=>{
    const id=slug(name);
    if(!id||seen.has(id))throw Error('Ambiguous '+axis+' path: '+name);
    seen.add(id);
    if(axis==='series'){
      items.sort((a,b)=>a.data.part!-b.data.part!);
      if(new Set(items.map(e=>e.data.part)).size!==items.length)throw Error('Duplicate part in '+name);
    }
    return {name,items,id,href:'/'+axis+'/'+id+'/'};
  });
}
