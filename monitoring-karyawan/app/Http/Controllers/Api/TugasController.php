<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tugas;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class TugasController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        if ($user->role === 'Mentor') {
            $tugas = Tugas::with(['mentor', 'karyawan', 'aktivitas'])
                ->where('mentor_id', $user->user_id)
                ->orderBy('created_at', 'desc')
                ->get();
        } else {
            $tugas = Tugas::with(['mentor', 'karyawan', 'aktivitas'])
                ->where('karyawan_id', $user->user_id)
                ->orderBy('created_at', 'desc')
                ->get();
        }

        return response()->json([
            'status' => true,
            'message' => 'Daftar Tugas Berhasil Diambil',
            'data' => $tugas
        ], 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'judul_tugas' => 'required|string|max:255',
            'deskripsi_tugas' => 'required|string',
            'karyawan_id' => 'required|exists:users,user_id',
            'prioritas' => 'required|in:Rendah,Normal,Tinggi',
            'deadline' => 'required|date|after:now',
            'instruksi' => 'nullable|array'
        ], [
            'deadline.after' => 'Deadline harus setelah waktu sekarang',
            'karyawan_id.exists' => 'Karyawan tidak ditemukan'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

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
            'status' => 'Belum',
            'progres' => 0
        ]);
        
        return response()->json([
            'status' => true,
            'message' => 'Tugas Berhasil Dibuat',
            'data' => $tugas->load(['mentor', 'karyawan'])
        ], 201);
    }

    public function updateProgress(Request $request, $id)
    {
        $tugas = Tugas::find($id);
        
        if (!$tugas) {
            return response()->json([
                'status' => false,
                'message' => 'Tugas tidak ditemukan'
            ], 404);
        }
        
        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json([
                'status' => false,
                'message' => 'Anda tidak memiliki akses untuk tugas ini'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'progres' => 'required|integer|min:0|max:100',
            'catatan_karyawan' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        $status = 'Progres';
        if ($request->progres == 0) {
            $status = 'Belum';
        } elseif ($request->progres == 100) {
            $status = 'Selesai';
        }

        $tugas->update([
            'progres' => $request->progres,
            'catatan_karyawan' => $request->catatan_karyawan,
            'status' => $status,
            'tanggal_submit' => $request->progres == 100 ? now() : $tugas->tanggal_submit
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Progress berhasil diupdate',
            'data' => $tugas->load(['mentor', 'karyawan'])
        ]);
    }

    public function review(Request $request, $id)
    {
        $tugas = Tugas::find($id);
        
        if (!$tugas) {
            return response()->json([
                'status' => false,
                'message' => 'Tugas tidak ditemukan'
            ], 404);
        }
        
        if ($tugas->mentor_id !== $request->user()->user_id) {
            return response()->json([
                'status' => false,
                'message' => 'Anda tidak memiliki akses untuk review tugas ini'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'catatan_mentor' => 'nullable|string',
            'skor' => 'nullable|integer|min:0|max:100',
            'status' => 'required|in:Selesai,Revisi'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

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

    public function destroy(Request $request, $id)
    {
        $tugas = Tugas::find($id);
        
        if (!$tugas) {
            return response()->json([
                'status' => false,
                'message' => 'Tugas tidak ditemukan'
            ], 404);
        }
        
        if ($tugas->mentor_id !== $request->user()->user_id) {
            return response()->json([
                'status' => false,
                'message' => 'Anda tidak memiliki akses untuk menghapus tugas ini'
            ], 403);
        }

        $tugas->delete();

        return response()->json([
            'status' => true,
            'message' => 'Tugas berhasil dihapus'
        ]);
    }
}