// js/app.js

// KONFIGURASI APLIKASI
const SPREADSHEET_ID = "1uhg28YjA6WsmJfg_1PiXzkmuwKoaf6LQexs3cURcFL8"; // ID Spreadsheet Anda
// ⚠️ PENTING: Ganti URL di bawah ini dengan URL Web App Anda setelah langkah Deploy di bawah selesai
const API_URL = "https://script.google.com/macros/s/AKfycbx...GANTI_DENGAN_URL_DEPLOY_ANDA.../exec"; 

// Fungsi Login Sederhana (Menyimpan sesi di browser)
function login() {
    const userInput = document.getElementById('username');
    if (userInput) {
        const user = userInput.value.trim();
        if (user) {
            localStorage.setItem('ddi_user', user);
            
            // Sembunyikan form login, tampilkan dashboard
            const loginCard = document.getElementById('loginCard');
            if(loginCard) loginCard.style.display = 'none';
            
            const dashboard = document.getElementById('dashboard');
            if (dashboard) {
                dashboard.style.display = 'block';
                document.getElementById('namaUser').innerText = user;
            }
        } else {
            alert("Silakan masukkan Username/NIP!");
        }
    }
}

// Cek apakah user sudah login saat halaman dimuat
window.onload = function() {
    const savedUser = localStorage.getItem('ddi_user');
    if (savedUser && document.getElementById('dashboard')) {
        document.getElementById('dashboard').style.display = 'block';
        document.getElementById('namaUser').innerText = savedUser;
        
        const loginForm = document.getElementById('loginCard');
        if(loginForm) loginForm.style.display = 'none';
    }
    
    // Update Tanggal Hari Ini (Bahasa Indonesia)
    const tgl = document.getElementById('tanggalHariIni');
    if(tgl) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        tgl.innerText = new Date().toLocaleDateString('id-ID', options);
    }
};

// Fungsi Absen Masuk / Keluar
function absenMasuk() {
    kirimAbsensi("MASUK");
}

function absenKeluar() {
    kirimAbsensi("KELUAR");
}

function kirimAbsensi(status) {
    const user = localStorage.getItem('ddi_user') || "Guru DDI";
    const waktu = new Date().toLocaleString('id-ID');
    const tombol = event.target;
    const teksAsli = tombol.innerText;
    
    // Ubah tombol jadi loading agar tidak diklik 2x
    tombol.innerText = "⏳ Memproses...";
    tombol.disabled = true;

    // Kirim ke Google Sheets via Apps Script Web App
    fetch(API_URL, {
        method: 'POST',
        mode: 'no-cors', // Wajib untuk Google Apps Script
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            action: 'absen',
            spreadsheetId: SPREADSHEET_ID, 
            nama: user,
            status: status,
            waktu: waktu,
            instansi: 'DDI Mattoanging Bantaeng'
        })
    }).then(() => {
        alert(`✅ Alhamdulillah, Absensi ${status} berhasil dicatat ke Spreadsheet!`);
        tombol.innerText = teksAsli;
        tombol.disabled = false;
    }).catch(err => {
        console.error(err);
        alert('❌ Gagal terhubung ke server. Pastikan koneksi internet lancar.');
        tombol.innerText = teksAsli;
        tombol.disabled = false;
    });
}

// Fungsi Logout
function logout() {
    localStorage.removeItem('ddi_user');
    window.location.href = 'index.html';
}
