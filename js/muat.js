(function () {
  if (window.__muat) return;
  window.__muat = true;

  var MIN = 1200, MAKS = 8000, antre = [];

  // bagian yang jadi balok shimmer transparan
  var KOTAK = ".sk-halaman :is(.sk-t,h1,h2,p,th,button:not(.tanda-geser),input,select,textarea,a.tombol-semua,img,.ringkas div,.idc-face,.idc-clip)";
  var KARTU = "html .sk-halaman :is(.daftar li:not(.aksi-kader),.foto li,.kontak-admin)";
  var KILAU = "linear-gradient(100deg,var(--sk-dasar) 35%,var(--sk-terang) 50%,var(--sk-dasar) 65%)";
  var GELAP = "--sk-dasar:rgba(255,255,255,.2);--sk-terang:rgba(255,255,255,.45)";

  var css = document.createElement("style");
  css.textContent =
    ":root{--sk-dasar:rgba(20,33,61,.2);--sk-terang:rgba(20,33,61,.38)}" +
    "html[data-tema='gelap']{" + GELAP + "}" +
    "@media(prefers-color-scheme:dark){html:not([data-tema]){" + GELAP + "}}" +
    ".sk-sembunyi{display:none!important}" +
    ".sk-halaman{pointer-events:none}" +
    KARTU + "{background-color:transparent!important;box-shadow:none!important;border-color:var(--sk-dasar)!important}" +
    KOTAK + "{color:transparent!important;border-color:transparent!important;box-shadow:none!important;text-shadow:none!important;" +
      "background-color:transparent!important;background-image:" + KILAU + "!important;" +
      "background-size:300% 100%!important;background-repeat:repeat!important;animation:sk-kilau 1.6s linear infinite!important}" +
    "html .sk-halaman :is(table,thead,tbody,tr,th,td){border-color:transparent!important;box-shadow:none!important;background-color:transparent!important}" +
    ".sk-halaman :is(input,textarea)::placeholder{color:transparent}" +
    ".sk-halaman :is(h1,h2){width:fit-content;border-radius:8px}" +
    ".sk-halaman .sk-t{border-radius:4px;-webkit-box-decoration-break:clone;box-decoration-break:clone}" +
    ".sk-halaman td::before{color:transparent!important}" +
    ".sk-halaman label{color:transparent!important;position:relative}" +
    ".sk-halaman label::before{content:'';position:absolute;left:0;top:0;width:40%;height:1em;border-radius:6px;" +
      "background:" + KILAU + " 0 0/300% 100%;animation:sk-kilau 1.6s linear infinite}" +
    ".sk-halaman .idc-face>*{visibility:hidden}" +
    ".sk-halaman #idc-r1{stroke:var(--sk-dasar)}" +
    ".sk-halaman #idc-r2{stroke:var(--sk-terang);stroke-opacity:1;stroke-dasharray:60 180;animation:sk-tali 1.6s linear infinite}" +
    "@keyframes sk-tali{from{stroke-dashoffset:240}to{stroke-dashoffset:0}}" +
    "@keyframes sk-kilau{from{background-position:100% 0}to{background-position:-50% 0}}" +
    "@media(prefers-reduced-motion:reduce){" + KOTAK + ",.sk-halaman label::before,.sk-halaman #idc-r2{animation:none!important}}";
  document.head.appendChild(css);

  function t(teks) { return "<span class='sk-t'>" + teks + "</span>"; }

  var GAMBAR = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  var TOMBOL = "<a class='tombol-semua'>Hubungi via WhatsApp</a>";
  var JUDUL = "<b>" + t("Nama kegiatan posyandu") + "</b>";
  var BARIS = "<small>" + t("Nama posyandu dan dusun") + "</small>";

  // contoh isi, strukturnya sama dengan data asli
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

  function alir(daftar) {
    if (!Element.prototype.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    Array.prototype.forEach.call(daftar, function (el, i) {
      el.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: 400, delay: Math.min(i, 8) * 60, easing: "ease-out", fill: "backwards" });
    });
  }

  function pasang(wadah) {
    var syarat = [], palsu = [], asli = [], tersembunyi = [];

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
      asli.push(el);
      tersembunyi.push(el);
    }

    tiap("#jadwal-dekat,#daftar-posyandu,#daftar-foto,#daftar-admin", function (el) {
      var awal = el.firstElementChild;
      syarat.push(function () { return awal ? awal.parentNode !== el : el.children.length > 0; });
      tiru(el, CONTOH[el.id]);
    });
    tiap("#tabel-jadwal", function (el) {
      var info = document.getElementById("info-jadwal");
      syarat.push(function () { return !/^Memuat/.test(info.textContent); });
      tiru(el, barisTabel(el));
      info.classList.add("sk-sembunyi");
      tersembunyi.push(info);
    });
    tiap("#isi", function (el) {
      syarat.push(function () { return el.children.length > 0 && !/^Memuat/.test(el.textContent); });
      tiru(el, barisTabel(el));
    });
    tiap("#n-jadwal,#n-posyandu,#n-informasi", function (el) {
      var awal = el.firstChild;
      syarat.push(function () { return el.firstChild !== awal && el.textContent !== "-"; });
    });

    wadah.classList.add("sk-halaman");

    var mulai = Date.now();
    var tugas = { cek: function (paksa) {
      if (tugas.selesai || !(paksa || syarat.every(function (s) { return s(); }))) return;
      tugas.selesai = true;
      setTimeout(function () {
        palsu.forEach(function (el) { el.remove(); });
        tersembunyi.forEach(function (el) { el.classList.remove("sk-sembunyi"); });
        wadah.classList.remove("sk-halaman");
        asli.forEach(function (el) { alir(el.children); });
        if (wadah.classList.contains("idc-root")) alir(wadah.children);
      }, Math.max(0, MIN - (Date.now() - mulai)));
    } };
    antre.push(tugas);
    tugas.cek();
    setTimeout(function () { tugas.cek(true); }, MAKS);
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
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"] });
})();