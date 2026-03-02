<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Tugas extends Model
{
    use HasFactory;

    protected $table = 'tugas'; // Nama tabel di database
    protected $primaryKey = 'tugas_id'; // Karena PK kamu bukan 'id'
    
    // Kolom yang boleh diisi (Mass Assignment)
    protected $fillable = [
        'mentor_id', 'judul_tugas', 'deskripsi_tugas', 
        'tanggal_mulai', 'tanggal_selesai', 'status', 'parameter_monitoring'
    ];

    // Relasi: Satu tugas dimiliki oleh satu Mentor (User)
    public function mentor()
    {
        return $this->belongsTo(User::class, 'mentor_id', 'user_id');
    }

    // Relasi: Satu tugas bisa punya banyak aktivitas
    public function aktivitas()
    {
        return $this->hasMany(Aktivitas::class, 'tugas_id', 'tugas_id');
    }
}