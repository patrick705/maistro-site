/* Expand the page by hiding navigation; browser chrome stays unchanged. */
const maistroScreen={active:false};
function maistroScreenButton(){return `<button type="button" class="maistro-screen-button" onclick="maistroToggleScreen()" aria-label="${maistroScreen.active?'Show side menu':'Hide side menu'}" aria-pressed="${maistroScreen.active}" title="${maistroScreen.active?'Show side menu · Esc':'Hide side menu and expand page'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16${maistroScreen.active?'m4-11 3 3-3 3':'m3-6-3 3 3 3'}"/></svg><span>${maistroScreen.active?'Show menu':'Expand view'}</span></button>`;}
function maistroScreenSync(){document.body.classList.toggle('maistro-fullscreen',maistroScreen.active);document.querySelectorAll('.maistro-screen-button').forEach(b=>{b.outerHTML=maistroScreenButton();});}
function maistroToggleScreen(){maistroScreen.active=!maistroScreen.active;if(maistroScreen.active)toggleNav(false);maistroScreenSync();}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&maistroScreen.active){maistroScreen.active=false;maistroScreenSync();}});
const maistroScreenLive=liveFirstPage;
liveFirstPage=function(){return maistroScreenLive().replace('<button onclick="wallSources()">Data sources</button>',maistroScreenButton()+'<button onclick="wallSources()">Data sources</button>');};
const maistroScreenTopbar=topbar;
topbar=function(){maistroScreenTopbar();const t=$('#topbar .topright');if(t)t.insertAdjacentHTML('afterbegin',maistroScreenButton());};
const maistroScreenNav=toggleNav;
toggleNav=function(v){if(v&&maistroScreen.active){maistroScreen.active=false;maistroScreenSync();}maistroScreenNav(v);};
topbar();render();
