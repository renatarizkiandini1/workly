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
        'catatan_karyawan', 'catatan_mentor', 'catatan_klarifikasi', 'jawaban_klarifikasi',
        'progres', 'elapsed_time', 'tanggal_submit', 'skor', 'bukti_file', 'project_file',
        'acknowledged_at', 'started_at', 'submitted_at', 'reviewed_at', 'completed_at', 'archived_at',
        'clarification_requested_at', 'clarification_answered_at',
        'revision_started_at', 'revision_submitted_at',
        'revision_count', 'revision_history', 'dokumen_pendukung', 'riwayat_reassign'
    ];

    protected $casts = [
        'instruksi' => 'array',
        'kpi' => 'array',
        'revision_history' => 'array',
        'dokumen_pendukung' => 'array',
        'riwayat_reassign'  => 'array',
        'deadline' => 'datetime',
        'tanggal_submit' => 'datetime',
        'acknowledged_at' => 'datetime',
        'started_at' => 'datetime',
        'submitted_at' => 'datetime',
        'reviewed_at' => 'datetime',
        'completed_at' => 'datetime',
        'archived_at' => 'datetime',
        'clarification_requested_at' => 'datetime',
        'clarification_answered_at' => 'datetime'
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

    // Relasi: Satu tugas bisa punya banyak progress harian
    public function progressHarian()
    {
        return $this->hasMany(TugasProgress::class, 'tugas_id', 'tugas_id')->orderBy('hari_ke', 'asc');
    }

    // Relasi: Satu tugas bisa punya banyak riwayat klarifikasi
    public function clarificationHistory()
    {
        return $this->hasMany(ClarificationHistory::class, 'tugas_id', 'tugas_id')->orderBy('question_date', 'asc');
    }
}