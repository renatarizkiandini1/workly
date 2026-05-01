<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tugas;

class CheckTugasStatusSeeder extends Seeder
{
    public function run(): void
    {
        $tugas = Tugas::all();
        
        echo "📋 Status Tugas di Database:\n";
        echo "============================\n";
        
        if ($tugas->count() == 0) {
            echo "Tidak ada tugas di database.\n";
            return;
        }
        
        foreach ($tugas as $t) {
            echo "ID: {$t->tugas_id}\n";
            echo "Judul: {$t->judul_tugas}\n";
            echo "Status DB: {$t->status}\n";
            echo "Workflow Status: {$t->workflow_status}\n";
            echo "Progress: {$t->progres}%\n";
            echo "Created: {$t->created_at}\n";
            echo "------------------------\n";
        }
        
        echo "Total: " . $tugas->count() . " tugas\n";
    }
}