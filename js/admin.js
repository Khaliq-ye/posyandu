(function(){
  var KEY='idc-profile-v1', $=function(i){return document.getElementById(i)};
  if(!$('idc-stage'))return;
  var data={foto:'',name:'',wa:'',nim:'',kelas:'',tgl:'',alamat:''};
  try{var s=localStorage.getItem(KEY);if(s)data=Object.assign(data,JSON.parse(s));data.foto=localStorage.getItem(KEY+'-foto')||''}catch(e){}
  function save(){try{var d=Object.assign({},data);delete d.foto;localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}ubah()}
  function savePhoto(){try{localStorage.setItem(KEY+'-foto',data.foto)}catch(e){}ubah()}

  function setT(id,v,ph){var el=$('idc-'+id);el.textContent=v||ph;el.classList.toggle('idc-ph',!v)}
  function bars(txt){
    var bits='101',i,c;txt=txt||'00000000';
    for(i=0;i<txt.length;i++){c=((txt.charCodeAt(i)*37+11)&127)|1;bits+=('0000000'+c.toString(2)).slice(-7)+'0'}
    bits+='101';
    var out='',st=-1;
    for(i=0;i<=bits.length;i++){
      if(bits[i]==='1'&&st<0)st=i;
      else if(bits[i]!=='1'&&st>=0){out+='<rect x="'+st+'" y="0" width="'+(i-st)+'" height="10"/>';st=-1}
    }
    var b=$('idc-bars');b.setAttribute('viewBox','0 0 '+bits.length+' 10');b.innerHTML=out;
  }
  function render(){
    setT('vName',data.name,'Nama lengkap');
    setT('vWa',data.wa,'Belum diisi');
    setT('vNim',data.nim,'Belum diisi');
    setT('vKelas',data.kelas,'Belum diisi');
    setT('vTgl',data.tgl?new Date(data.tgl+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'','Belum diisi');
    setT('vAlamat',data.alamat,'Belum diisi');
    if(data.nim!==lastNim){lastNim=data.nim;bars(data.nim)}
  }
  function renderPhoto(){
    $('idc-photo').style.backgroundImage=data.foto?'url('+data.foto+')':'none';
    $('idc-sil').style.display=data.foto?'none':'block';
  }
  var lastNim=null;
  render();renderPhoto();

  var map={fName:'name',fWa:'wa',fNim:'nim',fKelas:'kelas',fTgl:'tgl',fAlamat:'alamat'};
  Object.keys(map).forEach(function(id){
    var el=$('idc-'+id);el.value=data[map[id]];
    el.addEventListener('input',function(){data[map[id]]=el.value;save();render()});
  });
  if(data.foto)$('idc-fname').textContent='';

  /* --- Sinkron Supabase: localStorage tetap jadi cadangan saat offline --- */
  var uid=null,rev=0,timer=0,antre=Promise.resolve();
  function kotor(v){
    try{if(v===undefined)return localStorage.getItem(KEY+'-kotor')==='1';localStorage.setItem(KEY+'-kotor',v?'1':'0')}catch(e){}
    return false;
  }
  function ubah(){rev++;kotor(true);clearTimeout(timer);timer=setTimeout(sinkron,800)}
  function sinkron(){antre=antre.then(jalan).then(function(){if(window.db)$('idc-stage').setAttribute('data-siap','1')}).catch(function(e){console.error('Supabase:',e.message||e)})}
  async function jalan(){
    if(!window.db)return;
    if(!uid){
      var s=await db.auth.getSession();
      if(s.error)throw s.error;
      if(!s.data.session||s.data.session.user.is_anonymous)return;
      uid=s.data.session.user.id;
    }
    var awal=rev;
    if(!kotor()){
      var r=await db.from('profiles').select('name,wa,nim,kelas,tgl,alamat,foto').eq('id',uid).maybeSingle();
      if(r.error)throw r.error;
      if(rev!==awal)return;
      if(r.data){terapkan(r.data);return}
      if(!Object.keys(data).some(function(k){return data[k]}))return;
    }
    var baris=Object.assign({},data,{id:uid,tgl:data.tgl||null,updated_at:new Date().toISOString()});
    var u=await db.from('profiles').upsert(baris);
    if(u.error)throw u.error;
    if(rev===awal)kotor(false);
  }
  function terapkan(row){
    Object.keys(data).forEach(function(k){data[k]=row[k]||''});
    Object.keys(map).forEach(function(id){$('idc-'+id).value=data[map[id]]});
    try{
      var d=Object.assign({},data);delete d.foto;
      localStorage.setItem(KEY,JSON.stringify(d));
      localStorage.setItem(KEY+'-foto',data.foto);
    }catch(e){}
    render();renderPhoto();
  }
  addEventListener('online',sinkron);
  sinkron();
  $('idc-fFoto').addEventListener('change',function(e){
    var f=e.target.files[0];if(!f)return;
    var img=new Image(),u=URL.createObjectURL(f);
    img.onload=function(){
      var W=600,H=800,cv=document.createElement('canvas');cv.width=W;cv.height=H;
      var r=Math.max(W/img.width,H/img.height),w=img.width*r,h=img.height*r;
      cv.getContext('2d').drawImage(img,(W-w)/2,(H-h)/2,w,h);
      data.foto=cv.toDataURL('image/jpeg',.85);URL.revokeObjectURL(u);
      $('idc-fname').textContent=f.name;savePhoto();renderPhoto();
    };
    img.src=u;
  });

  var sheet=$('idc-sheet'),vv=window.visualViewport,lockUntil=0,tb=document.querySelector('.tabbar');
  function pinTab(){if(tb){tb.style.bottom='auto';tb.style.top=(laidH-14-tb.offsetHeight)+'px'}}
  function unpinTab(){if(tb){tb.style.bottom='';tb.style.top=''}}
  function isMobile(){return window.innerWidth<900}
  function editing(){return sheet.classList.contains('idc-on')&&isMobile()}
  function openSheet(){
    sheet.classList.add('idc-on');if(isMobile())pinTab();syncVV();
  }
  function closeSheet(){
    if(document.activeElement&&sheet.contains(document.activeElement))document.activeElement.blur();
    sheet.classList.remove('idc-on');
    lockUntil=Date.now()+700;
    syncVV();
    setTimeout(function(){syncVV();if(!editing()){unpinTab();if(sizeChanged())layout()}},750);
  }
  function kbNow(){
    var k=0;
    if(window.innerWidth===laidW){
      k=Math.max(0,laidH-window.innerHeight);
      if(vv)k=Math.max(k,window.innerHeight-vv.height-vv.offsetTop);
    }
    return k;
  }
  function syncVV(){
    var kb=kbNow(),ox=0,oy=0,gap=Math.max(0,laidH-window.innerHeight);
    if(vv&&editing()){ox=vv.offsetLeft;oy=vv.offsetTop}
    if(editing()||Date.now()<lockUntil){
      sheet.style.bottom=(-gap)+'px';
      sheet.style.transform=editing()?(kb?'translateY('+(-kb)+'px)':''):'';
      sheet.style.maxHeight=editing()?Math.max(160,laidH-kb-8)+'px':'';
    }else{sheet.style.bottom='';sheet.style.transform='';sheet.style.maxHeight=''}
    stage.style.transform=(ox||oy)?'translate('+ox+'px,'+oy+'px)':'';
    if(tb)tb.style.translate=(ox||oy)?ox+'px '+oy+'px':'';
  }
  if(vv){vv.addEventListener('resize',syncVV);vv.addEventListener('scroll',syncVV)}
  $('idc-open').onclick=openSheet;
  $('idc-close').onclick=closeSheet;
  $('idc-done').onclick=closeSheet;
  document.addEventListener('pointerdown',function(e){
    if(!sheet.classList.contains('idc-on'))return;
    if(sheet.contains(e.target)||$('idc-gear').contains(e.target))return;
    closeSheet();
  });

  var stage=$('idc-stage'),card=$('idc-card'),r1=$('idc-r1'),r2=$('idc-r2');
  var laidW=0,laidH=0;
  function sizeChanged(){return window.innerWidth!==laidW||window.innerHeight!==laidH}
  var N=8,pts=[],links=[],cw,ch,L,W,H,ax;
  var dropped=false,dropping=false,falling=false,dropOff=0,dropV=0;
  var FALL_G=3.4,MAX_V=9,SPRING_K=0.12,SPRING_DAMP=0.74;
  function layout(){
    var bs=parseFloat(getComputedStyle(stage.parentNode).getPropertyValue('--idc-bottom-space'))||0;
    laidW=window.innerWidth;laidH=window.innerHeight;
    if(editing()||Date.now()<lockUntil)pinTab();else unpinTab();
    stage.style.bottom='auto';stage.style.height=Math.max(200,window.innerHeight-bs)+'px';
    W=stage.clientWidth;H=stage.clientHeight;
    cw=Math.max(150,Math.min(W*.64,340,(H-170)/1.4733));
    var wide=W>=900;
    if(wide)cw=Math.max(150,Math.min(cw,W/2-212));
    ch=cw*1.4733;
    L=Math.max(30,Math.min(cw*.18,H-110-ch));
    ax=wide?W*.75+90:W/2;
    card.style.setProperty('--cw',cw+'px');
    r1.setAttribute('stroke-width',cw*.055);r2.setAttribute('stroke-width',cw*.018);
    pts=[];links=[];
    for(var i=0;i<=N;i++)pts.push({x:ax,y:-20+(L+20)*i/N,px:0,py:0});
    pts.push({x:ax,y:pts[N].y+ch,px:0,py:0});
    pts.forEach(function(p){p.px=p.x;p.py=p.y});
    for(i=0;i<N;i++)links.push([i,i+1,(L+20)/N]);
    links.push([N,N+1,ch]);
    pts[N+1].px=pts[N+1].x-14;pts[N].px=pts[N].x-4;
    if(!dropped){
      dropped=true;dropping=true;falling=true;dropV=0;
      dropOff=-(L+ch+80);
      draw();
    }
    wake();
  }
  var drag=null,run=false,last=0,acc=0,idle=0,softT=0;
  function wake(){idle=0;if(!run){run=true;last=performance.now();requestAnimationFrame(loop)}}
  function step(){
    if(dropping){
      if(falling){
        dropV+=FALL_G;
        dropOff+=dropV;
        if(dropOff>=0){
          falling=false;
          dropV=Math.min(dropV,MAX_V);
          pts[N+1].px=pts[N+1].x-3;
        }
      }else{
        dropV+=-dropOff*SPRING_K;
        dropV*=SPRING_DAMP;
        dropOff+=dropV;
        if(Math.abs(dropOff)<0.4&&Math.abs(dropV)<0.4){dropOff=0;dropV=0;dropping=false}
      }
    }
    if(drag)softT=80;else if(softT>0)softT--;
    var g=1.2,damp=.98,i,p,vx,vy;
    for(i=1;i<pts.length;i++){
      p=pts[i];if(drag&&i===N)continue;
      vx=(p.x-p.px)*damp;vy=(p.y-p.py)*damp;
      vx=Math.max(-40,Math.min(40,vx));vy=Math.max(-40,Math.min(40,vy));
      p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+g;
    }
    if(drag){
      var t=pts[N],cx=cw*.055,cyT=cw*.06,cyB=cw*.04;
      var tx=Math.max(cx,Math.min(laidW-cx,drag.x)),ty=Math.max(cyT,Math.min(laidH-cyB,drag.y));
      t.px=t.x;t.py=t.y;t.x=tx;t.y=ty;
    }
    for(var k=0;k<16;k++){
      pts[0].x=ax;pts[0].y=-20;
      for(i=0;i<links.length;i++){
        var l=links[i],a=pts[l[0]],b=pts[l[1]];
        var ex=b.x-a.x,ey=b.y-a.y,dd=Math.hypot(ex,ey)||1e-4,df=(dd-l[2])/dd;
        if(i<N&&df>0)df*=.8;
        var wa=(l[0]===0||(drag&&l[0]===N))?0:1,wb=(drag&&l[1]===N)?0:1,ws=wa+wb;
        if(!ws)continue;
        a.x+=ex*df*wa/ws;a.y+=ey*df*wa/ws;b.x-=ex*df*wb/ws;b.y-=ey*df*wb/ws;
      }
    }
  }
  function draw(){
    var c=pts[N],b=pts[N+1],ang=Math.atan2(-(b.x-c.x),b.y-c.y);
    card.style.transform='translate('+(c.x-cw/2)+'px,'+(c.y+dropOff)+'px) rotate('+ang+'rad)';
    var d='M'+pts[0].x+' '+pts[0].y;
    for(var i=1;i<N;i++){var m=pts[i],n=pts[i+1];d+=' Q'+m.x.toFixed(1)+' '+m.y.toFixed(1)+' '+((m.x+n.x)/2).toFixed(1)+' '+((m.y+n.y)/2).toFixed(1)}
    d+=' L'+pts[N].x.toFixed(1)+' '+(pts[N].y+Math.max(0,dropOff)).toFixed(1);
    r1.setAttribute('d',d);r2.setAttribute('d',d);
    var tr='translate(0 '+Math.min(0,dropOff).toFixed(1)+')';
    r1.setAttribute('transform',tr);r2.setAttribute('transform',tr);
  }
  function loop(now){
    acc+=Math.min(50,now-last);last=now;
    while(acc>=16.67){step();acc-=16.67}
    draw();
    var e=Math.abs(pts[N+1].x-pts[N+1].px)+Math.abs(pts[N+1].y-pts[N+1].py)+Math.abs(pts[N].x-pts[N].px);
    idle=(!drag&&!dropping&&e<.04)?idle+1:0;
    if(idle>40){run=false;return}
    requestAnimationFrame(loop);
  }

  var off={x:0,y:0};
  card.addEventListener('pointerdown',function(e){
    if(dropping)return;
    card.setPointerCapture(e.pointerId);card.classList.add('idc-drag');
    var c=pts[N];off.x=e.clientX-c.x;off.y=e.clientY-c.y;
    drag={x:c.x,y:c.y};wake();e.preventDefault();
  });
  card.addEventListener('pointermove',function(e){
    if(!drag)return;drag.x=e.clientX-off.x;drag.y=e.clientY-off.y;
  });
  function up(){drag=null;card.classList.remove('idc-drag');wake()}
  card.addEventListener('pointerup',up);card.addEventListener('pointercancel',up);

  var lastW=0;
  addEventListener('resize',function(){
    syncVV();
    if(window.innerWidth===lastW&&(editing()||Date.now()<lockUntil))return;
    if(!sizeChanged())return;
    lastW=window.innerWidth;layout();
  });
  lastW=window.innerWidth;
  layout();
})();
;/* Ringkasan dan kelola data di Supabase */
(function () {
  var $ = function (i) { return document.getElementById(i); };

  function alasan(e) {
    if (e.code === "PGRST205" || e.code === "42P01") return "Tabel belum dibuat di Supabase.";
    if (e.code === "42501") return "Harus login sebagai admin.";
    return e.message || "Tidak bisa terhubung.";
  }
  async function jalankan(permintaan) {
    var r = await permintaan;
    if (r.error) throw r.error;
    return r;
  }

  ["jadwal", "posyandu", "informasi"].forEach(function (n) {
    var el = $("n-" + n);
    if (!el) return;
    el.textContent = "-";
    if (window.db) jalankan(db.from(n).select("id", { count: "exact", head: true }))
      .then(function (r) { el.textContent = r.count; })
      .catch(function (e) { console.error("Supabase:", alasan(e)); });
  });

  var main = document.querySelector("[data-kelola]");
  if (!main) return;
  var jenis = main.getAttribute("data-kelola"), data = [], ubah = null;
  var form = $("form-kelola"), isi = $("isi"), pesan = $("pesan");
  var kolom = Array.prototype.map.call(form.querySelectorAll("[name]"), function (el) { return el.name; });
  var judul = Array.prototype.map.call(document.querySelectorAll("th"), function (th) { return th.textContent; });

  function tampilNilai(k, v) {
    if (k === "aktif") return v ? "Ya" : "Tidak";
    if (k === "jam") return (v || "").slice(0, 5);
    return v || "";
  }
  function batal() { ubah = null; form.reset(); }
  function tombol(teks, aksi) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = teks; b.onclick = aksi;
    return b;
  }
  function kosong(teks) {
    isi.textContent = "";
    var td = isi.insertRow().insertCell();
    td.colSpan = judul.length; td.className = "kosong"; td.textContent = teks;
  }
  function gambar() {
    if (!data.length) return kosong("Belum ada data");
    isi.textContent = "";
    data.forEach(function (d) {
      var tr = isi.insertRow();
      kolom.forEach(function (k, n) {
        var td = tr.insertCell();
        td.setAttribute("data-label", judul[n]);
        td.textContent = tampilNilai(k, d[k]) || "-";
      });
      var td = tr.insertCell();
      td.appendChild(tombol("Ubah", function () {
        ubah = d.id;
        kolom.forEach(function (k) { form.elements[k].value = tampilNilai(k, d[k]); });
        form.scrollIntoView({ behavior: "smooth" });
      }));
      td.appendChild(tombol("Hapus", async function () {
        if (!confirm("Hapus data ini?")) return;
        try {
          var r = await jalankan(db.from(jenis).delete().eq("id", d.id).select("id"));
          if (!r.data.length) throw { code: "42501" };
          batal(); pesan.textContent = "Data dihapus."; await muat();
        } catch (e) { pesan.textContent = "Gagal menghapus: " + alasan(e); }
      }));
    });
  }
  async function muat() {
    if (!window.db) return kosong("Supabase belum tersambung.");
    try {
      var urut = jenis === "jadwal" ? "tanggal" : "id";
      data = (await jalankan(db.from(jenis).select("*").order(urut))).data;
      gambar();
    } catch (e) { kosong("Gagal memuat: " + alasan(e)); }
  }
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!window.db) return;
    var d = {};
    kolom.forEach(function (k) { d[k] = form.elements[k].value.trim(); });
    if ("aktif" in d) d.aktif = d.aktif === "Ya";
    var simpan = form.querySelector("[type=submit]");
    simpan.disabled = true;
    try {
      var q = ubah === null ? db.from(jenis).insert(d) : db.from(jenis).update(d).eq("id", ubah);
      var r = await jalankan(q.select("id"));
      if (!r.data.length) throw { code: "42501" };
      batal(); pesan.textContent = "Data tersimpan."; await muat();
    } catch (err) { pesan.textContent = "Gagal menyimpan: " + alasan(err); }
    simpan.disabled = false;
  });
  $("batal").onclick = batal;

  /* Daftar Dusun dan Layanan diambil dari database */
  function daftar(tabel, pilih) {
    if (!pilih || !window.db) return;
    jalankan(db.from(tabel).select("*").order("nama")).then(function (r) {
      r.data.forEach(function (d) { pilih.add(new Option(d.nama, d.nama)); });
    }).catch(function (e) { pesan.textContent = "Gagal memuat " + tabel + ": " + alasan(e); });
  }
  if (jenis === "posyandu") daftar("dusun", form.elements.dusun);
  var tambah = $("tambah-layanan");
  if (tambah) {
    daftar("layanan", tambah);
    tambah.onchange = function () {
      var isi = form.elements.layanan;
      var ada = isi.value ? isi.value.split(", ") : [];
      if (tambah.value && ada.indexOf(tambah.value) < 0) ada.push(tambah.value);
      isi.value = ada.join(", ");
      tambah.value = "";
    };
  }

  /* Jadwal: Posyandu dipilih dari database, dusun terisi otomatis */
  if (jenis === "jadwal" && window.db) {
    var pilih = form.elements.posyandu;
    pilih.onchange = function () {
      var o = pilih.options[pilih.selectedIndex];
      form.elements.dusun.value = o.getAttribute("data-dusun") || "";
    };
    jalankan(db.from("posyandu").select("*").order("nama")).then(function (r) {
      r.data.forEach(function (p) {
        var o = new Option(p.nama + " (" + p.dusun + ")", p.nama);
        o.setAttribute("data-dusun", p.dusun);
        pilih.add(o);
      });
    }).catch(function (e) { pesan.textContent = "Gagal memuat Posyandu: " + alasan(e); });
  }
  kosong("Memuat…");
  muat();
})();