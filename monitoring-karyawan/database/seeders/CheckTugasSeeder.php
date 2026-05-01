<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tugas;

class CheckTugasSeeder extends Seeder
{
    public function run(): void
    {
        $tugas = Tugas::select('tugas_id', 'judul_tugas', 'status', 'deadline', 'is_late', 'days_late')->get();
        
        echo "📋 Data Tugas Saat Ini:\n";
        echo "========================\n";
        
        foreach ($tugas as $t) {
            $deadlineFormatted = $t->deadline ? $t->deadline->format('d M Y') : 'N/A';
            $lateInfo = $t->is_late ? " (Terlambat {$t->days_late} hari)" : "";
            
            echo "ID: {$t->tugas_id}\n";
            echo "Judul: {$t->judul_tugas}\n";
            echo "Status: {$t->status}{$lateInfo}\n";
            echo "Deadline: {$deadlineFormatted}\n";
            echo "------------------------\n";
        }
        
        echo "Total: " . $tugas->count() . " tugas\n";
    }
}