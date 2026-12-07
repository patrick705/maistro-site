navNames.staff='Workforce';
const workforceLabels={'Schedule':'Roster','Team & permissions':'Users','Departments & areas':'Departments','Holidays':'Absences'};
const workforceTabs=['Overview','Schedule','Demand forecast','Timesheets','Team & permissions','Departments & areas','Occupations','Permissions Presets','Public Holidays','Holidays'];
const previousStaffPage=staffPage;
staffPage=function(){
  let content;
  switch(mx.staff){
    case 'Occupations':{
      const rows=dc.departments.flatMap(d=>d.jobs.map(job=>[esc(job),esc(d.name),teamProfiles.filter(p=>p.department===d.id&&p.jobTitle===job).length]));
      content=head('Occupations','')+rTable(['Occupation','Department','Assigned users'],rows);
      break;
    }
    case 'Permissions Presets':content=staffPermissionsPage();break;
    case 'Public Holidays':
      content=head('Public Holidays','')+'<section class="card"><h2>England and Wales · 2026</h2>'+rTable(['Date','Public holiday'],[
        ['1 January','New Year’s Day'],['3 April','Good Friday'],['6 April','Easter Monday'],['4 May','Early May bank holiday'],['25 May','Spring bank holiday'],['31 August','Summer bank holiday'],['25 December','Christmas Day'],['28 December','Boxing Day (substitute day)']
      ])+'<a href="https://www.gov.uk/bank-holidays" target="_blank" rel="noopener">GOV.UK bank holiday calendar</a></section>';
      break;
    default:content=previousStaffPage();
  }
  const tabs=mxTabs('staff',workforceTabs).replace(/>(Schedule|Team &amp; permissions|Team & permissions|Departments & areas|Holidays)<\/button>/g,(_,name)=>'>'+workforceLabels[name.replace('&amp;','&')]+'</button>');
  if(content.includes('class="mx-tabs"'))return content.replace(/<div class="mx-tabs"[^>]*>[\s\S]*?<\/div>/,tabs);
  return content.replace(/(<\/div>)(?=<(?:section|div class="(?:card|tablewrap|team-role-selector)))/,'$1'+tabs);
};
const workforceReportGroup=irGroups.find(g=>g[0]==='Staff');
if(workforceReportGroup)workforceReportGroup[0]='Workforce';
reportCatalog.filter(r=>r.domain==='Staff').forEach(r=>r.domain='Workforce');
sidebar();render();
