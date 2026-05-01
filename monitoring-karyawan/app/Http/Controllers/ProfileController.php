<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class ProfileController extends Controller
{
    public function show(Request $request)
    {
        try {
            $user = $request->user();
            
            if (!$user) {
                return response()->json([
                    'status' => false,
                    'message' => 'User not authenticated',
                    'debug' => [
                        'token' => $request->bearerToken() ? 'Token present' : 'No token',
                        'auth_header' => $request->header('Authorization') ? 'Auth header present' : 'No auth header'
                    ]
                ], 401);
            }
            
            return response()->json([
                'status' => true,
                'message' => 'Profile retrieved successfully',
                'data' => [
                    'user_id' => $user->user_id,
                    'username' => $user->username,
                    'nama' => $user->nama,
                    'email' => $user->email,
                    'role' => $user->role,
                    'jabatan' => $user->jabatan,
                    'alamat' => $user->alamat,
                    'telepon' => $user->telepon,
                    'departemen' => $user->departemen
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Error retrieving profile',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function update(Request $request)
    {
        $user = $request->user();
        
        $validator = Validator::make($request->all(), [
            'nama' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->user_id . ',user_id',
            'telepon' => 'nullable|string',
            'alamat' => 'nullable|string',
            'jabatan' => 'nullable|string',
            'departemen' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        $user->update([
            'nama' => $request->nama,
            'email' => $request->email,
            'telepon' => $request->telepon,
            'alamat' => $request->alamat,
            'jabatan' => $request->jabatan,
            'departemen' => $request->departemen
        ]);

        return response()->json([
            'status' => true,
            'message' => 'Profile berhasil diperbarui',
            'data' => $user->fresh()
        ]);
    }

    public function updatePassword(Request $request)
    {
        $user = $request->user();

        // Baca dari JSON body (PUT request)
        $input = $request->json()->all();
        if (empty($input)) {
            $input = $request->all();
        }

        $oldPassword = $input['old_password'] ?? '';
        $newPassword = $input['new_password'] ?? '';
        $newPasswordConfirmation = $input['new_password_confirmation'] ?? '';

        if (empty($oldPassword)) {
            return response()->json(['status' => false, 'message' => 'Password lama wajib diisi'], 422);
        }
        if (empty($newPassword) || strlen($newPassword) < 5) {
            return response()->json(['status' => false, 'message' => 'Password baru minimal 5 karakter'], 422);
        }
        if ($newPassword !== $newPasswordConfirmation) {
            return response()->json(['status' => false, 'message' => 'Konfirmasi password tidak cocok'], 422);
        }
        if (!Hash::check($oldPassword, $user->password)) {
            return response()->json(['status' => false, 'message' => 'Password lama tidak sesuai'], 400);
        }

        $user->update(['password' => Hash::make($newPassword)]);

        return response()->json(['status' => true, 'message' => 'Password berhasil diubah']);
    }
}