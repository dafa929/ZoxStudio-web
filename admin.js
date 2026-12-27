const STORE_KEY = 'zoxStudioAdminV1';
const initialData = {
  projects: [
    {id:'zox-studio',name:'Zox Studio',platform:'java',type:'Fabric',version:'—',status:'development',description:'Proyek mod dan audio tools untuk Minecraft Java.',download:''},
    {id:'bedrock-lab',name:'Proyek Bedrock',platform:'bedrock',type:'Add-on',version:'—',status:'coming-soon',description:'Ruang untuk add-on dan resource pack mendatang.',download:''}
  ],
  updates: []
};
let data;
try { data = JSON.parse(localStorage.getItem(STORE_KEY)) || structuredClone(initialData); }
catch { data = JSON.parse(JSON.stringify(initialData)); }
const $ = id => document.getElementById(id);
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(data));
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const platformName = p => p === 'java' ? 'Java Edition' : 'Bedrock Edition';
const statusName = s => ({development:'Development',released:'Released','coming-soon':'Coming Soon'}[s] || s);
const statusClass = s => s === 'released' ? 'released' : s === 'coming-soon' ? 'coming-soon' : '';
function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
function renderStats(){
  $('statTotal').textContent=data.projects.length;
  $('statJava').textContent=data.projects.filter(p=>p.platform==='java').length;
  $('statBedrock').textContent=data.projects.filter(p=>p.platform==='bedrock').length;
  $('statReleased').textContent=data.projects.filter(p=>p.status==='released').length;
  $('recentProjects').innerHTML=data.projects.slice(0,4).map(p=>`<div class="recent-item"><div class="project-icon ${p.platform}">${p.platform==='java'?'J':'B'}</div><div class="recent-main"><b>${escapeHTML(p.name)}</b><small>${platformName(p.platform)} · ${escapeHTML(p.version)}</small></div><span class="pill ${statusClass(p.status)}">${statusName(p.status)}</span></div>`).join('') || '<div class="empty-state">Belum ada proyek.</div>';
}
let currentFilter='all';
function renderProjects(){
  const q=$('projectSearch').value.toLowerCase();
  const list=data.projects.filter(p=>(currentFilter==='all'||p.platform===currentFilter)&&(p.name+' '+p.description).toLowerCase().includes(q));
  $('projectRows').innerHTML=list.map(p=>`<tr><td><div class="table-project"><div class="project-icon ${p.platform}">${p.platform==='java'?'J':'B'}</div><div><b>${escapeHTML(p.name)}</b><small>${escapeHTML(p.type||platformName(p.platform))}</small></div></div></td><td>${platformName(p.platform)}</td><td>${escapeHTML(p.version||'—')}</td><td><span class="pill ${statusClass(p.status)}">${statusName(p.status)}</span></td><td><button class="action-btn" data-edit="${escapeHTML(p.id)}">Edit</button><button class="action-btn delete" data-delete="${escapeHTML(p.id)}">Delete</button></td></tr>`).join('');
  $('projectEmpty').hidden=list.length>0;
  $('projectRows').querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>editProject(b.dataset.edit)));
  $('projectRows').querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>deleteProject(b.dataset.delete)));
}
function renderUpdates(){
  $('updateList').innerHTML=data.updates.map(u=>`<article class="update-card"><div class="update-card-head"><div><div class="update-meta">${escapeHTML(u.projectName)} · VERSION ${escapeHTML(u.version)} · ${escapeHTML(u.date)}</div><h3>${escapeHTML(u.title)}</h3></div><button class="delete-update" data-update-delete="${escapeHTML(u.id)}">Delete</button></div><p>${escapeHTML(u.notes)}</p></article>`).join('') || '<div class="panel empty-state">Belum ada changelog. Buat catatan rilis pertama ketika ada update.</div>';
  $('updateList').querySelectorAll('[data-update-delete]').forEach(b=>b.addEventListener('click',()=>{if(confirm('Hapus changelog ini?')){data.updates=data.updates.filter(u=>u.id!==b.dataset.updateDelete);save();renderAll();toast('Changelog dihapus.')}}));
}
function renderAll(){renderStats();renderProjects();renderUpdates()}
function showView(name){
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));
  document.querySelectorAll('.side-link[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
  const labels={overview:'OVERVIEW',projects:'MOD LIBRARY',updates:'CHANGELOG'};
  const titles={overview:'Dashboard overview',projects:'Manage projects',updates:'Release notes'};
  $('crumbName').textContent=labels[name];$('pageTitle').textContent=titles[name];
  $('sidebar').classList.remove('open');
}
document.querySelectorAll('.side-link[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));
$('mobileMenu').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
document.querySelectorAll('[data-pfilter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-pfilter]').forEach(x=>x.classList.remove('active'));b.classList.add('active');currentFilter=b.dataset.pfilter;renderProjects()}));
$('projectSearch').addEventListener('input',renderProjects);
function openProject(project){
  $('projectForm').reset();$('projectId').value=project?.id||'';
  $('projectDialogTitle').textContent=project?'Edit project':'Add project';
  if(project){$('projectName').value=project.name;$('projectPlatform').value=project.platform;$('projectType').value=project.type||'';$('projectVersion').value=project.version||'';$('projectStatus').value=project.status;$('projectDescription').value=project.description||'';$('projectDownload').value=project.download||''}
  $('projectDialog').showModal();
}
function editProject(id){openProject(data.projects.find(p=>p.id===id))}
function deleteProject(id){const p=data.projects.find(x=>x.id===id);if(!p||!confirm(`Hapus proyek "${p.name}"?`))return;data.projects=data.projects.filter(x=>x.id!==id);save();renderAll();toast('Proyek dihapus.')}
$('addProjectBtn').addEventListener('click',()=>openProject());
$('quickAdd').addEventListener('click',()=>{showView('projects');openProject()});
$('projectForm').addEventListener('submit',e=>{
  e.preventDefault();
  const id=$('projectId').value||('project-'+Date.now());
  const item={id,name:$('projectName').value.trim(),platform:$('projectPlatform').value,type:$('projectType').value.trim(),version:$('projectVersion').value.trim()||'—',status:$('projectStatus').value,description:$('projectDescription').value.trim(),download:$('projectDownload').value.trim()};
  const index=data.projects.findIndex(p=>p.id===id);
  if(index>=0)data.projects[index]=item;else data.projects.unshift(item);
  save();$('projectDialog').close();renderAll();toast(index>=0?'Proyek diperbarui.':'Proyek ditambahkan.');
});
function openUpdate(){
  if(!data.projects.length){toast('Tambahkan proyek terlebih dahulu.');showView('projects');return}
  $('updateForm').reset();
  $('updateProject').innerHTML=data.projects.map(p=>`<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`).join('');
  $('updateDialog').showModal();
}
$('addUpdateBtn').addEventListener('click',openUpdate);
$('quickUpdate').addEventListener('click',()=>{showView('updates');openUpdate()});
$('updateForm').addEventListener('submit',e=>{
  e.preventDefault();const p=data.projects.find(x=>x.id===$('updateProject').value);
  data.updates.unshift({id:'update-'+Date.now(),projectId:p.id,projectName:p.name,version:$('updateVersion').value.trim(),title:$('updateTitle').value.trim(),notes:$('updateNotes').value.trim(),date:new Date().toLocaleDateString('id-ID')});
  save();$('updateDialog').close();renderAll();toast('Changelog disimpan.');
});
$('exportBtn').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='zox-studio-backup.json';a.click();URL.revokeObjectURL(url);toast('Backup JSON dibuat.');
});
renderAll();
