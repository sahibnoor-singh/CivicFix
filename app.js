const storeKey = 'civicfix-control-demo-v3';
const oldKey = 'civicfix-preview-reports-v1';
const workers = ['Wasim', 'Geeta', 'Arun'];
const form = document.querySelector('#report-form');
const list = document.querySelector('#reports');
let role = 'citizen';
let user = null;
let token = sessionStorage.getItem('civicfix-session') || '';
const authForm=document.querySelector('#auth-form');
const logout=document.querySelector('#logout-button');
const authMessage=document.querySelector('#auth-message');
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
const API = 'https://civicfix-demo-api.stratgo-bot.workers.dev';
let reports = [];
let localReports = [];
try { const old=JSON.parse(localStorage.getItem(storeKey) || '[]'); if(Array.isArray(old)) localReports=old.filter(r=>!r.sample).map(r=>({...r,legacy:true,workers:r.workers||[],history:r.history||[]})); } catch {}
async function request(path, data) { const headers={}; if(token)headers.Authorization='Bearer '+token; if(data)headers['Content-Type']='application/json'; const options=data ? {method:'POST',headers,body:JSON.stringify(data)} : {headers}; const res=await fetch(API+path,options); let body={}; try { body=await res.json(); } catch {} if(!res.ok) throw new Error(body.error||'Unable to connect to shared reports.'); return body; }
async function refresh() { try { const result=await request('/api/reports'); reports=result.reports; render(); } catch(error) { list.replaceChildren(el('p','Could not load shared reports. Please try again.','empty')); } }
async function action(path,data) { try {await request(path,data);await refresh();} catch(error) {alert(error.message);} }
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
 const body=el('div',undefined,'card-body'); const top=el('div',undefined,'card-top'); const meta=el('div'); meta.append(el('div',`${report.id} · ${report.department} · ${report.sample?'Example report':report.legacy?'Saved previously on this device':'Shared demo report'}`,'report-meta'),el('h3',report.title));
 const badge=el('span',report.status,'badge '+(report.status==='Completed'?'completed':report.status==='In progress'?'progress':'pending')); top.append(meta,badge); body.append(top,el('p',report.description),el('p',`Location: ${report.location}`,'location'));
 const assignment=el('p',`Officer: ${report.officer} · Workers: ${report.workers.length?report.workers.join(', '):'Not assigned yet'}`,'report-meta'); body.append(assignment);
 const map=document.createElement('a'); map.className='map-link'; map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(report.location); map.target='_blank'; map.rel='noopener noreferrer'; map.textContent='Open location in Google Maps'; if(report.location && report.location!=='Location not provided') body.append(map);
 appendTimeline(body,report);
 if(role==='officer' && !report.legacy && report.status!=='Completed') {
   const details=el('details',undefined,'action-panel'); details.append(el('summary',report.workers.length?'Change assigned workers':'Assign workers'));
   const help=el('p','Select one or more workers for this report.','report-meta'); details.append(help);
   const group=el('div',undefined,'worker-options'); const checks=[];
   workers.forEach(name=>{const label=el('label'); const check=document.createElement('input'); check.type='checkbox'; check.value=name; check.checked=report.workers.includes(name); label.append(check,document.createTextNode(' '+name)); group.append(label); checks.push(check)}); details.append(group);
   details.append(button('Save assignment',()=>{const selected=checks.filter(x=>x.checked).map(x=>x.value); if(!selected.length){alert('Choose at least one worker.');return;} action(`/api/reports/${encodeURIComponent(report.id)}/assign`,{workers:selected});})); body.append(details);
   const reply=el('details',undefined,'action-panel'); reply.append(el('summary','Reply to citizen')); const label=el('label','Reply message'); const input=document.createElement('textarea'); input.rows=3; input.maxLength=500; input.placeholder='For example: This will be reviewed next week.'; label.append(input); reply.append(label,button('Save reply',()=>{const text=input.value.trim(); if(!text){alert('Write a reply first.');return;} action(`/api/reports/${encodeURIComponent(report.id)}/reply`,{message:text});})); body.append(reply);
 }
 if(role==='worker' && !report.legacy && report.status==='Assigned') body.append(button('Start work',()=>action(`/api/reports/${encodeURIComponent(report.id)}/start`,{})));
 card.append(body); return card;
}
function section(title,items) { const block=el('section',undefined,'report-section'); block.append(el('h4',`${title} (${items.length})`)); if(!items.length) block.append(el('p','No reports here yet.','empty')); else items.forEach(r=>block.append(reportCard(r))); list.append(block); }
function render() {
 const info={citizen:['Citizen view','Your reports and fictional examples. Open a timeline to follow each step.'],officer:['Officer control view','Assign workers or leave a reply in the shared demonstration.'],worker:['Field worker view','Your assigned jobs and their current status.']};
 document.querySelector('#view-title').textContent=info[role][0]; document.querySelector('#view-description').textContent=info[role][1];
 list.replaceChildren();
 if(role==='officer'){section('Awaiting worker assignment',reports.filter(r=>!r.workers.length&&r.status!=='Completed'));section('Assigned and in progress',reports.filter(r=>r.workers.length&&r.status!=='Completed'));section('Completed',reports.filter(r=>r.status==='Completed'));}
 else if(role==='worker'){section('My assigned jobs',reports.filter(r=>r.status!=='Completed'));section('Completed',reports.filter(r=>r.status==='Completed'));}
 else { section('Shared reports',reports); if(localReports.length) section('Previously saved on this device',localReports); }
}

form.addEventListener('submit',async e=>{ e.preventDefault(); const title=document.querySelector('#title').value.trim(),department=document.querySelector('#department').value,location=document.querySelector('#location').value.trim(),description=document.querySelector('#description').value.trim();if(!title||!department||!location||!description)return;const submit=form.querySelector('button[type="submit"]'); submit.disabled=true; try {await request('/api/reports',{title,department,location,description});form.reset();role='citizen';await refresh();document.querySelector('#activity').scrollIntoView({behavior:'smooth'});} catch(error) {alert(error.message);} finally {submit.disabled=false;} });
function signedOut(message='') { token='';user=null;sessionStorage.removeItem('civicfix-session');authForm.hidden=false;logout.hidden=true;form.hidden=true;document.querySelector('#sign-in-prompt').hidden=false;document.querySelector('#account-heading').textContent='Sign in to view reports';document.querySelector('#account-description').textContent='Create a citizen account or sign in to continue.';document.querySelector('#view-title').textContent='Reports';document.querySelector('#view-description').textContent='Sign in to access reports.';list.replaceChildren();authMessage.textContent=message; }
async function signedIn(account) { user=account;role=user.role;authForm.hidden=true;logout.hidden=false;form.hidden=role!=='citizen';document.querySelector('#sign-in-prompt').hidden=true;document.querySelector('#account-heading').textContent=`Signed in as ${user.displayName}`;document.querySelector('#account-description').textContent=`${role[0].toUpperCase()+role.slice(1)} account`;authMessage.textContent='';await refresh(); }
async function authenticate(path) {const username=document.querySelector('#username').value.trim();const password=document.querySelector('#password').value;if(!authForm.reportValidity())return;authMessage.textContent='Connecting…';try{const data=await request(path,{username,password});token=data.token;sessionStorage.setItem('civicfix-session',token);authForm.reset();await signedIn(data.user);}catch(e){authMessage.textContent=e.message;}}
authForm.addEventListener('submit',e=>{e.preventDefault();authenticate('/api/login')});document.querySelector('#register-button').addEventListener('click',()=>authenticate('/api/register'));
logout.addEventListener('click',async()=>{try{await request('/api/logout',{})}finally{signedOut()}});
if(token){request('/api/me').then(data=>signedIn(data.user)).catch(()=>signedOut('Session expired. Please sign in again.'));}else signedOut();
