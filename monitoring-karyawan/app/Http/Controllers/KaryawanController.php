<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use App\Models\User;

class KaryawanController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        
        if ($user->role !== 'Mentor') {
            return response()->json([
                'status' => false,
                'message' => 'Akses ditolak'
            ], 403);
        }

        $karyawan = User::where('role', 'Karyawan')
            ->withCount([
                'tugasKaryawan as total_tugas',
                'tugasKaryawan as tugas_selesai' => function($query) {
                    $query->where('status', 'Selesai');
                },
                'tugasKaryawan as tugas_progres' => function($query) {
                    $query->where('status', 'Progres');
                },
                'tugasKaryawan as tugas_belum' => function($query) {
                    $query->where('status', 'Belum');
                }
            ])
            ->with(['mentorYangMenambahkan:user_id,nama'])
            ->orderBy('nama')
            ->get();
        
        return response()->json([
            'status' => true,
            'message' => 'Data karyawan berhasil diambil',
            'data' => $karyawan
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'username' => 'required|unique:users|min:3',
            'nama' => 'required|min:3',
            'email' => 'required|email|unique:users',
            'password' => 'required|min:5',
            'jabatan' => 'nullable|string',
            'alamat' => 'nullable|string',
            'telepon' => 'nullable|string',
            'departemen' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        $karyawan = User::create([
            'username' => $request->username,
            'password' => Hash::make($request->password),
            'nama' => $request->nama,
            'role' => 'Karyawan',
            'email' => $request->email,
            'jabatan' => $request->jabatan,
            'alamat' => $request->alamat,
            'telepon' => $request->telepon,
            'departemen' => $request->departemen,
            'mentor_id' => $request->user()->user_id
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Karyawan berhasil ditambahkan',
            'data' => $karyawan
        ], 201);
    }

    public function show($id)
    {
        $karyawan = User::where('role', 'Karyawan')
            ->where('user_id', $id)
            ->withCount([
                'tugasKaryawan as total_tugas',
                'tugasKaryawan as tugas_selesai' => function($query) {
                    $query->where('status', 'Selesai');
                },
                'tugasKaryawan as tugas_progres' => function($query) {
                    $query->where('status', 'Progres');
                },
                'tugasKaryawan as tugas_belum' => function($query) {
                    $query->where('status', 'Belum');
                }
            ])
            ->with(['tugasKaryawan' => function($query) {
                $query->with('mentor')->latest()->take(10);
            }])
            ->first();

        if (!$karyawan) {
            return response()->json([
                'status' => false,
                'message' => 'Karyawan tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'status' => true,
            'message' => 'Detail karyawan berhasil diambil',
            'data' => $karyawan
        ]);
    }

    public function update(Request $request, $id)
    {
        $karyawan = User::where('role', 'Karyawan')->where('user_id', $id)->first();
        
        if (!$karyawan) {
            return response()->json([
                'status' => false,
                'message' => 'Karyawan tidak ditemukan'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'username' => 'required|unique:users,username,' . $id . ',user_id|min:3',
            'nama' => 'required|min:3',
            'email' => 'required|email|unique:users,email,' . $id . ',user_id',
            'password' => 'nullable|min:5',
            'jabatan' => 'nullable|string',
            'alamat' => 'nullable|string',
            'telepon' => 'nullable|string',
            'departemen' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        $updateData = [
            'username' => $request->username,
            'nama' => $request->nama,
            'email' => $request->email,
            'jabatan' => $request->jabatan,
            'alamat' => $request->alamat,
            'telepon' => $request->telepon,
            'departemen' => $request->departemen
        ];

        if ($request->filled('password')) {
            $updateData['password'] = Hash::make($request->password);
        }

        $karyawan->update($updateData);

        return response()->json([
            'status' => true,
            'message' => 'Data karyawan berhasil diperbarui',
            'data' => $karyawan->fresh()
        ]);
    }

    public function destroy($id)
    {
        $karyawan = User::where('role', 'Karyawan')->where('user_id', $id)->first();
        
        if (!$karyawan) {
            return response()->json([
                'status' => false,
                'message' => 'Karyawan tidak ditemukan'
            ], 404);
        }

        $karyawan->delete();

        return response()->json([
            'status' => true,
            'message' => 'Karyawan berhasil dihapus'
        ]);
    }
}