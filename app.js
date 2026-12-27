const $=i=>document.getElementById(i),S={u:'',l:'',y:'',w:'',j:''},N=n=>n.toLocaleString('id-ID');
const money=v=>v>=1e6?N(+(v/1e6).toFixed(2))+' T':v>=1e3?N(+(v/1e3).toFixed(1))+' M':N(v)+' Jt';
const catLabel=u=>u==='Belanja Daerah'?'Pengeluaran Daerah':u==='Pendapatan Daerah'?'Pendapatan Daerah':'Pembiayaan Daerah';
const opts=(id,all,a)=>{const s=$(id);s.add(new Option(all,''));a.forEach(([t,v])=>s.add(new Option(t,v)))};
opts('u','Semua kategori',D.U.map((t,i)=>[catLabel(t),i]));
opts('y','Semua tahun',[2024,2025,2026].map(t=>[t,t]));
opts('w','Semua wilayah',D.W.map((t,i)=>[t,i]));
opts('j','Semua jenis',D.J.map((t,i)=>[t,i]));

const ok=(r,skip)=>(S.u===''||D.JU[r[1]]==S.u)&&(!S.l||D.W[r[0]].startsWith(S.l))&&(skip=='y'||S.y===''||r[2]==S.y)&&(skip=='w'||S.w===''||r[0]==S.w)&&(skip=='j'||S.j===''||r[1]==S.j);

const P=[
  ['Beranda','','',''],
  ['Anggaran per tahun','y',2,3,'Ringkasan nilai anggaran daerah per tahun (2024–2026)'],
  ['Jumlah data per tahun','y',2,4,'Ringkasan jumlah record data per tahun (2024–2026)'],
  ['Anggaran berdasarkan jenis','j',1,3,'Distribusi anggaran menurut kategori standar jenis'],
  ['Jumlah data berdasarkan jenis','j',1,4,'Frekuensi pencatatan data menurut kategori jenis anggaran'],
  ['Peringkat anggaran berdasarkan wilayah','w',0,3,'Peringkat daerah & peta provinsi berdasarkan nilai anggaran'],
  ['Jumlah data berdasarkan wilayah','w',0,4,'Kelengkapan jumlah record data per wilayah']
];

let page=0,sort=null,curPg=1;
const PAGE_SIZE=10;
const label=(key,k)=>key=='y'?String(k):key=='j'?D.J[k]:D.W[k];
const toggle=(key,k)=>{S[key]=S[key]!==''&&S[key]==k?'':String(k);curPg=1;draw()};

function group(key,col,val){
  const m=new Map;
  D.R.forEach(r=>{
    if(!ok(r,key))return;
    const a=m.get(r[col])||[0,0,0,0];
    a[r[2]-2024]+=r[val];
    a[3]+=r[val];
    m.set(r[col],a);
  });
  return [...m];
}

function chart(id,key,col,val,lim){
  let a=group(key,col,val);
  if(key!='y')a.sort((p,q)=>q[1][3]-p[1][3]);else a.sort();
  a=a.slice(0,lim);
  const box=$(id),max=Math.max(1,...a.map(p=>Math.abs(p[1][3])));
  const isHnw=(id==='hnw'||(id==='pc'&&page===6));
  box.classList.toggle('is-hnw',id==='pc'&&page===6);
  box.textContent=a.length?'':'Tidak ada data. Tekan “Atur ulang”.';
  a.forEach(([k,v],idx)=>{
    const b=document.createElement('button'),f=val==3?money(v[3]):N(v[3]);
    b.className='r'+(S[key]!==''&&S[key]==k?' on':'');
    b.title=label(key,k)+': '+f;
    if(isHnw){
      b.innerHTML=`<b class="rk">${idx+1}</b><span></span><div class="bar-track"><i style="width:${Math.abs(v[3])/max*100}%"></i></div><em>${f}</em>`;
      b.children[1].textContent=label(key,k);
    }else{
      b.innerHTML=`<span></span><div><i style="width:${Math.abs(v[3])/max*100}%"></i></div><em>${f}</em>`;
      b.firstChild.textContent=label(key,k);
    }
    b.onclick=()=>toggle(key,k);
    box.append(b);
  });
}

function renderPagination(totalItems){
  const pgBar=$('pg-bar');
  pgBar.innerHTML='';
  if(totalItems<=PAGE_SIZE)return;
  const totalPages=Math.ceil(totalItems/PAGE_SIZE);
  if(curPg>totalPages)curPg=1;

  const box=document.createElement('div');
  box.className='pg-box';

  const prev=document.createElement('button');
  prev.type='button';
  prev.className='pg-nav';
  prev.textContent='‹';
  prev.title='Sebelumnya';
  prev.disabled=curPg<=1;
  prev.onclick=()=>{if(curPg>1){curPg--;table()}};

  const scroll=document.createElement('div');
  scroll.className='pg-scroll';

  for(let i=1;i<=totalPages;i++){
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='pg-btn'+(i===curPg?' active':'');
    btn.textContent=String(i);
    btn.title=`Halaman ${i} (baris ${(i-1)*PAGE_SIZE+1}–${Math.min(i*PAGE_SIZE,totalItems)})`;
    btn.onclick=()=>{curPg=i;table()};
    scroll.append(btn);
  }

  const next=document.createElement('button');
  next.type='button';
  next.className='pg-nav';
  next.textContent='›';
  next.title='Berikutnya';
  next.disabled=curPg>=totalPages;
  next.onclick=()=>{if(curPg<totalPages){curPg++;table()}};

  box.append(prev,scroll,next);
  pgBar.append(box);
  const activeBtn=scroll.querySelector('.pg-btn.active');
  if(activeBtn)activeBtn.scrollIntoView({block:'nearest',inline:'center'});
}

function table(){
  const[title,key,col,val]=P[page],q=$('q').value.toLowerCase(),f=val==3?money:N;
  const years=key=='y'||S.y!==''?[]:[0,1,2];
  $('q').hidden=key=='y';
  if(page===3)$('q').placeholder='Cari jenis anggaran...';
  else if(page===4)$('q').placeholder='Cari jenis...';
  else if(page===5||page===6)$('q').placeholder='Cari wilayah...';
  else $('q').placeholder='Cari...';

  let a=group(key,col,val).filter(p=>label(key,p[0]).toLowerCase().includes(q));
  const s=sort||{i:key=='y'?-1:3,d:key=='y'?1:-1};
  a.sort((p,r)=>s.d*(s.i<0?label(key,p[0]).localeCompare(label(key,r[0])):p[1][s.i]-r[1][s.i]));

  const paged=(key==='y')?a:a.slice((curPg-1)*PAGE_SIZE,curPg*PAGE_SIZE);
  if(key==='y')$('pg-bar').innerHTML='';
  else renderPagination(a.length);

  const cols=[...years,3],t=$('t');
  t.innerHTML='<thead><tr>'+[-1,...cols].map(i=>{
    const txt=i<0?(key=='y'?'Tahun':key=='j'?'Jenis anggaran':'Wilayah'):i==3?(val==3?'Total anggaran':'Jumlah data'):2024+i;
    const isSorted=s.i===i;
    const arrow=isSorted?(s.d>0?' ▲':' ▼'):'';
    return `<th tabindex="0" class="${i===3?'col-total':''}${isSorted?' sorted':''}" data-i="${i}">${txt}${arrow}</th>`;
  }).join('')+'</tr></thead><tbody>'+paged.map(([k,v])=>`<tr data-k="${k}" class="${S[key]!==''&&S[key]==k?'on':''}" tabindex="0"><td>${label(key,k)}</td>${cols.map(i=>i===3?`<td class="col-total"><span class="total-pill">${f(v[i])}</span></td>`:`<td>${f(v[i])}</td>`).join('')}</tr>`).join('')+'</tbody>';
  t.querySelectorAll('th').forEach(h=>h.onclick=()=>{const i=+h.dataset.i;sort={i,d:s.i==i?-s.d:-1};curPg=1;table()});
  t.querySelectorAll('tbody tr').forEach(r=>r.onclick=()=>toggle(key,r.dataset.k));
}

let me={n:'Mande',r:'Administrator'};
try{me=Object.assign(me,JSON.parse(localStorage.getItem('admin')))}catch(e){}
function showMe(){
  const hdr=$('hdr-greeting');
  if(page===0){
    hdr.classList.remove('subpage');
    $('hdr-title').textContent='Halo, '+me.n+'!';
    $('hdr-sub').textContent='Pantau data APBD daerah tahun 2024–2026';
  }else{
    hdr.classList.add('subpage');
    $('hdr-title').textContent=P[page][0];
    $('hdr-sub').textContent=P[page][4]||'Analisis data APBD 2024–2026';
  }
  const a=document.querySelector('.admin');
  a.querySelector('b').textContent=me.n.charAt(0).toUpperCase();
  const d=a.querySelector('div'),s=document.createElement('small');
  s.textContent=me.r;
  d.replaceChildren(me.n,document.createElement('br'),s);
}

function draw(){
  for(const i in S)$(i).value=S[i];
  [...$('nav').querySelectorAll('button')].forEach((b,i)=>i==page?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('home').hidden=page>0;
  $('page').hidden=!page;
  showMe();

  if(page){
    const[title,key,col,val]=P[page];
    $('pt').textContent=title+(key=='y'?'':' (10 teratas)');
    chart('pc',key,col,val,10);
    table();
    return;
  }

  let t=0,n=0,w=new Set,j=new Set;
  D.R.forEach(r=>{if(ok(r)){t+=r[3];n+=r[4];w.add(r[0]);j.add(r[1])}});
  $('k').innerHTML=[['Total data',N(n)],['Wilayah',N(w.size)],['Jenis anggaran',j.size],['Total anggaran','Rp '+money(t)]].map(a=>`<div>${a[0]}<strong>${a[1]}</strong></div>`).join('');
  chart('hy','y',2,3,3);
  chart('hw','w',0,3,1e4);
  chart('hj','j',1,3,1e4);

  let inc=0,out=0,fin=0;
  D.R.forEach(r=>{
    if((!S.l||D.W[r[0]].startsWith(S.l))&&(S.y===''||r[2]==S.y)&&(S.w===''||r[0]==S.w)){
      const u=D.U[D.JU[r[1]]];
      if(u.startsWith('Pendapatan'))inc+=r[3];
      else if(u.startsWith('Belanja'))out+=r[3];
      else fin+=r[3];
    }
  });
  const pcRaw=inc?out/inc*100:0;
  const pc=Math.min(100,pcRaw);
  $('ga').innerHTML=`
    <svg class="gauge" viewBox="0 0 120 70">
      <g fill="none" stroke-width="14">
        <path d="M10 62A50 50 0 0 1 110 62" stroke="var(--tan)"/>
        <path d="M10 62A50 50 0 0 1 110 62" stroke="var(--red)" pathLength="100" stroke-dasharray="${pc} 100"/>
      </g>
      <text x="60" y="62" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor">${N(+pc.toFixed(1))}%</text>
    </svg>
    <div class="ga-breakdown">
      <div class="ga-row"><span>Pemasukan (Pendapatan)</span><strong>Rp ${money(inc)}</strong></div>
      <div class="ga-row"><span>Pengeluaran (Belanja)</span><strong>Rp ${money(out)}</strong></div>
      <div class="ga-row"><span>Pembiayaan Daerah</span><strong>Rp ${money(fin)}</strong></div>
    </div>`;
}

P.forEach((p,i)=>{
  const b=document.createElement('button');
  b.textContent=p[0];
  b.onclick=()=>{page=i;sort=null;curPg=1;$('q').value='';draw()};
  $('nav').append(b);
});
$('nav').insertAdjacentHTML('afterbegin','<div class="logo"><svg width="40" height="44" viewBox="0 0 48 52" role="img" aria-label="Logo APBD"><path d="M24 1 46 9v18c0 12-10 20-22 24C12 47 2 39 2 27V9Z" fill="#d9c6b2"/><path d="M24 6 41 12v15c0 9-7 15-17 19C14 42 7 36 7 27V12Z" fill="#8b0000"/><path d="M13 29h5v-7h-5zm8.5 0h5V17h-5zM30 29h5V13h-5z" fill="#fff"/><text x="24" y="39" text-anchor="middle" font-size="9" font-weight="800" fill="#d9c6b2">APBD</text></svg>IntipAnggaran</div>');

$('q').oninput=()=>{curPg=1;table()};
for(const i in S)$(i).onchange=e=>{S[i]=e.target.value;curPg=1;draw()};
$('x').onclick=()=>{for(const i in S)S[i]='';curPg=1;draw()};

document.body.insertAdjacentHTML('beforeend','<dialog id="set"><h2>Pengaturan akun</h2><label>Nama admin<input id="an" maxlength="30"></label><label>Jabatan<input id="ar" maxlength="30"></label><button id="save">Simpan</button><button id="cancel">Batal</button></dialog><div class="out" id="out" hidden><div class="land"><header><strong>IntipAnggaran</strong><button id="in">Masuk admin</button></header><h1>Intip ke mana anggaran daerah mengalir</h1><p>Sistem monitoring APBD 2024–2026 untuk melihat anggaran dan jumlah data per tahun, per jenis, dan per wilayah.</p><ul><li><b>3</b>tahun anggaran</li><li><b>38</b>provinsi di peta</li><li><b>547</b>wilayah</li><li><b>39</b>jenis anggaran</li><li><b>34.260</b>data</li></ul></div></div>');

const bot=document.createElement('div');bot.className='bot';$('nav').append(bot);
const openSet=()=>{$('an').value=me.n;$('ar').value=me.r;$('set').showModal()};
for(const [t,fn] of [['Pengaturan akun',openSet],['Keluar',()=>{document.querySelector('.app').hidden=true;document.querySelector('.app').style.display='none';$('out').hidden=false}]]){
  const b=document.createElement('button');b.textContent=t;b.onclick=fn;bot.append(b);
}
$('save').onclick=()=>{me={n:$('an').value.trim()||me.n,r:$('ar').value.trim()||me.r};try{localStorage.setItem('admin',JSON.stringify(me))}catch(e){}showMe();$('set').close()};
$('cancel').onclick=()=>$('set').close();
$('in').onclick=()=>{$('out').hidden=true;const a=document.querySelector('.app');a.hidden=false;a.style.display=''};

const grid=document.querySelector('#home .g'),gaugeBox=$('ga').parentNode,topW=$('hw').parentNode;
grid.children[0].insertAdjacentHTML('afterend','<section><h2>Komposisi APBD</h2><div id="dn"></div></section>');
grid.insertBefore(topW,gaugeBox);

function extra(){
  if(page)return;
  for(const [id,val] of [['hy',3],['hny',4]]){
    const ys=group('y',2,val).sort((a,b)=>a[0]-b[0]),mx=Math.max(1,...ys.map(a=>a[1][3])),box=$(id);
    box.className='cols';box.textContent='';
    ys.forEach(([y,v])=>{
      const b=document.createElement('button');
      b.className=S.y==y?'on':'';
      b.innerHTML='<strong>'+(val==3?money:N)(v[3])+'</strong><i style="height:'+v[3]/mx*75+'%"></i>'+y;
      b.onclick=()=>toggle('y',y);
      box.append(b);
    });
  }
  chart('hnj','j',1,4,1e4);
  chart('hnw','w',0,4,1e4);

  const keep=S.u;S.u='';
  const sum=D.U.map(()=>0);
  D.R.forEach(r=>{if(ok(r))sum[D.JU[r[1]]]+=r[3]});
  S.u=keep;

  const all=sum.reduce((a,b)=>a+b,0)||1,C=['#b22234','#a0522d','#e8b48f'];
  let at=0;
  const stops=sum.map((v,i)=>{const from=at;at+=v/all*100;return C[i]+' '+from+'% '+at+'%'});
  const dn=$('dn');
  dn.innerHTML='<div class="donut" style="background:conic-gradient('+stops.join(',')+')"></div>';
  sum.forEach((v,i)=>{
    const b=document.createElement('button');
    b.className='lg'+(keep!==''&&keep==i?' on':'');
    b.innerHTML='<span style="color:'+C[i]+'">● <span style="color:var(--ink)">'+catLabel(D.U[i])+'</span></span><span>'+N(+(v/all*100).toFixed(1))+'%</span>';
    b.onclick=()=>toggle('u',i);
    dn.append(b);
  });

  [...$('k').children].forEach((c,i)=>c.insertAdjacentHTML('afterbegin','<em><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="'+[IC[4],IC[6],IC[3],IC[1]][i]+'"/></svg></em>'));
}

const base=draw;draw=function(){base();extra()};
const sec=id=>$(id).parentNode,add=(t,id)=>{const s=document.createElement('section');s.innerHTML='<h2>'+t+'</h2><div id="'+id+'"></div>';return s};
sec('hj').querySelector('h2').textContent='Anggaran berdasarkan jenis';
sec('hw').querySelector('h2').textContent='Peringkat anggaran berdasarkan wilayah';
grid.append(sec('hy'),add('Jumlah data per tahun','hny'),sec('hj'),add('Jumlah data berdasarkan jenis','hnj'),sec('hw'),add('Jumlah data berdasarkan wilayah','hnw'),sec('dn'),sec('ga'));

const IC=['M3 11l9-8 9 8M5 10v10h14V10','M3 17l6-6 4 4 8-8M15 7h6v6','M4 5h16v15H4zM4 10h16M8 3v4M16 3v4','M12 3a9 9 0 1 0 9 9h-9zM16 3.5a9 9 0 0 1 4.5 4.5h-4.5z','M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1','M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5','M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6','M10 4H4v16h6M15 8l4 4-4 4M19 12H9'];
$('nav').querySelectorAll('button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:10px"><path d="'+IC[i]+'"/></svg>'));

const hnwSec=sec('hnw');
grid.append(sec('hy'),sec('hny'),sec('hj'),sec('hnj'),sec('hw'),sec('dn'),hnwSec,sec('ga'));
for(const [id,n] of [['hy',4],['hny',2],['hj',3],['hnj',3],['hw',4],['dn',2],['hnw',4],['ga',2]])sec(id).className='s'+n;

const ms=document.createElement('section');
ms.className='s6';
ms.innerHTML='<h2>Peta anggaran berdasarkan provinsi</h2><div id="map"></div><div id="mi" class="mu"></div>';
grid.insertBefore(ms,sec('hw'));

let prov=0;
const pname=c=>D.W[PC.findIndex((p,i)=>p==c&&D.W[i].startsWith('Provinsi'))].slice(9);
function peta(){
  const tot={},top={};
  D.R.forEach(r=>{if(!ok(r,'w'))return;const c=PC[r[0]];tot[c]=(tot[c]||0)+r[3];(top[c]=top[c]||{})[r[0]]=(top[c][r[0]]||0)+r[3]});
  const rank=Object.keys(MP).sort((a,b)=>(tot[a]||0)-(tot[b]||0)),C=['#f8ddd3','#eeb4a6','#dc7f77','#b22234','#750010'];
  $('map').innerHTML='<svg viewBox="0 0 1000 375" width="100%">'+rank.map((c,i)=>'<path tabindex="0" data-c="'+c+'" d="'+MP[c]+'" fill="'+C[Math.min(4,Math.floor(i/rank.length*5))]+'"'+(prov==c?' stroke="var(--ink)" stroke-width="2"':'')+'><title>'+pname(c)+': Rp '+money(tot[c]||0)+'</title></path>').join('')+'</svg>';
  $('map').querySelectorAll('path').forEach(p=>{p.onclick=p.onfocus=null;p.onclick=()=>{prov=p.dataset.c;peta()};p.onkeydown=e=>{if(e.key=='Enter')p.onclick()}});
  $('mi').innerHTML=prov?'<h2>'+pname(prov)+': Rp '+money(tot[prov]||0)+'</h2>Termasuk kabupaten dan kota. Lima terbesar:<br>'+Object.entries(top[prov]||{}).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([w,v])=>D.W[w]+' (Rp '+money(v)+')').join('<br>'):'Klik provinsi untuk melihat rinciannya.';
}
const base3=draw;draw=function(){base3();if(!page)peta()};

const order=[...grid.children],base4=draw;
draw=function(){
  const p=page;grid.append(...order);page=0;base4();page=p;
  $('nav').querySelectorAll('button').forEach((b,i)=>i==p?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('home').hidden=p>0;$('page').hidden=!p;
  const tb=$('t').closest('section');$('pc').parentNode.hidden=true;
  [...$('page').children].forEach(c=>{if(order.includes(c))grid.append(c)});
  if(p){
    const ids=[['hy'],['hny'],['hj'],['hnj'],['map','hw'],['hnw']][p-1];
    ids.forEach(id=>$('page').insertBefore(sec(id),tb));
    table();
  }
};

{
  const land=document.querySelector('.land'),lg=$('nav').querySelector('.logo svg'),brand=land.querySelector('strong');
  brand.prepend(lg.cloneNode(true));
  const hero=document.createElement('div'),txt=document.createElement('div'),art=document.createElement('div');
  hero.className='hero';art.className='art';
  txt.append(land.querySelector('h1'),land.querySelector('p'));
  hero.append(txt,art);land.querySelector('ul').before(hero);
  const t=[0,0,0];D.R.forEach(r=>t[r[2]-2024]+=r[3]);const m=Math.max(...t);
  art.innerHTML='<div class="orb"></div><div class="glass">'+t.map((v,i)=>'<div><small>Rp '+money(v)+'</small><i style="height:'+v/m*90+'px"></i>'+(2024+i)+'</div>').join('')+'</div>';
  const big=lg.cloneNode(true);big.setAttribute('width','180');big.setAttribute('height','196');art.firstChild.append(big);
  const go=$('in');txt.append(go);
  go.innerHTML='<span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6"/></svg></span>Masuk sebagai admin';
}

$('nav').querySelectorAll('button').forEach(b=>b.title=b.textContent);
{
  // Filter visibility per page: page 1 & 2 ('Anggaran per tahun' & 'Jumlah data per tahun') ONLY show 'u' (3 categories)!
  const F=['ulywj','u','u','yu','yu','yul','yl'],base6=draw;
  draw=function(){
    base6();
    for(const k of 'ulywj')$(k).hidden=!F[page].includes(k);
    $('x').parentNode.classList.toggle('few',page>0);
  };
  $('nav').addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b&&!b.closest('.bot'))for(const k in S)S[k]='';
  },true);
}
draw();
