<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tugas_progress', function (Blueprint $table) {
            $table->integer('update_ke')->default(1)->after('hari_ke');
        });
    }

    public function down(): void
    {
        Schema::table('tugas_progress', function (Blueprint $table) {
            $table->dropColumn('update_ke');
        });
    }
};
