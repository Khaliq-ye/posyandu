/* Penjaga halaman admin dan tombol keluar */
(function () {
  var halaman = document.documentElement;
  halaman.style.visibility = "hidden";

  function keLogin() { location.replace("../login.html"); }

  async function periksa() {
    if (!window.db) return keLogin();
    var s = await window.db.auth.getSession();
    var sesi = s.data && s.data.session;
    if (s.error || !sesi || sesi.user.is_anonymous) return keLogin();
    halaman.style.visibility = "";
  }
  periksa().catch(keLogin);

  addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });

  var tombol = document.getElementById("idc-logout");
  if (tombol) tombol.addEventListener("click", async function () {
    var kunci = "idc-profile-v1";
    try {
      if (localStorage.getItem(kunci + "-kotor") === "1" &&
          !confirm("Ada perubahan yang belum tersimpan ke server. Tetap keluar?")) return;
    } catch (e) {}
    if (window.db) await window.db.auth.signOut({ scope: "local" });
    try {
      ["", "-foto", "-kotor"].forEach(function (x) { localStorage.removeItem(kunci + x); });
    } catch (e) {}
    keLogin();
  });
})();

/* Menu grigi, dipakai di semua halaman admin */
(function () {
  var tombol = document.getElementById("idc-gbtn"), isi = document.getElementById("idc-menu");
  if (!tombol || !isi) return;
  function menu(buka) { isi.hidden = !buka; tombol.setAttribute("aria-expanded", buka); }
  tombol.addEventListener("click", function (e) { e.stopPropagation(); menu(isi.hidden); });
  document.addEventListener("click", function () { menu(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape") menu(false); });
})();
