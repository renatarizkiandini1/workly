# Fitur Revisi Tugas - Dokumentasi Implementasi

## Deskripsi Fitur

Fitur revisi memungkinkan mentor untuk mengirim catatan revisi kepada karyawan, dan karyawan dapat melihat revisi di tab khusus serta mengirim ulang tugas yang telah direvisi.

## Alur Revisi

```
Mentor Review Tugas
    ↓
Status: "Submitted" atau "Under Review"
    ↓
Mentor Kirim Revisi (Catatan + Status: "Revision Required")
    ↓
Mentor TIDAK BISA Revisi Lagi (Read-only)
    ↓
Karyawan Melihat Revisi di Tab "Revisi"
    ↓
Karyawan Lihat Catatan Revisi
    ↓
Karyawan Kirim Revisi Tugas
    ↓
Mentor Approve Revisi
```

## Komponen yang Dibuat

### 1. MentorTaskDetail.jsx
**Lokasi**: `src/components/mentor/MentorTaskDetail.jsx`

**Fitur**:
- Menampilkan detail tugas
- Form untuk mengirim revisi (hanya jika status "Submitted")
- Tab "Status Revisi" untuk melihat status revisi yang sudah dikirim
- Disable form revisi setelah revisi dikirim

**Props**:
- `taskId`: ID tugas
- `onClose`: Callback untuk menutup modal

**State**:
- `task`: Data tugas
- `revisionStatus`: Status revisi yang dikirim
- `revisionNotes`: Catatan revisi
- `activeTab`: Tab yang aktif (detail/status)

### 2. RevisionTab.jsx
**Lokasi**: `src/components/karyawan/RevisionTab.jsx`

**Fitur**:
- Menampilkan daftar revisi dari mentor
- Menampilkan catatan revisi yang dipilih
- Form untuk mengirim revisi tugas
- Tracking status revisi

**Props**:
- `tugas`: Data tugas
- `onRevisionSubmit`: Callback setelah revisi dikirim

**State**:
- `revisions`: Daftar revisi
- `selectedRevision`: Revisi yang dipilih
- `revisionNotes`: Catatan revisi dari karyawan

## API Endpoints

### Mentor - Mengirim Revisi
```
POST /api/tugas/{id}/revision
Body: {
  catatan_mentor: string,
  status: "Revision Required"
}
```

### Mentor - Melihat Status Revisi
```
GET /api/tugas/{id}/revision-status
Response: {
  id: number,
  tugas_id: number,
  created_at: timestamp,
  notes: string,
  status: "Revision Required"
}
```

### Karyawan - Melihat Revisi
```
GET /api/tugas/{id}/revisions
Response: [
  {
    id: number,
    tugas_id: number,
    catatan_mentor: string,
    created_at: timestamp
  }
]
```

### Karyawan - Kirim Revisi
```
POST /api/tugas/{id}/submit-revision
Body: {
  catatan_karyawan: string,
  is_revision: true
}
```

### Mentor - Approve Revisi
```
POST /api/tugas/{id}/approve-revision
Body: {
  skor: number,
  catatan_mentor: string,
  status: "Completed"
}
```

## Workflow Status

| Status | Deskripsi | Mentor Bisa Revisi | Karyawan Bisa Revisi |
|--------|-----------|-------------------|----------------------|
| Submitted | Tugas dikirim untuk review | Ya | Tidak |
| Under Review | Sedang di-review mentor | Ya | Tidak |
| Revision Required | Revisi dikirim ke karyawan | Tidak | Ya |
| Revision Submitted | Karyawan kirim revisi | Ya | Tidak |
| Completed | Tugas selesai | Tidak | Tidak |

## Integrasi dengan TugasSaya.jsx

Tambahkan tab "Revisi" di komponen TugasSaya:

```jsx
import RevisionTab from '../../components/karyawan/RevisionTab';

// Di dalam render modal
{selectedTugas.workflow_status === 'Revision Required' && (
  <div className="border-t pt-4">
    <RevisionTab 
      tugas={selectedTugas}
      onRevisionSubmit={() => fetchTugas()}
    />
  </div>
)}
```

## Integrasi dengan Mentor Dashboard

Tambahkan MentorTaskDetail di komponen mentor:

```jsx
import MentorTaskDetail from '../../components/mentor/MentorTaskDetail';

// Gunakan saat mentor klik detail tugas
<MentorTaskDetail 
  taskId={selectedTaskId}
  onClose={() => setShowDetail(false)}
/>
```

## Database Schema (Backend)

### Tabel: task_revisions
```sql
CREATE TABLE task_revisions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  tugas_id INT NOT NULL,
  mentor_id INT NOT NULL,
  catatan_mentor TEXT,
  status VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tugas_id) REFERENCES tugas(tugas_id),
  FOREIGN KEY (mentor_id) REFERENCES users(id)
);

CREATE TABLE task_revision_submissions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  tugas_id INT NOT NULL,
  karyawan_id INT NOT NULL,
  revision_id INT NOT NULL,
  catatan_karyawan TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tugas_id) REFERENCES tugas(tugas_id),
  FOREIGN KEY (karyawan_id) REFERENCES users(id),
  FOREIGN KEY (revision_id) REFERENCES task_revisions(id)
);
```

## Fitur Keamanan

1. **Input Validation**: Validasi ID tugas untuk mencegah SSRF
2. **Role-Based Access**: Hanya mentor yang bisa mengirim revisi
3. **Status Checking**: Cek status tugas sebelum allow revisi
4. **Audit Trail**: Catat semua aktivitas revisi di workflow_history

## Testing Checklist

- [ ] Mentor bisa mengirim revisi saat status "Submitted"
- [ ] Mentor tidak bisa revisi lagi setelah mengirim revisi
- [ ] Karyawan bisa melihat revisi di tab "Revisi"
- [ ] Karyawan bisa melihat catatan revisi dari mentor
- [ ] Karyawan bisa mengirim revisi tugas
- [ ] Status berubah menjadi "Revision Required" setelah mentor kirim revisi
- [ ] Status berubah menjadi "Revision Submitted" setelah karyawan kirim revisi
- [ ] Mentor bisa approve revisi dan ubah status menjadi "Completed"

## Catatan Implementasi

1. Pastikan backend sudah support endpoint revisi
2. Update workflow_status di database saat revisi dikirim
3. Tambahkan notifikasi real-time untuk revisi baru
4. Implementasi pagination untuk daftar revisi jika banyak
5. Tambahkan export revisi history ke PDF