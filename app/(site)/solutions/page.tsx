import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import { platformDescription,solutions } from '@/lib/solutions'
import { BookDemoButton } from '@/components/BookDemoButton'
import { getSiteSettings } from '@/lib/sanity/fetch'
import { AnalyticsScripts } from '@/components/AnalyticsScripts'
import { resolveAnalytics } from '@/lib/analytics'
import styles from './solutions.module.css'

export const metadata: Metadata = { title:'Restaurant management solutions | Maistro',description:platformDescription,alternates:{canonical:new URL('/solutions',SITE_URL).href} }

export default async function SolutionsPage(){
 const settings=await getSiteSettings()
 return <main className={styles.main}>
  <AnalyticsScripts {...resolveAnalytics(settings.analytics,undefined)}/>
  <header className={styles.hero}><p className={styles.kicker}>Maistro solutions</p><h1>Take control of your margins.</h1><p>{platformDescription}</p><BookDemoButton label="Book a demo" className={styles.cta}/></header>
  <section className={styles.grid} aria-label="Explore Maistro products">{solutions.map(s=><article className={styles.card} key={s.slug}><h2><a href={'/solutions/'+s.slug}>{s.name}</a></h2><p>{s.intro}</p><a className={styles.link} href={'/solutions/'+s.slug}>Explore {s.name.toLowerCase()} →</a></article>)}</section>
  <p className={styles.note}>Features, integrations and pricing can vary by location and package. Contact Maistro for current availability and a quote.</p>
 </main>
}
