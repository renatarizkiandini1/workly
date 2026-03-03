<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Tugas extends Model
{
    use HasFactory;

    protected $table = 'tugas'; // Nama tabel di database
    protected $primaryKey = 'tugas_id'; // Karena PK kamu bukan 'id'
    
    protected $fillable = [
        'mentor_id', 'karyawan_id', 'judul_tugas', 'deskripsi_tugas', 
        'tanggal_mulai', 'tanggal_selesai', 'deadline', 'status', 
        'workflow_status', 'prioritas', 'instruksi', 'parameter_monitoring',
        'kpi', 'standar_output',
        'catatan_karyawan', 'catatan_mentor', 'catatan_klarifikasi',
        'progres', 'tanggal_submit', 'skor',
        'acknowledged_at', 'started_at', 'submitted_at', 'reviewed_at', 'completed_at', 'archived_at',
        'revision_count', 'revision_history', 'dokumen_pendukung'
    ];

    protected $casts = [
        'instruksi' => 'array',
        'kpi' => 'array',
        'revision_history' => 'array',
        'dokumen_pendukung' => 'array',
        'deadline' => 'datetime',
        'tanggal_submit' => 'datetime',
        'acknowledged_at' => 'datetime',
        'started_at' => 'datetime',
        'submitted_at' => 'datetime',
        'reviewed_at' => 'datetime',
        'completed_at' => 'datetime',
        'archived_at' => 'datetime'
    ];

    // Relasi: Satu tugas dimiliki oleh satu Mentor (User)
    public function mentor()
    {
        return $this->belongsTo(User::class, 'mentor_id', 'user_id');
    }

    // Relasi: Satu tugas ditugaskan ke satu Karyawan (User)
    public function karyawan()
    {
        return $this->belongsTo(User::class, 'karyawan_id', 'user_id');
    }

    // Relasi: Satu tugas bisa punya banyak aktivitas
    public function aktivitas()
    {
        return $this->hasMany(Aktivitas::class, 'tugas_id', 'tugas_id');
    }
}