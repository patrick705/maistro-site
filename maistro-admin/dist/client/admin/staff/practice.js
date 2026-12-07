// A tab-local workspace for trying staff features without a venue account.
const practiceStaff = (() => {
  const key = 'maistro.staff.practice.v1';
  function initial(){
    const today = new Date();
    const me = {id:'practice-manager',name:'Aoife Byrne',role:'Venue manager',photo:'staff-0',stock:true};
    const shifts = ['10:00-18:00','12:00-20:00','09:00-17:00'].map((time,i)=>{
      const d=new Date(today); d.setDate(d.getDate()+i);
      const day=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
      return {day,time};
    });
    const items=[
      ['Beef patties','Freezer','Meat','units',84],['Chicken fillets','Cold room','Meat','kg',14],
      ['Cheddar','Cold room','Dairy','kg',6],['Brioche buns','Dry store','Bakery','units',96],
      ['Burger boxes','Dry store','Packaging','units',180],['Sparkling water','Bar','Drinks','bottles',48]
    ].map(([name,area,category,unit,base],i)=>({id:'item-'+i,name,area,category,unit,base}));
    return {me,venue:'Soho · Practice',team:{[me.id]:me,chef:{name:'Daniel Murphy',photo:'staff-1'}},shifts,accepted:{},holidays:[],chat:[{staff:'chef',at:today.toISOString(),text:'The kitchen delivery is due this morning. I’ll check the cold room before service.'}],items,counts:[],receipts:[]};
  }
  function save(state){
    try{sessionStorage.setItem(key,JSON.stringify(state))}
    catch{throw Error('This tab is low on storage. Try a smaller photo.')}
  }
  function request(path,data){
    if(path==='login'){save(initial());return {}}
    if(path==='logout'){sessionStorage.removeItem(key);return {}}
    const state=JSON.parse(sessionStorage.getItem(key));
    if(path==='home')return state;
    if(path!=='action')throw Error('Unknown staff action.');
    const event={id:data.id,at:new Date().toISOString(),staff:state.me.id};
    switch(data.type){
      case 'accept':state.accepted[data.day]=data.time;break;
      case 'chat':if(!data.text.trim())throw Error('Enter a message.');state.chat.push({...event,text:data.text.trim()});break;
      case 'holiday':
        if(!data.from||!data.to||data.to<data.from)throw Error('Check the holiday dates.');
        state.holidays.push({...event,from:data.from,to:data.to,status:'Requested'});break;
      case 'count':
      case 'receipt':{
        const receive=data.type==='receipt';
        if(!data.lines.length)throw Error('Enter an item and quantity.');
        const lines=data.lines.map(({id,qty})=>{
          const item=state.items.find(i=>i.id===id);
          if(!item||!Number.isFinite(qty)||qty<0||qty>1e7||(receive&&qty===0))throw Error('Check the item and quantity.');
          item.base=receive?item.base+qty:qty;
          return {id,name:item.name,unit:item.unit,qty};
        });
        if(receive)state.receipts.push({...event,lines,supplier:data.supplier,invoice:data.invoice,practicePhoto:data.image});
        else state.counts.push({...event,lines});
        break;
      }
      default:throw Error('Unknown staff action.');
    }
    save(state);return {};
  }
  return {active:()=>sessionStorage.getItem(key)!==null,request};
})();
