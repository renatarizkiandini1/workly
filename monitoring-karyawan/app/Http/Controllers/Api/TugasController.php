<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tugas;
use App\Models\User;
use Illuminate\Http\Request;
use Carbon\Carbon;

class TugasController extends Controller
{
    public function index()
    {
        $tugas = Tugas::with(['mentor', 'karyawan', 'aktivitas'])->get();

        return response()->json([
            'status' => true,
            'message' => 'Daftar Tugas Berhasil Diambil',
            'data' => $tugas
        ], 200);
    }

    public function store(Request $request)
    {
        $request->validate([
            'judul_tugas' => 'required|string|max:255',
            'deskripsi_tugas' => 'required|string',
            'karyawan_id' => 'required|exists:users,user_id',
            'prioritas' => 'required|in:Rendah,Normal,Tinggi',
            'deadline' => 'required|date|after:now',
            'instruksi' => 'array'
        ], [
            'deadline.after' => 'Deadline harus setelah waktu sekarang'
        ]);

        $tugas = Tugas::create([
            'mentor_id' => $request->user()->user_id,
            'karyawan_id' => $request->karyawan_id,
            'judul_tugas' => $request->judul_tugas,
            'deskripsi_tugas' => $request->deskripsi_tugas,
            'prioritas' => $request->prioritas,
            'deadline' => $request->deadline,
            'instruksi' => $request->instruksi ?? [],
            'tanggal_mulai' => Carbon::now()->toDateString(),
            'tanggal_selesai' => Carbon::parse($request->deadline)->toDateString(),
            'status' => 'Belum'
        ]);
        
        return response()->json([
            'status' => true,
            'message' => 'Tugas Berhasil Dibuat',
            'data' => $tugas->load(['mentor', 'karyawan'])
        ], 201);
    }

    public function updateProgress(Request $request, $id)
    {
        $tugas = Tugas::findOrFail($id);
        
        // Pastikan hanya karyawan yang ditugaskan yang bisa update
        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $request->validate([
            'progres' => 'required|integer|min:0|max:100',
            'catatan_karyawan' => 'nullable|string'
        ]);

        $tugas->update([
            'progres' => $request->progres,
            'catatan_karyawan' => $request->catatan_karyawan,
            'status' => $request->progres == 100 ? 'Selesai' : 'Progres',
            'tanggal_submit' => $request->progres == 100 ? now() : null
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Progress berhasil diupdate',
            'data' => $tugas->load(['mentor', 'karyawan'])
        ]);
    }

    public function review(Request $request, $id)
    {
        $tugas = Tugas::findOrFail($id);
        
        // Pastikan hanya mentor yang bisa review
        if ($tugas->mentor_id !== $request->user()->user_id) {
            return response()->json([
                'status' => false,
                'message' => 'Unauthorized'
            ], 403);
        }

        $request->validate([
            'catatan_mentor' => 'nullable|string',
            'skor' => 'nullable|integer|min:0|max:100',
            'status' => 'required|in:Selesai,Revisi'
        ]);

        $tugas->update([
            'catatan_mentor' => $request->catatan_mentor,
            'skor' => $request->skor,
            'status' => $request->status
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Review berhasil disimpan',
            'data' => $tugas->load(['mentor', 'karyawan'])
        ]);
    }
}