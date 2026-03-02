<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tugas', function (Blueprint $table) {
            $table->text('catatan_karyawan')->nullable();
            $table->text('catatan_mentor')->nullable();
            $table->integer('progres')->default(0);
            $table->datetime('tanggal_submit')->nullable();
            $table->integer('skor')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('tugas', function (Blueprint $table) {
            $table->dropColumn(['catatan_karyawan', 'catatan_mentor', 'progres', 'tanggal_submit', 'skor']);
        });
    }
};