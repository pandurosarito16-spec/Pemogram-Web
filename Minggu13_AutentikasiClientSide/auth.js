const API = "https://dummyjson.com";
const KUNCI = "token-blog";

// Menyimpan token ke localStorage jika "Ingat saya" dicentang, jika tidak ke sessionStorage
function simpanToken(token, ingat = false) {
  if (ingat) {
    localStorage.setItem(KUNCI, token);
  } else {
    sessionStorage.setItem(KUNCI, token);
  }
}

// Membaca token dari sessionStorage maupun localStorage
function ambilToken() {
  return sessionStorage.getItem(KUNCI) || localStorage.getItem(KUNCI);
}

// Menghapus token dari kedua penyimpanan
function hapusToken() {
  sessionStorage.removeItem(KUNCI);
  localStorage.removeItem(KUNCI);
}

function sudahLogin() { return ambilToken() !== null; }


// Mengirim username dan password ke API, lalu menyimpan token dari respons
async function login(username, password, ingat = false) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Login gagal");
  simpanToken(data.accessToken, ingat);
  return data;
}


// Penjaga halaman: alihkan ke login.html jika belum login
function wajibLogin() {
  if (!sudahLogin()) location.replace("login.html");
}


// Fetch yang otomatis menyertakan header Authorization dan memeriksa status 401
async function fetchAman(url, opsi = {}) {
  const res = await fetch(url, {
    ...opsi,
    headers: { ...opsi.headers, Authorization: `Bearer ${ambilToken()}` },
  });
  if (res.status === 401) {
    hapusToken();
    location.replace("login.html?sesi=habis");
    throw new Error("Sesi berakhir");
  }
  return res;
}


// Menghapus token lalu kembali ke halaman login
function logout() {
  hapusToken();
  location.href = "login.html";
}


// Membaca payload token hanya untuk menampilkan informasi, BUKAN untuk memutuskan keamanan
function bacaToken(token) {
  const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(atob(payload));
}
