<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tugas_progress', function (Blueprint $table) {
            $table->integer('elapsed_time')->default(0)->after('progress_persen');
        });
    }

    public function down(): void
    {
        Schema::table('tugas_progress', function (Blueprint $table) {
            $table->dropColumn('elapsed_time');
        });
    }
};
