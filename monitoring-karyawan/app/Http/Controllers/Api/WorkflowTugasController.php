<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tugas;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class WorkflowTugasController extends Controller
{
    // 1. ACKNOWLEDGE - Karyawan konfirmasi penerimaan tugas
    public function acknowledge(Request $request, $id)
    {
        $tugas = Tugas::find($id);
        
        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        
        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }
        
        if ($tugas->workflow_status !== 'Assigned') {
            return response()->json(['status' => false, 'message' => 'Tugas sudah dikonfirmasi sebelumnya'], 400);
        }
        
        $validator = Validator::make($request->all(), [
            'catatan_klarifikasi' => 'nullable|string'
        ]);
        
        if ($validator->fails()) {
            return response()->json(['status' => false, 'errors' => $validator->errors()], 422);
        }
        
        $tugas->update([
            'workflow_status' => 'Acknowledged',
            'acknowledged_at' => now(),
            'catatan_klarifikasi' => $request->catatan_klarifikasi
        ]);
        
        return response()->json([
            'status' => true,
            'message' => 'Tugas berhasil dikonfirmasi',
            'data' => $tugas->load(['mentor', 'karyawan'])
        ]);
    }
    
    // 2. START - Karyawan mulai mengerjakan
    public function start(Request $request, $id)
    {
        $tugas = Tugas::find($id);
        
        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        
        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }
        
        if (!in_array($tugas->workflow_status, ['Acknowledged', 'Revision Required'])) {
            return response()->json(['status' => false, 'message' => 'Tugas harus dikonfirmasi terlebih dahulu'], 400);
        }
        
        $tugas->update([
            'workflow_status' => 'In Progress',
            'started_at' => $tugas->started_at ?? now(),
            'status' => 'Progres'
        ]);
        
        return response()->json([
            'status' => true,
            'message' => 'Tugas dimulai',
            'data' => $tugas->load(['mentor', 'karyawan'])
        ]);
    }
    
    // 3. SUBMIT - Karyawan submit hasil kerja
    public function submit(Request $request, $id)
    {
        $tugas = Tugas::find($id);
        
        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        
        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }
        
        if ($tugas->workflow_status !== 'In Progress') {
            return response()->json(['status' => false, 'message' => 'Tugas harus dalam status In Progress'], 400);
        }
        
        $validator = Validator::make($request->all(), [
            'catatan_karyawan' => 'required|string',
            'dokumen_pendukung' => 'nullable|array'
        ]);
        
        if ($validator->fails()) {
            return response()->json(['status' => false, 'errors' => $validator->errors()], 422);
        }
        
        $tugas->update([
            'workflow_status' => 'Submitted',
            'submitted_at' => now(),
            'progres' => 100,
            'catatan_karyawan' => $request->catatan_karyawan,
            'dokumen_pendukung' => $request->dokumen_pendukung,
            'status' => 'Selesai'
        ]);
        
        return response()->json([
            'status' => true,
            'message' => 'Tugas berhasil disubmit, menunggu review mentor',
            'data' => $tugas->load(['mentor', 'karyawan'])
        ]);
    }
    
    // 4. REVIEW - Mentor review hasil kerja
    public function review(Request $request, $id)
    {
        $tugas = Tugas::find($id);
        
        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        
        if ($tugas->mentor_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }
        
        if (!in_array($tugas->workflow_status, ['Submitted', 'Under Review'])) {
            return response()->json(['status' => false, 'message' => 'Tugas belum disubmit'], 400);
        }
        
        $validator = Validator::make($request->all(), [
            'action' => 'required|in:approve,revise',
            'catatan_mentor' => 'required|string',
            'skor' => 'nullable|integer|min:0|max:100'
        ]);
        
        if ($validator->fails()) {
            return response()->json(['status' => false, 'errors' => $validator->errors()], 422);
        }
        
        if ($request->action === 'approve') {
            // Approve - Tugas selesai
            $tugas->update([
                'workflow_status' => 'Completed',
                'reviewed_at' => now(),
                'completed_at' => now(),
                'catatan_mentor' => $request->catatan_mentor,
                'skor' => $request->skor,
                'status' => 'Selesai'
            ]);
            
            $message = 'Tugas disetujui dan selesai';
        } else {
            // Revise - Perlu perbaikan
            $revisionHistory = $tugas->revision_history ?? [];
            $revisionHistory[] = [
                'revision_number' => $tugas->revision_count + 1,
                'catatan' => $request->catatan_mentor,
                'tanggal' => now()->toDateTimeString()
            ];
            
            $tugas->update([
                'workflow_status' => 'Revision Required',
                'reviewed_at' => now(),
                'catatan_mentor' => $request->catatan_mentor,
                'revision_count' => $tugas->revision_count + 1,
                'revision_history' => $revisionHistory,
                'progres' => 75, // Reset progress untuk revisi
                'status' => 'Revisi'
            ]);
            
            $message = 'Tugas perlu revisi';
        }
        
        return response()->json([
            'status' => true,
            'message' => $message,
            'data' => $tugas->load(['mentor', 'karyawan'])
        ]);
    }
    
    // 5. ARCHIVE - Archive tugas yang sudah selesai
    public function archive(Request $request, $id)
    {
        $tugas = Tugas::find($id);
        
        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        
        if ($tugas->mentor_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }
        
        if ($tugas->workflow_status !== 'Completed') {
            return response()->json(['status' => false, 'message' => 'Hanya tugas completed yang bisa diarsipkan'], 400);
        }
        
        $tugas->update([
            'workflow_status' => 'Archived',
            'archived_at' => now()
        ]);
        
        return response()->json([
            'status' => true,
            'message' => 'Tugas berhasil diarsipkan',
            'data' => $tugas->load(['mentor', 'karyawan'])
        ]);
    }
    
    // Get workflow history
    public function getWorkflowHistory($id)
    {
        $tugas = Tugas::find($id);
        
        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        
        $history = [
            [
                'status' => 'Assigned',
                'timestamp' => $tugas->created_at,
                'description' => 'Tugas ditugaskan oleh mentor'
            ]
        ];
        
        if ($tugas->acknowledged_at) {
            $history[] = [
                'status' => 'Acknowledged',
                'timestamp' => $tugas->acknowledged_at,
                'description' => 'Tugas dikonfirmasi oleh karyawan'
            ];
        }
        
        if ($tugas->started_at) {
            $history[] = [
                'status' => 'In Progress',
                'timestamp' => $tugas->started_at,
                'description' => 'Karyawan mulai mengerjakan'
            ];
        }
        
        if ($tugas->submitted_at) {
            $history[] = [
                'status' => 'Submitted',
                'timestamp' => $tugas->submitted_at,
                'description' => 'Hasil kerja disubmit'
            ];
        }
        
        if ($tugas->reviewed_at) {
            $history[] = [
                'status' => $tugas->workflow_status === 'Completed' ? 'Approved' : 'Revision Required',
                'timestamp' => $tugas->reviewed_at,
                'description' => $tugas->workflow_status === 'Completed' ? 'Tugas disetujui mentor' : 'Tugas perlu revisi'
            ];
        }
        
        if ($tugas->completed_at) {
            $history[] = [
                'status' => 'Completed',
                'timestamp' => $tugas->completed_at,
                'description' => 'Tugas selesai'
            ];
        }
        
        if ($tugas->archived_at) {
            $history[] = [
                'status' => 'Archived',
                'timestamp' => $tugas->archived_at,
                'description' => 'Tugas diarsipkan'
            ];
        }
        
        return response()->json([
            'status' => true,
            'data' => [
                'tugas' => $tugas,
                'workflow_history' => $history,
                'revision_history' => $tugas->revision_history ?? []
            ]
        ]);
    }
}
