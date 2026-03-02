<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tugas;
use Illuminate\Http\Request;

class TugasController extends Controller
{
    public function index()
    {
        // Mengambil semua tugas beserta data Mentor (User) dan Aktivitasnya
        // Ini disebut "Eager Loading" agar aplikasi tidak lambat
        $tugas = Tugas::with(['mentor', 'aktivitas'])->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar Tugas Berhasil Diambil',
            'data'    => $tugas
        ], 200);
    }

    public function store(Request $request)
    {
        // Logika untuk Mentor menambah tugas baru
        $tugas = Tugas::create($request->all());
        
        return response()->json([
            'success' => true,
            'message' => 'Tugas Berhasil Dibuat',
            'data'    => $tugas
        ], 201);
    }
}