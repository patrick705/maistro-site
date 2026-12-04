/* Deterministic engine. No transport, credentials or live-send capability. */
(function(root){
'use strict';
const channels=['Push','Email','SMS'];
const rates={Push:.001,Email:.001,SMS:.08}; // EUR, not provider pricing
const round=n=>Math.round(n*100)/100;
function segments(text){
 const basic='@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';
 const ext='^{}\\[~]|€';let units=0,unicode=false;
 for(const c of text){if(basic.includes(c))units++;else if(ext.includes(c))units+=2;else{unicode=true;break;}}
 if(unicode)units=text.length;
 const single=unicode?70:160,multi=unicode?67:153;
 return {encoding:unicode?'UCS-2':'GSM-7',units,count:Math.max(1,units<=single?1:Math.ceil(units/multi))};
}
function personalise(s,c){return String(s).replace(/\{\{first_name\}\}/g,c?.name?.split(' ')[0]||'there').replace(/\{\{points\}\}/g,String(c?.points||0)).replace(/\{\{[^}]+\}\}/g,'');}
function matches(c,s,venue='all'){
 return (venue==='all'||c.venue===venue)&&(!s||((!s.days||c.days>=s.days)&&(!s.orders||c.orders>=s.orders)&&(s.maxOrders==null||c.orders<=s.maxOrders)&&(!s.spend||c.spend>=s.spend)&&(!s.product||c.favourites.toLowerCase().includes(s.product.toLowerCase()))&&(!s.loyalty||c.loyalty===s.loyalty)&&(!s.engaged||c.engaged)&&(!s.birthday||c.birthday)&&(!s.channel||c.consent[s.channel])));
}
function gate(c,camp,ch,r,ops,usage,now,mode='demo'){
 if(mode!=='demo')return 'Live delivery locked: production authentication and providers required';
 if(c.tenant!==camp.tenant)return 'Different business';
 if(!channels.includes(ch)||!camp.channels.includes(ch))return 'Channel not approved';
 if(!c.consent[ch]||c.suppressed.includes(ch))return 'Consent or suppression';
 if(!c.available[ch])return 'Channel unavailable';
 if(c.lastJourneyEngagement?.includes(camp.id))return 'Journey already engaged';
 if(c.sentToday>=r.frequency)return 'Shared contact-frequency cap';
 const hour=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:c.timezone||'Europe/Dublin'}).format(new Date(now)));
 if(hour<Math.max(r.start,c.quietEnd||0)||hour>=Math.min(r.end,c.quietStart||24))return 'Customer quiet hours / allowed sending hours';
 if(!ops.open)return 'Venue closed';
 if(ops.recovered&&r.stopRecovered)return 'Demand has recovered';
 if(ops.kitchen>r.maxCapacity||ops.drivers<1||ops.staff<1)return 'Operational capacity constrained';
 if(!ops.stock||ops.stock<r.minStock)return 'Stock below safe threshold';
 if(!ops.productAvailable)return 'Product unavailable';
 if(camp.discount>r.discount)return 'Discount exceeds approved limit';
 if(!r.products.includes(camp.product))return 'Product not permitted';
 const margin=(ops.price*(1-camp.discount/100)-ops.unitCost)/(ops.price*(1-camp.discount/100))*100;
 if(!Number.isFinite(margin)||margin<r.margin)return 'Contribution margin below limit';
 const cost=(rates[ch]||0)*(ch==='SMS'?segments(personalise(camp.message,c)).count:1);
 if(usage.daily+cost>r.daily||usage.campaign+cost>Math.min(r.campaign,camp.budget,camp.ab&&camp.ab!=='None'?camp.abBudget:Infinity))return 'Messaging budget reached';
 if(usage.recipients>=Math.min(r.recipients,camp.limit))return 'Recipient limit reached';
 if(!camp.approved)return 'Manager approval required';
 return '';
}
function enqueue(state,camp,contacts,now){
 if(state.jobs.some(j=>j.campaign===camp.id))return 0;
 let n=0;
 contacts.forEach(c=>{
  let steps=camp.steps?.length?camp.steps.map(s=>({...s})):camp.channels.map((ch,i)=>({channel:ch,delay:i?camp.delay:0}));
  if(c.preferred&&steps.some(s=>s.channel===c.preferred)&&c.consent[c.preferred]&&c.available[c.preferred]){const index=steps.findIndex(s=>s.channel===c.preferred);const ch=steps[0].channel;steps[0].channel=c.preferred;steps[index].channel=ch;}
  let elapsed=0;steps.forEach((s,i)=>{elapsed+=s.delay;state.jobs.push({id:camp.id+':'+c.id+':'+i,campaign:camp.id,venue:camp.venue,contact:c.id,channel:s.channel,step:i,due:now+elapsed*60000,status:'queued',variant:c.arm||'A',reason:'Waiting for eligibility check'});n++;});
 });return n;
}
function tick(state,camp,contacts,r,ops,now){
 if(!['sending','scheduled'].includes(camp.status))return;
 const usage={daily:state.jobs.filter(j=>j.status==='simulated'&&j.venue===camp.venue&&new Date(j.at).toISOString().slice(0,10)===new Date(now).toISOString().slice(0,10)).reduce((n,j)=>n+j.cost,0),campaign:state.jobs.filter(j=>j.campaign===camp.id&&j.status==='simulated').reduce((n,j)=>n+j.cost,0),recipients:new Set(state.jobs.filter(j=>j.campaign===camp.id&&j.status==='simulated').map(j=>j.contact)).size};
 for(const j of state.jobs.filter(j=>j.campaign===camp.id&&j.status==='queued'&&j.due<=now).sort((a,b)=>a.due-b.due)){
  const c=contacts.find(c=>c.id===j.contact);if(!c){j.status='skipped';j.reason='Contact removed';continue;}
  const already=state.jobs.some(x=>x.campaign===camp.id&&x.contact===c.id&&x.status==='simulated');
  const u={...usage,recipients:already?Math.max(0,usage.recipients-1):usage.recipients};
  const variantCamp=j.variant==='B'&&camp.ab==='Content'?{...camp,message:camp.variant}:j.variant==='B'&&camp.ab==='Offer'?{...camp,discount:Number(camp.variant)}:camp;
  const why=gate(c,variantCamp,j.channel,r,ops,u,now);
  if(why){j.status='skipped';j.reason=why; if(/budget|capacity|Stock|recovered|Venue closed|unavailable|margin|Discount|permitted/.test(why)){camp.status='paused';state.jobs.filter(x=>x.campaign===camp.id&&x.status==='queued').forEach(x=>{x.status='paused';x.reason=why;});break;}continue;}
  j.status='simulated';j.at=now;j.cost=rates[j.channel]*(j.channel==='SMS'?segments(personalise(variantCamp.message,c)).count:1);j.reason='Local only · consent, frequency, budget and capacity passed';usage.daily+=j.cost;usage.campaign+=j.cost;if(!already)usage.recipients++;c.sentToday++; 
 }
 if(!state.jobs.some(j=>j.campaign===camp.id&&['queued','paused'].includes(j.status)))camp.status='completed';else if(camp.status!=='paused')camp.status='sending';
}
function event(state,camp,c,type,id){
 if(state.events.some(e=>e.id===id))return false;
 state.events.push({id,campaign:camp.id,contact:c.id,type,at:Date.now()});
 const stop=['click','order','redeem','unsubscribe'].includes(type)||(type==='open'&&camp.stopOpen);
 if(type==='unsubscribe'){camp.channels.forEach(ch=>{c.consent[ch]=false;if(!c.suppressed.includes(ch))c.suppressed.push(ch);});}
 if(stop){c.lastJourneyEngagement=[...new Set([...(c.lastJourneyEngagement||[]),camp.id])];state.jobs.filter(j=>j.campaign===camp.id&&j.contact===c.id&&['queued','paused'].includes(j.status)).forEach(j=>{j.status='cancelled';j.reason='Stopped after '+type;});}
 return true;
}
function attribution(orders,clicks,days=7){return orders.map(o=>{const click=clicks.filter(c=>c.contact===o.contact&&c.at<=o.at&&o.at-c.at<=days*86400000).sort((a,b)=>b.at-a.at)[0];return click?{...o,campaign:click.campaign,channel:click.channel}:null;}).filter(Boolean).filter((o,i,a)=>a.findIndex(x=>x.id===o.id)===i);}
const api={channels,rates,round,segments,personalise,matches,gate,enqueue,tick,event,attribution};root.MarketingEngine=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
