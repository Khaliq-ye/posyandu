(function () {
  var hero = document.getElementById("hero");
  if (!hero) return;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  if (window.lenis) window.lenis.scrollTo(0, { immediate: true });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var layers = Array.prototype.map.call(hero.querySelectorAll(".layer"), function (el) {
    var s = parseFloat(getComputedStyle(el).getPropertyValue("--s"));
    return { el: el, s: isNaN(s) ? 0 : s };
  }).filter(function (l) { return l.s; });
  var teks = hero.querySelector(".hero-text");
  var tinggi = 0;

  function geser(y) { return "translate3d(0," + y.toFixed(2) + "px,0)"; }

    if (window.ScrollTimeline) {
    var timeline = new ScrollTimeline({ source: document.documentElement });
    var animasi = [];

    var pasang = function () {
      var h = hero.offsetHeight;
      if (!h || h === tinggi) return;
      tinggi = h;
      animasi.forEach(function (a) { a.cancel(); });
      animasi = layers.map(function (l) {
        return l.el.animate(
                    { transform: [geser(0), geser(h * l.s)] },
          { timeline: timeline, rangeStart: "0px", rangeEnd: h + "px", fill: "both" }
        );
      });
      if (teks) {
        animasi.push(teks.animate(
          { transform: [geser(0), geser(h * 0.4)], opacity: [1, 0] },
          { timeline: timeline, rangeStart: "0px", rangeEnd: h * 0.6 + "px", fill: "both" }
        ));
      }
    };

    new ResizeObserver(pasang).observe(hero);
    pasang();
    return;
  }

  var tunggu = false, terakhir = -1;

  function ukur() { tinggi = hero.offsetHeight; terakhir = -1; gambar(); }

  function gambar() {
    tunggu = false;
    var y = Math.min(Math.max(window.scrollY, 0), tinggi);
    if (y === terakhir) return;
    terakhir = y;
    for (var i = 0; i < layers.length; i++) layers[i].el.style.transform = geser(y * layers[i].s);
    if (teks) {
      teks.style.transform = geser(y * 0.4);
      teks.style.opacity = Math.max(0, 1 - y / (tinggi * 0.6 || 1)).toFixed(3);
    }
  }

  window.addEventListener("scroll", function () {
    if (tunggu) return;
    tunggu = true;
    requestAnimationFrame(gambar);
  }, { passive: true });
  window.addEventListener("resize", ukur);
  window.addEventListener("halaman-tampil", function (e) { if (e.detail === "index") ukur(); });
  ukur();
})();

(function () {
  var bintang = document.querySelector(".bintang");
  if (!bintang || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var LAJU = -0.15;
  var UBIN = 220;

  function gerak() {
    var y = Math.max(window.scrollY, 0);
    bintang.style.transform = "translate3d(0," + ((y * LAJU) % UBIN).toFixed(2) + "px,0)";
  }

  window.addEventListener("scroll", gerak, { passive: true });
  gerak();
})();;
(function () {
  var NAMA = ["index", "jadwal"];
  var JUDUL = { index: "Beranda", jadwal: "Jadwal" };
  var SUDAH = /(^|\/)(global|index|supabase)\.js(\?|#|$)/;

  function berkas(n) { return n + ".html"; }

  var bagian = {}, siap = { index: true }, gagal = {}, skrip = {}, jalan = {};
  NAMA.forEach(function (n) { bagian[n] = document.querySelector('[data-halaman="' + n + '"]'); });

  var kini = null, menunggu = null;

  function dariHash() {
    var h = (location.hash || "").replace("#", "");
    return bagian[h] ? h : "index";
  }

  function ambil(url, ok, err) {
    var x = new XMLHttpRequest();
    x.onload = function () {
      if (x.status === 200 || (x.status === 0 && x.responseText)) ok(x.responseText);
      else err();
    };
    x.onerror = err;
    x.open("GET", url);
    x.send();
  }

  function tandaiSiap(n) {
    siap[n] = true;
    if (menunggu === n) { var d = menunggu; menunggu = null; tampil(d, bukanAwal.dorong); }
  }

  function pasang(n, html) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    var sec = bagian[n];
    var dasar = new URL(berkas(n), location.href).href;
    var tunggu = 1;
    function selesai() { if (--tunggu === 0) tandaiSiap(n); }

    Array.prototype.forEach.call(doc.querySelectorAll('link[rel="stylesheet"]'), function (l) {
      var href = l.getAttribute("href");
      if (!href) return;
      var abs = new URL(href, dasar).href;
      var ada = Array.prototype.some.call(document.querySelectorAll('link[rel="stylesheet"]'), function (x) { return x.href === abs; });
      if (ada) return;
      tunggu++;
      var c = document.createElement("link");
      c.rel = "stylesheet"; c.href = abs;
      c.onload = c.onerror = selesai;
      document.head.appendChild(c);
    });

    skrip[n] = [];
    Array.prototype.forEach.call(doc.body.querySelectorAll("script[src]"), function (s) {
      var src = s.getAttribute("src");
      if (src && !SUDAH.test(src)) skrip[n].push(new URL(src, dasar).href);
    });

    Array.prototype.forEach.call(doc.body.childNodes, function (el) {
      if (el.nodeType === 1) {
        if (el.tagName === "SCRIPT" || el.id === "siap") return;
        if (el.tagName === "NAV" && el.classList.contains("tabbar")) return;
      }
      sec.appendChild(document.importNode(el, true));
    });

    selesai();
  }

  function muat(n) {
    ambil(berkas(n), function (html) { pasang(n, html); }, function () {
      gagal[n] = true;
      console.error("Gagal memuat " + berkas(n) + ", memakai pindah halaman biasa.");
      if (menunggu === n) { menunggu = null; location.href = berkas(n); }
    });
  }

  function jalankanSkrip(n, sec) {
    var daftar = skrip[n];
    if (!daftar || !daftar.length || jalan[n]) return;
    jalan[n] = true;
    sec.style.visibility = "hidden";
    var i = 0;
    function lanjut() {
      if (i >= daftar.length) { requestAnimationFrame(function () { sec.style.visibility = ""; }); return; }
      var s = document.createElement("script");
      s.src = daftar[i++];
      s.onload = lanjut;
      s.onerror = function () { console.error("Gagal memuat " + s.src); lanjut(); };
      document.body.appendChild(s);
    }
    lanjut();
  }

  var bukanAwal = { dorong: false };

  function tampil(n, dorong) {
    if (!bagian[n] || n === kini) return;
    if (gagal[n]) { setTimeout(function () { location.href = berkas(n); }, document.querySelector(".tab.play") ? 800 : 0); return; }
    if (!siap[n]) { menunggu = n; bukanAwal.dorong = dorong; return; }

    var awal = kini === null;
    NAMA.forEach(function (k) { bagian[k].hidden = k !== n; });
    kini = n;
    document.title = JUDUL[n];
    if (dorong) { try { history.pushState(null, "", "#" + n); } catch (e) { location.hash = n; } }

    if (!awal) {
      if (window.lenis) { window.lenis.scrollTo(0, { immediate: true, force: true }); window.lenis.resize(); }
      window.scrollTo(0, 0);
    }
    jalankanSkrip(n, bagian[n]);
    window.dispatchEvent(new CustomEvent("halaman-tampil", { detail: n }));
    window.dispatchEvent(new CustomEvent("rute", { detail: n }));
  }

  window.addEventListener("popstate", function () { tampil(dariHash(), false); });

  window.Halaman = {
    sekarang: function () { return kini || dariHash(); },
    ke: function (n) { if (bagian[n]) tampil(n, true); else setTimeout(function () { location.href = berkas(n); }, 800); }
  };

  var awalan = dariHash();
  if (awalan !== "index") bagian.index.hidden = true;
  NAMA.forEach(function (n) { if (n !== "index") muat(n); });
  tampil(awalan, false);
})();

(function () {
  var $ = function (i) { return document.getElementById(i); };
  if (!$("semua-jadwal")) return;

  function pindah(e) {
    var ke = "jadwal";
    if (!window.Halaman) return;
    e.preventDefault();
    window.Halaman.ke(ke);
  }
  $("semua-jadwal").addEventListener("click", pindah);

})();

(function () {
  var $ = function (i) { return document.getElementById(i); };
  if (!window.db || !$("jadwal-dekat")) return;

  function buat(tag, teks, kelas) {
    var el = document.createElement(tag);
    if (teks) el.textContent = teks;
    if (kelas) el.className = kelas;
    return el;
  }
  function tampil(id, permintaan, kosong, gambar) {
    permintaan.then(function (r) {
      var ul = $(id);
      ul.textContent = "";
      if (r.error) { console.error("Supabase:", r.error.message); ul.appendChild(buat("li", "Data belum bisa dimuat", "kosong")); }
      else if (!r.data.length) ul.appendChild(buat("li", kosong, "kosong"));
      else r.data.forEach(function (b) { ul.appendChild(gambar(b)); });
    });
  }

  var d = new Date();
  var hariIni = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);

  tampil("jadwal-dekat", db.from("jadwal").select("*").gte("tanggal", hariIni).order("tanggal").order("jam").limit(3), "Belum ada jadwal", function (j) {
    var li = buat("li");
    var tgl = new Date(j.tanggal + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    li.appendChild(buat("b", tgl + " · " + j.jam.slice(0, 5)));
    li.appendChild(buat("small", j.posyandu + " · " + j.dusun));
    li.appendChild(buat("small", j.layanan));
    if (j.keterangan) li.appendChild(buat("small", j.keterangan));
    return li;
  });

  tampil("daftar-posyandu", db.from("posyandu").select("*").order("nama"), "Belum ada data Posyandu", function (p) {
    var isi = document.createDocumentFragment();
    var li = buat("li");
    isi.appendChild(li);
    li.appendChild(buat("b", p.nama));
    li.appendChild(buat("small", p.dusun));
    li.appendChild(buat("small", "Kader: " + p.kader));
    var nomor = p.kontak.replace(/\D/g, "").replace(/^0/, "62");
    if (nomor) {
      var a = buat("a", "Hubungi Kader via WhatsApp", "tombol-semua");
      a.href = "https://wa.me/" + nomor;
      a.target = "_blank";
      a.rel = "noopener";
      var baris = buat("li", "", "aksi-kader");
      baris.appendChild(a);
      isi.appendChild(baris);
    }
    return isi;
  });

  tampil("daftar-admin", db.from("kontak_admin").select("*").eq("aktif", true).order("id"), "Nomor admin belum diisi", function (a) {
    var li = buat("li");
    li.appendChild(buat("b", a.nama));
    var nomor = a.nomor.replace(/\D/g, "").replace(/^0/, "62");
    if (nomor) {
      var w = buat("a", "Hubungi Admin via WhatsApp", "tombol-semua");
      w.href = "https://wa.me/" + nomor;
      w.target = "_blank";
      w.rel = "noopener";
      li.appendChild(w);
    }
    return li;
  });

  tampil("daftar-foto", db.from("galeri").select("*").order("tanggal", { ascending: false }).order("id", { ascending: false }).limit(6), "Belum ada foto", function (f) {
    var li = buat("li");
    var img = buat("img");
    img.src = db.storage.from("kegiatan").getPublicUrl(f.berkas).data.publicUrl;
    img.alt = f.keterangan;
    img.loading = "lazy";
    li.appendChild(img);
    li.appendChild(buat("b", f.keterangan));
    li.appendChild(buat("small", new Date(f.tanggal + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })));
    return li;
  });

  db.from("informasi").select("teks").eq("aktif", true).order("id", { ascending: false }).then(function (r) {
    if (r.error || !r.data.length) return;
    var teks = r.data.map(function (x) { return x.teks; }).join("   •   ");
    var kotak = $("berjalan"), p = $("berjalan-teks");
    p.textContent = "";
    var satu = buat("span", teks), dua = buat("span", teks);
    dua.setAttribute("aria-hidden", "true");
    p.appendChild(satu);
    p.appendChild(dua);
    kotak.hidden = false;

    var LAJU = 55;
    function ukur() {
      if (!kotak.clientWidth) return;
      kotak.style.setProperty("--lebar", kotak.clientWidth + "px");
      kotak.style.setProperty("--lama", (satu.getBoundingClientRect().width / LAJU) + "s");
    }
    if (window.ResizeObserver) new ResizeObserver(ukur).observe(kotak);
    ukur();
  });
})();