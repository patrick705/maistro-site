// Entries belong to the current browser tab. Read before the trading ledger is initialised.
const entrySessionKey='maistro-workspace-entries-v1';
function readEntryBook(){
  try{return JSON.parse(sessionStorage.getItem(entrySessionKey))||{};}catch{return {};}
}
const entryBook=readEntryBook();
entryBook.sales??=[];
entryBook.tables??={};
function writeEntryBook(){
  try{sessionStorage.setItem(entrySessionKey,JSON.stringify(entryBook));return true;}
  catch{toast('Unable to save in this tab. Check browser storage and try again.');return false;}
}
