import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SITE_URL } from '@/lib/site'
import { solutions } from '@/lib/solutions'
import { jsonLdScript } from '@/lib/structuredData'
import { BookDemoButton } from '@/components/BookDemoButton'
import { getSiteSettings } from '@/lib/sanity/fetch'
import { AnalyticsScripts } from '@/components/AnalyticsScripts'
import { resolveAnalytics } from '@/lib/analytics'
import styles from '../solutions.module.css'

export function generateStaticParams(){return solutions.map(s=>({slug:s.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params
 const solution=solutions.find(x=>x.slug===slug)
 if(!solution)return {title:'Maistro solutions'}
 return {title:solution.name+' | Maistro',description:solution.intro,alternates:{canonical:new URL('/solutions/'+slug,SITE_URL).href}}
}
export default async function SolutionPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params
 const s=solutions.find(x=>x.slug===slug)
 if(!s)notFound()
 const settings=await getSiteSettings()
 const url=new URL('/solutions/'+s.slug,SITE_URL).href
 return <main className={styles.main}>
  <AnalyticsScripts {...resolveAnalytics(settings.analytics,undefined)}/>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLdScript({'@context':'https://schema.org','@type':'WebPage',name:s.name,description:s.intro,url,about:{'@type':'SoftwareApplication',name:'Maistro',applicationCategory:'BusinessApplication',url:new URL('/solutions',SITE_URL).href}})}}/>
  <nav className={styles.breadcrumb} aria-label="Breadcrumb"><a href="/solutions">All solutions</a> / {s.name}</nav>
  <header className={styles.hero}><p className={styles.kicker}>{s.name}</p><h1>{s.heading}</h1><p>{s.intro}</p><BookDemoButton label="Book a demo" className={styles.cta}/></header>
  <section className={styles.detail}><h2>How Maistro helps</h2><ul>{s.benefits.map(b=><li key={b}>{b}</li>)}</ul><h2>Frequently asked questions</h2><h3>{s.question}</h3><p>{s.answer}</p><h3>How much does it cost?</h3><p>Pricing and supported features depend on the products, devices, integrations and number of locations you need. Request a quote from Maistro.</p></section>
  <section className={styles.detail}><h2>Related solutions</h2><div className={styles.related}>{solutions.filter(x=>x.slug!==s.slug).map(x=><a key={x.slug} href={'/solutions/'+x.slug}>{x.name} →</a>)}</div></section>
 </main>
}
