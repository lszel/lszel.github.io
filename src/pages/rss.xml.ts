import rss from '@astrojs/rss';
import {getPublishedArticles} from '../data/articles';
import type {APIContext} from 'astro';
export async function GET(context:APIContext){
 const items=await getPublishedArticles();
 return rss({title:'László Szél — Software Engineering',description:'Engineering experiments and legacy modernization by László Szél.',site:context.site!,items:items.map(a=>({title:a.data.title,description:a.data.description,pubDate:a.data.date,link:'/articles/'+a.id+'/'}))});
}
