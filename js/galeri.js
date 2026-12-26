/* Halaman admin: unggah dan hapus foto kegiatan */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var form = $("form-galeri"), isi = $("isi"), pesan = $("pesan");
  var simpan = form.querySelector("[type=submit]");

  function alasan(e) {
    if (e.code === "PGRST205" || e.code === "42P01" || /bucket not found/i.test(e.message || "")) return "SQL galeri belum dijalankan di Supabase.";
    if (e.code === "42501" || /row-level security/i.test(e.message || "")) return "Harus login sebagai admin.";
    return e.message || "Tidak bisa terhubung.";
  }
  async function jalankan(permintaan) {
    var r = await permintaan;
    if (r.error) throw r.error;
    return r.data;
  }
  function kosong(teks) {
    isi.textContent = "";
    var td = isi.insertRow().insertCell();
    td.colSpan = 4; td.className = "kosong"; td.textContent = teks;
  }

  // Foto diperkecil (sisi terpanjang 1280px) supaya hemat kuota dan penyimpanan
  function kecilkan(berkas) {
    return new Promise(function (selesai, gagal) {
      var img = new Image(), u = URL.createObjectURL(berkas);
      img.onload = function () {
        var s = Math.min(1, 1280 / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(function (b) { b ? selesai(b) : gagal(new Error("Foto tidak bisa diproses.")); }, "image/jpeg", 0.8);
      };
      img.onerror = function () { URL.revokeObjectURL(u); gagal(new Error("Format foto tidak didukung. Pakai JPG atau PNG.")); };
      img.src = u;
    });
  }

  async function muat() {
    if (!window.db) return kosong("Supabase belum tersambung.");
    try {
      var data = await jalankan(db.from("galeri").select("*").order("tanggal", { ascending: false }).order("id", { ascending: false }));
      if (!data.length) return kosong("Belum ada foto");
      isi.textContent = "";
      data.forEach(function (f) {
        var tr = isi.insertRow();
        var img = document.createElement("img");
        img.src = db.storage.from("kegiatan").getPublicUrl(f.berkas).data.publicUrl;
        img.alt = f.keterangan;
        tr.insertCell().appendChild(img);
        [["Keterangan", f.keterangan], ["Tanggal", f.tanggal]].forEach(function (k) {
          var td = tr.insertCell();
          td.setAttribute("data-label", k[0]);
          td.textContent = k[1];
        });
        var b = document.createElement("button");
        b.type = "button"; b.textContent = "Hapus";
        b.onclick = async function () {
          if (!confirm("Hapus foto ini?")) return;
          try {
            await jalankan(db.storage.from("kegiatan").remove([f.berkas]));
            var hapus = await jalankan(db.from("galeri").delete().eq("id", f.id).select("id"));
            if (!hapus.length) throw { code: "42501" };
            pesan.textContent = "Foto dihapus."; await muat();
          } catch (e) { pesan.textContent = "Gagal menghapus: " + alasan(e); }
        };
        tr.insertCell().appendChild(b);
      });
    } catch (e) { kosong("Gagal memuat: " + alasan(e)); }
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!window.db) return;
    simpan.disabled = true;
    pesan.textContent = "Mengunggah…";
    var nama = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
    try {
      var foto = await kecilkan(form.elements.foto.files[0]);
      await jalankan(db.storage.from("kegiatan").upload(nama, foto, { contentType: "image/jpeg" }));
      try {
        await jalankan(db.from("galeri").insert({ berkas: nama, keterangan: form.elements.keterangan.value.trim(), tanggal: form.elements.tanggal.value }));
      } catch (err) {
        await db.storage.from("kegiatan").remove([nama]);
        throw err;
      }
      form.reset(); pesan.textContent = "Foto tersimpan."; await muat();
    } catch (err) { pesan.textContent = "Gagal mengunggah: " + alasan(err); }
    simpan.disabled = false;
  });

  kosong("Memuat…");
  muat();
})();
