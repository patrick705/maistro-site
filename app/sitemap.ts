import type { MetadataRoute } from 'next'
import { client, isSanityConfigured } from '@/lib/sanity/client'
import { SITE_URL } from '@/lib/site'
import { solutions } from '@/lib/solutions'

export const revalidate = 3600
type Entry = {slug:string;updated:string;type:'page'|'newsArticle'}
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const links: MetadataRoute.Sitemap = [{url:new URL('/solutions', SITE_URL).href}, ...solutions.map(s=>({url:new URL('/solutions/'+s.slug,SITE_URL).href}))]
  if (isSanityConfigured) {
    try {
      const entries = await client.fetch<Entry[]>(`*[_type in ["page","newsArticle"] && archived != true && seo.noIndex != true && defined(slug.current)]{"slug":slug.current,"updated":_updatedAt,"type":_type}`)
      for(const entry of entries){
        if(!/^[a-z0-9][a-z0-9-]*$/.test(entry.slug) || (entry.type==='page' && ['home-classic','home-3','solutions','studio','api'].includes(entry.slug)))continue
        const path=entry.type==='newsArticle'?'/news/'+entry.slug:entry.slug==='home'?'/':'/'+entry.slug
        links.push({url:new URL(path,SITE_URL).href,lastModified:entry.updated})
      }
    } catch (error) { console.warn('Sitemap CMS unavailable',error) }
  }
  return [...new Map(links.map(link=>[link.url,link])).values()]
}
