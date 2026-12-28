(function () {
  if (window.__muat) return;
  window.__muat = true;
  if (!Element.prototype.animate || !window.IntersectionObserver ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var MIN = 450, MAKS = 8000, antre = [];

  var css = document.createElement("style");
  css.textContent =
    ".sk-sembunyi{display:none!important}" +
    ".sk{display:grid;gap:10px;margin:0}" +
    ".sk i,.sk-tutup::after{background:linear-gradient(100deg,#8a93a8 30%,#b9c0d0 50%,#8a93a8 70%) 0 0/250% 100%;animation:sk-kilau 1.2s linear infinite}" +
    ".sk i{display:block;height:74px;border-radius:14px;opacity:.35}" +
    ".sk-foto{grid-template-columns:1fr 1fr}.sk-foto i{height:auto;aspect-ratio:1}" +
    ".sk-tabel i{height:52px}" +
    ".sk-angka{display:inline-block;width:2em}.sk-angka i{height:1.1em;border-radius:6px}" +
    "@media(min-width:900px){.sk-foto{grid-template-columns:repeat(3,1fr)}}" +
    ".sk-tutup>*{visibility:hidden}" +
    ".sk-tutup::after{content:'';position:absolute;inset:16px;border-radius:14px;opacity:.35}" +
    "@keyframes sk-kilau{to{background-position:-250% 0}}" +
    "@media print{.sk{display:none}}";
  document.head.appendChild(css);

  function saatTerlihat(el, fn) {
    var io = new IntersectionObserver(function (e) {
      if (!e[e.length - 1].isIntersecting) return;
      io.disconnect();
      (function cek() {
        if (getComputedStyle(el).visibility === "hidden") requestAnimationFrame(cek);
        else fn();
      })();
    });
    io.observe(el);
  }

  function alir(daftar) {
    Array.prototype.forEach.call(daftar, function (el, i) {
      el.animate(
        [{ opacity: 0, translate: "0 -18px" }, { opacity: 1, translate: "0 0" }],
        { duration: 450, delay: 120 + Math.min(i, 12) * 80, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
      );
    });
  }

  function sapu(el) {
    el.animate(
      [{ clipPath: "inset(-40px -40px 100% -40px)" }, { clipPath: "inset(-40px -40px -40px -40px)" }],
      { duration: 700, easing: "cubic-bezier(.65,0,.35,1)", fill: "backwards" }
    );
  }

  function kerangka(el, jenis, siap) {
    var target = jenis === "tabel" ? el.closest("table") : el;
    var sk = document.createElement(jenis === "angka" ? "span" : "div");
    sk.className = "sk sk-" + jenis;
    sk.setAttribute("aria-hidden", "true");
    sk.innerHTML = new Array((jenis === "angka" ? 1 : jenis === "foto" ? 4 : 3) + 1).join("<i></i>");
    target.parentNode.insertBefore(sk, target);
    target.classList.add("sk-sembunyi");
    var info = target.parentNode.querySelector("#info-jadwal");
    if (info) info.classList.add("sk-sembunyi");

    var mulai = Date.now();
    var tugas = { cek: function (paksa) {
      if (tugas.selesai || !(paksa || siap())) return;
      tugas.selesai = true;
      setTimeout(function () {
        saatTerlihat(sk, function () {
          sk.remove();
          target.classList.remove("sk-sembunyi");
          if (info) info.classList.remove("sk-sembunyi");
          if (jenis === "angka") alir([target]);
          else alir(jenis === "tabel" ? target.querySelectorAll("tr") : target.children);
        });
      }, Math.max(0, MIN - (Date.now() - mulai)));
    } };
    antre.push(tugas);
    setTimeout(function () { tugas.cek(true); }, MAKS);
  }

  function sekali(pilih, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(pilih), function (el) {
      if (el.__sk) return;
      el.__sk = true;
      fn(el);
    });
  }

  function pindai() {
    sekali("#jadwal-dekat,#daftar-posyandu,#daftar-foto,#daftar-admin", function (el) {
      var awal = el.firstElementChild;
      kerangka(el, el.id === "daftar-foto" ? "foto" : "daftar", function () { return awal.parentNode !== el; });
    });
    sekali("#tabel-jadwal", function (el) {
      kerangka(el, "tabel", function () {
        return !/^Memuat/.test(document.getElementById("info-jadwal").textContent);
      });
    });
    sekali(".kelola #isi", function (el) {
      kerangka(el, "tabel", function () { return el.rows.length > 0 && !/^Memuat/.test(el.textContent); });
    });
    sekali("#n-jadwal,#n-posyandu,#n-informasi", function (el) {
      var awal = el.firstChild;
      kerangka(el, "angka", function () { return el.firstChild !== awal && el.textContent !== "-"; });
    });

    /* Semua blok halaman: wipe saat terlihat */
    sekali(".hero,.konten>.blok,main.jadwal,main.kelola,main.login,.idc-face,.ringkas", function (el) {
      var tutup = el.matches(".login,.idc-face");
      if (tutup) el.classList.add("sk-tutup");
      else el.style.opacity = "0";
      saatTerlihat(el, function () {
        setTimeout(function () {
          el.classList.remove("sk-tutup");
          el.style.opacity = "";
          sapu(el);
          alir(el.querySelectorAll(el.matches(".ringkas") ? ":scope>div" : "h1,h2,.filter>*,form>*"));
        }, tutup ? MIN : 0);
      });
    });
  }

  pindai();
  new MutationObserver(function () {
    pindai();
    antre.forEach(function (t) { t.cek(); });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();