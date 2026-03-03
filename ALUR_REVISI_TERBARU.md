# Alur Revisi Tugas - Dokumentasi Terbaru

## Alur Lengkap

### Sisi Mentor
```
1. Mentor Review Tugas (Status: Submitted)
   ↓
2. Mentor Kirim Revisi + Catatan
   ↓
3. Status → "Revision Required"
   ↓
4. Mentor TIDAK BISA Revisi Lagi
   ↓
5. Mentor Hanya Lihat Status:
   - "Menunggu karyawan untuk merevisi" (Revision Required)
   - "Revisi Diterima Karyawan" (Revision Submitted)
```

### Sisi Karyawan
```
1. Karyawan Submit Tugas
   ↓
2. Mentor Kirim Revisi
   ↓
3. Status → "Revision Required"
   ↓
4. Revisi Muncul di Tab "Revisi"
   ↓
5. Karyawan Lihat Catatan Revisi
   ↓
6. Karyawan Kirim Revisi Tugas
   ↓
7. Status → "Revision Submitted"
   ↓
8. Tampil Status "Revisi Diterima"
   ↓
9. Mentor Approve Revisi
```

## Komponen

### MentorTaskDetail.jsx
**Fitur:**
- Form revisi hanya saat status "Submitted"
- Status tracking tanpa tab
- Menampilkan "Menunggu karyawan untuk merevisi" saat Revision Required
- Menampilkan "Revisi Diterima Karyawan" saat Revision Submitted

**Status yang ditampilkan:**
- Submitted: Form revisi aktif
- Revision Required: Status "Menunggu karyawan"
- Revision Submitted: Status "Revisi Diterima Karyawan"

### RevisionTab.jsx
**Fitur:**
- Menampilkan catatan revisi dari mentor
- Form submit revisi (hanya jika belum submit)
- Status "Revisi Diterima" setelah submit
- Tracking tanggal revisi

**Kondisi:**
- Jika tidak ada revisi: Tampil pesan "Tidak ada revisi"
- Jika ada revisi & belum submit: Tampil catatan + form submit
- Jika sudah submit: Tampil status "Revisi Diterima"

## Workflow Status

| Status | Mentor | Karyawan | Deskripsi |
|--------|--------|----------|-----------|
| Submitted | Bisa revisi | Tidak bisa | Tugas dikirim untuk review |
| Revision Required | Tidak bisa revisi | Bisa submit revisi | Revisi dikirim ke karyawan |
| Revision Submitted | Bisa approve | Tidak bisa | Karyawan kirim revisi |
| Completed | Tidak bisa | Tidak bisa | Tugas selesai |

## Integrasi

### Di TugasSaya.jsx (Karyawan)
```jsx
import RevisionTab from '../../components/karyawan/RevisionTab';

// Tambahkan tab Revisi
{selectedTugas.workflow_status === 'Revision Required' && (
  <div className="border-t pt-4">
    <h3 className="font-semibold mb-3">Revisi</h3>
    <RevisionTab 
      tugas={selectedTugas}
      onRevisionSubmit={() => fetchTugas()}
    />
  </div>
)}
```

### Di Mentor Dashboard
```jsx
import MentorTaskDetail from '../../components/mentor/MentorTaskDetail';

// Gunakan saat mentor klik detail tugas
<MentorTaskDetail 
  taskId={selectedTaskId}
  onClose={() => setShowDetail(false)}
/>
```

## API Endpoints

### Mentor Kirim Revisi
```
POST /api/tugas/{id}/review
Body: {
  catatan_mentor: string,
  status: "Revision Required"
}
```

### Karyawan Submit Revisi
```
POST /api/tugas/{id}/submit
Body: {
  catatan_karyawan: string,
  is_revision: true
}
```

### Get Workflow History
```
GET /api/tugas/{id}/workflow-history
Response: [
  {
    action: "revision_sent",
    catatan_mentor: string,
    created_at: timestamp
  },
  {
    action: "revision_submitted",
    catatan_karyawan: string,
    created_at: timestamp
  }
]
```

## Testing

- [ ] Mentor bisa kirim revisi saat Submitted
- [ ] Status berubah ke Revision Required
- [ ] Mentor tidak bisa revisi lagi
- [ ] Karyawan lihat revisi di tab Revisi
- [ ] Karyawan lihat catatan revisi
- [ ] Karyawan kirim revisi
- [ ] Status berubah ke Revision Submitted
- [ ] Mentor lihat status "Revisi Diterima"
- [ ] Karyawan lihat status "Revisi Diterima"