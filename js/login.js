(function () {
  var form = document.getElementById("form-login");
  var pesan = document.getElementById("pesan");
  var tombol = document.getElementById("masuk");

  function keAdmin() { location.replace("admin/index.html"); }

  if (window.db) {
    window.db.auth.getSession().then(function (s) {
      var sesi = s.data && s.data.session;
      if (sesi && !sesi.user.is_anonymous) keAdmin();
    });
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!window.db) { pesan.textContent = "Supabase belum tersambung."; return; }
    pesan.textContent = "";
    tombol.disabled = true;
    try {
      var r = await window.db.auth.signInWithPassword({
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("sandi").value
      });
      if (r.error) {
        pesan.textContent = r.error.code === "invalid_credentials"
          ? "Email atau kata sandi salah."
          : "Gagal masuk: " + r.error.message;
      } else {
        keAdmin();
        return;
      }
    } catch (err) {
      pesan.textContent = "Tidak bisa terhubung ke server.";
    }
    tombol.disabled = false;
  });
})();
