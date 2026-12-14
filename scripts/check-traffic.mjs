import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

const load = async code => import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(code)).toString('base64'))
const source = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const traffic = source('lib/traffic.ts')
const { readTraffic } = await load(traffic)
const origin = 'https://yesmaistro.com'
const event = {
  measurement:true, version:'traffic-v2', landing:'pricing', at:Date.now(), network:'Meta',
  utm_source:'Meta', utm_medium:'paid_social', utm_campaign:'UK Launch', host:'l.facebook.com',
  utm_content:'someone@example.org', utm_term:'https://example.com', gclid:'click-token'
}
const req = (data, originName=origin) => new Request('https://maistro-site.vercel.app/api/leads',{
  method:'POST',headers:{origin:originName,'content-type':'application/json','x-vercel-ip-country':'IE',referer:origin+'/?private=secret'},
  body:JSON.stringify(data)
})
const clean=readTraffic(event,req({}))
assert.equal(clean.referrer,'l.facebook.com')
assert.deepEqual(clean.utm,{utm_source:'Meta',utm_medium:'paid_social',utm_campaign:'UK Launch'})
assert.equal(clean.attribution.country,'IE')
assert.equal(readTraffic({...event,host:'yesmaistro.com'},req({})).referrer,'')
assert.equal(readTraffic({...event,host:'other.example.com?email=foo'},req({})).referrer,'')
for(const update of [{measurement:false},{at:1},{at:Infinity},{version:''},{landing:'path?secret'}]){
  assert.equal(readTraffic({...event,...update},req({})),undefined)
}
const route = async path => load(traffic+'\nconst NextResponse=Response, isSanityConfigured=false;\n'+source(path).replace(/^import .*$/gm,''))
const lead=await route('app/api/leads/route.ts')
const view=await route('app/api/measurement/route.ts')
process.env.HUBDECK_INBOUND_TOKEN='fixture'
process.env.HUBDECK_INBOUND_URL='https://test.invalid/api/inbound/maistro'
const sent=[]
globalThis.fetch=async (url,options)=>{
  const body=JSON.parse(options.body)
  sent.push(body)
  assert.ok(!JSON.stringify(body).includes('secret'))
  return String(url).endsWith('/measurement') ? new Response(null,{status:204}) : Response.json({ok:true})
}
const form={source:'demo-modal',email:'fixture@example.org'}
assert.equal((await lead.POST(req(form))).status,200)
assert.equal(sent[0].referrer,'')
assert.equal(sent[0].attribution,undefined)
assert.equal((await lead.POST(req({...form,traffic:event}))).status,200)
assert.equal(sent[1].pageUrl,origin+'/?page=demo')
assert.deepEqual(sent[1].utm,clean.utm)
assert.equal(sent[1].marketingConsent,false)
assert.equal(sent[1].contactConsent,false)
assert.equal((await view.POST(req({measurement:true,page:'demo',traffic:event,entry:true}))).status,204)
assert.equal(sent[2].entry,true)
assert.deepEqual(sent[2].attribution,clean.attribution)
assert.equal((await view.POST(req({measurement:true,page:'home'}))).status,204)
assert.equal(sent[3].entry,false)
assert.equal(sent[3].attribution,undefined)
assert.equal((await view.POST(req({measurement:false,page:'home',traffic:event}))).status,400)
assert.equal((await lead.POST(req(form,'https://unrelated.invalid'))).status,403)
assert.equal(sent.length,4)
console.log('Consent, sanitisation, form relay and legacy measurements passed.')
