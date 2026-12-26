/* Jadwal untuk warga: tampil, filter, reset, cetak */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var tabel = $("tabel-jadwal"), info = $("info-jadwal");
  var dusun = $("f-dusun"), bulan = $("f-bulan");
  var data = [], siap = false;

  function tanggal(t, opsi) { return new Date(t + "T00:00:00").toLocaleDateString("id-ID", opsi); }

  function isiPilihan(select, nilai, label) {
    var lama = select.value;
    while (select.options.length > 1) select.remove(1);
    nilai.forEach(function (v) { select.add(new Option(label(v), v)); });
    select.value = nilai.indexOf(lama) < 0 ? "" : lama;
  }
  function unik(daftar) { return daftar.filter(function (v, i) { return daftar.indexOf(v) === i; }).sort(); }

  function gambar() {
    if (!siap) return;
    tabel.textContent = "";
    var hasil = data.filter(function (j) {
      return (!dusun.value || j.dusun.trim() === dusun.value) && (!bulan.value || j.tanggal.slice(0, 7) === bulan.value);
    });
    hasil.forEach(function (j) {
      var tr = tabel.insertRow();
      [["Tanggal", tanggal(j.tanggal, { weekday: "long", day: "numeric", month: "long", year: "numeric" })],
       ["Jam", j.jam.slice(0, 5)], ["Posyandu", j.posyandu], ["Dusun", j.dusun],
       ["Layanan", j.layanan], ["Keterangan", j.keterangan || "-"]].forEach(function (k) {
        var td = tr.insertCell();
        td.setAttribute("data-label", k[0]);
        td.textContent = k[1];
      });
    });
    info.textContent = hasil.length ? "" : "Belum ada jadwal";
  }

  async function muat() {
    if (!window.db) { info.textContent = "Data belum bisa dimuat."; return; }
    var r = await window.db.from("jadwal").select("*").order("tanggal").order("jam");
    if (r.error) {
      console.error("Supabase:", r.error.message);
      info.textContent = "Data belum bisa dimuat.";
      return;
    }
    data = r.data;
    siap = true;
    isiPilihan(dusun, unik(data.map(function (j) { return j.dusun.trim(); })), function (v) { return v; });
    isiPilihan(bulan, unik(data.map(function (j) { return j.tanggal.slice(0, 7); })), function (v) {
      return tanggal(v + "-01", { month: "long", year: "numeric" });
    });
    gambar();
  }

  dusun.addEventListener("change", gambar);
  bulan.addEventListener("change", gambar);
  $("reset").addEventListener("click", function () { dusun.value = ""; bulan.value = ""; gambar(); });
  $("cetak").addEventListener("click", function () { window.print(); });
  window.addEventListener("halaman-tampil", function (e) { if (e.detail === "jadwal") muat(); });
  muat();
})();
