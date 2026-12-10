// js/app.js
const SPREADSHEET_ID = "1uhg28YjA6WsmJfg_1PiXzkmuwKoaf6LQexs3cURcFL8";
const API_URL = "https://script.google.com/macros/s/AKfycbzfRbkzGbLVl-rcNJd308v7Fa9gQG4Qif3jyvzUD6vHSSSJmJf8JMk0M0CIdOx0AgR8qw/exec";

// Fungsi Login (Async ke Google Sheets)
async function login() {
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const btn = document.getElementById('btnLogin');
    
    if (!usernameInput || !passwordInput) return;
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    
    if (!username || !password) {
        alert("Silakan isi Username dan Password!");
        return;
    }

    btn.innerText = "⏳ Memproses...";
    btn.disabled = true;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify({ action: 'login', username: username, password: password })
        });
        const result = await response.json();

        if (result.status === 'success') {
            // Simpan data user ke localStorage
            localStorage.setItem('ddi_user', JSON.stringify(result.user));
            alert(`Selamat datang, ${result.user.nama}!`);
            
            // Routing berdasarkan Role
            if (result.user.role === 'admin') {
                window.location.href = 'master.html'; // Admin langsung ke Master Data
            } else {
                window.location.href = 'pengguna.html'; // Guru langsung ke Menu Absen
            }
        } else {
            alert("❌ " + result.message);
        }
    } catch (err) {
        console.error(err);
        alert("Gagal terhubung ke server. Cek koneksi internet.");
    } finally {
        btn.innerText = "MASUK";
        btn.disabled = false;
    }
}

// Cek sesi saat halaman dimuat
window.onload = function() {
    const savedUser = localStorage.getItem('ddi_user');
    if (savedUser) {
        const user = JSON.parse(savedUser);
        
        // Jika di halaman login, langsung arahkan sesuai role
        if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
            if (user.role === 'admin') window.location.href = 'master.html';
            else window.location.href = 'pengguna.html';
        }
        
        // Tampilkan nama user di halaman yang ada elemennya
        const namaEl = document.getElementById('namaUser');
        if (namaEl) namaEl.innerText = user.nama;
    }
    
    // Update Tanggal
    const tgl = document.getElementById('tanggalHariIni');
    if (tgl) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        tgl.innerText = new Date().toLocaleDateString('id-ID', options);
    }
};

// Fungsi Absen
function absenMasuk() { kirimAbsensi("MASUK"); }
function absenKeluar() { kirimAbsensi("KELUAR"); }

async function kirimAbsensi(status) {
    const savedUser = localStorage.getItem('ddi_user');
    if (!savedUser) { alert("Silakan login terlebih dahulu!"); window.location.href = 'index.html'; return; }
    
    const user = JSON.parse(savedUser);
    const waktu = new Date().toLocaleString('id-ID');
    const tombol = event.target;
    const teksAsli = tombol.innerText;
    
    tombol.innerText = "⏳ Memproses...";
    tombol.disabled = true;

    try {
        await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify({
                action: 'absen',
                nama: user.nama,
                role: user.role,
                status: status,
                waktu: waktu,
                instansi: 'DDI Mattoanging Bantaeng'
            })
        });
        alert(`✅ Alhamdulillah, Absensi ${status} berhasil dicatat!`);
    } catch (err) {
        alert('❌ Gagal terhubung ke server.');
    } finally {
        tombol.innerText = teksAsli;
        tombol.disabled = false;
    }
}

// Fungsi Tambah Akun (Khusus Admin di master.html)
async function tambahAkun() {
    const newUsername = document.getElementById('newUsername').value.trim();
    const newPassword = document.getElementById('newPassword').value.trim();
    const newNama = document.getElementById('newNama').value.trim();
    const newRole = document.getElementById('newRole').value;

    if (!newUsername || !newPassword || !newNama) {
        alert("Semua field harus diisi!");
        return;
    }

    const btn = document.getElementById('btnTambahAkun');
    btn.innerText = "⏳ Menyimpan...";
    btn.disabled = true;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify({ 
                action: 'tambah_akun', 
                newUsername, newPassword, newNama, newRole 
            })
        });
        const result = await response.json();
        
        if (result.status === 'success') {
            alert("✅ Akun berhasil dibuat!");
            document.getElementById('formTambahAkun').reset();
        } else {
            alert("❌ Gagal: " + result.message);
        }
    } catch (err) {
        alert("❌ Gagal terhubung ke server.");
    } finally {
        btn.innerText = "Simpan Akun";
        btn.disabled = false;
    }
}

// Fungsi Logout
function logout() {
    localStorage.removeItem('ddi_user');
    window.location.href = 'index.html';
}
