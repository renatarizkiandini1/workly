<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Tugas;
use Carbon\Carbon;

class AutoSubmitTerlambat extends Command
{
    protected $signature   = 'tugas:auto-submit-terlambat';
    protected $description = 'Otomatis submit tugas yang melewati deadline tanpa pengumpulan';

    public function handle()
    {
        $tugasTerlambat = Tugas::whereIn('workflow_status', [
                'Assigned', 'Acknowledged', 'In Progress',
                'Waiting Clarification', 'Clarified'
            ])
            ->where('deadline', '<', Carbon::now())
            ->get();

        $count = 0;
        foreach ($tugasTerlambat as $tugas) {
            $progres = $tugas->progres ?? 0;
            $totalInstruksi = count($tugas->instruksi ?? []);

            $checklistSelesai = [];
            if ($tugas->progressHarian()->count() > 0) {
                $tugas->progressHarian()->get()->each(function($p) use (&$checklistSelesai) {
                    if ($p->checklist_selesai) {
                        foreach ($p->checklist_selesai as $idx) {
                            if (!in_array($idx, $checklistSelesai)) $checklistSelesai[] = $idx;
                        }
                    }
                });
            }
            $instruksiSelesai = count($checklistSelesai);

            if ($progres == 0 && $instruksiSelesai == 0) {
                $catatan = 'Tugas tidak dikerjakan sama sekali hingga deadline terlewat. Sistem otomatis mengirimkan tugas ini.';
            } elseif ($totalInstruksi > 0 && $instruksiSelesai > 0 && $instruksiSelesai < $totalInstruksi) {
                $sisa = $totalInstruksi - $instruksiSelesai;
                $catatan = 'Karyawan telah menyelesaikan ' . $instruksiSelesai . ' dari ' . $totalInstruksi . ' instruksi (' . $progres . '%). Masih ada ' . $sisa . ' instruksi yang belum diselesaikan saat deadline terlewat. Sistem otomatis mengirimkan tugas ini.';
            } elseif ($progres > 0 && $progres < 100) {
                $catatan = 'Karyawan telah mengerjakan ' . $progres . '% dari tugas namun tidak menyelesaikan sebelum deadline. Sistem otomatis mengirimkan tugas ini.';
            } else {
                $catatan = 'Tugas melewati deadline tanpa pengumpulan. Sistem otomatis mengirimkan tugas ini.';
            }

            $tugas->update([
                'workflow_status' => 'Submitted',
                'status'          => 'Terlambat',
                'submitted_at'    => $tugas->deadline,
                'tanggal_submit'  => $tugas->deadline,
                'catatan_karyawan'=> $catatan,
            ]);
            $count++;
            $this->info("Auto-submit tugas ID {$tugas->tugas_id}: {$tugas->judul_tugas} | {$catatan}");
        }

        $this->info("Total {$count} tugas otomatis disubmit.");
        return 0;
    }
}
