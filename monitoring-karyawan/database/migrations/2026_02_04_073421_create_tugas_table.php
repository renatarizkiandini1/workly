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
        Schema::create('tugas', function (Blueprint $table) {
            $table->id('tugas_id');
            // Relasi ke User (Mentor)
            $table->foreignId('mentor_id')->constrained('users', 'user_id')->onDelete('cascade');
            $table->string('judul_tugas');
            $table->text('deskripsi_tugas');
            $table->date('tanggal_mulai');
            $table->date('tanggal_selesai');
            $table->enum('status', ['Belum', 'Progres', 'Selesai', 'Revisi'])->default('Belum');
            $table->text('parameter_monitoring')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tugas');
    }
};
