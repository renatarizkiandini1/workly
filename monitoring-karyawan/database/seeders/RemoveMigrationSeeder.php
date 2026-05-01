<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RemoveMigrationSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('migrations')->where('migration', '2026_03_06_000000_add_late_tracking_to_tugas_table')->delete();
        echo "Migration record deleted\n";
    }
}