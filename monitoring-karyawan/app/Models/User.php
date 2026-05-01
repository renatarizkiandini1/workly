<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens; // Tambahkan ini untuk koneksi ke React nanti

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    // Tentukan Primary Key karena kamu pakai 'user_id', bukan 'id'
    protected $primaryKey = 'user_id';

    /**
     * Sesuaikan fillable dengan kolom di database kamu
     */
    protected $fillable = [
        'nama',
        'username',
        'email',
        'password',
        'role',
        'jabatan',
        'alamat',
        'telepon',
        'departemen',
        'mentor_id',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    // --- RELASI ---

    public function mentorYangMenambahkan() {
        return $this->belongsTo(User::class, 'mentor_id', 'user_id');
    }

    public function tugas() {
        return $this->hasMany(Tugas::class, 'mentor_id', 'user_id');
    }

    public function tugasKaryawan() {
        return $this->hasMany(Tugas::class, 'karyawan_id', 'user_id');
    }

    public function aktivitas() {
        return $this->hasMany(Aktivitas::class, 'karyawan_id', 'user_id');
    }
}
