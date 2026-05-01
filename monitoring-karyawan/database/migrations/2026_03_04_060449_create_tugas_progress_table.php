<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tugas_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tugas_id')->constrained('tugas', 'tugas_id')->onDelete('cascade');
            $table->integer('hari_ke');
            $table->text('catatan');
            $table->string('bukti_file')->nullable();
            $table->json('checklist_selesai')->nullable();
            $table->integer('progress_persen');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tugas_progress');
    }
};
