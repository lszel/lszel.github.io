import {readdir,stat,readFile} from 'node:fs/promises';
let bytes=0;
const media=new Set(),used=new Set();
for(const file of await readdir('dist',{recursive:true})){
 const info=await stat('dist/'+file);
 if(info.isFile()){
   bytes+=info.size;
   const url='/'+file.replaceAll('\\','/');
   if(url.startsWith('/media/'))media.add(url);
   if(file.endsWith('.html')){
     const html=await readFile('dist/'+file,'utf8');
     for(const [,asset] of html.matchAll(/src="(\/media\/[^"]+)"/g))used.add(asset);
   }
 }
}
for(const asset of used)if(!media.has(asset))throw Error('Missing media: '+asset);
for(const asset of media)if(!used.has(asset))throw Error('Unreferenced media: '+asset);
console.log('Pages:',(bytes/1e6).toFixed(2),'MB / 1000 MB');
if(bytes>800e6)console.warn('Storage over 80%');
if(bytes>=1e9)throw Error('Pages storage limit reached');
