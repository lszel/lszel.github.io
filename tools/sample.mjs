import {cp,mkdtemp,writeFile,mkdir} from 'node:fs/promises';
await mkdir('.astro',{recursive:true});
const root=await mkdtemp('.astro/sample-');
for(const f of ['src','public','tools','package.json','astro.config.mjs'])
 await cp(f,root+'/'+f,{recursive:true,filter:p=>!p.replaceAll('\\\\','/').includes('src/content/')});
await mkdir(root+'/src/content/articles',{recursive:true});
for(let i=1;i<=501;i++){
 const date=new Date(Date.UTC(2020,0,i)).toISOString().slice(0,10);
 const md=['---','title: Test '+i,'date: '+date,'description: Reading sample '+i,'draft: '+(i===501),
 'category: Topic '+i%6,'tags: [Tag'+i%4+']','project: Project '+i%20,'series: Series '+Math.floor((i-1)/5),'part: '+(1+(i-1)%5),
 'cover: /media/test/cover.webp','---','## Overview',i%2?'needleword':'example','## Details','    const x = 1;','![Test figure](/media/test/figure-1.webp)'].join('\n');
 await writeFile(root+'/src/content/articles/test-'+i+'.md',md);
}
console.log(root);
