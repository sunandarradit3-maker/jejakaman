const STORAGE_KEY = 'jejakaman_cases_v1';
const evidenceHashes = [];

const seedCases = [
  {
    id:'JA-2026-0725-001', reporter:'R.A.', type:'Penipuan transaksi', channel:'WhatsApp', loss:2750000,
    indicator:'08••••••391 / rekening terindikasi', chronology:'Pelapor menerima penawaran barang elektronik melalui WhatsApp. Setelah transfer, pihak terlapor menghentikan komunikasi dan nomor tidak dapat dihubungi.',
    status:'Analisis', createdAt:'2026-07-25T09:22:00+07:00', evidence:[{name:'chat-export.pdf',size:184221,hash:'e59fd2d3a4e0c32ec7d513bea0c9c1a12ec7d55ff61ac9d8aa8ef48d2f71cc26'}],
    timeline:[{at:'2026-07-25T09:22:00+07:00',label:'Laporan dibuat'},{at:'2026-07-25T10:10:00+07:00',label:'Bukti awal diverifikasi'},{at:'2026-07-25T11:05:00+07:00',label:'Masuk tahap analisis publik'}]
  },
  {
    id:'JA-2026-0724-002', reporter:'Unit Pendamping', type:'Impersonasi', channel:'Instagram', loss:0,
    indicator:'@akun_palsu••', chronology:'Akun meniru identitas usaha lokal, menggunakan foto dan logo korban untuk meminta pembayaran kepada pelanggan.',
    status:'Verifikasi', createdAt:'2026-07-24T14:15:00+07:00', evidence:[{name:'screenshot-profile.png',size:92112,hash:'f6a8cc42a97b8a3bda0c914aa97884a50aa67c9b1c5520eeac6db44e7b0473de'}],
    timeline:[{at:'2026-07-24T14:15:00+07:00',label:'Laporan dibuat'},{at:'2026-07-24T15:02:00+07:00',label:'Menunggu verifikasi kepemilikan merek'}]
  },
  {
    id:'JA-2026-0723-003', reporter:'S.P.', type:'Pengambilalihan akun', channel:'Email', loss:0,
    indicator:'alamat email disamarkan', chronology:'Korban menerima notifikasi perubahan kata sandi dan kehilangan akses. Korban telah menghubungi dukungan resmi platform.',
    status:'Baru', createdAt:'2026-07-23T20:44:00+07:00', evidence:[],
    timeline:[{at:'2026-07-23T20:44:00+07:00',label:'Laporan dibuat'}]
  }
];

function loadCases(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || seedCases; }
  catch { return seedCases; }
}
let cases = loadCases();
let selectedId = null;

function saveCases(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(cases)); updateMetrics(); renderHeroCases(); renderCaseList(); }
function esc(v=''){ return String(v).replace(/[&<>'"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':'&quot;'}[c])); }
function money(v){ return new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(v||0)); }
function fmtDate(v){ return new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'}).format(new Date(v)); }
function badge(status){ return `<span class="badge ${status.toLowerCase()}">${esc(status)}</span>`; }
function maskIndicator(value){
  const s = String(value||'').trim(); if(!s) return 'Tidak dicantumkan';
  if(s.length <= 6) return s[0] + '•••' + s.at(-1);
  return s.slice(0,3) + '••••••' + s.slice(-3);
}
function showToast(msg){ const t=document.getElementById('toast'); t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600); }

function updateMetrics(){
  document.getElementById('metricActive').textContent = cases.filter(c=>c.status!=='Selesai').length;
  document.getElementById('metricEvidence').textContent = cases.reduce((n,c)=>n+(c.evidence?.length||0),0);
  document.getElementById('metricReview').textContent = cases.filter(c=>['Baru','Verifikasi'].includes(c.status)).length;
}
function renderHeroCases(){
  document.getElementById('heroCaseStream').innerHTML = cases.slice(0,3).map(c=>`<article class="stream-item"><div class="stream-icon">⌁</div><div class="stream-copy"><strong>${esc(c.type)}</strong><small>${esc(c.id)} • ${esc(c.channel)}</small></div>${badge(c.status)}</article>`).join('');
}
function filteredCases(){
  const q=(document.getElementById('caseSearch')?.value||'').toLowerCase();
  const st=document.getElementById('statusFilter')?.value||'all';
  return cases.filter(c=>(st==='all'||c.status===st)&&[c.id,c.type,c.indicator,c.channel,c.reporter].join(' ').toLowerCase().includes(q));
}
function renderCaseList(){
  const host=document.getElementById('caseList'); if(!host) return;
  const data=filteredCases();
  host.innerHTML=data.length?data.map(c=>`<article class="case-list-item ${c.id===selectedId?'active':''}" data-case-id="${esc(c.id)}"><div class="row"><strong>${esc(c.id)}</strong>${badge(c.status)}</div><p>${esc(c.type)} • ${esc(maskIndicator(c.indicator))}</p><small>${esc(fmtDate(c.createdAt))}</small></article>`).join(''):`<div class="empty-state"><p>Tidak ada laporan yang cocok.</p></div>`;
  host.querySelectorAll('[data-case-id]').forEach(el=>el.addEventListener('click',()=>{selectedId=el.dataset.caseId;renderCaseList();renderCaseDetail();}));
}
function renderCaseDetail(){
  const host=document.getElementById('caseDetail'); const c=cases.find(x=>x.id===selectedId);
  if(!c){ host.innerHTML='<div class="empty-state"><div>⌁</div><h3>Pilih laporan</h3><p>Detail kronologi, bukti, dan timeline akan muncul di sini.</p></div>';return; }
  host.innerHTML=`
    <div class="detail-head"><div><span class="case-number">${esc(c.id)}</span><h3>${esc(c.type)}</h3><small>${esc(c.channel)} • dibuat ${esc(fmtDate(c.createdAt))}</small></div>${badge(c.status)}</div>
    <div class="detail-meta"><div><small>PELAPOR</small><strong>${esc(c.reporter)}</strong></div><div><small>KERUGIAN</small><strong>${esc(money(c.loss))}</strong></div><div><small>INDIKATOR</small><strong>${esc(maskIndicator(c.indicator))}</strong></div><div><small>BUKTI</small><strong>${c.evidence?.length||0} file</strong></div></div>
    <div class="detail-section"><h4>Kronologi</h4><p>${esc(c.chronology)}</p></div>
    <div class="detail-section"><h4>Barang bukti & sidik digital</h4>${(c.evidence?.length?c.evidence.map(e=>`<div class="evidence-item"><span>${esc(e.name)} • ${Math.ceil(e.size/1024)} KB</span><code>${esc(e.hash)}</code></div>`).join(''):'<p>Belum ada barang bukti digital.</p>')}</div>
    <div class="detail-section"><h4>Timeline penanganan</h4><div class="timeline">${c.timeline.map(t=>`<div class="timeline-item"><strong>${esc(t.label)}</strong><small>${esc(fmtDate(t.at))}</small></div>`).join('')}</div></div>
    <div class="detail-section"><h4>Perbarui status</h4><div class="detail-actions"><select id="detailStatus">${['Baru','Verifikasi','Analisis','Eskalasi','Selesai'].map(s=>`<option ${s===c.status?'selected':''}>${s}</option>`).join('')}</select><button class="btn btn-secondary" id="saveStatus">Simpan perubahan</button><button class="btn btn-ghost" id="deleteCase">Hapus lokal</button></div></div>`;
  document.getElementById('saveStatus').onclick=()=>{const next=document.getElementById('detailStatus').value;if(next!==c.status){c.status=next;c.timeline.push({at:new Date().toISOString(),label:`Status diubah menjadi ${next}`});saveCases();renderCaseDetail();showToast('Status laporan diperbarui.');}};
  document.getElementById('deleteCase').onclick=()=>{if(confirm('Hapus laporan ini dari perangkat?')){cases=cases.filter(x=>x.id!==c.id);selectedId=null;saveCases();renderCaseDetail();showToast('Laporan dihapus dari penyimpanan lokal.');}};
}

async function hashFile(file){
  const buffer=await file.arrayBuffer();
  const digest=await crypto.subtle.digest('SHA-256',buffer);
  return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
}

document.getElementById('evidenceInput').addEventListener('change',async e=>{
  const host=document.getElementById('evidenceList'); host.innerHTML='Menghitung sidik digital…'; evidenceHashes.length=0;
  for(const file of [...e.target.files]){
    const hash=await hashFile(file); evidenceHashes.push({name:file.name,size:file.size,type:file.type,hash});
  }
  host.innerHTML=evidenceHashes.map(x=>`<div class="evidence-item"><span>${esc(x.name)} • ${Math.ceil(x.size/1024)} KB</span><code>${esc(x.hash)}</code></div>`).join('');
});

document.getElementById('caseForm').addEventListener('submit',e=>{
  if(e.submitter?.value==='cancel') return;
  e.preventDefault();
  const fd=new FormData(e.currentTarget);
  const now=new Date(); const date=now.toISOString().slice(0,10).replaceAll('-','');
  const id=`JA-${date.slice(0,4)}-${date.slice(4)}-${String(cases.length+1).padStart(3,'0')}`;
  cases.unshift({
    id,reporter:fd.get('reporter'),type:fd.get('type'),channel:fd.get('channel'),loss:Number(fd.get('loss')||0),indicator:fd.get('indicator'),chronology:fd.get('chronology'),status:'Baru',createdAt:now.toISOString(),evidence:[...evidenceHashes],timeline:[{at:now.toISOString(),label:'Laporan dibuat'}]
  });
  saveCases(); evidenceHashes.length=0; document.getElementById('evidenceList').innerHTML=''; e.currentTarget.reset(); document.getElementById('caseModal').close(); showToast(`Laporan ${id} berhasil disimpan.`);
});

function safeQuery(value){return encodeURIComponent(`"${value.trim()}"`)}
document.getElementById('buildOsint').addEventListener('click',()=>{
  const type=document.getElementById('osintType').value; const value=document.getElementById('osintValue').value.trim(); const host=document.getElementById('osintResults');
  if(!value){showToast('Masukkan indikator terlebih dahulu.');return;}
  const q=safeQuery(value); const all=[
    {name:'Google Exact Match',desc:'Pencarian frasa persis pada web publik.',url:`https://www.google.com/search?q=${q}`},
    {name:'Bing Exact Match',desc:'Pembanding hasil dari mesin pencari lain.',url:`https://www.bing.com/search?q=${q}`},
  ];
  if(type==='username') all.push({name:'GitHub Public Profiles',desc:'Mencari penyebutan username pada halaman GitHub publik.',url:`https://www.google.com/search?q=site%3Agithub.com+${q}`},{name:'Social Public Mentions',desc:'Mencari kemunculan username pada halaman sosial yang terindeks.',url:`https://www.google.com/search?q=${q}+%28site%3Ainstagram.com+OR+site%3Atiktok.com+OR+site%3Ax.com%29`});
  if(type==='email') all.push({name:'Public Breach Guidance',desc:'Cari panduan keamanan; jangan mengakses basis data bocor ilegal.',url:`https://www.google.com/search?q=${q}+security+incident`});
  if(type==='domain') all.push({name:'Google Indexed Pages',desc:'Melihat halaman publik yang terindeks dari domain.',url:`https://www.google.com/search?q=site%3A${encodeURIComponent(value.replace(/^https?:\/\//,''))}`},{name:'Internet Archive',desc:'Melihat arsip halaman publik bila tersedia.',url:`https://web.archive.org/web/*/${encodeURIComponent(value)}`});
  if(type==='phone'||type==='account') all.push({name:'Public Mentions Only',desc:'Cari penyebutan indikator pada halaman publik; jangan menyimpulkan identitas tanpa verifikasi.',url:`https://www.google.com/search?q=${q}+penipuan`});
  host.classList.remove('empty');host.innerHTML=all.map(x=>`<div class="osint-link"><div><strong>${esc(x.name)}</strong><small>${esc(x.desc)}</small></div><a href="${x.url}" target="_blank" rel="noopener noreferrer">Buka ↗</a></div>`).join('');
});

function openModal(id){ const d=document.getElementById(id); if(d?.showModal) d.showModal(); if(id==='workspaceModal'){renderCaseList();renderCaseDetail();} }
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openModal(b.dataset.open)));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.close)?.close()));
document.querySelectorAll('.modal').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close();}));

document.getElementById('caseSearch').addEventListener('input',renderCaseList);
document.getElementById('statusFilter').addEventListener('change',renderCaseList);
document.getElementById('exportCases').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(cases,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`jejakaman-cases-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(a.href);showToast('Berkas laporan diekspor.');
});
const menuBtn=document.getElementById('menuBtn'), mobileNav=document.getElementById('mobileNav');
menuBtn.addEventListener('click',()=>{const open=mobileNav.hidden;mobileNav.hidden=!open;menuBtn.setAttribute('aria-expanded',String(open));});
mobileNav.querySelectorAll('a,button').forEach(x=>x.addEventListener('click',()=>{mobileNav.hidden=true;menuBtn.setAttribute('aria-expanded','false');}));

updateMetrics();renderHeroCases();
