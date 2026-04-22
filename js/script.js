let elJam = document.getElementById("jamnya");
let elTgl = document.getElementById("tanggalnya");
let elSalam = document.getElementById("salamnya")
let elTampilWaktu = document.getElementById("tampilwaktu");
let elInputTugas = document.getElementById("inputtugas");
let elListTugas = document.getElementById("listtugas");
let elHitung = document.getElementById("hitungtugas");
let elTempatLink = document.getElementById("tempatlink");
let elInputNamaLink = document.getElementById("inputnamalink");
let elInputUrlLink = document.getElementById("inputurllink");
let elInputMenit = document.getElementById("inputmenit");
let elPilihUrut = document.getElementById("pilihurutkan");

let daftarTugas = JSON.parse(localStorage.getItem("daftugas")) || [];
let daftarLink = JSON.parse(localStorage.getItem("daftlink")) || [];


function jalaninJam() {
  let hariList = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  let bulanList = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  function updateJam() {
    let skrg = new Date()
    let j = skrg.getHours()
    let m = skrg.getMinutes()
    let d = skrg.getSeconds()

    elJam.textContent = String(j).padStart(2,"0") + ":" + String(m).padStart(2,"0") + ":" + String(d).padStart(2,"0");
    elTgl.textContent = hariList[skrg.getDay()] + ", " + bulanList[skrg.getMonth()] + " " + skrg.getDate() + ", " + skrg.getFullYear();

    if (j >= 5 && j < 12) elSalam.textContent = "Good Morning ☀️";
    else if (j >= 12 && j < 15) elSalam.textContent = "Good Afternoon 🌤️";
    else if (j >= 15 && j < 19) elSalam.textContent = "Good Evening 🌇";
    else elSalam.textContent = "Good Night 🌙";
  }

  updateJam();
  setInterval(updateJam, 1000)
}

jalaninJam();

let intervalTimer = null
let sedangJalan = false
let sisaDetik = 25 * 60
let totalDetik = 25 * 60

function formatWaktu(detik) {
  return String(Math.floor(detik/60)).padStart(2,"0") + ":" + String(detik%60).padStart(2,"0")
}

function updateTampilan() { elTampilWaktu.textContent = formatWaktu(sisaDetik) }

function mulaiTimer() {
  if (sedangJalan) return
  sedangJalan = true
  intervalTimer = setInterval(function() {
    if (sisaDetik <= 0) {
      clearInterval(intervalTimer)
      sedangJalan = false
      tampilNotif("🎉 Timer selesai! Waktunya istirahat.")
      return
    }
    sisaDetik--
    updateTampilan()
  }, 1000)
}

function stopTimer() {
  clearInterval(intervalTimer)
  sedangJalan = false
}

function resetTimer() {
  clearInterval(intervalTimer)
  sedangJalan = false
  sisaDetik = totalDetik
  updateTampilan()
}

function setTimer() {
  let menit = parseInt(elInputMenit.value) || 25
  if (menit < 1) menit = 1
  if (menit > 120) menit = 120
  totalDetik = menit * 60
  sisaDetik = totalDetik
  clearInterval(intervalTimer)
  sedangJalan = false
  updateTampilan()
}

updateTampilan()

function simpanTugas() { localStorage.setItem("daftugas", JSON.stringify(daftarTugas)) }

function tambahTugas() {
  let teks = elInputTugas.value.trim()
  if (!teks) { tampilNotif("⚠️ Tugas tidak boleh kosong!"); return }
  let ada = daftarTugas.some(function(t) { return t.nama.toLowerCase() === teks.toLowerCase() })
  if (ada) { tampilNotif("⚠️ Tugas sudah ada!"); return }
  daftarTugas.push({ id: Date.now(), nama: teks, selesai: false })
  simpanTugas()
  elInputTugas.value = ""
  tampilTugas()
  tampilNotif("✅ Tugas ditambahkan!")
}

elInputTugas.addEventListener("keydown", function(e) {
  if (e.key === "Enter") tambahTugas()
})

function ceklissTugas(id) {
  daftarTugas = daftarTugas.map(function(t) {
    if (t.id === id) return { id: t.id, nama: t.nama, selesai: !t.selesai }
    return t
  })
  simpanTugas()
  tampilTugas()
}

function hapusTugas(id) {
  daftarTugas = daftarTugas.filter(function(t) { return t.id !== id })
  simpanTugas()
  tampilTugas()
  tampilNotif("🗑 Tugas dihapus")
}

function editTugas(id) {
  let item = document.getElementById("tugas-" + id)
  let elNama = item.querySelector(".namatugas")
  let tugasLama = daftarTugas.find(function(t) { return t.id === id }).nama

  let input = document.createElement("input")
  input.type = "text"
  input.value = tugasLama
  elNama.innerHTML = ""
  elNama.appendChild(input)
  input.focus()

  function simpanEdit() {
    let baru = input.value.trim()
    if (!baru) { tampilTugas(); return }
    let duplikat = daftarTugas.some(function(t) {
      return t.id !== id && t.nama.toLowerCase() === baru.toLowerCase()
    })
    if (duplikat) { tampilNotif("⚠️ Tugas sudah ada!"); tampilTugas(); return }
    daftarTugas = daftarTugas.map(function(t) {
      if (t.id === id) return { id: t.id, nama: baru, selesai: t.selesai }
      return t
    })
    simpanTugas()
    tampilTugas()
  }

  input.addEventListener("blur", simpanEdit)
  input.addEventListener("keydown", function(e) {
    if (e.key === "Enter") simpanEdit()
    if (e.key === "Escape") tampilTugas()
  })
}

function tampilTugas() {
  let urutan = elPilihUrut.value
  let sorted = daftarTugas.slice()

  if (urutan === "aktif") sorted.sort(function(a,b) { return a.selesai - b.selesai })
  else if (urutan === "selesai") sorted.sort(function(a,b) { return b.selesai - a.selesai })
  else if (urutan === "abjad") sorted.sort(function(a,b) { return a.nama.localeCompare(b.nama) })

  elListTugas.innerHTML = ""
  sorted.forEach(function(t) {
    let li = document.createElement("li")
    li.className = "itemtugas" + (t.selesai ? " sudahselesai" : "")
    li.id = "tugas-" + t.id

    let cek = document.createElement("div")
    cek.className = "ceknya" + (t.selesai ? " aktifcek" : "")
    cek.textContent = t.selesai ? "✓" : ""
    cek.onclick = function() { ceklissTugas(t.id) }

    let nama = document.createElement("span")
    nama.className = "namatugas"
    nama.textContent = t.nama

    let aksi = document.createElement("div")
    aksi.className = "aksitugas"

    let tmbEdit = document.createElement("button")
    tmbEdit.className = "tmbedit"
    tmbEdit.textContent = "Edit"
    tmbEdit.onclick = function() { editTugas(t.id) }

    let tmbHapus = document.createElement("button")
    tmbHapus.className = "tmbhapus"
    tmbHapus.textContent = "Delete"
    tmbHapus.onclick = function() { hapusTugas(t.id) }

    aksi.appendChild(tmbEdit)
    aksi.appendChild(tmbHapus)
    li.appendChild(cek)
    li.appendChild(nama)
    li.appendChild(aksi)
    elListTugas.appendChild(li)
  })

  let selesai = daftarTugas.filter(function(t) { return t.selesai }).length
  elHitung.textContent = daftarTugas.length + " tasks · " + selesai + " done"
}

tampilTugas()

function simpanLink() { localStorage.setItem("daftlink", JSON.stringify(daftarLink)) }

function tambahLink() {
  let nama = elInputNamaLink.value.trim()
  let url = elInputUrlLink.value.trim()
  if (!nama || !url) { tampilNotif("⚠️ Nama dan URL wajib diisi!"); return }
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    tampilNotif("⚠️ URL harus diawali https://"); return
  }
  daftarLink.push({ id: Date.now(), nama: nama, url: url })
  simpanLink()
  elInputNamaLink.value = ""
  elInputUrlLink.value = ""
  tampilLink()
  tampilNotif("🔗 Link ditambahkan!")
}

function hapusLink(id) {
  daftarLink = daftarLink.filter(function(l) { return l.id !== id })
  simpanLink()
  tampilLink()
}

function tampilLink() {
  elTempatLink.innerHTML = ""
  daftarLink.forEach(function(l) {
    let a = document.createElement("a")
    a.href = l.url
    a.target = "_blank"
    a.rel = "noopener"
    a.className = "itemlink"
    a.textContent = "🌐 " + l.nama

    let tmbDel = document.createElement("button")
    tmbDel.className = "tmbhapuslink"
    tmbDel.textContent = "✕"
    tmbDel.onclick = function(e) { e.preventDefault(); hapusLink(l.id) }

    a.appendChild(tmbDel)
    elTempatLink.appendChild(a)
  })
}

tampilLink()

function tampilNotif(pesan) {
  document.querySelectorAll(".notif").forEach(function(el) { el.remove() })
  let div = document.createElement("div")
  div.className = "notif"
  div.textContent = pesan
  document.body.appendChild(div)
  setTimeout(function() { div.remove() }, 2800)
}