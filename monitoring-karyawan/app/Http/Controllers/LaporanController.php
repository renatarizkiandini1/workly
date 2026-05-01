<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Tugas;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;

class LaporanController extends Controller
{
    public function downloadLaporan(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'Mentor') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $karyawanId = $request->query('karyawan_id');

        if ($karyawanId) {
            $karyawan = User::where('user_id', $karyawanId)
                ->where('role', 'Karyawan')
                ->first();

            if (!$karyawan) {
                return response()->json(['message' => 'Karyawan tidak ditemukan'], 404);
            }

            $tugas = Tugas::where('karyawan_id', $karyawanId)
                ->where('mentor_id', $user->user_id)
                ->with(['karyawan', 'mentor'])
                ->orderBy('created_at', 'desc')
                ->get();

            $summary = [
                'totalTugas' => $tugas->count(),
                'selesai' => $tugas->where('status', 'Selesai')->count(),
                'progres' => $tugas->where('status', 'Progres')->count(),
                'belum' => $tugas->where('status', 'Menunggu Diterima')->count(),
            ];

            $data = [
                'tugas' => $tugas,
                'karyawan' => $karyawan,
                'summary' => $summary,
                'mentor' => $user,
                'tanggal' => Carbon::now()->format('d F Y'),
                'isSpecificKaryawan' => true
            ];

            $pdf = Pdf::loadView('laporan.tugas', $data);
            return $pdf->download('Laporan_' . $karyawan->nama . '_' . Carbon::now()->format('Y-m-d') . '.pdf');
        }

        $tugas = Tugas::where('mentor_id', $user->user_id)
            ->with(['karyawan', 'mentor'])
            ->orderBy('created_at', 'desc')
            ->get();

        $karyawan = User::where('role', 'Karyawan')
            ->withCount([
                'tugasKaryawan as total_tugas',
                'tugasKaryawan as selesai' => function($query) {
                    $query->where('status', 'Selesai');
                },
                'tugasKaryawan as progres' => function($query) {
                    $query->where('status', 'Progres');
                },
                'tugasKaryawan as belum' => function($query) {
                    $query->where('status', 'Menunggu Diterima');
                }
            ])
            ->get();

        $summary = [
            'totalTugas' => $tugas->count(),
            'selesai' => $tugas->where('status', 'Selesai')->count(),
            'progres' => $tugas->where('status', 'Progres')->count(),
            'belum' => $tugas->where('status', 'Menunggu Diterima')->count(),
        ];

        $data = [
            'tugas' => $tugas,
            'karyawan' => $karyawan,
            'summary' => $summary,
            'mentor' => $user,
            'tanggal' => Carbon::now()->format('d F Y'),
            'isSpecificKaryawan' => false
        ];

        $pdf = Pdf::loadView('laporan.tugas', $data);
        return $pdf->download('Laporan_Tugas_' . Carbon::now()->format('Y-m-d') . '.pdf');
    }
}
