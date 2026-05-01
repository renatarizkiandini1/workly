<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tugas;
use App\Models\TugasProgress;
use Illuminate\Support\Facades\DB;

class CleanupTugasSeeder extends Seeder
{
    public function run(): void
    {
        echo "Menghapus semua data tugas dan progress...\n";
        
        // Disable foreign key checks
        DB::statement('SET FOREIGN_KEY_CHECKS=0');
        
        // Hapus semua progress tugas
        $progressCount = TugasProgress::count();
        TugasProgress::truncate();
        echo "- Dihapus {$progressCount} data progress tugas\n";
        
        // Hapus semua aktivitas jika ada
        $aktivitasCount = DB::table('aktivitas')->count();
        DB::table('aktivitas')->truncate();
        echo "- Dihapus {$aktivitasCount} data aktivitas\n";
        
        // Hapus semua tugas
        $tugasCount = Tugas::count();
        Tugas::truncate();
        echo "- Dihapus {$tugasCount} data tugas\n";
        
        // Reset auto increment
        DB::statement('ALTER TABLE tugas AUTO_INCREMENT = 1');
        DB::statement('ALTER TABLE tugas_progress AUTO_INCREMENT = 1');
        DB::statement('ALTER TABLE aktivitas AUTO_INCREMENT = 1');
        
        // Re-enable foreign key checks
        DB::statement('SET FOREIGN_KEY_CHECKS=1');
        
        echo "✅ Cleanup selesai! Semua data tugas dan progress telah dihapus.\n";
        echo "Database siap untuk data baru.\n";
    }
}