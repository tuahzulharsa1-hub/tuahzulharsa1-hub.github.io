const KEY="kontrol-proyek-v1";
const DEF={name:"",proyek:"",lokasi:"",inst:"PEMERINTAH KOTA DUMAI",dinas:"DINAS PEKERJAAN UMUM",dana:"APBD",pelaksana:"",konsultan:"",start:"",weeks:12,
sign:[{role:"Pejabat Pembuat Komitmen (PPK)",org:"",nama:"",jab:"NIP."},{role:"Pejabat Pelaksana Teknis Kegiatan",org:"",nama:"",jab:"NIP."},{role:"Konsultan Pengawas",org:"",nama:"",jab:"Inspector"},{role:"Kontraktor Pelaksana",org:"",nama:"",jab:"Pelaksana Lapangan"}],
items:[{id:1,name:"Galian tanah",unit:"m3",vol:120,price:45000},{id:2,name:"Urugan pasir bawah",unit:"m3",vol:12,price:280000},{id:3,name:"Pasangan batu 1:4",unit:"m3",vol:70,price:1150000},{id:4,name:"Plesteran 1:3",unit:"m2",vol:300,price:65000},{id:5,name:"Beton penutup K-225",unit:"m3",vol:10,price:1900000}],logs:[],days:{},nid:10};
let S=load(),tab="item",rt="harian",rd=today(),pdate=today();
function load(){const d=JSON.parse(JSON.stringify(DEF));try{const r=localStorage.getItem(KEY);if(r)Object.assign(d,JSON.parse(r))}catch(e){}if(!d.days)d.days={};if(!d.ks)d.ks={saved:[],pm:{}};return d}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function $(s){return document.querySelector(s)}
function today(){return fmtD(new Date())}
function fmtD(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function pd(s){const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)}
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const addM=(d,n)=>new Date(d.getFullYear(),d.getMonth()+n,d.getDate());
const idn=s=>pd(s).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"});
const hari=s=>pd(s).toLocaleDateString("id-ID",{weekday:"long"});
const N=(x,d=2)=>(+x||0).toLocaleString("id-ID",{maximumFractionDigits:d});
const Rp=x=>"Rp"+N(x,0);
const E=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const tabs={item:"Item & Data",mat:"Saluran",kalk:"Kalkulator",prog:"Catatan Harian",kurva:"Kurva S",lap:"Laporan"};
function go(t){tab=t;render()}
function render(){
$("#nav").innerHTML=Object.entries(tabs).map(([k,v])=>`<button class="${k==tab?"on":""}" onclick="go('${k}')">${v}</button>`).join("");
$("#v").innerHTML={item:vItem,mat:vMat,kalk:vKalk,prog:vProg,kurva:vKurva,lap:vLap}[tab]();
if(tab=="mat")calcMat();if(tab=="kalk"&&ksSub=="hitung"&&ksCur)ksUpd()}
const total=()=>S.items.reduce((a,i)=>a+i.vol*i.price,0);
function setP(p,v){const k=p.split(".");let o=S;for(let i=0;i<k.length-1;i++)o=o[k[i]];o[k[k.length-1]]=v;save()}
function fld(l,p,t="text"){let o=S;p.split(".").forEach(x=>o=o[x]);return `<div><label>${l}</label><input type="${t}" value="${E(o)}" onchange="setP('${p}',${t=="number"?"+this.value":"this.value"})"></div>`}
function pr(o){let s=document.getElementById("pg");if(!s){s=document.createElement("style");s.id="pg";document.head.appendChild(s)}s.textContent="@page{size:A4 "+o+";margin:10mm}";window.print()}

/* ITEM & DATA */
function vItem(){
const sg=S.sign.map((s,i)=>`<div class="card"><b>${E(s.role)}</b><div class="g" style="margin-top:6px">${fld("Instansi/perusahaan","sign."+i+".org")}${fld("Nama","sign."+i+".nama")}${fld("NIP / jabatan","sign."+i+".jab")}</div></div>`).join("");
return `<div class="card"><b>Data proyek</b><div class="g" style="margin-top:8px">${fld("Nama pekerjaan/paket","name")}${fld("Proyek/program","proyek")}${fld("Lokasi","lokasi")}${fld("Pemerintah","inst")}${fld("Dinas","dinas")}${fld("Sumber dana","dana")}${fld("Kontraktor pelaksana","pelaksana")}${fld("Konsultan pengawas","konsultan")}${fld("Tanggal mulai","start","date")}${fld("Durasi (minggu)","weeks","number")}</div></div>
<div class="card sc"><table><tr><th>Uraian</th><th>Sat.</th><th class="n">Volume</th><th class="n">Harga sat. (Rp)</th><th class="n">Bobot</th><th></th></tr>
${S.items.map(i=>`<tr><td><input style="min-width:150px" value="${E(i.name)}" onchange="upd(${i.id},'name',this.value)"></td>
<td><input style="width:60px" value="${E(i.unit)}" onchange="upd(${i.id},'unit',this.value)"></td>
<td><input style="width:80px" type="number" step="any" value="${i.vol}" onchange="upd(${i.id},'vol',+this.value)"></td>
<td><input style="width:110px" type="number" step="any" value="${i.price}" onchange="upd(${i.id},'price',+this.value)"></td>
<td class="n">${N(total()?i.vol*i.price/total()*100:0)}%</td><td><button class="x" onclick="del(${i.id})">✕</button></td></tr>`).join("")}
<tr><th colspan="4">Total nilai pekerjaan</th><th class="n" colspan="2">${Rp(total())}</th></tr></table></div>
<button class="b" onclick="addItem()">+ Tambah item</button>
<p class="note">Isi volume dan harga satuan sesuai RAB atau kontrak. Angka awal hanya contoh. Tanggal mulai dan durasi dipakai untuk Minggu ke, Bulan ke, dan Kurva S.</p>
<h2>Penandatangan</h2>${sg}`}
function upd(id,k,v){S.items.find(i=>i.id==id)[k]=v;save();render()}
function del(id){if(S.items.length<2)return;S.items=S.items.filter(i=>i.id!=id);S.logs=S.logs.filter(l=>l.itemId!=id);save();render()}
function addItem(){S.items.push({id:S.nid++,name:"Item baru",unit:"m3",vol:0,price:0});save();render()}

/* MATERIAL */
const K={batu:1.2,semen:163,pasir:0.52,psemen:7.776,ppasir:0.023};
function vMat(){
const f=(id,l,v,s="0.01")=>`<div><label>${l}</label><input id="${id}" type="number" step="${s}" value="${v}" oninput="calcMat()"></div>`;
return `<div class="card"><b>Saluran drainase pasangan batu</b><div class="note" style="margin-bottom:8px">Dimensi dalam meter.</div>
<div class="g">${f("L","Panjang (m)",100,"1")}${f("B","Lebar dalam",0.5)}${f("H","Tinggi dalam",0.6)}${f("T","Tebal dinding",0.2)}${f("TL","Tebal lantai",0.15)}${f("W","Cadangan susut (%)",5,"1")}</div></div>
<div class="card"><b>Koefisien per satuan</b><div class="note" style="margin-bottom:8px">Pasangan batu 1:4 per m3, plesteran 1:3 tebal 15 mm per m2. Ubah sesuai analisa harga satuan proyek.</div>
<div class="g">${f("kb","Batu (m3)",K.batu)}${f("ks","Semen (kg)",K.semen)}${f("kp","Pasir (m3)",K.pasir,"0.001")}${f("ps","Plester: semen (kg)",K.psemen,"0.001")}${f("pp","Plester: pasir (m3)",K.ppasir,"0.001")}</div></div>
<div id="mr"></div>`}
function calcMat(){
const g=i=>+document.getElementById(i).value||0;
const L=g("L"),B=g("B"),H=g("H"),T=g("T"),TL=g("TL"),w=1+g("W")/100;
const dinding=2*T*H*L,lantai=(B+2*T)*TL*L,pas=dinding+lantai;
const galian=L*(B+2*T+0.2)*(H+TL+0.1),urug=L*(B+2*T)*0.05,pl=L*(B+2*H);
const rows=[["Galian tanah",galian,"m3"],["Urugan pasir bawah",urug,"m3"],["Pasangan batu",pas,"m3"],["Plesteran dalam",pl,"m2"]];
const batu=pas*g("kb")*w,semen=(pas*g("ks")+pl*g("ps"))*w,pasir=(pas*g("kp")+pl*g("pp")+urug)*w;
$("#mr").innerHTML=`<h2>Volume pekerjaan</h2><div class="card sc"><table>${rows.map(r=>`<tr><td>${r[0]}</td><td class="n"><b>${N(r[1])}</b></td><td>${r[2]}</td></tr>`).join("")}</table></div>
<h2>Kebutuhan material</h2><div class="k"><div><b>${N(batu)} m3</b><span>Batu kali</span></div><div><b>${N(semen)} kg</b><span>Semen (${N(semen/50,1)} sak 50 kg)</span></div><div><b>${N(pasir)} m3</b><span>Pasir</span></div></div>
<p class="note">Salin volume ke tab Item Pekerjaan bila ingin dipakai sebagai volume kontrak.</p>`}

const KSEM={"K-225":[371,698,1047],"K-175":[326,760,1029],"K-250":[384,692,1039],"K-300":[413,681,1021]};
const KPL={"1:3":[7.776,.023],"1:4":[6.24,.024],"1:5":[5.184,.026]};
const KCALC=[
{id:"beton",nama:"Beton",ket:"Volume dan material beton",
f:[["p","Panjang (m)",1],["l","Lebar (m)",.3],["t","Tinggi/tebal (m)",.4],["n","Jumlah elemen",1],["mutu","Mutu beton",["K-225","K-175","K-250","K-300"]],["w","Cadangan susut (%)",5]],
run:v=>{const q=v.p*v.l*v.t*v.n,k=1+v.w/100,c=KSEM[v.mutu],s=q*c[0]*k,ps=q*c[1]*k,kr=q*c[2]*k;
return{r:[["Volume beton",q,"m3"],["Semen",s,"kg"],["Semen sak 40 kg",Math.ceil(s/40),"sak"],["Pasir",ps,"kg"],["Pasir (1.400 kg/m3)",ps/1400,"m3"],["Kerikil",kr,"kg"],["Kerikil (1.350 kg/m3)",kr/1350,"m3"],["Air",q*215*k,"liter"]],
v:[{n:"Beton "+v.mutu,u:"m3",q}],m:[{n:"Semen",u:"kg",q:s},{n:"Pasir",u:"m3",q:ps/1400},{n:"Kerikil",u:"m3",q:kr/1350}],
rumus:"Volume = p x l x t x jumlah. Material = volume x koefisien per m3 x (1 + cadangan). Koefisien acuan umum untuk mutu terpilih; cocokkan dengan AHSP daerah Anda."}}},
{id:"besi",nama:"Besi tulangan",ket:"Berat dan jumlah batang",
f:[["d","Diameter (mm)",12],["n","Jumlah potongan",10],["L","Panjang tiap potongan (m)",6],["w","Cadangan sambungan/susut (%)",10]],
run:v=>{const m=.006165*v.d*v.d,kg=m*v.L*v.n*(1+v.w/100),b=Math.ceil(v.L*v.n*(1+v.w/100)/12);
return{r:[["Berat per meter",m,"kg/m"],["Berat besi",kg,"kg"],["Batang 12 m",b,"batang"]],v:[{n:"Besi D"+v.d,u:"kg",q:kg}],m:[{n:"Besi D"+v.d+" (batang 12 m)",u:"batang",q:b}],
rumus:"Berat per meter = 0,006165 x d^2 (d dalam mm). Jumlah batang = panjang total x (1 + cadangan) / 12 m."}}},
{id:"bata",nama:"Dinding bata",ket:"Bata, semen, dan pasir pasangan",
f:[["p","Panjang dinding (m)",10],["t","Tinggi dinding (m)",3],["b","Luas bukaan pintu/jendela (m2)",3],["kb","Bata per m2",70],["ks","Semen per m2 (kg)",11.5],["kp","Pasir per m2 (m3)",.043]],
run:v=>{const a=Math.max(0,v.p*v.t-v.b);return{r:[["Luas pasangan",a,"m2"],["Bata",Math.ceil(a*v.kb),"buah"],["Semen",a*v.ks,"kg"],["Pasir",a*v.kp,"m3"]],
v:[{n:"Pasangan bata",u:"m2",q:a}],m:[{n:"Bata",u:"buah",q:Math.ceil(a*v.kb)},{n:"Semen",u:"kg",q:a*v.ks},{n:"Pasir",u:"m3",q:a*v.kp}],
rumus:"Luas = p x t - bukaan. Material = luas x koefisien per m2. Koefisien awal untuk pasangan 1/2 bata; ubah sesuai AHSP."}}},
{id:"plester",nama:"Plesteran",ket:"Semen dan pasir plesteran",
f:[["a","Luas bidang (m2)",50],["t","Tebal (mm)",15],["m","Campuran",["1:4","1:3","1:5"]]],
run:v=>{const c=KPL[v.m],k=v.t/15,s=v.a*c[0]*k,p=v.a*c[1]*k;return{r:[["Semen",s,"kg"],["Semen sak 40 kg",Math.ceil(s/40),"sak"],["Pasir",p,"m3"]],
v:[{n:"Plesteran "+v.m,u:"m2",q:v.a}],m:[{n:"Semen",u:"kg",q:s},{n:"Pasir",u:"m3",q:p}],
rumus:"Koefisien acuan per m2 untuk tebal 15 mm, diskalakan linear terhadap tebal. Cocokkan dengan AHSP."}}},
{id:"galian",nama:"Galian tanah",ket:"Volume galian, tanah lepas, rit truk",
f:[["p","Panjang (m)",10],["l","Lebar (m)",1],["d","Kedalaman (m)",1],["fk","Faktor kembang tanah",1.2],["kt","Kapasitas truk (m3)",4]],
run:v=>{const q=v.p*v.l*v.d,lp=q*v.fk;return{r:[["Volume galian (padat)",q,"m3"],["Volume tanah lepas",lp,"m3"],["Rit truk",Math.ceil(lp/(v.kt||1)),"rit"]],
v:[{n:"Galian tanah",u:"m3",q}],m:[],rumus:"Volume = p x l x kedalaman. Tanah lepas = volume x faktor kembang. Rit = tanah lepas / kapasitas truk."}}},
{id:"keramik",nama:"Keramik lantai",ket:"Jumlah keramik dan dus",
f:[["p","Panjang ruang (m)",4],["l","Lebar ruang (m)",3],["uk","Ukuran keramik (cm)",["40","30","50","60","80"]],["isi","Isi per dus (buah)",4],["w","Cadangan potong (%)",10]],
run:v=>{const a=v.p*v.l,u=+v.uk/100,b=Math.ceil(a*(1+v.w/100)/(u*u)),d=Math.ceil(b/(v.isi||1));return{r:[["Luas lantai",a,"m2"],["Keramik",b,"buah"],["Dus",d,"dus"]],
v:[{n:"Pasang keramik "+v.uk+"x"+v.uk,u:"m2",q:a}],m:[{n:"Keramik "+v.uk+"x"+v.uk,u:"dus",q:d}],rumus:"Jumlah = luas x (1 + cadangan) / luas satu keramik. Dus = jumlah / isi per dus."}}},
{id:"cat",nama:"Cat dinding",ket:"Kebutuhan cat dan kaleng",
f:[["a","Luas dinding (m2)",100],["lp","Jumlah lapis",2],["ds","Daya sebar (m2/liter)",10],["kk","Isi kemasan (liter)",5]],
run:v=>{const l=v.a*v.lp/(v.ds||1),k=Math.ceil(l/(v.kk||1));return{r:[["Cat",l,"liter"],["Kemasan",k,"kaleng"]],v:[{n:"Pengecatan dinding",u:"m2",q:v.a}],m:[{n:"Cat",u:"liter",q:l}],
rumus:"Cat = luas x lapis / daya sebar. Daya sebar mengikuti keterangan di kemasan."}}},
{id:"pondasi",nama:"Pondasi batu kali",ket:"Volume pasangan dan material",
f:[["p","Panjang total (m)",20],["a","Lebar atas (m)",.3],["b","Lebar bawah (m)",.6],["t","Tinggi (m)",.7],["kb","Batu per m3 (m3)",1.2],["ks","Semen per m3 (kg)",163],["kp","Pasir per m3 (m3)",.52]],
run:v=>{const q=v.p*(v.a+v.b)/2*v.t;return{r:[["Volume pasangan",q,"m3"],["Batu kali",q*v.kb,"m3"],["Semen",q*v.ks,"kg"],["Pasir",q*v.kp,"m3"]],
v:[{n:"Pasangan batu kali",u:"m3",q}],m:[{n:"Batu kali",u:"m3",q:q*v.kb},{n:"Semen",u:"kg",q:q*v.ks},{n:"Pasir",u:"m3",q:q*v.kp}],
rumus:"Volume = panjang x (lebar atas + lebar bawah) / 2 x tinggi. Koefisien awal hanya acuan; sesuaikan dengan campuran dan AHSP yang dipakai."}}}];

/* KALKULATOR MATERIAL */
let ksCur=null,ksRes=null,ksSub="hitung";
function vKalk(){
const sw=`<div class="g noprint" style="margin-bottom:10px"><button class="b ${ksSub=="hitung"?"":"s"}" onclick="ksSub='hitung';ksCur=null;render()">Hitung</button><button class="b ${ksSub=="rekap"?"":"s"}" onclick="ksSub='rekap';render()">Rekap material (${S.ks.saved.length})</button></div>`;
return sw+(ksSub=="rekap"?ksRekap():ksHitung())}
function ksOpen(id){ksCur=KCALC.find(c=>c.id==id);ksRes=null;render()}
function ksHitung(){
if(!ksCur)return `<div class="gr">${KCALC.map(c=>`<button class="cd" onclick="ksOpen('${c.id}')"><b>${c.nama}</b><span>${c.ket}</span></button>`).join("")}</div>`;
return `<p><button class="b s" onclick="ksCur=null;render()">← Semua kalkulator</button></p>
<div class="card"><b>${ksCur.nama}</b><div class="g" style="margin-top:8px">${ksCur.f.map(([id,l,d])=>`<div><label>${l}</label>${Array.isArray(d)?`<select id="kf_${id}" onchange="ksUpd()">${d.map(o=>`<option>${o}</option>`).join("")}</select>`:`<input id="kf_${id}" type="number" step="any" value="${d}" oninput="ksUpd()">`}</div>`).join("")}</div></div>
<div class="card" id="kout"></div>
<div class="card"><label>Keterangan (mis. Saluran STA 0+000 s/d 0+100)</label><input id="kkt"><p><button class="b" onclick="ksSave()">Simpan ke rekap material</button> <button class="b s" onclick="ksAddItem()">Tambah ke Item Pekerjaan</button></p><div id="kok" class="note"></div></div>`}
function ksUpd(){const v={};ksCur.f.forEach(([id,,d])=>{const e=document.getElementById("kf_"+id);v[id]=Array.isArray(d)?e.value:(+e.value||0)});ksRes=ksCur.run(v);
$("#kout").innerHTML=`<table>${ksRes.r.map(([l,q,u])=>`<tr><td>${l}</td><td class="n"><b>${N(q)}</b></td><td>${u}</td></tr>`).join("")}</table><p class="note">${ksRes.rumus}</p>`}
function ksSave(){if(!ksRes)ksUpd();S.ks.saved.push({id:S.nid++,calc:ksCur.nama,ket:$("#kkt").value,r:ksRes.r,v:ksRes.v,m:ksRes.m});save();$("#kok").textContent="Tersimpan di rekap material."}
function ksAddItem(){if(!ksRes)ksUpd();const v=ksRes.v[0];if(!v)return;const k=$("#kkt").value;S.items.push({id:S.nid++,name:v.n+(k?" - "+k:""),unit:v.u,vol:+(+v.q).toFixed(3),price:0});save();$("#kok").textContent="Ditambahkan ke Item Pekerjaan. Isi harga satuannya di tab Item & Data."}
function ksDel(id){S.ks.saved=S.ks.saved.filter(s=>s.id!=id);save();render()}
function ksPrice(k,v){S.ks.pm[decodeURIComponent(k)]=v;save();render()}
function ksRekap(){
const m={};S.ks.saved.forEach(s=>s.m.forEach(x=>{const key=x.n+"|"+x.u;(m[key]=m[key]||{n:x.n,u:x.u,q:0,key}).q+=x.q}));
let t=0;const rows=Object.values(m).map(a=>{const p=S.ks.pm[a.key]||0,j=a.q*p;t+=j;return `<tr><td>${E(a.n)}</td><td class="n">${N(a.q)}</td><td>${E(a.u)}</td><td><input style="width:110px" type="number" step="any" value="${p||""}" onchange="ksPrice('${encodeURIComponent(a.key)}',+this.value)"></td><td class="n">${N(j,0)}</td></tr>`}).join("")||`<tr><td colspan="5" class="note">Belum ada data.</td></tr>`;
const list=S.ks.saved.map(s=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--bd)"><div><b>${E(s.calc)}</b>${s.ket?" · "+E(s.ket):""}<div class="note">${s.r.map(([l,q,u])=>E(l)+": "+N(q)+" "+E(u)).join(" · ")}</div></div><button class="x" onclick="ksDel(${s.id})">✕</button></div>`).join("");
return `<div class="card noprint"><b>Hitungan tersimpan</b>${list||`<div class="note">Belum ada hitungan tersimpan.</div>`}</div>
<div class="kop"><b>REKAP KEBUTUHAN MATERIAL</b><br>${E(S.name)}</div>
<div class="card sc"><table><tr><th>Material</th><th class="n">Jumlah</th><th>Sat.</th><th>Harga sat. (Rp)</th><th class="n">Jumlah (Rp)</th></tr>${rows}<tr><th colspan="4">Total</th><th class="n">${N(t,0)}</th></tr></table></div>
<p class="noprint"><button class="b" onclick="pr('portrait')">Cetak / simpan PDF</button></p><p class="note noprint">Koefisien material adalah acuan umum. Cocokkan dengan AHSP/SNI yang berlaku.</p>`}

/* CATATAN HARIAN */
function dd(){return S.days[pdate]||(S.days[pdate]={})}
function dset(k,v){dd()[k]=v;save()}
function vProg(){
const D=S.days[pdate]||{},L=S.logs.filter(l=>l.date==pdate);
const ta=(k,t,ph)=>`<div class="card"><b>${t}</b><textarea rows="4" placeholder="${ph}" onchange="dset('${k}',this.value)">${E(D[k]||"")}</textarea></div>`;
return `<div class="card"><label>Tanggal catatan</label><input type="date" value="${pdate}" onchange="pdate=this.value||pdate;render()"><div class="note" style="margin-top:6px">${hari(pdate)}, ${idn(pdate)}</div>
<p><button class="b s" onclick="copyPrev()">Salin peralatan dan personil dari hari sebelumnya</button></p></div>
<div class="card"><b>A. Pekerjaan</b><div class="g" style="margin:8px 0"><div><label>Item</label><select id="pi">${S.items.map(i=>`<option value="${i.id}">${E(i.name)} (${E(i.unit)})</option>`).join("")}</select></div>
<div><label>Volume hari ini</label><input id="pv" type="number" step="any"></div><div><label>Lokasi</label><input id="pn" placeholder="STA / titik"></div></div>
<button class="b" onclick="addLog()">Tambah</button>
<table style="margin-top:8px">${L.map(l=>{const i=S.items.find(x=>x.id==l.itemId)||{name:"?",unit:""};return `<tr><td>${E(i.name)}</td><td class="n">${N(l.vol)} ${E(i.unit)}</td><td>${E(l.note||"")}</td><td><button class="x" onclick="delLog(${l.id})">✕</button></td></tr>`}).join("")||`<tr><td class="note">Belum ada pekerjaan pada tanggal ini.</td></tr>`}</table></div>
${ta("tiba","B. Tiba mutasi peralatan dan konstruksi pokok","Satu baris satu data: jenis, jumlah, satuan, lokasi/tujuan\nExcavator, 1, Un, Lokasi pekerjaan")}
${ta("alat","C. Pemakaian peralatan","jenis, jumlah, satuan, kondisi, keterangan\nExcavator, 1, un, √, ")}
${ta("orang","D. Personil proyek","tugas, jumlah, satuan, lokasi\nPekerja, 2, Org, Lokasi pekerjaan")}
${ta("cuaca","E. Cuaca/kejadian penghambat","jenis, jam, tanggung jawab, akibat\nHujan, 2 jam, Kontraktor, Pekerjaan tertunda")}
${ta("usul","F. Usul/saran/instruksi/kesepakatan/pelaporan","Tulis bebas")}
<button class="b" onclick="rt='harian';rd=pdate;go('lap')">Lihat dan cetak catatan harian</button>`}
function addLog(){const v=+$("#pv").value;if(!v)return;S.logs.push({id:S.nid++,date:pdate,itemId:+$("#pi").value,vol:v,note:$("#pn").value});save();render()}
function delLog(id){S.logs=S.logs.filter(l=>l.id!=id);save();render()}
function copyPrev(){const k=Object.keys(S.days).filter(d=>d<pdate).sort().pop();if(!k)return;const D=dd();["tiba","alat","orang"].forEach(f=>{if(!D[f])D[f]=S.days[k][f]||""});save();render()}

/* KURVA S */
function weeklyPlan(){const W=+S.weeks||0,T=total(),p=Array(W).fill(0);
S.items.forEach(i=>{const bw=T?i.vol*i.price/T*100:0;let a=Math.max(1,i.ms||1),b=Math.min(W,i.me||W);if(b<a)b=a;for(let w=a;w<=b;w++)p[w-1]+=bw/(b-a+1)});return p}
function actual(w){const T=total(),end=fmtD(addD(pd(S.start),7*w-1));
return S.items.reduce((t,i)=>{const c=Math.min(S.logs.filter(l=>l.itemId==i.id&&l.date<=end).reduce((x,l)=>x+l.vol,0),i.vol);return t+(T?c*i.price/T*100:0)},0)}
function sch(id,k,v){S.items.find(i=>i.id==id)[k]=v;save();render()}
function vKurva(){
if(!S.start||!(+S.weeks))return `<div class="card">Isi <b>Tanggal mulai</b> dan <b>Durasi (minggu)</b> di tab Item &amp; Data terlebih dahulu.</div>`;
const W=+S.weeks,T=total(),plan=weeklyPlan();let c=0;const kp=[0,...plan.map(p=>c+=p)];
const cur=Math.min(W,Math.max(0,Math.floor((pd(today())-pd(S.start))/6048e5)+1));
const ka=[0];for(let w=1;w<=cur;w++)ka.push(actual(w));
const X=w=>40+w/W*540,Y=v=>260-Math.min(v,100)/100*240,pl=a=>a.map((v,w)=>X(w)+","+Y(v)).join(" ");
const step=Math.ceil(W/10);
const svg=`<svg viewBox="0 0 600 300" style="width:100%;height:auto">${[0,25,50,75,100].map(g=>`<line class="gl" x1="40" x2="580" y1="${Y(g)}" y2="${Y(g)}"/><text class="ax" x="34" y="${Y(g)+4}" text-anchor="end">${g}%</text>`).join("")}
${Array.from({length:W+1},(_,w)=>w).filter(w=>w%step==0).map(w=>`<text class="ax" x="${X(w)}" y="278" text-anchor="middle">${w}</text>`).join("")}
<text class="ax" x="310" y="296" text-anchor="middle">Minggu ke-</text>
<polyline class="lp" points="${pl(kp)}"/><polyline class="la" points="${pl(ka)}"/>
<line class="lp" x1="60" x2="85" y1="12" y2="12"/><text class="ax" x="90" y="16">Rencana</text><line class="la" x1="160" x2="185" y1="12" y2="12"/><text class="ax" x="190" y="16">Realisasi</text></svg>`;
const rows=plan.map((p,i)=>{const w=i+1,a=ka[w];const d=a===undefined?"":a-kp[w];return `<tr><td>${w}</td><td>${fmtD(addD(pd(S.start),7*i)).slice(5)}</td><td class="n">${N(p)}</td><td class="n">${N(kp[w])}</td><td class="n">${a===undefined?"":N(a)}</td><td class="n">${d===""?"":(d>0?"+":"")+N(d)}</td></tr>`}).join("");
return `<div class="card"><b>Kurva S</b>${svg}<p><button class="b noprint" onclick="pr('landscape')">Cetak / simpan PDF</button></p></div>
<div class="card sc"><table><tr><th>Minggu</th><th>Mulai</th><th class="n">Rencana %</th><th class="n">Kum. rencana %</th><th class="n">Kum. realisasi %</th><th class="n">Deviasi</th></tr>${rows}</table></div>
<div class="card sc noprint"><b>Jadwal tiap item (minggu ke)</b><p class="note">Bobot item dibagi rata dari minggu mulai sampai selesai.</p><table><tr><th>Uraian</th><th class="n">Bobot %</th><th>Mulai</th><th>Selesai</th></tr>
${S.items.map(i=>`<tr><td>${E(i.name)}</td><td class="n">${N(T?i.vol*i.price/T*100:0)}</td><td><input type="number" min="1" max="${W}" style="width:70px" value="${i.ms||1}" onchange="sch(${i.id},'ms',+this.value)"></td><td><input type="number" min="1" max="${W}" style="width:70px" value="${i.me||W}" onchange="sch(${i.id},'me',+this.value)"></td></tr>`).join("")}</table></div>`}

/* LAPORAN (format mengikuti template) */
function period(kind,d){const x=pd(d);
if(kind=="harian")return[d,d,0];
if(S.start){const s=pd(S.start);
if(kind=="mingguan"){const n=Math.max(0,Math.floor((x-s)/6048e5));return[fmtD(addD(s,7*n)),fmtD(addD(s,7*n+6)),n+1]}
let n=Math.max(0,(x.getFullYear()-s.getFullYear())*12+x.getMonth()-s.getMonth());if(addM(s,n)>x)n=Math.max(0,n-1);
return[fmtD(addM(s,n)),fmtD(addD(addM(s,n+1),-1)),n+1]}
if(kind=="mingguan"){const k=(x.getDay()+6)%7,a=addD(x,-k);return[fmtD(a),fmtD(addD(a,6)),0]}
return[fmtD(new Date(x.getFullYear(),x.getMonth(),1)),fmtD(new Date(x.getFullYear(),x.getMonth()+1,0)),0]}
const rows_=s=>(s||"").split("\n").map(l=>l.split(",").map(x=>x.trim())).filter(r=>r.some(x=>x));
function tb(head,rows,min){rows=rows.slice();while(rows.length<min)rows.push(null);
return `<table class="rp"><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr>${rows.map((r,i)=>`<tr><td class="c">${r?i+1:"&nbsp;"}</td>${head.slice(1).map((_,j)=>`<td>${E(r?r[j]:"")}</td>`).join("")}</tr>`).join("")}</table>`}
function signTbl(ix,lb){return `<table class="sg"><tr>${ix.map(i=>{const s=S.sign[i];return `<td class="c"><div>${lb[i]}</div><div>${E(s.role)}</div><div>${E(s.org)}</div><div style="height:56px"></div><b><u>${E(s.nama)}</u></b><div>${E(s.jab)}</div></td>`}).join("")}</tr></table>`}
const meta=(a,b)=>`<tr><td>${a}</td><td>: ${E(b)}</td></tr>`;
function dayRep(d){const D=S.days[d]||{},L=S.logs.filter(l=>l.date==d),j=(a,b)=>(a||"")+" "+(b||"");
return `<div class="paper"><div class="c"><b>${E(S.inst)}</b><br>${E(S.dinas)}<br><b>BUKU HARIAN STANDAR</b><br>CATATAN HARIAN</div>
<table class="mt">${meta("Tanggal",idn(d))}${meta("Hari",hari(d))}${meta("Proyek",S.proyek)}${meta("Pekerjaan/Paket",S.name)}${meta("Lokasi",S.lokasi)}${meta("Pelaksana",S.pelaksana)}${meta("Konsultan Pengawas",S.konsultan)}</table>
<b>A. PEKERJAAN</b>${tb(["NO","TGL","JENIS PEKERJAAN","VOLUME","LOKASI"],L.map(l=>{const i=S.items.find(x=>x.id==l.itemId)||{name:"?",unit:""};return[idn(d),i.name,N(l.vol)+" "+i.unit,l.note||""]}),5)}
<b>B. TIBA MUTASI: PERALATAN DAN KONSTRUKSI POKOK</b>${tb(["NO","JENIS","CACAH/VOLUME","LOKASI/TUJUAN"],rows_(D.tiba).map(r=>[r[0],j(r[1],r[2]),r[3]]),3)}
<b>C. PEMAKAIAN PERALATAN</b>${tb(["NO","JENIS PERALATAN","CACAH/AK","BAIK","KET"],rows_(D.alat).map(r=>[r[0],j(r[1],r[2]),r[3],r[4]]),3)}
<b>D. PERSONIL PROYEK</b>${tb(["NO","TUGAS/JABATAN","CACAH","LOKASI"],rows_(D.orang).map(r=>[r[0],j(r[1],r[2]),r[3]]),4)}
<b>E. CUACA/BENCANA ALAM/KEJADIAN PENGHAMBAT PEKERJAAN</b>${tb(["NO","JENIS","JAM","TGG. JWB KONTR.","AKIBAT"],rows_(D.cuaca).map(r=>r.slice(0,4)),2)}
<b>F. USUL/PENGAJUAN/SARAN/INSTRUKSI/KESEPAKATAN/PELAPORAN</b><div class="box">${E(D.usul).replace(/\n/g,"<br>")}</div>
${signTbl([1,2,3],{1:"Diketahui Oleh :",2:"Diperiksa Oleh :",3:"Dibuat oleh :"})}</div>`}
function perRep(kind,d){const[a,b,n]=period(kind,d),T=total(),bl=kind=="mingguan"?"MINGGU":"BULAN",t=[0,0,0];
const sm=(i,f)=>S.logs.filter(l=>l.itemId==i.id&&f(l.date)).reduce((x,l)=>x+l.vol,0);
const body=S.items.map((i,k)=>{const bw=T?i.vol*i.price/T*100:0,v0=sm(i,x=>x<a),v1=sm(i,x=>x>=a&&x<=b);
return `<tr><td class="c">${k+1}</td><td>${E(i.name)}</td><td class="r">${N(i.vol)}</td><td class="c">${E(i.unit)}</td><td class="r">${N(i.vol*i.price,0)}</td><td class="r">${N(bw)}</td>${[v0,v1,v0+v1].map((x,j)=>{const pc=i.vol?Math.min(x/i.vol,1)*100:0,w=pc*bw/100;t[j]+=w;return `<td class="r">${N(x)}</td><td class="r">${N(pc)}</td><td class="r">${N(w)}</td>`}).join("")}</tr>`}).join("");
const g=["VOLUME","REALISASI %","TERTIMBANG %"].map(x=>`<th>${x}</th>`).join("");
return `<div class="paper"><div class="c"><b>LAPORAN ${kind.toUpperCase()}</b></div>
<table class="mt">${meta("Pemerintah",S.inst)}${meta("Instansi",S.dinas)}${meta("Pekerjaan",S.name)}${meta("Proyek",S.proyek)}${meta("Sumber dana",S.dana)}${meta("Konsultan pengawas",S.konsultan)}${meta("Kontraktor pelaksana",S.pelaksana)}${meta(bl[0]+bl.slice(1).toLowerCase()+" ke",n||"-")}${meta("Dari tanggal",idn(a))}${meta("S/d tanggal",idn(b))}</table>
<table class="rp"><tr><th rowspan="3">NO</th><th rowspan="3">URAIAN PEKERJAAN</th><th rowspan="3">VOLUME</th><th rowspan="3">SAT.</th><th rowspan="3">TOTAL HARGA (Rp)</th><th rowspan="3">BOBOT KONTRAK %</th><th colspan="9">KEMAJUAN FISIK ${kind=="mingguan"?"MINGGUAN":"BULANAN"}</th></tr>
<tr><th colspan="3">S/D ${bl} LALU</th><th colspan="3">${bl} INI</th><th colspan="3">S/D ${bl} INI</th></tr><tr>${g}${g}${g}</tr>${body}
<tr><td colspan="4" class="c"><b>SUB TOTAL</b></td><td class="r"><b>${N(T,0)}</b></td><td class="r"><b>100</b></td>${t.map(x=>`<td></td><td></td><td class="r"><b>${N(x)}</b></td>`).join("")}</tr></table>
${signTbl([0,1,2,3],{0:"Disetujui Oleh :",1:"Diketahui Oleh :",2:"Diperiksa Oleh :",3:"Dibuat oleh :"})}</div>`}
function vLap(){
return `<div class="card noprint"><div class="g"><div><label>Jenis laporan</label><select onchange="rt=this.value;render()">${["harian","mingguan","bulanan"].map(x=>`<option value="${x}" ${x==rt?"selected":""}>${x[0].toUpperCase()+x.slice(1)}</option>`).join("")}</select></div>
<div><label>Tanggal acuan</label><input type="date" value="${rd}" onchange="rd=this.value||rd;render()"></div></div>
<p><button class="b" onclick="pr('${rt=="harian"?"portrait":"landscape"}')">Cetak / simpan PDF</button></p><div class="note">Di jendela cetak, pilih Simpan sebagai PDF.</div></div>
<div class="sc">${rt=="harian"?dayRep(rd):perRep(rt,rd)}</div>`}
render();
