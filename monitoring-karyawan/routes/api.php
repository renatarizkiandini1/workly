<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Api\TugasController; // Tambahkan ini

// TEST KONEKSI
Route::get('/test', function () {
    return response()->json([
        'status' => true,
        'message' => 'Laravel API connected'
    ]);
});

// AUTH (PUBLIC)
Route::post('/login', [AuthController::class, 'login']);

// PROTECTED ROUTES (Harus Login Baru Bisa Akses)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::get('/dashboard', [DashboardController::class, 'index']);

    // --- TAMBAHKAN ROUTE TUGAS DI SINI ---
    Route::get('/tugas', [TugasController::class, 'index']);
    Route::post('/tugas', [TugasController::class, 'store']);
    // -------------------------------------
});