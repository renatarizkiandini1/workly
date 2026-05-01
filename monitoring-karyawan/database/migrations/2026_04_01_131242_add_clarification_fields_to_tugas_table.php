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
        Schema::table('tugas', function (Blueprint $table) {
            $table->text('jawaban_klarifikasi')->nullable()->after('catatan_klarifikasi');
            $table->timestamp('clarification_requested_at')->nullable()->after('acknowledged_at');
            $table->timestamp('clarification_answered_at')->nullable()->after('clarification_requested_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tugas', function (Blueprint $table) {
            $table->dropColumn(['jawaban_klarifikasi', 'clarification_requested_at', 'clarification_answered_at']);
        });
    }
};
