<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tugas;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class WorkflowTugasController extends Controller
{
    // ─────────────────────────────────────────────────────────────
    // 1. ACKNOWLEDGE — Karyawan konfirmasi penerimaan tugas
    //    Assigned → Acknowledged
    // ─────────────────────────────────────────────────────────────
    public function acknowledge(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }

        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }

        // Bisa acknowledge dari Assigned (pertama kali) atau Clarified (setelah klarifikasi)
        if (!in_array($tugas->workflow_status, ['Assigned', 'Clarified'])) {
            return response()->json(['status' => false, 'message' => 'Tugas sudah dikonfirmasi sebelumnya atau tidak dalam status yang tepat'], 400);
        }

        $validator = Validator::make($request->all(), [
            'catatan_klarifikasi' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => false, 'errors' => $validator->errors()], 422);
        }

        // Simpan klarifikasi terakhir ke history sebelum di-reset
        if ($tugas->catatan_klarifikasi && $tugas->clarification_requested_at) {
            \App\Models\ClarificationHistory::create([
                'tugas_id'      => $tugas->tugas_id,
                'question'      => $tugas->catatan_klarifikasi,
                'question_date' => $tugas->clarification_requested_at,
                'answer'        => $tugas->jawaban_klarifikasi,
                'answer_date'   => $tugas->clarification_answered_at,
            ]);
        }

        $tugas->update([
            'workflow_status'             => 'Acknowledged',
            'status'                      => 'Menunggu Diterima',
            'acknowledged_at'             => now(),
            'catatan_klarifikasi'         => null,
            'jawaban_klarifikasi'         => null,
            'clarification_requested_at'  => null,
            'clarification_answered_at'   => null,
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Tugas berhasil dikonfirmasi',
            'data'    => $tugas->load(['mentor', 'karyawan'])
        ]);
    }

    // ─────────────────────────────────────────────────────────────
    // 2. START — Karyawan mulai mengerjakan (pengerjaan pertama)
    //    Acknowledged → In Progress
    //    CATATAN: Revision Required → Revision In Progress
    //    ditangani oleh startRevision(), bukan method ini
    // ─────────────────────────────────────────────────────────────
    public function start(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }

        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }

        // Hanya dari Acknowledged → In Progress
        if ($tugas->workflow_status !== 'Acknowledged') {
            return response()->json([
                'status'  => false,
                'message' => 'Tugas harus dikonfirmasi terlebih dahulu (status: Acknowledged)'
            ], 400);
        }

        $tugas->update([
            'workflow_status' => 'In Progress',
            'status'          => 'Progres',
            'started_at'      => $tugas->started_at ?? now(),
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Tugas dimulai',
            'data'    => $tugas->load(['mentor', 'karyawan'])
        ]);
    }

    // ─────────────────────────────────────────────────────────────
    // 3. START REVISION — Karyawan mulai memperbaiki
    //    Revision Required → Revision In Progress
    // ─────────────────────────────────────────────────────────────
    public function startRevision(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }

        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }

        if ($tugas->workflow_status !== 'Revision Required') {
            return response()->json([
                'status'  => false,
                'message' => 'Tugas harus dalam status Revision Required'
            ], 400);
        }

        $tugas->update([
            'workflow_status'     => 'Revision In Progress',
            'status'              => 'Revisi',
            'revision_started_at' => now(),
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Revisi dimulai',
            'data'    => $tugas->load(['mentor', 'karyawan'])
        ]);
    }

    // ─────────────────────────────────────────────────────────────
    // 4. WORKFLOW REVIEW — Mentor review hasil kerja
    //    Submitted / Under Review / Revision Submitted → Completed / Revision Required
    //    Frontend mengirim: { catatan_mentor, skor, status: "Selesai"|"Revisi" }
    // ─────────────────────────────────────────────────────────────
    public function review(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }

        if ($tugas->mentor_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Unauthorized'], 403);
        }

        if (!in_array($tugas->workflow_status, ['Submitted', 'Under Review', 'Revision Submitted'])) {
            return response()->json([
                'status'  => false,
                'message' => 'Tugas belum disubmit atau tidak dalam tahap review'
            ], 400);
        }

        $validator = Validator::make($request->all(), [
            'catatan_mentor' => 'nullable|string',
            'skor'           => 'nullable|integer|min:0|max:100',
            'status'         => 'required|in:Selesai,Revisi'   // sama dengan TugasController::review
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => false, 'errors' => $validator->errors()], 422);
        }

        if ($request->status === 'Selesai') {
            // Approve — Tugas selesai
            $tugas->update([
                'workflow_status' => 'Completed',
                'status'          => 'Selesai',
                'reviewed_at'     => now(),
                'completed_at'    => now(),
                'catatan_mentor'  => $request->catatan_mentor,
                'skor'            => $request->skor,
            ]);

            $message = 'Tugas disetujui dan selesai';

        } else {
            // Revisi — Perlu perbaikan
            $revisionHistory   = $tugas->revision_history ?? [];
            $revisionHistory[] = [
                'revision_number' => ($tugas->revision_count ?? 0) + 1,
                'catatan'         => $request->catatan_mentor,
                'tanggal'         => now()->toDateTimeString()
            ];

            $tugas->update([
                'workflow_status'  => 'Revision Required',
                'status'           => 'Revisi',
                'reviewed_at'      => now(),
                'catatan_mentor'   => $request->catatan_mentor,
                'revision_count'   => ($tugas->revision_count ?? 0) + 1,
                'revision_history' => $revisionHistory,
                // JANGAN reset progres — biarkan karyawan lanjut dari progres sebelumnya
            ]);

            $message = 'Tugas perlu revisi';
        }

        return response()->json([
            'status'  => true,
            'message' => $message,
            'data'    => $tugas->load(['mentor', 'karyawan'])
        ]);
    }

    // ─────────────────────────────────────────────────────────────
    // 5. ARCHIVE — Arsipkan tugas yang sudah selesai (Mentor only)
    //    Completed → Archived
    // ─────────────────────────────────────────────────────────────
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
            return response()->json([
                'status'  => false,
                'message' => 'Hanya tugas Completed yang bisa diarsipkan'
            ], 400);
        }

        $tugas->update([
            'workflow_status' => 'Archived',
            'archived_at'     => now()
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Tugas berhasil diarsipkan',
            'data'    => $tugas->load(['mentor', 'karyawan'])
        ]);
    }

    // ─────────────────────────────────────────────────────────────
    // 6. WORKFLOW HISTORY — Riwayat lengkap alur tugas
    // ─────────────────────────────────────────────────────────────
    public function getWorkflowHistory(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }

        $history = [
            ['status' => 'Assigned', 'timestamp' => $tugas->created_at, 'description' => 'Tugas ditugaskan oleh mentor']
        ];

        if ($tugas->acknowledged_at) {
            $history[] = ['status' => 'Acknowledged',  'timestamp' => $tugas->acknowledged_at,      'description' => 'Tugas dikonfirmasi oleh karyawan'];
        }
        if ($tugas->started_at) {
            $history[] = ['status' => 'In Progress',   'timestamp' => $tugas->started_at,           'description' => 'Karyawan mulai mengerjakan'];
        }
        if ($tugas->submitted_at) {
            $history[] = ['status' => 'Submitted',     'timestamp' => $tugas->submitted_at,          'description' => 'Hasil kerja disubmit'];
        }
        if ($tugas->reviewed_at) {
            $isRevision = in_array($tugas->workflow_status, ['Revision Required', 'Revision In Progress', 'Revision Submitted']);
            $history[] = [
                'status'      => $isRevision ? 'Revision Required' : 'Approved',
                'timestamp'   => $tugas->reviewed_at,
                'description' => $isRevision ? 'Tugas perlu revisi' : 'Tugas disetujui mentor'
            ];
        }
        if ($tugas->revision_started_at) {
            $history[] = ['status' => 'Revision In Progress', 'timestamp' => $tugas->revision_started_at,  'description' => 'Karyawan mulai memperbaiki'];
        }
        if ($tugas->revision_submitted_at) {
            $history[] = ['status' => 'Revision Submitted',   'timestamp' => $tugas->revision_submitted_at,'description' => 'Revisi dikirim untuk review ulang'];
        }
        if ($tugas->completed_at) {
            $history[] = ['status' => 'Completed', 'timestamp' => $tugas->completed_at, 'description' => 'Tugas selesai'];
        }
        if ($tugas->archived_at) {
            $history[] = ['status' => 'Archived',  'timestamp' => $tugas->archived_at,  'description' => 'Tugas diarsipkan'];
        }

        return response()->json([
            'status' => true,
            'data'   => [
                'tugas'            => $tugas,
                'workflow_history' => $history,
                'revision_history' => $tugas->revision_history ?? []
            ]
        ]);
    }
}
