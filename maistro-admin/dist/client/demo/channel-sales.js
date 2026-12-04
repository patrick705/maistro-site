/* Channel identity follows the matching incoming order. */
const channelPreviousSalesTile=opSalesTile;
function channelSaleVisual(channel){
 if(channel==='Kiosk'||channel==='POS')return `<div class="cs-device cs-${channel.toLowerCase()}"><img src="assets/${channel==='Kiosk'?'live-kiosk.png':'live-pos.png'}" alt="${channel==='Kiosk'?'Self-service ordering kiosk':'Point-of-sale terminal'}"></div>`;
 if(channel==='Direct online')return `<div class="cs-direct"><span class="cs-champion">${icon('loyalty')} YOUR ONLINE CHAMPION</span><div class="cs-maistro">M<span>ai</span>stro</div><strong>Direct.</strong><small>Your customers. Your channel.</small></div>`;
 const marks={'Deliveroo':'deliveroo','Uber Eats':'ubereats','Just Eat':'justeat'};
 return `<div class="cs-partner cs-${marks[channel]}"><img src="assets/channel-${marks[channel]}.svg" alt=""><strong>${esc(channel)}</strong><small>Marketplace order</small></div>`;
}
opSalesTile=function(kind){
 if(wall.mode!=='live')return channelPreviousSalesTile(kind);
 const venue=kind==='venue',names=venue?['POS','Kiosk']:['Direct online','Deliveroo','Uber Eats','Just Eat'];
 const d=opChannelData(names),o=wall.latest.find(x=>wallMatch(x)&&names.includes(x.channel));
 if(!o)return `<section class="lw-card cs-card"><div class="lw-card-head"><h2>${venue?'Latest in-venue sale':'Latest online sale'}</h2></div><div class="cs-wait">${icon(venue?'signage':'channels')}<strong>Ready for the next order.</strong><p>No orders match these filters.</p></div><div class="cs-total"><span>${venue?'In-venue':'Online'} today</span><strong>${wallMoney(d.a.sales)}</strong></div></section>`;
 const direct=o.channel==='Direct online',partner=!venue&&!direct;
 return `<section class="lw-card cs-card ${direct?'cs-champion-card':''}" data-channel="${esc(o.channel)}"><div class="lw-card-head"><h2>${venue?'Latest in-venue sale':'Latest online sale'}</h2></div><div class="cs-stage"><div class="cs-order"><span class="cs-channel">${esc(o.channel)}</span><strong class="cs-amount">${wallMoney(o.amount)}</strong><p>${esc(o.name)}</p></div>${channelSaleVisual(o.channel)}</div><div class="cs-order-meta"><span>${venue?(o.channel==='POS'?esc(o.staff||'POS team'):'Self-service order'):'#'+o.id+' · '+(direct?'Ordered direct':'Partner delivery')}</span><small>${o.at} · ${esc(wall.venues.find(v=>v.id===o.venue)?.name||'')}</small></div>${direct?'<div class="cs-benefit">'+icon('check')+' 0% partner delivery fee</div>':partner?'<div class="cs-fee">20% partner delivery fee <b>'+wallMoney(o.amount*.2)+'</b></div>':'<div class="cs-benefit">'+icon('check')+' Order in. Stock updated.</div>'}<div class="cs-total"><div><span>${venue?'In-venue':'Online'} today</span><small>${Math.round(d.a.orders)} orders · data</small></div><strong>${wallMoney(d.a.sales)}</strong></div></section>`;
};
if(route==='home')render();
