<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tugas;
use App\Models\TugasProgress;
use Illuminate\Support\Facades\DB;

class ResetToOriginalSeeder extends Seeder
{
    public function run(): void
    {
        // Disable foreign key checks
        DB::statement('SET FOREIGN_KEY_CHECKS=0');
        
        // Hapus semua data
        TugasProgress::truncate();
        DB::table('aktivitas')->truncate();
        Tugas::truncate();
        
        // Reset auto increment
        DB::statement('ALTER TABLE tugas AUTO_INCREMENT = 1');
        DB::statement('ALTER TABLE tugas_progress AUTO_INCREMENT = 1');
        DB::statement('ALTER TABLE aktivitas AUTO_INCREMENT = 1');
        
        // Re-enable foreign key checks
        DB::statement('SET FOREIGN_KEY_CHECKS=1');
        
        echo "✅ Database dibersihkan dan dikembalikan ke kondisi kosong original\n";
        echo "Sekarang hanya ada user Renata (Mentor) dan Halim (Karyawan)\n";
        echo "Tidak ada tugas - siap untuk data baru\n";
    }
}