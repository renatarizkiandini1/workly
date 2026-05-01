<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // ── 1. Tambah kolom yang belum ada di tabel tugas ──
        Schema::table('tugas', function (Blueprint $table) {

            // File project ZIP/RAR yang dikumpulkan karyawan
            if (!Schema::hasColumn('tugas', 'project_file')) {
                $table->string('project_file')->nullable()->after('bukti_file');
            }

            // Timestamp submit pertama (jika submitted_at belum ada)
            // submitted_at sudah ada dari migration sebelumnya — skip

            // Timestamp revisi
            if (!Schema::hasColumn('tugas', 'revision_started_at')) {
                $table->timestamp('revision_started_at')->nullable()->after('completed_at');
            }

            if (!Schema::hasColumn('tugas', 'revision_submitted_at')) {
                $table->timestamp('revision_submitted_at')->nullable()->after('revision_started_at');
            }
        });

        // ── 2. Tambah nilai workflow_status yang belum ada ──
        // Tambah 'Revision In Progress' dan 'Revision Submitted' ke ENUM workflow_status
        DB::statement("
            ALTER TABLE tugas
            MODIFY COLUMN workflow_status ENUM(
                'Assigned',
                'Acknowledged',
                'In Progress',
                'Submitted',
                'Under Review',
                'Revision Required',
                'Revision In Progress',
                'Revision Submitted',
                'Completed',
                'Archived'
            ) NOT NULL DEFAULT 'Assigned'
        ");

        // ── 3. Pastikan status ENUM sudah include 'Menunggu Diterima' ──
        // (sudah ada di migration sebelumnya, tapi pastikan lengkap)
        DB::statement("
            ALTER TABLE tugas
            MODIFY COLUMN status ENUM(
                'Menunggu Diterima',
                'Progres',
                'Menunggu Review',
                'Revisi',
                'Selesai'
            ) NOT NULL DEFAULT 'Menunggu Diterima'
        ");
    }

    public function down(): void
    {
        Schema::table('tugas', function (Blueprint $table) {
            $table->dropColumn(array_filter([
                Schema::hasColumn('tugas', 'project_file')         ? 'project_file'         : null,
                Schema::hasColumn('tugas', 'revision_started_at')  ? 'revision_started_at'  : null,
                Schema::hasColumn('tugas', 'revision_submitted_at')? 'revision_submitted_at': null,
            ]));
        });

        // Kembalikan workflow_status dan status ke nilai semula
        DB::statement("
            ALTER TABLE tugas
            MODIFY COLUMN workflow_status ENUM(
                'Assigned','Acknowledged','In Progress','Submitted',
                'Under Review','Revision Required','Completed','Archived'
            ) NOT NULL DEFAULT 'Assigned'
        ");

        DB::statement("
            ALTER TABLE tugas
            MODIFY COLUMN status ENUM(
                'Menunggu Diterima','Progres','Menunggu Review','Selesai','Revisi'
            ) NOT NULL DEFAULT 'Menunggu Diterima'
        ");
    }
};
