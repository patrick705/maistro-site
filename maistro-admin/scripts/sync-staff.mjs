import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = process.argv[2]
if (!source) throw Error('Provide the checked-out site directory')
const read = (base,path) => readFileSync(resolve(base,path),'utf8')
const files = [
  "dist/client/admin/staff/bottles/LICENSE.txt",
  "dist/client/admin/staff/bottles/app.js",
  "dist/client/admin/staff/bottles/assisted.js",
  "dist/client/admin/staff/bottles/bottle.svg",
  "dist/client/admin/staff/bottles/count-tools.js",
  "dist/client/admin/staff/bottles/eng.traineddata.gz",
  "dist/client/admin/staff/bottles/index.html",
  "dist/client/admin/staff/bottles/shelf.css",
  "dist/client/admin/staff/bottles/tesseract-core-lstm.wasm.js",
  "dist/client/admin/staff/bottles/tesseract.min.js",
  "dist/client/admin/staff/bottles/worker.min.js",
  "dist/client/admin/staff/experience.css",
  "dist/client/admin/staff/icon.svg",
  "dist/client/admin/staff/icons/apple-touch-icon.png",
  "dist/client/admin/staff/icons/icon-192.png",
  "dist/client/admin/staff/icons/icon-512.png",
  "dist/client/admin/staff/icons/icon-maskable-512.png",
  "dist/client/admin/staff/icons/phone-link-qr.png",
  "dist/client/admin/staff/index.html",
  "dist/client/admin/staff/install.js",
  "dist/client/admin/staff/layout.css",
  "dist/client/admin/staff/learning-data.js",
  "dist/client/admin/staff/learning.js",
  "dist/client/admin/staff/manifest.webmanifest",
  "dist/client/admin/staff/media/handover.jpg",
  "dist/client/admin/staff/media/handover.mp4",
  "dist/client/admin/staff/media/handover.vtt",
  "dist/client/admin/staff/media/receiving.jpg",
  "dist/client/admin/staff/media/receiving.mp4",
  "dist/client/admin/staff/media/receiving.vtt",
  "dist/client/admin/staff/media/service.jpg",
  "dist/client/admin/staff/media/service.mp4",
  "dist/client/admin/staff/media/service.vtt",
  "dist/client/admin/staff/media/team-hero.webp",
  "dist/client/admin/staff/practice.js",
  "dist/client/admin/staff/preview.css",
  "dist/client/admin/staff/preview.js",
  "dist/client/admin/staff/sample-invoice.svg",
  "dist/client/admin/staff/scan.html",
  "dist/client/admin/staff/staff.css",
  "dist/client/admin/staff/staff.js",
  "dist/client/demo/crew-admin.js",
  "dist/client/staff/app/index.html",
  "dist/client/staff/app/offline.html",
  "dist/client/staff/app/sw.js",
  "dist/client/staff/index.html",
  "scripts/build-staff-learning.cjs",
  "scripts/staff-learning-core.js",
  "scripts/staff-learning.json",
  "scripts/test-staff-bottles.cjs",
  "scripts/test-staff-install.cjs",
  "scripts/test-staff-learning-api.cjs",
  "scripts/test-staff-pwa.cjs",
  "scripts/test-staff-review.cjs",
  "scripts/test-staff-weigh.cjs",
  "scripts/test-staff.cjs"
]
const server='dist/server/index.js', page='dist/client/demo/index.html'
const current=read(root,server), incoming=read(source,server)
const marker="const prefix='maistro.presenter.note.'"
const route="  if(url.pathname.startsWith('/api/crew/'))"
const start='  const url=new URL(request.url);'
function splitWorker(code){
  const cut=code.indexOf(marker), end=code.indexOf(route), begin=code.lastIndexOf(start,end)+start.length
  if(cut<0||begin<=cut||end<=begin||!code.slice(0,cut).includes('const crewApi=')) throw Error('Review worker boundaries')
  return [code.slice(0,cut),code.slice(cut,begin),code.slice(begin,end),code.slice(end)]
}
const old=splitWorker(current), next=splitWorker(incoming)
const tag=/crew-admin\.js\?v=\d+/
const html=read(root,page), version=read(source,page).match(tag)?.[0]
if(!version||!tag.test(html))throw Error('Check Admin script version')
const writes=new Map(files.map(path=>[path,readFileSync(resolve(source,path))]))
writes.set(server,next[0]+old[1]+next[2]+old[3])
writes.set(page,html.replace(tag,version))
for(const [path,data] of writes){
  const out=resolve(root,path)
  mkdirSync(dirname(out),{recursive:true})
  writeFileSync(out,data)
}
