const key = 'civicfix-preview-reports-v1';
const form = document.querySelector('#report-form');
const list = document.querySelector('#reports');
const samples = [
  {title:'Streetlight repaired near the park', department:'Electricity', date:'28 Nov 2026', description:'The light on Park Road was restored after the team replaced a faulty fitting.', status:'Completed', citizen:'asha', worker:'wasim'},
  {title:'Pothole on Market Road', department:'Roads', date:'30 Nov 2026', description:'A road crew is repairing the damaged stretch near the bus stop.', status:'In progress', citizen:'asha', worker:'wasim'},
  {title:'Overflowing bin at the market', department:'Sanitation', date:'1 Dec 2026', description:'The sanitation team has been assigned to clear the area.', status:'Assigned', citizen:'asha', worker:'geeta'},
  {title:'Water leak near the library', department:'Water Supply', date:'2 Dec 2026', description:'A leak was reported on the footpath outside the community library.', status:'Submitted', citizen:'rohan', worker:null},
  {title:'Drain cleared on Lake Street', department:'Sanitation', date:'25 Nov 2026', description:'The blocked drain was cleared and the area cleaned.', status:'Completed', citizen:'rohan', worker:'wasim'}
];
let role = 'citizen';
function load() { try { const data = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(data) ? data : []; } catch { return []; } }
function render() {
  const titles = {citizen:['Citizen view', 'Sample reports from a citizen, plus reports saved in this browser.'], officer:['Officer view', 'All example reports, plus reports saved in this browser.'], worker:['Field worker view', 'Example jobs assigned to field worker Wasim.']};
  document.querySelector('#view-title').textContent = titles[role][0];
  document.querySelector('#view-description').textContent = titles[role][1];
  document.querySelectorAll('[data-role]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.role === role)));
  const visible = samples.filter(item => role === 'officer' || (role === 'citizen' && item.citizen === 'asha') || (role === 'worker' && item.worker === 'wasim'));
  const local = role === 'worker' ? [] : load().map(item => ({...item, status:'Saved locally', local:true}));
  list.replaceChildren();
  for (const item of [...local, ...visible]) {
    const row = document.createElement('article'); row.className = 'report';
    const content = document.createElement('div');
    const title = document.createElement('h3'); title.textContent = item.title;
    const meta = document.createElement('p'); meta.className = 'report-meta'; meta.textContent = `${item.department} · ${item.date} · ${item.local ? 'Saved in this browser' : 'Sample report'}`;
    const description = document.createElement('p'); description.textContent = item.description;
    content.append(title, meta, description);
    if (role === 'officer' && !item.local) { const assigned = document.createElement('p'); assigned.className = 'report-meta'; assigned.textContent = item.worker ? `Assigned to ${item.worker === 'wasim' ? 'Wasim' : 'Geeta'}` : 'Awaiting assignment'; content.append(assigned); }
    const badge = document.createElement('span'); badge.className = 'badge ' + (item.status === 'Completed' ? 'completed' : item.status === 'In progress' ? 'progress' : 'pending'); badge.textContent = item.status;
    row.append(content, badge); list.append(row);
  }
}
document.querySelectorAll('[data-role]').forEach(button => button.addEventListener('click', () => { role = button.dataset.role; render(); }));
form.addEventListener('submit', event => { event.preventDefault(); const items = load(); items.unshift({title: document.querySelector('#title').value.trim(), department: document.querySelector('#department').value, description: document.querySelector('#description').value.trim(), date: new Date().toLocaleDateString()}); if (!items[0].title || !items[0].description) return; try { localStorage.setItem(key, JSON.stringify(items)); } catch { alert('Could not save the report in this browser.'); return; } form.reset(); role = 'citizen'; render(); document.querySelector('#activity').scrollIntoView({behavior:'smooth'}); });
render();
