/* A continuous decision queue; existing approval and draft safeguards are retained. */
navNames.reports='Intel';navNames.kitchen='Kitchen';
const dqReportsPage=reportsPage;
reportsPage=function(){return dqReportsPage().replace(/>Report library</g,'>Reports<');};
const dqPreviousDecisions=decisionsPage;
decisionsPage=function(){
 dqPreviousDecisions();
 const visible=decisionPlans.filter(d=>decisionFilter==='All'||decisionState(d.id)===decisionFilter);
 const reviewed=decisionPlans.filter(d=>decisionStatus[d.id]);
 const count=decisionPending().length;
 return `<section class="dq">${head('Plans & decisions','Good signals. Clear next steps.',btn('Explore forecasts',"navigate('forecasts')",'','trend'))}
 <div class="dq-intro"><div class="dq-orbit">${icon('ai')}</div><div><span class="eyebrow">YOUR NEXT MOVES · INSIGHTS</span><h2>${count?`${count} opportunities. You’re in control.`:'You’re up to date.'}</h2><p>Keep products available, cover the rush and protect your margin.</p></div><div class="dq-progress"><strong>${reviewed.length}<span> / ${decisionPlans.length}</span></strong><small>decisions reviewed</small><div><i style="width:${reviewed.length/decisionPlans.length*100}%"></i></div></div></div>
 <div class="dq-filters" aria-label="Decision stage">${['All','Needs review','Approved','Draft created','Deferred'].map(t=>`<button class="${decisionFilter===t?'selected':''}" onclick="decisionFilter='${t}';render()" aria-pressed="${decisionFilter===t}">${t}<span>${t==='All'?decisionPlans.length:decisionPlans.filter(d=>decisionState(d.id)===t).length}</span></button>`).join('')}</div>
 <div class="dq-list">${visible.map(d=>{const status=decisionState(d.id);return `<article class="dq-row"><div class="dq-symbol">${icon(d.icon)}</div><div class="dq-copy"><div class="dq-meta"><span>${d.area}</span><span>${d.urgency}</span></div><h3>${d.title}</h3><p>${d.recommendation}</p><details class="dq-evidence"><summary>Why this matters ${icon('down')}</summary><p>${d.summary}</p><p>${d.impactDetail}</p><small>Sources: ${d.sources.join(' · ')} · ${d.confidence}</small></details></div><div class="dq-impact"><small>EXPECTED IMPACT</small><b>${d.impact}</b><span>${status}</span></div><button class="dq-review" onclick="reviewDecision('${d.id}')" aria-label="Review ${esc(d.title)}">${status==='Draft created'?'View draft':status==='Approved'?'Next step':'Review'} ${icon('arrow')}</button></article>`}).join('')||'<div class="dq-empty">Nothing at this stage. Choose another filter to see your next moves.</div>'}</div>
 <div class="dq-foot"><span>${icon('shield')} You review → approve → prepare a draft.</span><small>Recommendations. Nothing is ordered, published or sent automatically.</small></div>
 <details class="dq-history"><summary>Decision activity <span>${reviewed.length}</span></summary>${reviewed.length?reviewed.map(d=>`<div><span class="dq-history-dot"></span><p><b>${d.title}</b><small>${esc(decisionNotes[d.id]||'Reviewed by workspace owner in this workspace.')}</small></p><span>${decisionState(d.id)}</span></div>`).join(''):'<p>Your reviewed decisions and notes will appear here.</p>'}</details></section>`;
};
sidebar();topbar();render();
