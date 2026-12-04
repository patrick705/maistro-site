(() => {
  if (new URLSearchParams(location.search).get('scope') !== 'group') return;
  startGroupTrading();
  document.body.classList.add('hq-workspace');
  const scope = document.createElement('div');
  scope.className = 'hq-scope';
  scope.innerHTML = '<strong>Head office</strong><label>Workspace <select aria-label="Head office or venue"></select></label>';
  const picker = scope.querySelector('select');
  picker.add(new Option('Group · All venues', 'all'));
  wall.venues.forEach(venue => picker.add(new Option(venue.name, venue.id)));
  document.querySelector('.app').prepend(scope);
  picker.addEventListener('change', () => {
    wall.venue = picker.value;
    wall.channel = 'all';
    wall.mode = 'live';
    if(typeof analyticsScopeRoute==='function' && analyticsScopeRoute())return;
    if(route==='reports'){sidebar();render();} else navigate('home');
  });

  // Dinner cover by venue, separate from the sales simulator.
  const dinnerCover = [
    {venue:'Soho', department:'Kitchen', scheduled:4, required:6},
    {venue:'Covent Garden', department:'Floor', scheduled:5, required:4}
  ];
  // Distribute the initial balance across lunch and dinner. New orders
  // are booked to their own hour so earlier hours stay fixed.
  function spreadCents(total, weights) {
    const sum = weights.reduce((a,b) => a+b,0);
    let weight = 0, previous = 0;
    return weights.map(value => {
      weight += value;
      const cumulative = sum ? Math.round(total * weight / sum) : 0;
      const amount = cumulative - previous;
      previous = cumulative;
      return amount;
    });
  }
  function hourlySales(data) {
    const hours = Array.from({length:24}, (_,i) => (8+i)%24);
    const selected = wall.records.filter(wallMatch);
    const weights = hours.map((hour,i) => Math.max(0,Math.min(1,i+1-((wall.time/3600+16)%24))));
    const forecast = spreadCents(Math.round(data.p.sales*100),weights);
    return hours.map((hour,i) => ({hour,actual:wallRound(selected.reduce((sum,r)=>sum+(r.hourlySales[hour]||0),0)),forecast:forecast[i]/100}));
  }
  function hourChart(data) {
    const rows = hourlySales(data);
    const peak = Math.max(1,...rows.map(r => r.actual+r.forecast));
    return `<div class="lw-bars-scroll" aria-label="Hourly sales"><div class="lw-bars" style="--day-count:${rows.length}">${rows.map(r => {
      const label = r.hour + ':00';
      const total = r.actual + r.forecast;
      return `<button class="lw-bar-day" data-group-hour="${r.hour}" aria-label="${label}, actual ${wallMoney(r.actual)}, forecast ${wallMoney(r.forecast)}"><b>${Math.round(total).toLocaleString('en-IE')}</b><div class="lw-bar-space"><div class="lw-bar" style="height:${100*total/peak}%"><span class="lw-bar-forecast" style="flex:${r.forecast}"></span><span class="lw-bar-actual" style="flex:${r.actual}"></span></div></div><span>${label}</span></button>`;
    }).join('')}</div></div>`;
  }
  const previousSales = wallSales;
  wallSales = function(data) {
    return previousSales(wall.venue === 'all' && wall.mode === 'live' ? {...data, groupHourly:true} : data);
  };
  const previousGraph = wallGraph;
  wallGraph = function(data) {
    return data.groupHourly ? hourChart(data) : previousGraph(data);
  };
  function groupBriefing() {
    const {a,t} = wallData();
    const products = Object.values(wall.productSales).sort((x,y) => y.sales-x.sales);
    const units = products.reduce((total,p) => total+p.units,0);
    const ranked = wall.venues.map(venue => {
      const rows = wall.records.filter(row => row.venue === venue.id);
      const revenue = rows.reduce((sum,r)=>sum+r.sales,0);
      const cost = rows.reduce((sum,r)=>sum+r.stock,0);
      return {...venue, margin:revenue ? (revenue-cost)/revenue*100 : null, sales:rows.reduce((sum,r) => sum+r.sales,0), orders:rows.reduce((sum,r) => sum+r.orders,0)};
    }).sort((x,y) => y.sales-x.sales);
    const metrics = [['Group sales',wallMoney(Math.round(a.sales))],['Expected at close',wallMoney(Math.round(t.sales))],['Orders',a.orders],['Products sold',units]];
    function ranking(label, list, format) {
      function pair(title, entries) {
        return `<h4>${title}</h4>${entries.map(v=>`<button data-hq-venue="${v.id}"><strong>${v.name}</strong><b>${format(v)}</b></button>`).join('')}`;
      }
      return `<div><h3>${label}</h3>${list.length ? pair('Top 2',list.slice(0,2))+pair('Bottom 2',list.slice(-2).reverse()) : '<p>Awaiting sales</p>'}</div>`;
    }
    const margins = ranked.filter(v=>v.margin!==null).sort((a,b)=>b.margin-a.margin);
    const stores = ranking('Sales',ranked,v=>wallMoney(wallRound(v.sales)))+
      ranking('Gross margin',margins,v=>v.margin.toFixed(1)+'%');
    return `<section class="hq-brief"><dl>${metrics.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <div class="hq-panels"><section><h2>Venue rankings</h2><p>10 London stores · Trading day starts 08:00 London</p><div class="hq-ranks">${stores}</div></section>
      <section><h2>Product sales</h2><table><thead><tr><th>Product</th><th>Units</th><th>Sales</th></tr></thead><tbody>${products.map(p=>`<tr><th>${p.name}</th><td>${p.units}</td><td>${wallMoney(p.sales)}</td></tr>`).join('')}</tbody><tfoot><tr><th>Total</th><td>${units}</td><td>${wallMoney(a.sales)}</td></tr></tfoot></table></section></div></section>`;
  }
  function showGroupInsights() {
    return wall.venue === 'all' && wall.mode === 'live' && wall.channel === 'all' && wall.source !== 'missing';
  }
  function groupInsights() {
    const rows = dinnerCover.map(({venue,department,scheduled,required}) => {
      const gap = required - scheduled;
      const status = gap > 0 ? `Needs ${gap} more` : gap < 0 ? `${-gap} above forecast` : 'On target';
      return `<li><div><strong>${venue}</strong><small>${department} · ${scheduled} scheduled / ${required} needed</small></div><b class="${gap > 0 ? 'short' : 'covered'}">${status}</b></li>`;
    }).join('');
    return `<section class="lw-card hq-insights"><div class="lw-card-head"><h2>Maistro spotted it</h2></div>
      <div class="hq-insight-heading"><h3>Dinner staffing</h3><span>18:00–21:00</span></div>
      <ul>${rows}</ul><button type="button" class="hq-action-now" aria-label="Action now! Review dinner staffing" onclick="navigate('staff')">Action now!</button>
      <div class="hq-stock-insight"><div><strong>Check bun cover for dinner</strong><small>Stock and forecast demand</small></div>
      <button class="lw-button" onclick="wallStockForecast()">Review stock</button></div></section>`;
  }
  const originalMargin = wallMargin;
  wallMargin = function(data) {
    return (showGroupInsights() ? groupInsights() : '') + originalMargin(data);
  };
  const originalAction = wallAction;
  wallAction = function() { return showGroupInsights() ? '' : originalAction(); };
  const originalContent = wallContent;
  wallContent = function () {
    if (wall.mode === 'history' && wall.source !== 'missing') {
      const data = wallData();
      return `<section class="lw-card"><div class="lw-card-head"><h2>Last 30 completed trading days</h2><small>History</small></div>
        <div class="wm-sales-three"><div><strong class="lw-hero">${wallMoney(data.a.sales)}</strong><span>Sales</span></div><div><strong class="wm-third">${data.a.orders.toLocaleString()}</strong><span>Orders</span></div></div>
        ${wallGraph(data)}<div class="wm-forecast-note">${wallPeriod()}<button onclick="wallBreakdown()">By channel</button></div></section>`;
    }
    const content = originalContent();
    if (wall.venue !== 'all' || wall.mode !== 'live' || wall.channel !== 'all' || wall.source === 'missing') return content;
    return content.replace('<div class="wm-activity-row', () => groupBriefing() + '<div class="wm-activity-row');
  };
  const renderWorkspace = render;
  render = function () {
    renderWorkspace();
    picker.value = wall.venue;
    const name = picker.selectedOptions[0]?.textContent;
    const title = document.querySelector('.wm-title h1');
    if (route === 'home' && title) title.textContent = wall.venue === 'all' ? 'Group Live' : name + ' Live';
  };
  document.addEventListener('click', event => {
    const hourButton = event.target.closest('[data-group-hour]');
    if (hourButton) {
      const row = hourlySales(wallData()).find(item => item.hour === Number(hourButton.dataset.groupHour));
      openDialog(row.hour + ':00–' + (row.hour+1) + ':00', 'Group Live · Hourly sales',
        '<p>Actual sales <strong>' + wallMoney(row.actual) + '</strong></p><p>Forecast sales <strong>' + wallMoney(row.forecast) + '</strong></p>');
      return;
    }
    const button = event.target.closest('[data-hq-venue]');
    if (button) {
      picker.value = button.dataset.hqVenue;
      picker.dispatchEvent(new Event('change'));
      picker.focus({preventScroll:true});
    }
  });
  render();
})();
