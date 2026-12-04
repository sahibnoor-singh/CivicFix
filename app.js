const storeKey = 'civicfix-control-demo-v3';
const oldKey = 'civicfix-preview-reports-v1';
const workers = ['Wasim', 'Geeta', 'Arun'];
const form = document.querySelector('#report-form');
const list = document.querySelector('#reports');
const workerPicker = document.querySelector('#worker-picker');
const workerSelect = document.querySelector('#active-worker');
let role = 'citizen';
const event = (text, at) => ({text, at});
const sample = (id, title, department, location, description, status, image, assigned, history) => ({id,title,department,location,description,status,image,workers:assigned,officer:'Rohan Mehta',citizen:'Asha',sample:true,history});
const photos = {
 trees: ['Fallen tree obstructed traffic.jpg','Ganesh Dhamodkar','CC BY 2.0','https://creativecommons.org/licenses/by/2.0/'],
 wire: ['DFC 2443 A tangled web of overhead utility cables snakes along a busy urban street casting a chaotic silhouette against a clear blue sky.jpg','PattayaPatrol','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],
 poster: ['BS Poster Ripped Off.JPG','TeWeBs','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],
 grass: ['Overgrown verge along Woodland road - geograph.org.uk - 3550461.jpg','Julian P Guffogg','CC BY-SA 2.0','https://creativecommons.org/licenses/by-sa/2.0/'],
 garbage: ['Street Garbage.jpg','Gaurav Dhwaj Khadka','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],
 road: ['Potholes in Bengaluru road.jpg','Mallikarjunasj','CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/']
};
const examples = [
 sample('CF-1001','Fallen tree blocking the road','Roads','Model Town, Patiala','A fallen tree is blocking part of the road near the neighbourhood park.','In progress','trees',['Wasim','Geeta'],[event('Report submitted by Asha','2026-11-30T09:10:00'),event('Assigned to officer Rohan Mehta','2026-11-30T09:12:00'),event('Rohan Mehta assigned Wasim and Geeta','2026-11-30T11:30:00'),event('Wasim started work','2026-11-30T14:10:00')]),
 sample('CF-1002','Exposed wire hanging low','Electricity','Urban Estate, Patiala','An exposed wire is hanging low near the pavement.','Assigned','wire',['Wasim'],[event('Report submitted by Asha','2026-12-01T08:20:00'),event('Assigned to officer Rohan Mehta','2026-12-01T08:22:00'),event('Rohan Mehta assigned Wasim','2026-12-01T10:15:00')]),
 sample('CF-1003','Torn poster on public wall','Sanitation','Tripuri, Patiala','A torn poster and adhesive need to be removed from a public wall.','Submitted','poster',[],[event('Report submitted by Asha','2026-12-02T10:05:00'),event('Assigned to officer Rohan Mehta','2026-12-02T10:06:00')]),
 sample('CF-1004','Grass spreading onto the road','Roads','Punjabi Bagh, Patiala','Overgrown grass is obstructing the edge of the road.','Submitted','grass',[],[event('Report submitted by Asha','2026-12-02T13:30:00'),event('Assigned to officer Rohan Mehta','2026-12-02T13:31:00'),event('Officer reply: The team will review this after the next scheduled inspection.','2026-12-03T09:00:00')]),
 sample('CF-1005','Garbage cleared near market','Sanitation','Leela Bhawan, Patiala','Accumulated rubbish was collected and the area was cleaned.','Completed','garbage',['Geeta'],[event('Report submitted by Asha','2026-11-25T08:00:00'),event('Assigned to officer Rohan Mehta','2026-11-25T08:02:00'),event('Rohan Mehta assigned Geeta','2026-11-25T09:15:00'),event('Geeta started work','2026-11-25T12:00:00'),event('Example marked completed','2026-11-26T15:30:00')]),
 sample('CF-1006','Pothole near bus stop','Roads','Bus Stand, Patiala','A pothole is affecting traffic near the bus stop.','Assigned','road',['Arun'],[event('Report submitted by Asha','2026-12-01T11:00:00'),event('Assigned to officer Rohan Mehta','2026-12-01T11:02:00'),event('Rohan Mehta assigned Arun','2026-12-01T15:00:00')])
];
function read(key, fallback) { try { const value=JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : fallback; } catch { return fallback; } }
function getReports() {
 const existing=read(storeKey,null); if(existing) return existing;
 const previous=read(oldKey,[]).map((r,i)=>({id:`OLD-${i+1}`,title:r.title,department:r.department,location:'Location not provided',description:r.description,status:'Submitted',workers:[],officer:'Rohan Mehta',citizen:'You',sample:false,history:[event(`Saved locally${r.date ? ' on '+r.date : ''}`,null),event('Assigned to demo officer Rohan Mehta',null)]}));
 return [...previous,...examples];
}
let reports=getReports();
function persist() { try { localStorage.setItem(storeKey,JSON.stringify(reports)); return true; } catch { alert('Could not save changes in this browser.'); return false; } }
function el(tag, text, cls) { const node=document.createElement(tag); if(text!==undefined) node.textContent=text; if(cls) node.className=cls; return node; }
function time(value) { if(!value) return 'Time not recorded'; const d=new Date(value); return Number.isNaN(d.valueOf()) ? value : d.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}); }
function addEvent(report,text) { report.history.push(event(text,new Date().toISOString())); }
function button(text, action, cls='small-button') { const b=el('button',text,cls); b.type='button'; b.addEventListener('click',action); return b; }
function appendTimeline(box,report) { const wrap=el('details',undefined,'timeline'); const summary=el('summary','View report timeline'); wrap.append(summary); const ol=el('ol'); report.history.forEach(entry=>{const li=el('li'); li.append(el('strong',entry.text),el('span',time(entry.at))); ol.append(li)}); wrap.append(ol); box.append(wrap); }
function reportCard(report) {
 const card=el('article',undefined,'report-card');
 if(report.image && photos[report.image]) {
   const [file,author,license,licenseUrl]=photos[report.image];
   const photo=el('figure',undefined,'photo'); const img=document.createElement('img'); img.className='report-image'; img.src='https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(file)+'?width=640'; img.alt=`Illustrative photograph for: ${report.title}`; img.loading='lazy';
   const caption=el('figcaption'); caption.append(document.createTextNode(`Illustrative photo · ${author} / `)); const source=document.createElement('a'); source.href='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_')); source.target='_blank'; source.rel='noopener noreferrer'; source.textContent='Wikimedia Commons'; caption.append(source,document.createTextNode(' · ')); const licence=document.createElement('a'); licence.href=licenseUrl; licence.target='_blank'; licence.rel='noopener noreferrer'; licence.textContent=license; caption.append(licence,document.createTextNode(' · cropped to fit')); photo.append(img,caption);card.append(photo);
 }
 const body=el('div',undefined,'card-body'); const top=el('div',undefined,'card-top'); const meta=el('div'); meta.append(el('div',`${report.id} · ${report.department} · ${report.sample?'Example report':'Saved in this browser'}`,'report-meta'),el('h3',report.title));
 const badge=el('span',report.status,'badge '+(report.status==='Completed'?'completed':report.status==='In progress'?'progress':'pending')); top.append(meta,badge); body.append(top,el('p',report.description),el('p',`Location: ${report.location}`,'location'));
 const assignment=el('p',`Officer: ${report.officer} · Workers: ${report.workers.length?report.workers.join(', '):'Not assigned yet'}`,'report-meta'); body.append(assignment);
 const map=document.createElement('a'); map.className='map-link'; map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(report.location); map.target='_blank'; map.rel='noopener noreferrer'; map.textContent='Open location in Google Maps'; if(report.location && report.location!=='Location not provided') body.append(map);
 appendTimeline(body,report);
 if(role==='officer' && report.status!=='Completed') {
   const details=el('details',undefined,'action-panel'); details.append(el('summary',report.workers.length?'Change assigned workers':'Assign workers'));
   const help=el('p','Select one or more workers for this report.','report-meta'); details.append(help);
   const group=el('div',undefined,'worker-options'); const checks=[];
   workers.forEach(name=>{const label=el('label'); const check=document.createElement('input'); check.type='checkbox'; check.value=name; check.checked=report.workers.includes(name); label.append(check,document.createTextNode(' '+name)); group.append(label); checks.push(check)}); details.append(group);
   details.append(button('Save assignment',()=>{const selected=checks.filter(x=>x.checked).map(x=>x.value); if(!selected.length){alert('Choose at least one worker.');return;} report.workers=selected; if(report.status==='Submitted') report.status='Assigned'; addEvent(report,`${report.officer} assigned ${selected.join(', ')}`); if(persist())render();})); body.append(details);
   const reply=el('details',undefined,'action-panel'); reply.append(el('summary','Reply to citizen')); const label=el('label','Reply message'); const input=document.createElement('textarea'); input.rows=3; input.maxLength=500; input.placeholder='For example: This will be reviewed next week.'; label.append(input); reply.append(label,button('Save reply',()=>{const text=input.value.trim(); if(!text){alert('Write a reply first.');return;} addEvent(report,`Officer reply: ${text}`); if(persist())render();})); body.append(reply);
 }
 if(role==='worker' && report.status==='Assigned') body.append(button('Start work',()=>{report.status='In progress';addEvent(report,`${workerSelect.value} started work`);if(persist())render();}));
 card.append(body); return card;
}
function section(title,items) { const block=el('section',undefined,'report-section'); block.append(el('h4',`${title} (${items.length})`)); if(!items.length) block.append(el('p','No reports here yet.','empty')); else items.forEach(r=>block.append(reportCard(r))); list.append(block); }
function render() {
 const info={citizen:['Citizen view','Your reports and fictional examples. Open a timeline to follow each step.'],control:['Control view','Track officer assignment, worker assignment, replies and progress for every demo report.'],officer:['Officer control view','Assign workers or leave a reply. Changes are saved only in this browser.'],worker:['Field worker view','Choose a demo worker to see their assigned jobs and start work.']};
 document.querySelector('#view-title').textContent=info[role][0]; document.querySelector('#view-description').textContent=info[role][1];
 document.querySelectorAll('[data-role]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===role))); workerPicker.hidden=role!=='worker'; list.replaceChildren();
 if(role==='officer'){section('Awaiting worker assignment',reports.filter(r=>!r.workers.length&&r.status!=='Completed'));section('Assigned and in progress',reports.filter(r=>r.workers.length&&r.status!=='Completed'));section('Completed',reports.filter(r=>r.status==='Completed'));}
 else if(role==='worker'){const mine=reports.filter(r=>r.workers.includes(workerSelect.value));section('My assigned jobs',mine.filter(r=>r.status!=='Completed'));section('Completed',mine.filter(r=>r.status==='Completed'));}
 else section(role==='control'?'All reports':'Your reports',reports);
}
document.querySelectorAll('[data-role]').forEach(b=>b.addEventListener('click',()=>{role=b.dataset.role;render()})); workerSelect.addEventListener('change',render);
form.addEventListener('submit',e=>{e.preventDefault();const title=document.querySelector('#title').value.trim(),department=document.querySelector('#department').value,location=document.querySelector('#location').value.trim(),description=document.querySelector('#description').value.trim();if(!title||!department||!location||!description)return;const now=new Date().toISOString();reports.unshift({id:'LOCAL-'+Date.now(),title,department,location,description,status:'Submitted',workers:[],officer:'Rohan Mehta',citizen:'You',sample:false,history:[event('Report saved locally',now),event('Assigned to demo officer Rohan Mehta',now)]});if(!persist()){reports.shift();return;}form.reset();role='control';render();document.querySelector('#activity').scrollIntoView({behavior:'smooth'});});
render();
