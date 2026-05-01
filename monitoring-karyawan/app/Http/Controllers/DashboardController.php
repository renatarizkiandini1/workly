<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Tugas;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'Mentor') {
            return $this->mentorDashboard($user);
        } else {
            return $this->karyawanDashboard($user);
        }
    }

    private function mentorDashboard($mentor)
    {
        $totalTugas = Tugas::where('mentor_id', $mentor->user_id)->count();
        $sedangDikerjakan = Tugas::where('mentor_id', $mentor->user_id)->where('status', 'Progres')->count();
        $selesai = Tugas::where('mentor_id', $mentor->user_id)->where('status', 'Selesai')->count();
        $belum = Tugas::where('mentor_id', $mentor->user_id)->where('status', 'Menunggu Diterima')->count();

        $karyawan = User::where('role', 'Karyawan')
            ->withCount([
                'tugasKaryawan as total_tugas',
                'tugasKaryawan as selesai' => function($query) {
                    $query->where('status', 'Selesai');
                },
                'tugasKaryawan as progres' => function($query) {
                    $query->where('status', 'Progres');
                }
            ])
            ->get()
            ->map(function($k) {
                $selesaiPersen = $k->total_tugas > 0 ? round(($k->selesai / $k->total_tugas) * 100) : 0;
                $progresPersen = $k->total_tugas > 0 ? round(($k->progres / $k->total_tugas) * 100) : 0;
                return [
                    'name' => $k->nama,
                    'Selesai' => $selesaiPersen,
                    'Progres' => $progresPersen
                ];
            });

        $tugasTerbaru = Tugas::where('mentor_id', $mentor->user_id)
            ->with('karyawan')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        return response()->json([
            'status' => true,
            'data' => [
                'summary' => [
                    'totalTugas' => $totalTugas,
                    'sedangDikerjakan' => $sedangDikerjakan,
                    'selesai' => $selesai,
                    'belum' => $belum
                ],
                'performaKaryawan' => $karyawan,
                'tugasTerbaru' => $tugasTerbaru
            ]
        ]);
    }

    private function karyawanDashboard($karyawan)
    {
        $tugasAktif = Tugas::where('karyawan_id', $karyawan->user_id)
            ->whereIn('status', ['Progres', 'Menunggu Review', 'Menunggu Diterima', 'Terlambat'])
            ->count();
        $tugasSelesai = Tugas::where('karyawan_id', $karyawan->user_id)
            ->where('status', 'Selesai')
            ->count();
        $tugasBelum = Tugas::where('karyawan_id', $karyawan->user_id)
            ->whereIn('status', ['Menunggu Diterima', 'Revisi'])
            ->count();
        $totalTugas = Tugas::where('karyawan_id', $karyawan->user_id)->count();

        // Tugas Terbaru: hanya yang belum dikerjakan atau baru ditugaskan
        $tugasTerbaru = Tugas::where('karyawan_id', $karyawan->user_id)
            ->with('mentor')
            ->whereIn('status', ['Menunggu Diterima', 'Progres', 'Revisi', 'Terlambat', 'Menunggu Klarifikasi', 'Klarifikasi Dijawab'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        $rataRataSkor = Tugas::where('karyawan_id', $karyawan->user_id)
            ->whereNotNull('skor')
            ->avg('skor');

        $dataGrafik = Tugas::where('karyawan_id', $karyawan->user_id)
            ->where('status', 'Selesai')
            ->whereNotNull('tanggal_submit')
            ->select(
                DB::raw('MONTH(tanggal_submit) as bulan'),
                DB::raw('COUNT(*) as jumlah')
            )
            ->groupBy('bulan')
            ->orderBy('bulan')
            ->get()
            ->map(function($item) {
                $namaBulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
                return [
                    'bulan' => $namaBulan[$item->bulan - 1],
                    'penyelesaian' => $item->jumlah
                ];
            });

        if ($dataGrafik->isEmpty()) {
            $dataGrafik = collect([
                ['bulan' => 'Jan', 'penyelesaian' => 0],
                ['bulan' => 'Feb', 'penyelesaian' => 0],
                ['bulan' => 'Mar', 'penyelesaian' => 0],
            ]);
        }

        return response()->json([
            'status' => true,
            'data' => [
                'overview' => [
                    'tugasAktif' => $tugasAktif,
                    'tugasSelesai' => $tugasSelesai,
                    'tugasBelum' => $tugasBelum,
                    'totalTugas' => $totalTugas,
                    'rataRataSkor' => round($rataRataSkor ?? 0, 1)
                ],
                'tugasTerbaru' => $tugasTerbaru,
                'dataGrafik' => $dataGrafik
            ]
        ]);
    }
}
