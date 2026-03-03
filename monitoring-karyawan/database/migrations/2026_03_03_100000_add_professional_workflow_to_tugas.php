<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tugas', function (Blueprint $table) {
            // Status workflow profesional
            $table->enum('workflow_status', [
                'Assigned',           // Ditugaskan, belum dikonfirmasi
                'Acknowledged',       // Dikonfirmasi karyawan
                'In Progress',        // Sedang dikerjakan
                'Submitted',          // Sudah disubmit, menunggu review
                'Under Review',       // Sedang direview mentor
                'Revision Required',  // Perlu revisi
                'Completed',          // Selesai dan disetujui
                'Archived'            // Diarsipkan
            ])->default('Assigned')->after('status');
            
            // Tanggal-tanggal penting
            $table->timestamp('acknowledged_at')->nullable()->after('workflow_status');
            $table->timestamp('started_at')->nullable()->after('acknowledged_at');
            $table->timestamp('submitted_at')->nullable()->after('tanggal_submit');
            $table->timestamp('reviewed_at')->nullable()->after('submitted_at');
            $table->timestamp('completed_at')->nullable()->after('reviewed_at');
            $table->timestamp('archived_at')->nullable()->after('completed_at');
            
            // KPI dan standar output
            $table->json('kpi')->nullable()->after('instruksi');
            $table->text('standar_output')->nullable()->after('kpi');
            
            // Catatan klarifikasi
            $table->text('catatan_klarifikasi')->nullable()->after('catatan_karyawan');
            
            // Revision tracking
            $table->integer('revision_count')->default(0)->after('skor');
            $table->json('revision_history')->nullable()->after('revision_count');
            
            // Dokumen pendukung
            $table->json('dokumen_pendukung')->nullable()->after('revision_history');
        });
    }

    public function down(): void
    {
        Schema::table('tugas', function (Blueprint $table) {
            $table->dropColumn([
                'workflow_status',
                'acknowledged_at',
                'started_at',
                'submitted_at',
                'reviewed_at',
                'completed_at',
                'archived_at',
                'kpi',
                'standar_output',
                'catatan_klarifikasi',
                'revision_count',
                'revision_history',
                'dokumen_pendukung'
            ]);
        });
    }
};
