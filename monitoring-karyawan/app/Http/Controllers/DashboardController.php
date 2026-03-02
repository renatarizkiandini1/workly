<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Tugas;
use App\Models\User;
use Carbon\Carbon;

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
        // Total tugas yang dibuat mentor
        $totalTugas = Tugas::where('mentor_id', $mentor->user_id)->count();
        $sedangDikerjakan = Tugas::where('mentor_id', $mentor->user_id)->where('status', 'Progres')->count();
        $selesai = Tugas::where('mentor_id', $mentor->user_id)->where('status', 'Selesai')->count();
        $belum = Tugas::where('mentor_id', $mentor->user_id)->where('status', 'Belum')->count();
        
        // Data performa karyawan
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
        
        return response()->json([
            'status' => true,
            'data' => [
                'summary' => [
                    'totalTugas' => $totalTugas,
                    'sedangDikerjakan' => $sedangDikerjakan,
                    'selesai' => $selesai,
                    'belum' => $belum
                ],
                'performaKaryawan' => $karyawan
            ]
        ]);
    }
    
    private function karyawanDashboard($karyawan)
    {
        // Tugas untuk karyawan ini
        $tugasAktif = Tugas::where('karyawan_id', $karyawan->user_id)->where('status', 'Progres')->count();
        $tugasSelesai = Tugas::where('karyawan_id', $karyawan->user_id)->where('status', 'Selesai')->count();
        $tugasBelum = Tugas::where('karyawan_id', $karyawan->user_id)->where('status', 'Belum')->count();
        
        // Tugas terbaru
        $tugasTerbaru = Tugas::where('karyawan_id', $karyawan->user_id)
            ->with('mentor')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();
        
        // Data grafik (dummy untuk sekarang)
        $dataGrafik = [
            ['bulan' => 'Jan', 'penyelesaian' => 85],
            ['bulan' => 'Feb', 'penyelesaian' => 90],
            ['bulan' => 'Mar', 'penyelesaian' => 75],
            ['bulan' => 'Apr', 'penyelesaian' => 95],
            ['bulan' => 'May', 'penyelesaian' => 80]
        ];
        
        return response()->json([
            'status' => true,
            'data' => [
                'overview' => [
                    'tugasAktif' => $tugasAktif,
                    'tugasSelesai' => $tugasSelesai,
                    'tugasBelum' => $tugasBelum
                ],
                'tugasTerbaru' => $tugasTerbaru,
                'dataGrafik' => $dataGrafik
            ]
        ]);
    }
}