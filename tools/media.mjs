import sharp from 'sharp';
import {mkdir,writeFile} from 'node:fs/promises';
const [id,cover,...figures]=process.argv.slice(2);
if(!cover||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))throw Error('Usage: npm run media -- article-id cover.png [figure.png ...]');
const files=[];
async function add(name,path,width,budget){
 const image=sharp(path).rotate().resize({width,withoutEnlargement:true});
 let data;
 for(const quality of [86,80,74,68]){
   data=await image.webp({quality}).toBuffer();
   if(data.length<=budget)break;
 }
 console.log(name,data.length,'bytes',data.length>budget?'Review size':'');
 files.push([name,data]);
}
await add('cover',cover,1600,300000);
await add('thumb',cover,600,50000);
for(const [i,path] of figures.entries())await add('figure-'+(i+1),path,1600,150000);
const dir='public/media/'+id;
await mkdir('public/media',{recursive:true});
await mkdir(dir);
for(const [name,data] of files)await writeFile(dir+'/'+name+'.webp',data,{flag:'wx'});
console.log('cover: /media/'+id+'/cover.webp');
