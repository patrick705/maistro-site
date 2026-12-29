// Practice records stay in this tab. They never reach the venue or move money.
const practiceStaff = (() => {
  const key = 'maistro.staff.practice.v2';
  const day = offset => { const d = new Date(); d.setDate(d.getDate()+offset); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
  function initial() {
    const me={id:'practice-manager',name:'Aoife Byrne',role:'Venue manager',photo:'staff-0',stock:true};
    const shifts=[[0,'16:00-23:00','Floor'],[1,'12:00-20:00','Floor'],[2,'16:00-23:00','Bar'],[4,'10:00-18:00','Floor'],[5,'12:00-20:00','Floor']].map(([offset,time,area])=>({day:day(offset),time,area}));
    const items=[['Beef patties','Freezer','Meat','units',84],['Chicken fillets','Cold room','Meat','kg',14],['Cheddar','Cold room','Dairy','kg',6],['Brioche buns','Dry store','Bakery','units',96],['Burger boxes','Dry store','Packaging','units',180],['Sparkling water','Bar','Drinks','bottles',48],['Whole milk','Cold room','Dairy','litres',18],['Tomatoes','Cold room','Produce','kg',8],['Fries','Freezer','Frozen','kg',24],['Cola','Bar','Drinks','cans',72]].map(([name,area,category,unit,base],i)=>({id:'item-'+i,name,area,category,unit,base}));
    return {practice:true,me,venue:'Maistro · Soho',team:{[me.id]:me,chef:{id:'chef',name:'Daniel Murphy',role:'Head chef',photo:'staff-1'},mia:{id:'mia',name:'Mia Santos',role:'Floor team',photo:'staff-2'},james:{id:'james',name:'James Wilson',role:'Bar team',photo:'staff-3'}},shifts,accepted:{[shifts[1].day]:shifts[1].time},holidays:[],chat:[{id:'welcome-1',staff:'chef',at:new Date(Date.now()-46*60000).toISOString(),text:'Delivery is due at 3. Cold room is ready — please check temperatures when it arrives.'},{id:'welcome-2',staff:'mia',at:new Date(Date.now()-20*60000).toISOString(),text:'All set for tonight! I’ll take the terrace section 🙌'}],items,counts:[],receipts:[],tips:{currency:'EUR',availableCents:12840,pendingCents:3670,weeklyCents:8720,destination:{name:'Practice bank account',last4:'4821'},entries:[{id:'tip-1',day:day(-1),title:'Dinner service',amountCents:2960,status:'Cleared',hours:7,poolCents:29600,share:10},{id:'tip-2',day:day(-2),title:'Lunch & dinner',amountCents:3120,status:'Cleared',hours:8,poolCents:31200,share:10},{id:'tip-3',day:day(-3),title:'Evening service',amountCents:2640,status:'Cleared',hours:7,poolCents:26400,share:10},{id:'tip-4',day:day(0),title:'Latest tips',amountCents:3670,status:'Pending',hours:7,poolCents:36700,share:10}],withdrawals:[{id:'payout-example',at:new Date(Date.now()-6*864e5).toISOString(),amountCents:7500,status:'Practice completed',last4:'4821'}]},processed:[]};
  }
  function save(state){try{sessionStorage.setItem(key,JSON.stringify(state));}catch{throw Error('This tab is low on storage. Try a smaller photo.');}}
  function request(path,data={}){
    if(path==='login'){save(initial());return {};}
    if(path==='logout'){sessionStorage.removeItem(key);return {};}
    const state=JSON.parse(sessionStorage.getItem(key)||'null');
    if(!state)throw Object.assign(Error('Sign in to your staff app.'),{status:401});
    state.notices??=[{id:'brief',at:new Date(Date.now()-1200000).toISOString(),text:'Before tonight’s shift, take a minute to review the handover lesson. Leave any open tasks in team chat.',course:'handover',seen:false}]
    state.learning??={courses:{},procedures:{},acknowledgements:[]};
    if(path==='tasks'||path==='home'){
      state.tasks=typeof TaskChecks==='undefined'?[]:TaskChecks.mine(TaskChecks.demo(path==='tasks'&&data.action==='submit'?data:null),state.me.id)
      return state
    }
    if(path==='learning'){const out=applyStaffLearning(state.learning,data);state.learning=out.state;save(state);return {learning:out.state,...out.result};}
    if(path!=='action')throw Error('Unknown staff action.');
    if(!data.id)throw Error('Missing action reference.');
    if(state.processed.includes(data.id))return {};
    const event={id:data.id,at:new Date().toISOString(),staff:state.me.id};
    switch(data.type){
      case 'accept':if(!state.shifts.some(s=>s.day===data.day&&s.time===data.time))throw Error('This shift changed. Refresh your schedule.');state.accepted[data.day]=data.time;break;
      case 'ack':state.notices.find(n=>n.id===data.notice).seen=true;break;
      case 'chat':if(typeof data.text!=='string'||!data.text.trim()||data.text.length>1500)throw Error('Enter a message of up to 1,500 characters.');state.chat.push({...event,text:data.text.trim()});break;
      case 'holiday':{
        const valid=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
        if(!valid(data.from)||!valid(data.to)||data.to<data.from||data.from<day(0))throw Error('Choose valid dates from today onwards.');
        if(state.holidays.some(h=>h.status!=='Declined'&&h.from<=data.to&&h.to>=data.from))throw Error('You already have a request covering these dates.');
        state.holidays.push({...event,from:data.from,to:data.to,note:String(data.note||'').trim().slice(0,500),status:'Requested'});break;
      }
      case 'count':case 'receipt':{
        if(!state.me.stock)throw Error('Stock access required.');
        const receive=data.type==='receipt';
        if(!Array.isArray(data.lines)||!data.lines.length)throw Error('Enter an item and quantity.');
        if(receive&&!String(data.supplier||'').trim())throw Error('Enter a supplier.');
        const seen=new Set(),lines=data.lines.map(({id,qty})=>{
          const item=state.items.find(i=>i.id===id);
          if(!item||!Number.isFinite(qty)||qty<0||qty>1e7||(receive&&qty===0))throw Error('Check the item and quantity.');
          if(seen.has(id))throw Error('Each item should appear once. Combine its quantities.');
          seen.add(id);return {id,name:item.name,unit:item.unit,qty,previous:item.base};
        });
        for(const line of lines){const item=state.items.find(i=>i.id===line.id);item.base=receive?item.base+line.qty:line.qty;}
        if(receive)state.receipts.push({...event,lines,supplier:data.supplier.trim(),invoice:data.invoice,practicePhoto:data.image});else state.counts.push({...event,lines});
        break;
      }
      case 'withdraw':{
        const cents=data.amountCents;
        if(!Number.isSafeInteger(cents)||cents<=0)throw Error('Enter a valid withdrawal amount.');
        if(cents>state.tips.availableCents)throw Error('That is more than your available tips.');
        state.tips.availableCents-=cents;state.tips.withdrawals.unshift({...event,amountCents:cents,status:'Practice completed',last4:state.tips.destination.last4});break;
      }
      default:throw Error('Unknown staff action.');
    }
    state.processed.push(data.id);save(state);return {};
  }
  return {active:()=>sessionStorage.getItem(key)!==null,request};
})();
