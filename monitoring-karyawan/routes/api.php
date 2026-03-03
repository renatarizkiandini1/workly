<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\KaryawanController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Api\TugasController;
use App\Http\Controllers\Api\WorkflowTugasController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return response()->json([
            'status' => true,
            'data' => $request->user()
        ]);
    });
    
    Route::get('/dashboard', [DashboardController::class, 'index']);
    
    // Tugas CRUD
    Route::get('/tugas', [TugasController::class, 'index']);
    Route::post('/tugas', [TugasController::class, 'store']);
    Route::put('/tugas/{id}/progress', [TugasController::class, 'updateProgress']);
    Route::put('/tugas/{id}/review', [TugasController::class, 'review']);
    Route::delete('/tugas/{id}', [TugasController::class, 'destroy']);
    
    // Workflow Tugas (Professional)
    Route::post('/tugas/{id}/acknowledge', [WorkflowTugasController::class, 'acknowledge']);
    Route::post('/tugas/{id}/start', [WorkflowTugasController::class, 'start']);
    Route::post('/tugas/{id}/submit', [WorkflowTugasController::class, 'submit']);
    Route::post('/tugas/{id}/workflow-review', [WorkflowTugasController::class, 'review']);
    Route::post('/tugas/{id}/archive', [WorkflowTugasController::class, 'archive']);
    Route::get('/tugas/{id}/workflow-history', [WorkflowTugasController::class, 'getWorkflowHistory']);
    
    // Karyawan
    Route::get('/karyawan', [KaryawanController::class, 'index']);
    Route::post('/karyawan', [KaryawanController::class, 'store']);
    Route::get('/karyawan/{id}', [KaryawanController::class, 'show']);
    Route::put('/karyawan/{id}', [KaryawanController::class, 'update']);
    Route::delete('/karyawan/{id}', [KaryawanController::class, 'destroy']);
    
    // Profile
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::put('/profile/password', [ProfileController::class, 'updatePassword']);
});