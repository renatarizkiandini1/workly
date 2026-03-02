# Modal Login - Frontend

## Komponen yang Dibuat

### 1. Modal.jsx
Komponen reusable untuk menampilkan notifikasi success/error dengan:
- Auto close setelah 3 detik
- Icon success (✓) atau error (✗)
- Warna hijau untuk success, merah untuk error
- Tombol close manual

### 2. LoginPage.jsx
Halaman login lengkap dengan:
- Form email & password
- Loading state
- Modal notifikasi berhasil/gagal
- Styling dengan Tailwind CSS
- Auto redirect ke dashboard setelah login berhasil

## Cara Menggunakan

### Import di App.jsx atau Router
```javascript
import LoginPage from './pages/LoginPage';

// Di router
<Route path="/login" element={<LoginPage />} />
```

### Atau gunakan komponen Login.jsx yang sudah diupdate
```javascript
import Login from './components/Login';
```

## Fitur Modal

### Success (Login Berhasil)
- Background hijau
- Icon checkmark
- Pesan dari backend: "Login berhasil"
- Auto redirect ke dashboard setelah 1.5 detik

### Error (Login Gagal)
- Background merah
- Icon X
- Pesan dari backend: "Email atau password salah"
- Form tetap terbuka untuk retry

## Response Backend

Backend sudah mengirim message yang ditampilkan di modal:

**Success Response:**
```json
{
  "status": true,
  "message": "Login berhasil",
  "token": "...",
  "user": {...}
}
```

**Error Response:**
```json
{
  "status": false,
  "message": "Email atau password salah"
}
```

## Testing

1. Jalankan backend: `php artisan serve`
2. Jalankan frontend: `npm run dev`
3. Buka: `http://localhost:5173/login`
4. Test dengan:
   - Email benar + Password benar → Modal hijau "Login berhasil"
   - Email/Password salah → Modal merah "Email atau password salah"

## Customisasi Modal

Untuk menggunakan modal di komponen lain:
```javascript
import Modal from './components/Modal';

const [modal, setModal] = useState({ show: false, type: '', message: '' });

// Tampilkan success
setModal({ show: true, type: 'success', message: 'Berhasil!' });

// Tampilkan error
setModal({ show: true, type: 'error', message: 'Gagal!' });

// Di JSX
<Modal 
  show={modal.show} 
  onClose={() => setModal({ ...modal, show: false })} 
  type={modal.type} 
  message={modal.message} 
/>
```
