<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('aktivitas', function (Blueprint $table) {
            $table->id('aktivitas_id');
            $table->foreignId('tugas_id')->constrained('tugas', 'tugas_id')->onDelete('cascade');
            $table->foreignId('karyawan_id')->constrained('users', 'user_id')->onDelete('cascade');
            $table->dateTime('tanggal_input');
            $table->text('catatan_kendala')->nullable();
            $table->text('hasil_tugas');
            $table->enum('status_progres', ['Belum', 'Progres', 'Selesai']);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('aktivitas');
    }
};
