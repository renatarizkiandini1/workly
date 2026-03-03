# Komponen TaskDetailModal - Dokumentasi

## Deskripsi
Komponen modal untuk menampilkan detail tugas karyawan dengan fitur revisi.

## Fitur

### Tab "Semua"
- Menampilkan semua tugas karyawan
- Tidak ada perubahan dari sebelumnya

### Detail Modal
- **Hilangkan**: Button "Batal" dan "Simpan Review"
- **Tampilkan**: 
  - Informasi detail tugas (deskripsi, status, deadline, progress)
  - Catatan mentor (jika ada)
  - Tab Revisi (hanya jika status "Revision Required")

### Tab Revisi
- Hanya muncul saat status "Revision Required"
- Menampilkan catatan revisi dari mentor
- Form untuk submit revisi tugas
- Status "Revisi Diterima" setelah submit

## Props

```jsx
<TaskDetailModal 
  tugas={selectedTask}
  onClose={() => setShowModal(false)}
/>
```

| Prop | Type | Deskripsi |
|------|------|-----------|
| tugas | Object | Data tugas yang akan ditampilkan |
| onClose | Function | Callback untuk menutup modal |

## Penggunaan di TugasSaya.jsx

```jsx
import TaskDetailModal from '../../components/karyawan/TaskDetailModal';

// Di dalam render
{showModal && selectedTugas && (
  <TaskDetailModal 
    tugas={selectedTugas}
    onClose={() => {
      setShowModal(false);
      fetchTugas();
    }}
  />
)}
```

## Struktur Modal

```
Modal
├── Header (Judul + Close Button)
├── Detail Section
│   ├── Deskripsi
│   ├── Status & Deadline
│   ├── Progress Bar
│   └── Catatan Mentor (jika ada)
└── Revision Section (jika status = "Revision Required")
    └── RevisionTab Component
```

## Status Workflow

| Status | Tampilan |
|--------|----------|
| Assigned | Detail saja |
| Acknowledged | Detail saja |
| In Progress | Detail saja |
| Submitted | Detail saja |
| Under Review | Detail saja |
| Revision Required | Detail + Tab Revisi |
| Revision Submitted | Detail + Status Revisi Diterima |
| Completed | Detail saja |

## Styling

- Modal: Fixed overlay dengan background semi-transparent
- Header: Bold text dengan close button
- Detail: Grid layout untuk informasi
- Progress: Gradient bar dengan persentase
- Catatan: Yellow alert box
- Revisi: Border-top separator

## Integrasi dengan TugasSaya.jsx

Ganti modal lama dengan komponen baru:

```jsx
// Hapus renderModalContent() function
// Hapus semua button (Batal, Simpan Progress, Submit, dll)

// Gunakan TaskDetailModal
{showModal && selectedTugas && (
  <TaskDetailModal 
    tugas={selectedTugas}
    onClose={() => {
      setShowModal(false);
      fetchTugas();
    }}
  />
)}
```

## Catatan

- Semua tugas tetap muncul di tab "Semua"
- Detail modal hanya menampilkan informasi
- Revisi hanya bisa dilakukan di tab "Revisi" saat status "Revision Required"
- Tidak ada button aksi di detail modal