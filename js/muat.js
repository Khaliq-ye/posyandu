(function () {
  if (window.__muat) return;
  window.__muat = true;

  var MIN = 100, antre = [];
  var GAGAL = /belum bisa dimuat|Gagal memuat|belum tersambung/i, ulang = 0;

  var U = ":is(.sk-unit,.sk-unit *)";
  var KOTAK = U + ":is(.sk-t,h1,h2,p,th,button:not(.tanda-geser),input,select,textarea,a.tombol-semua,img,.ringkas div,.idc-face,.idc-clip,li>b,li>small,td,.ringkas b,.idc-face>*)";
  var KARTU = "html :is(.daftar li.sk-unit:not(.aksi-kader),.foto li.sk-unit,.kontak-admin:has(.sk-unit))";
  var KILAU = "linear-gradient(100deg,var(--sk-dasar) 35%,var(--sk-terang) 50%,var(--sk-dasar) 65%)";
  var GELAP = "--sk-dasar:rgba(255,255,255,.2);--sk-terang:rgba(255,255,255,.45)";

  var LUAR = "html.sk-muat :is(#mode-toggle,#idc-gear>button,.tanda-geser,.berjalan,.tabbar .bar-bg)";
  var css = document.createElement("style");
  css.textContent =
    ":root{--sk-dasar:rgba(20,33,61,.2);--sk-terang:rgba(20,33,61,.38)}" +
    "html[data-tema='gelap']{" + GELAP + "}" +
    "@media(prefers-color-scheme:dark){html:not([data-tema]){" + GELAP + "}}" +
    "html[data-tema='gelap'] #idc-sheet{--sk-dasar:rgba(20,33,61,.2);--sk-terang:rgba(20,33,61,.38)}" +
    "html[data-tema='terang'] #idc-sheet{" + GELAP + "}" +
    "@media(prefers-color-scheme:dark){html:not([data-tema]) #idc-sheet{--sk-dasar:rgba(20,33,61,.2);--sk-terang:rgba(20,33,61,.38)}}" +
    "@media(prefers-color-scheme:light){html:not([data-tema]) #idc-sheet{" + GELAP + "}}" +
    ".sk-sembunyi{display:none!important}" +
    ".sk-unit{pointer-events:none}" +
    KARTU + "{background-color:transparent!important;box-shadow:none!important;border-color:var(--sk-dasar)!important}" +
    KOTAK + "{color:transparent!important;border-color:transparent!important;box-shadow:none!important;text-shadow:none!important;" +
      "background-color:transparent!important;background-image:" + KILAU + "!important;" +
      "background-size:300% 100%!important;background-repeat:repeat!important;animation:sk-kilau 1.6s linear infinite!important}" +
    "html :is(table:has(.sk-unit):not(:has(tbody:not(.sk-sembunyi) tr:not(.sk-unit))),table:has(.sk-unit):not(:has(tbody:not(.sk-sembunyi) tr:not(.sk-unit))) :is(thead,tbody),.sk-unit:is(tr),.sk-unit :is(tr,th,td)){border-color:transparent!important;box-shadow:none!important;background-color:transparent!important}" +
    U + ":is(input,textarea)::placeholder{color:transparent}" +
    U + ":is(h1,h2){width:fit-content;border-radius:8px}" +
    U + ":is(.sk-t){border-radius:4px;-webkit-box-decoration-break:clone;box-decoration-break:clone}" +
    U + ":is(td)::before{color:transparent!important}" +
    ".sk-unit:is(li>b,li>small){width:fit-content;border-radius:4px}" +
    ".sk-unit:is(.idc-face>*) *{visibility:hidden}" +
    "html p.sk-unit:empty{visibility:hidden}" +
    U + ":is(label){color:transparent!important;position:relative}" +
     U + ":is(label)::before{content:'';position:absolute;left:0;top:0;width:40%;height:1em;border-radius:6px;" +
      "background:" + KILAU + " 0 0/300% 100%;animation:sk-kilau 1.6s linear infinite}" +
    ".idc-face.sk-unit>*{visibility:hidden}" +
    "#idc-stage:has(.idc-face.sk-unit) #idc-r1{stroke:var(--sk-dasar)}" +
    "#idc-stage:has(.idc-face.sk-unit) #idc-r2{stroke:var(--sk-terang);stroke-opacity:1;stroke-dasharray:60 180;animation:sk-tali 1.6s linear infinite}" +
    "@keyframes sk-tali{from{stroke-dashoffset:240}to{stroke-dashoffset:0}}" +
    "@keyframes sk-kilau{from{background-position:100% 0}to{background-position:-50% 0}}" +
    "@media(prefers-reduced-motion:reduce){" + KOTAK + "," + U + ":is(label)::before,#idc-r2{animation:none!important}}";
  css.textContent +=
    LUAR + "{color:transparent!important;border-color:transparent!important;box-shadow:none!important;pointer-events:none;" +
      "background-color:transparent!important;background-image:" + KILAU + "!important;" +
      "background-size:300% 100%!important;animation:sk-kilau 1.6s linear infinite!important}" +
    "html.sk-muat :is(#mode-toggle,#idc-gear>button,.tanda-geser,.berjalan)>*{visibility:hidden}" +
    "html.sk-muat .tabbar :is(.tabs,.bubble){visibility:hidden!important}" +
    "html.sk-muat .tabbar .goo{filter:none!important}" +
    "html.sk-muat .tabbar{pointer-events:none}" +
    "@media(max-width:600px){html body table tbody tr.sk-unit{background-image:" + KILAU + "!important;background-size:300% 100%!important;" +
      "border-radius:14px;animation:sk-kilau 1.6s linear infinite}html tbody tr.sk-unit td{visibility:hidden}}" +
    "html.sk-muat .hero>.berjalan{display:block;min-height:40px}" +
    "html main.login:has(.sk-unit){background:transparent!important;box-shadow:none!important;border-color:var(--sk-dasar)!important}" +
    ".sk-unit:is(img),.sk-unit img{object-position:-99999px 0!important}" +
    "@media(prefers-reduced-motion:reduce){" + LUAR + "{animation:none!important}}";
  document.head.appendChild(css);

  function t(teks) { return "<span class='sk-t'>" + teks + "</span>"; }

  var GAMBAR = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  var TOMBOL = "<a class='tombol-semua'>Hubungi via WhatsApp</a>";
  var JUDUL = "<b>" + t("Nama kegiatan posyandu") + "</b>";
  var BARIS = "<small>" + t("Nama posyandu dan dusun") + "</small>";

  var CONTOH = {
    "jadwal-dekat": new Array(4).join("<li>" + JUDUL + BARIS + BARIS + "</li>"),
    "daftar-posyandu": new Array(3).join("<li>" + JUDUL + BARIS + BARIS + "</li><li class='aksi-kader'>" + TOMBOL + "</li>"),
    "daftar-admin": "<li>" + JUDUL + TOMBOL + "</li>",
    "daftar-foto": new Array(5).join("<li><img alt='' src='" + GAMBAR + "'>" + JUDUL + BARIS + "</li>")
  };

  function barisTabel(tbody) {
    var kepala = tbody.closest("table").querySelectorAll("th");
    var sel = "";
    for (var i = 0; i < (kepala.length || 3); i++) {
      var label = kepala[i] ? kepala[i].textContent : "";
      sel += "<td data-label='" + label + "'>" + t("Isi data") + "</td>";
    }
    return new Array(4).join("<tr>" + sel + "</tr>");
  }

  var UNIT = "h1,h2,li,thead,tbody tr,label,input,select,textarea,button:not(.tanda-geser),a.tombol-semua,img,p,.ringkas div,.idc-face,.idc-clip,li>b,li>small,li>a,td,th,.ringkas b,.idc-face>*";
  var TUNDA = 100, JEDA = 100, giliran = [], jam = 0;

  function terlihat(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  }

  function buka(el) {
    el.classList.remove("sk-unit");
    if (!el.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });
  }

  var foto = {};

  function muatFoto(url) {
    if (!foto[url]) {
      var g = foto[url] = new Image();
      g.onerror = function () { setTimeout(function () { delete foto[url]; }, 3000); };
      g.src = url;
    }
    return foto[url].complete && foto[url].naturalWidth > 0;
  }

  function lengkap(el) {
    var gambar = el.matches("img") ? [el] : Array.prototype.slice.call(el.querySelectorAll("img"));
    var siap = gambar.every(function (g) {
      var url = g.getAttribute("src");
      if (!url || (g.complete && g.naturalWidth > 0)) return true;
      if (g.complete && !g.__ulang) {
        g.__ulang = setTimeout(function () { g.__ulang = 0; g.src = url; }, 3000);
      }
      return false;
    });
    var latar = [el].concat(Array.prototype.slice.call(el.querySelectorAll("[style*='url(']")));
    return latar.every(function (x) {
      var m = /url\(["']?(.*?)["']?\)/.exec(x.style.backgroundImage);
      return !m || muatFoto(m[1]);
    }) && siap;
  }

  function jalankan() {
    if (jam || !giliran.length) return;
    jam = setTimeout(function () {
      var el = giliran.shift();
      jam = 0;
      if (!el.isConnected) {}
      else if (!terlihat(el)) pengintai.observe(el);
      else if (lengkap(el)) buka(el);
      else setTimeout(function () { giliran.push(el); jalankan(); }, 300);
      jalankan();
    }, Math.max(JEDA, giliran[0].__skSiap - Date.now()));
  }

  var pengintai = window.IntersectionObserver && new IntersectionObserver(function (daftar) {
    daftar.forEach(function (d) {
      if (!d.isIntersecting) return;
      pengintai.unobserve(d.target);
      d.target.__skSiap = Date.now() + TUNDA;
      giliran.push(d.target);
    });
    jalankan();
  }, { threshold: 0.01 });

  function unit(wadah) {
    return Array.prototype.filter.call(wadah.querySelectorAll(UNIT), function (el) {
      return !(wadah.matches("main.login") && el.matches("p:empty"));
    });
  }

  function tandai(wadah) {
    var daftar = unit(wadah);
    daftar.forEach(function (el) { el.classList.add("sk-unit"); });
    return daftar;
  }

  function pasang(wadah) {
    var syarat = [], palsu = [], tersembunyi = [];

    function tiap(pilih, fn) {
      Array.prototype.forEach.call(wadah.querySelectorAll(pilih), fn);
    }

    function tiru(el, isi) {
      var salinan = el.cloneNode(false);
      salinan.removeAttribute("id");
      salinan.innerHTML = isi;
      el.parentNode.insertBefore(salinan, el);
      el.classList.add("sk-sembunyi");
      palsu.push(salinan);
      tersembunyi.push(el);
    }

    tiap("#jadwal-dekat,#daftar-posyandu,#daftar-foto,#daftar-admin", function (el) {
      var awal = el.firstElementChild;
      syarat.push(function () { return (awal ? awal.parentNode !== el : el.children.length > 0) && !GAGAL.test(el.textContent); });
      tiru(el, CONTOH[el.id]);
    });
    tiap("#tabel-jadwal", function (el) {
      var info = document.getElementById("info-jadwal");
      syarat.push(function () { return !/^Memuat/.test(info.textContent) && !GAGAL.test(info.textContent); });
      tiru(el, barisTabel(el));
      info.classList.add("sk-sembunyi");
      tersembunyi.push(info);
    });
    tiap("#isi", function (el) {
      syarat.push(function () { return el.children.length > 0 && !/^Memuat/.test(el.textContent) && !GAGAL.test(el.textContent); });
      tiru(el, barisTabel(el));
    });
    tiap("#n-jadwal,#n-posyandu,#n-informasi", function (el) {
      var awal = el.firstChild;
      syarat.push(function () { return el.firstChild !== awal && el.textContent !== "-"; });
    });

    tiap("#idc-stage", function (el) {
      syarat.push(function () { return el.getAttribute("data-siap") === "1"; });
    });

    tandai(wadah);
    document.documentElement.classList.add("sk-muat");

    var mulai = Date.now();
    var tugas = { cek: function () {
      if (!ulang && GAGAL.test(wadah.textContent)) {
        ulang = setTimeout(function () { if (navigator.onLine) location.reload(); }, 10000);
      }
      if (tugas.selesai || !syarat.every(function (s) { return s(); })) return;
      tugas.selesai = true;
      setTimeout(function () {
        palsu.forEach(function (el) { el.remove(); });
        tersembunyi.forEach(function (el) { el.classList.remove("sk-sembunyi"); });
        var daftar = tandai(wadah);
        tugas.tayang = true;
        if (antre.every(function (x) { return x.tayang; })) document.documentElement.classList.remove("sk-muat");
        daftar.forEach(function (el) {
          if (pengintai && el.getClientRects().length) pengintai.observe(el);
          else buka(el);
        });
      }, Math.max(0, MIN - (Date.now() - mulai)));
    } };
    antre.push(tugas);
    tugas.cek();
  }

  function pindai() {
    Array.prototype.forEach.call(
      document.querySelectorAll(".konten,main.jadwal,main.kelola,main.login,main.idc-root"),
      function (wadah) {
        if (wadah.__sk || wadah.closest("[hidden]")) return;
        wadah.__sk = true;
        pasang(wadah);
      });
  }

  pindai();
  new MutationObserver(function () {
    pindai();
    antre.forEach(function (tugas) { tugas.cek(); });
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden", "data-siap"] });
  window.addEventListener("online", function () {
    if (document.querySelector(".sk-unit")) location.reload();
  });
  window.addEventListener("offline", function () { clearTimeout(ulang); ulang = 0; });
})();