<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE tugas MODIFY COLUMN status ENUM('Menunggu Diterima', 'Progres', 'Menunggu Review', 'Selesai', 'Revisi') DEFAULT 'Menunggu Diterima'");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE tugas MODIFY COLUMN status ENUM('Belum', 'Progres', 'Selesai', 'Revisi') DEFAULT 'Belum'");
    }
};
