<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\KaryawanController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Api\TugasController;
use App\Http\Controllers\Api\WorkflowTugasController;
use App\Http\Controllers\LaporanController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return response()->json([
            'status' => true,
            'data'   => $request->user()
        ]);
    });

    Route::get('/dashboard', [DashboardController::class, 'index']);

    // ── Tugas CRUD ──
    Route::get('/tugas',           [TugasController::class, 'index']);
    Route::get('/tugas/riwayat',   [TugasController::class, 'riwayat']);
    Route::get('/tugas/{id}/detail', [TugasController::class, 'detailRiwayat']); // Detail tugas
    Route::post('/tugas',          [TugasController::class, 'store']);
    Route::delete('/tugas/{id}',   [TugasController::class, 'destroy']);

    // updateProgress → POST (frontend kirim FormData multipart)
    Route::post('/tugas/{id}/progress', [TugasController::class, 'updateProgress']);

    // review → POST (frontend kirim JSON biasa)
    Route::post('/tugas/{id}/review',   [TugasController::class, 'review']);

    // ── Workflow Tugas ──
    Route::post('/tugas/{id}/acknowledge',    [WorkflowTugasController::class, 'acknowledge']);
    Route::post('/tugas/{id}/start',          [WorkflowTugasController::class, 'start']);
    Route::post('/tugas/{id}/start-revision', [WorkflowTugasController::class, 'startRevision']);

    // ── Klarifikasi Tugas ──
    Route::post('/tugas/{id}/request-clarification', [TugasController::class, 'requestClarification']); // Karyawan minta klarifikasi
    Route::post('/tugas/{id}/answer-clarification',  [TugasController::class, 'answerClarification']);  // Mentor jawab klarifikasi

    // submit & submit-revision → TugasController (menyimpan project_file ZIP/RAR)
    Route::post('/tugas/{id}/submit',          [TugasController::class, 'submit']);
    Route::post('/tugas/{id}/submit-revision', [TugasController::class, 'submitRevision']);

    Route::post('/tugas/{id}/workflow-review',  [WorkflowTugasController::class, 'review']);
    Route::post('/tugas/{id}/archive',          [WorkflowTugasController::class, 'archive']);
    Route::get('/tugas/{id}/workflow-history',  [WorkflowTugasController::class, 'getWorkflowHistory']);
    Route::post('/tugas/{id}/reassign',         [TugasController::class, 'reassign']);

    // ── Karyawan ──
    Route::get('/karyawan',        [KaryawanController::class, 'index']);
    Route::post('/karyawan',       [KaryawanController::class, 'store']);
    Route::get('/karyawan/{id}',   [KaryawanController::class, 'show']);
    Route::put('/karyawan/{id}',   [KaryawanController::class, 'update']);
    Route::delete('/karyawan/{id}',[KaryawanController::class, 'destroy']);

    // ── Profile ──
    Route::get('/profile',           [ProfileController::class, 'show']);
    Route::put('/profile',           [ProfileController::class, 'update']);
    Route::put('/profile/password',  [ProfileController::class, 'updatePassword']);

    // ── Laporan (Mentor only) ──
    Route::get('/laporan/download',  [LaporanController::class, 'downloadLaporan']);
});
