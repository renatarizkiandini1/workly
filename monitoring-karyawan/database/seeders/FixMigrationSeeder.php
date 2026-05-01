<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class FixMigrationSeeder extends Seeder
{
    public function run(): void
    {
        // Hapus record migration yang bermasalah
        DB::table('migrations')->where('migration', '2026_03_06_000000_add_late_tracking_to_tugas_table')->delete();
        echo "Migration record deleted\n";
        
        // Hapus kolom is_late dan days_late jika ada
        if (Schema::hasColumn('tugas', 'is_late')) {
            Schema::table('tugas', function ($table) {
                $table->dropColumn('is_late');
            });
            echo "Column is_late dropped\n";
        }
        
        if (Schema::hasColumn('tugas', 'days_late')) {
            Schema::table('tugas', function ($table) {
                $table->dropColumn('days_late');
            });
            echo "Column days_late dropped\n";
        }
        
        echo "Database cleaned up\n";
    }
}