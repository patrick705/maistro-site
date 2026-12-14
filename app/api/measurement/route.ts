import { readTraffic } from '@/lib/traffic'
const origins = new Set(['https://yesmaistro.com','https://www.yesmaistro.com','https://maistro-connected.patrick-shan-1947.chatgpt.site'])
const pages = new Set(['home','explore','pricing','our-story','contact','demo','other'])
function reply(req: Request,status: number) {
  const headers = new Headers({'Cache-Control':'no-store','Vary':'Origin'})
  const origin=req.headers.get('origin') || ''
  if(origins.has(origin)) {
    headers.set('Access-Control-Allow-Origin',origin)
    headers.set('Access-Control-Allow-Methods','POST, OPTIONS')
    headers.set('Access-Control-Allow-Headers','Content-Type')
  }
  return new Response(null,{status,headers})
}
export function OPTIONS(req: Request){return reply(req,origins.has(req.headers.get('origin')||'')?204:403)}
export async function POST(req: Request) {
  if(!origins.has(req.headers.get('origin')||'')) return reply(req,403)
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json') return reply(req,415)
  const data=await req.json().catch(()=>null)
  if(data?.measurement!==true || !pages.has(data.page)) return reply(req,400)
  const traffic = readTraffic(data.traffic, req)
  const url=process.env.HUBDECK_INBOUND_URL?.trim(), token=process.env.HUBDECK_INBOUND_TOKEN?.trim()
  if(!url || !token) return reply(req,503)
  try {
    const target=new URL('/api/inbound/maistro/measurement',url)
    if(target.protocol!=='https:') return reply(req,503)
    const result=await fetch(target,{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({measurement:true,page:data.page,entry:Boolean(traffic && data.entry===true),...traffic}),signal:AbortSignal.timeout(6000)})
    return reply(req,result.status===204?204:502)
  } catch {return reply(req,502)}
}
