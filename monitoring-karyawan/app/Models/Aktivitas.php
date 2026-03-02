<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Aktivitas extends Model
{
    use HasFactory;

    protected $table = 'aktivitas';
    protected $primaryKey = 'aktivitas_id';

    protected $fillable = [
        'tugas_id', 'karyawan_id', 'tanggal_input', 
        'catatan_kendala', 'hasil_tugas', 'status_progres'
    ];

    // Relasi: Aktivitas ini milik tugas yang mana?
    public function tugas()
    {
        return $this->belongsTo(Tugas::class, 'tugas_id', 'tugas_id');
    }

    // Relasi: Siapa karyawan yang menginput ini?
    public function karyawan()
    {
        return $this->belongsTo(User::class, 'karyawan_id', 'user_id');
    }
}