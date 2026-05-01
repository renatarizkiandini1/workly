<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tugas;
use App\Models\User;
use App\Models\ClarificationHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class TugasController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        // Auto-submit tugas yang melewati deadline setiap kali data dimuat
        Tugas::whereIn('workflow_status', [
                'Assigned', 'Acknowledged', 'In Progress',
                'Waiting Clarification', 'Clarified'
            ])
            ->where('deadline', '<', Carbon::now())
            ->where('created_at', '<', Carbon::now()->subMinutes(5))
            ->each(function ($tugas) {
                $progres = $tugas->progres ?? 0;
                $totalInstruksi = count($tugas->instruksi ?? []);

                // Hitung checklist yang sudah selesai dari progress harian terakhir
                $checklistSelesai = [];
                if ($tugas->progressHarian()->count() > 0) {
                    $tugas->progressHarian()->get()->each(function($p) use (&$checklistSelesai) {
                        if ($p->checklist_selesai) {
                            foreach ($p->checklist_selesai as $idx) {
                                if (!in_array($idx, $checklistSelesai)) $checklistSelesai[] = $idx;
                            }
                        }
                    });
                }
                $instruksiSelesai = count($checklistSelesai);

                // Tentukan catatan sesuai kondisi
                if ($progres == 0 && $instruksiSelesai == 0) {
                    $catatan = 'Tugas tidak dikerjakan sama sekali hingga deadline terlewat. Sistem otomatis mengirimkan tugas ini.';
                } elseif ($totalInstruksi > 0 && $instruksiSelesai > 0 && $instruksiSelesai < $totalInstruksi) {
                    $sisa = $totalInstruksi - $instruksiSelesai;
                    $catatan = 'Karyawan telah menyelesaikan ' . $instruksiSelesai . ' dari ' . $totalInstruksi . ' instruksi (' . $progres . '%). Masih ada ' . $sisa . ' instruksi yang belum diselesaikan saat deadline terlewat. Sistem otomatis mengirimkan tugas ini.';
                } elseif ($progres > 0 && $progres < 100) {
                    $catatan = 'Karyawan telah mengerjakan ' . $progres . '% dari tugas namun tidak menyelesaikan sebelum deadline. Sistem otomatis mengirimkan tugas ini.';
                } else {
                    $catatan = 'Tugas melewati deadline tanpa pengumpulan. Sistem otomatis mengirimkan tugas ini.';
                }

                $tugas->update([
                    'workflow_status'  => 'Submitted',
                    'status'           => 'Terlambat',
                    'submitted_at'     => $tugas->deadline,
                    'tanggal_submit'   => $tugas->deadline,
                    'catatan_karyawan' => $catatan,
                ]);
            });

        if ($user->role === 'Mentor') {
            $tugas = Tugas::with(['mentor', 'karyawan', 'progressHarian', 'clarificationHistory'])
                ->where('mentor_id', $user->user_id)
                ->orderBy('created_at', 'desc')
                ->get();
        } else {
            $tugas = Tugas::with(['mentor', 'karyawan', 'progressHarian', 'clarificationHistory'])
                ->where('karyawan_id', $user->user_id)
                ->orderBy('created_at', 'desc')
                ->get();
        }

        $tugas = $tugas->map(function($task) {
            $task->progress_harian = $task->progressHarian;
            $task->clarification_history = $task->clarificationHistory;
            unset($task->progressHarian);
            unset($task->clarificationHistory);
            return $task;
        });

        return response()->json([
            'status'  => true,
            'message' => 'Daftar Tugas Berhasil Diambil',
            'data'    => $tugas
        ], 200);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'judul_tugas'     => 'required|string|max:255',
            'deskripsi_tugas' => 'required|string',
            'karyawan_id'     => 'required|exists:users,user_id',
            'prioritas'       => 'required|in:Rendah,Normal,Tinggi',
            'deadline'        => 'required|date|after:now',
            'instruksi'       => 'nullable|array'
        ], [
            'deadline.after'       => 'Deadline harus setelah waktu sekarang',
            'karyawan_id.required' => 'Pilih karyawan terlebih dahulu',
            'karyawan_id.exists'   => 'Karyawan tidak ditemukan'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        $tugas = Tugas::create([
            'mentor_id'       => $request->user()->user_id,
            'karyawan_id'     => $request->karyawan_id,
            'judul_tugas'     => $request->judul_tugas,
            'deskripsi_tugas' => $request->deskripsi_tugas,
            'prioritas'       => $request->prioritas,
            'deadline'        => $request->deadline,
            'instruksi'       => $request->instruksi ?? [],
            'tanggal_mulai'   => Carbon::now()->toDateString(),
            'tanggal_selesai' => Carbon::parse($request->deadline)->toDateString(),
            'status'          => 'Menunggu Diterima',
            'workflow_status' => 'Assigned',
            'progres'         => 0
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Tugas Berhasil Dibuat',
            'data'    => $tugas->load(['mentor', 'karyawan'])
        ], 201);
    }

    // POST /api/tugas/{id}/progress
    // KRITIS: TIDAK mengubah workflow_status maupun status DB — hanya update progres & simpan log harian
    public function updateProgress(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }

        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Anda tidak memiliki akses untuk tugas ini'], 403);
        }

        $validator = Validator::make($request->all(), [
            'progres'          => 'required|integer|min:0|max:100',
            'catatan_karyawan' => 'nullable|string',
            'bukti_file'       => 'required|file|mimes:jpeg,png,jpg,gif,pdf,doc,docx,xls,xlsx,txt|max:10240',
            'elapsed_time'     => 'nullable|integer|min:0'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        $checklistSelesai = [];
        if ($request->has('checklist_selesai')) {
            $checklistSelesai = is_string($request->checklist_selesai)
                ? json_decode($request->checklist_selesai, true)
                : $request->checklist_selesai;
        }

        // Selalu pertahankan workflow_status & status yang sudah ada — jangan pernah reset
        // Satu-satunya pengecualian: set 'Progres' jika workflow sedang In Progress / Revision In Progress
        $inProgressWorkflow = ['In Progress', 'Revision In Progress'];
        $statusDB = in_array($tugas->workflow_status, $inProgressWorkflow)
            ? 'Progres'
            : $tugas->status;

        $data = [
            'progres'          => $request->progres,
            'catatan_karyawan' => $request->catatan_karyawan,
            'workflow_status'  => $tugas->workflow_status,
            'status'           => $statusDB,
            'elapsed_time'     => $request->elapsed_time ?? $tugas->elapsed_time,
            'started_at'       => $tugas->started_at ?? now(), // Set started_at jika belum ada
        ];

        // Upload file bukti sekali saja
        $buktiFilename = null;
        if ($request->hasFile('bukti_file')) {
            $file = $request->file('bukti_file');
            $buktiFilename = time() . '_' . $file->getClientOriginalName();
            $uploadPath = public_path('uploads/bukti');
            if (!file_exists($uploadPath)) mkdir($uploadPath, 0755, true);
            $file->move($uploadPath, $buktiFilename);
            $data['bukti_file'] = $buktiFilename;
        }

        $tugas->update($data);

        // Hitung hari ke berdasarkan tanggal kalender, bukan jumlah update
        // Gunakan started_at yang baru saja di-set (jika ini update pertama) atau yang sudah ada
        $tugas->refresh(); // Refresh untuk mendapatkan started_at yang baru di-set
        $tanggalMulai = Carbon::parse($tugas->started_at ?? $tugas->created_at)->startOfDay();
        $hariIni = now()->startOfDay();
        $hariKe = $tanggalMulai->diffInDays($hariIni) + 1;
        
        // Hitung update ke berapa di hari ini
        $updateKe = $tugas->progressHarian()
            ->where('hari_ke', $hariKe)
            ->count() + 1;
        
        // Debug logging
        \Log::info('Progress Update Debug', [
            'tugas_id' => $tugas->tugas_id,
            'tanggal_mulai' => $tanggalMulai->toDateString(),
            'hari_ini' => now()->toDateString(),
            'hari_ke_calculated' => $hariKe,
            'elapsed_time_request' => $request->elapsed_time,
            'elapsed_time_tugas_before' => $tugas->elapsed_time,
            'elapsed_time_tugas_after' => $data['elapsed_time']
        ]);
        
        // Selalu buat record baru untuk dokumentasi lengkap
        \App\Models\TugasProgress::create([
            'tugas_id'          => $tugas->tugas_id,
            'hari_ke'           => $hariKe,
            'update_ke'         => $updateKe,
            'catatan'           => $request->catatan_karyawan ?? 'Update progress',
            'bukti_file'        => $buktiFilename,
            'checklist_selesai' => $checklistSelesai,
            'progress_persen'   => $request->progres,
            'elapsed_time'      => $request->elapsed_time ?? 0
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Progress berhasil diupdate',
            'data'    => $tugas->load(['mentor', 'karyawan', 'progressHarian'])
        ]);
    }

    // POST /api/tugas/{id}/submit  —  In Progress → Submitted
    public function submit(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Akses ditolak'], 403);
        }
        if ($tugas->workflow_status !== 'In Progress') {
            return response()->json(['status' => false, 'message' => 'Tugas harus dalam status In Progress untuk disubmit'], 400);
        }

        $validator = Validator::make($request->all(), [
            'catatan_karyawan' => 'required|string',
            'project_file'     => 'required|file|mimes:zip,rar|max:102400',
            'elapsed_time'     => 'nullable|integer|min:0'
        ], [
            'project_file.required' => 'File project ZIP/RAR wajib diupload',
            'project_file.mimes'    => 'File harus berformat ZIP atau RAR',
            'project_file.max'      => 'Ukuran file maksimal 100MB',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => false, 'message' => 'Validasi gagal', 'errors' => $validator->errors()], 422);
        }

        $projectFilename = null;
        if ($request->hasFile('project_file')) {
            $file = $request->file('project_file');
            $projectFilename = time() . '_' . $file->getClientOriginalName();
            $uploadPath = public_path('uploads/project');
            if (!file_exists($uploadPath)) mkdir($uploadPath, 0755, true);
            $file->move($uploadPath, $projectFilename);
        }

        $tugas->update([
            'catatan_karyawan' => $request->catatan_karyawan,
            'project_file'     => $projectFilename,
            'workflow_status'  => 'Submitted',
            'status'           => 'Menunggu Review',
            'submitted_at'     => now(),
            'tanggal_submit'   => now(),
            'elapsed_time'     => $request->elapsed_time ?? $tugas->elapsed_time,
            'progres'          => 100,
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Tugas berhasil dikirim untuk review',
            'data'    => $tugas->load(['mentor', 'karyawan', 'progressHarian'])
        ]);
    }

    // POST /api/tugas/{id}/submit-revision  —  Revision In Progress → Revision Submitted
    public function submitRevision(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Akses ditolak'], 403);
        }
        if ($tugas->workflow_status !== 'Revision In Progress') {
            return response()->json(['status' => false, 'message' => 'Tugas harus dalam status Revision In Progress untuk submit revisi'], 400);
        }

        $validator = Validator::make($request->all(), [
            'catatan_karyawan' => 'required|string',
            'project_file'     => 'required|file|mimes:zip,rar|max:102400',
            'elapsed_time'     => 'nullable|integer|min:0'
        ], [
            'project_file.required' => 'File project ZIP/RAR wajib diupload',
            'project_file.mimes'    => 'File harus berformat ZIP atau RAR',
            'project_file.max'      => 'Ukuran file maksimal 100MB',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => false, 'message' => 'Validasi gagal', 'errors' => $validator->errors()], 422);
        }

        $projectFilename = null;
        if ($request->hasFile('project_file')) {
            $file = $request->file('project_file');
            $projectFilename = time() . '_' . $file->getClientOriginalName();
            $uploadPath = public_path('uploads/project');
            if (!file_exists($uploadPath)) mkdir($uploadPath, 0755, true);
            $file->move($uploadPath, $projectFilename);
        }

        $tugas->update([
            'catatan_karyawan'      => $request->catatan_karyawan,
            'project_file'          => $projectFilename,
            'workflow_status'       => 'Revision Submitted',
            'status'                => 'Menunggu Review',       // ENUM valid — tidak ada 'Revisi Menunggu Review'
            'revision_submitted_at' => now(),
            'elapsed_time'          => $request->elapsed_time ?? $tugas->elapsed_time,
            'progres'               => 100,
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Revisi berhasil dikirim untuk review ulang',
            'data'    => $tugas->load(['mentor', 'karyawan', 'progressHarian'])
        ]);
    }

    // POST /api/tugas/{id}/review  —  Mentor beri penilaian
    public function review(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        if ($tugas->mentor_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Anda tidak memiliki akses untuk review tugas ini'], 403);
        }
        if (!in_array($tugas->workflow_status, ['Submitted', 'Under Review', 'Revision Submitted'])) {
            return response()->json(['status' => false, 'message' => 'Tugas belum disubmit atau tidak dalam tahap review'], 400);
        }

        $validator = Validator::make($request->all(), [
            'catatan_mentor' => 'nullable|string',
            'skor'           => 'nullable|integer|min:0|max:100',
            'status'         => 'required|in:Selesai,Revisi'
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => false, 'message' => 'Validasi gagal', 'errors' => $validator->errors()], 422);
        }

        $isSelesai = $request->status === 'Selesai';

        $tugas->update([
            'catatan_mentor'  => $request->catatan_mentor,
            'skor'            => $request->skor,
            'status'          => $isSelesai ? 'Selesai' : 'Revisi',
            'workflow_status' => $isSelesai ? 'Completed' : 'Revision Required',
            'reviewed_at'     => now(),
            'completed_at'    => $isSelesai ? now() : null,
        ]);

        return response()->json([
            'status'  => true,
            'message' => $isSelesai ? 'Tugas disetujui dan selesai' : 'Tugas perlu revisi',
            'data'    => $tugas->load(['mentor', 'karyawan'])
        ]);
    }

    // POST /api/tugas/{id}/request-clarification — Karyawan minta klarifikasi
    public function requestClarification(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }

        if ($tugas->karyawan_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Anda tidak memiliki akses untuk tugas ini'], 403);
        }

        if (!in_array($tugas->workflow_status, ['Assigned', 'Clarified'])) {
            return response()->json(['status' => false, 'message' => 'Klarifikasi hanya bisa diminta saat tugas baru diterima atau setelah mendapat jawaban'], 400);
        }

        $validator = Validator::make($request->all(), [
            'catatan_klarifikasi' => 'required|string|min:10'
        ], [
            'catatan_klarifikasi.required' => 'Pertanyaan klarifikasi wajib diisi',
            'catatan_klarifikasi.min' => 'Pertanyaan minimal 10 karakter'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        // Simpan klarifikasi sebelumnya ke history jika ada
        if ($tugas->catatan_klarifikasi && $tugas->clarification_requested_at) {
            ClarificationHistory::create([
                'tugas_id' => $tugas->tugas_id,
                'question' => $tugas->catatan_klarifikasi,
                'question_date' => $tugas->clarification_requested_at,
                'answer' => $tugas->jawaban_klarifikasi,
                'answer_date' => $tugas->clarification_answered_at
            ]);
        }

        $tugas->update([
            'catatan_klarifikasi' => $request->catatan_klarifikasi,
            'workflow_status' => 'Waiting Clarification',
            'status' => 'Menunggu Klarifikasi',
            'clarification_requested_at' => now(),
            // Reset jawaban sebelumnya jika bertanya lagi
            'jawaban_klarifikasi' => null,
            'clarification_answered_at' => null
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Permintaan klarifikasi berhasil dikirim ke mentor',
            'data'    => $tugas->load(['mentor', 'karyawan', 'clarificationHistory'])
        ]);
    }

    // POST /api/tugas/{id}/answer-clarification — Mentor jawab klarifikasi
    public function answerClarification(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }

        if ($tugas->mentor_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Anda tidak memiliki akses untuk tugas ini'], 403);
        }

        if ($tugas->workflow_status !== 'Waiting Clarification') {
            return response()->json(['status' => false, 'message' => 'Tidak ada klarifikasi yang perlu dijawab'], 400);
        }

        $validator = Validator::make($request->all(), [
            'jawaban_klarifikasi' => 'required|string|min:10'
        ], [
            'jawaban_klarifikasi.required' => 'Jawaban klarifikasi wajib diisi',
            'jawaban_klarifikasi.min' => 'Jawaban minimal 10 karakter'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        $tugas->update([
            'jawaban_klarifikasi' => $request->jawaban_klarifikasi,
            'workflow_status' => 'Clarified',
            'status' => 'Klarifikasi Dijawab',
            'clarification_answered_at' => now()
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Jawaban klarifikasi berhasil dikirim ke karyawan',
            'data'    => $tugas->load(['mentor', 'karyawan', 'clarificationHistory'])
        ]);
    }

    // POST /api/tugas/{id}/reassign — Mentor tugaskan ulang atau pindah karyawan
    public function reassign(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        if ($tugas->mentor_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Akses ditolak'], 403);
        }
        if ($tugas->status !== 'Terlambat' && $tugas->workflow_status !== 'Submitted') {
            return response()->json(['status' => false, 'message' => 'Hanya tugas terlambat yang bisa di-reassign'], 400);
        }

        $validator = Validator::make($request->all(), [
            'karyawan_id' => 'required|exists:users,user_id',
            'deadline'    => 'required|date|after:now',
            'catatan_mentor' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => false, 'message' => 'Validasi gagal', 'errors' => $validator->errors()], 422);
        }

        $previousKaryawan = $tugas->karyawan;
        $previousProgres   = $tugas->progres ?? 0;
        $previousCatatan   = $tugas->catatan_karyawan;
        $previousDeadline  = $tugas->deadline;

        // Tentukan alasan berdasarkan kondisi karyawan
        if ($previousProgres == 0) {
            $alasan = 'Karyawan tidak mengerjakan tugas sama sekali hingga deadline terlewat';
        } elseif ($previousProgres < 50) {
            $alasan = 'Karyawan baru mengerjakan ' . $previousProgres . '% dari tugas, tidak selesai sebelum deadline';
        } elseif ($previousProgres < 100) {
            $alasan = 'Karyawan sudah mengerjakan ' . $previousProgres . '% namun tidak menyelesaikan dan mengumpulkan sebelum deadline';
        } else {
            $alasan = 'Tugas tidak dikumpulkan sebelum deadline meskipun progress sudah ' . $previousProgres . '%';
        }

        $tugas->update([
            'karyawan_id'      => $request->karyawan_id,
            'deadline'         => $request->deadline,
            'catatan_mentor'   => $request->catatan_mentor,
            'workflow_status'  => 'Assigned',
            'status'           => 'Menunggu Diterima',
            'progres'          => 0,
            'submitted_at'     => null,
            'tanggal_submit'   => null,
            'catatan_karyawan' => null,
            'project_file'     => null,
            'acknowledged_at'  => null,
            'started_at'       => null,
            'reviewed_at'      => null,
            'completed_at'     => null,
            'elapsed_time'     => 0,
            'riwayat_reassign' => [
                'karyawan_sebelumnya' => $previousKaryawan->nama ?? '-',
                'alasan'              => $alasan,
                'catatan_karyawan'    => $previousCatatan ?? 'Tidak ada catatan',
                'deadline_sebelumnya' => Carbon::parse($previousDeadline)->setTimezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB',
                'progres_terakhir'    => $previousProgres,
                'tanggal_reassign'    => Carbon::now()->setTimezone('Asia/Jakarta')->format('d M Y, H:i') . ' WIB',
            ],
        ]);

        return response()->json([
            'status'  => true,
            'message' => $request->karyawan_id == $tugas->getOriginal('karyawan_id')
                ? 'Tugas berhasil ditugaskan ulang ke karyawan yang sama'
                : 'Tugas berhasil dipindahkan ke karyawan lain',
            'data'    => $tugas->load(['mentor', 'karyawan'])
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $tugas = Tugas::find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }
        if ($tugas->mentor_id !== $request->user()->user_id) {
            return response()->json(['status' => false, 'message' => 'Anda tidak memiliki akses untuk menghapus tugas ini'], 403);
        }

        $tugas->delete();

        return response()->json(['status' => true, 'message' => 'Tugas berhasil dihapus']);
    }

    public function riwayat(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'Karyawan') {
            return response()->json(['status' => false, 'message' => 'Akses ditolak'], 403);
        }

        $tugas = Tugas::with(['mentor', 'karyawan', 'progressHarian', 'clarificationHistory'])
            ->where('karyawan_id', $user->user_id)
            ->whereIn('status', ['Selesai', 'Revisi'])
            ->orderBy('completed_at', 'desc')
            ->get();

        $riwayat = $tugas->map(function($task) {
            $deadline         = Carbon::parse($task->deadline);
            $submittedAt      = $task->tanggal_submit ? Carbon::parse($task->tanggal_submit) : null;
            $statusPengiriman = 'Belum Dikumpulkan';

            if ($submittedAt) {
                $statusPengiriman = $submittedAt->lte($deadline) ? 'Selesai' : 'Terlambat';
            }

            $lampiran = [];
            if ($task->progressHarian) {
                foreach ($task->progressHarian as $progress) {
                    if ($progress->bukti_file) {
                        $lampiran[] = [
                            'url'      => url('uploads/bukti/' . $progress->bukti_file),
                            'filename' => $progress->bukti_file,
                            'hari_ke'  => $progress->hari_ke,
                            'catatan'  => $progress->catatan
                        ];
                    }
                }
            }

            return [
                'id'                => $task->tugas_id,
                'judul'             => $task->judul_tugas,
                'deskripsi'         => $task->deskripsi_tugas,
                'instruksi'         => $task->instruksi ?? [],
                'deadline'          => $task->deadline,
                'tanggalPengiriman' => $task->tanggal_submit,
                'status'            => $statusPengiriman,
                'progres'           => $task->progres,
                'lampiran'          => $lampiran,
                'catatanKaryawan'   => $task->catatan_karyawan ?? '',
                'komentarMentor'    => $task->catatan_mentor ?? null,
                'project_file'      => $task->project_file,
                'skor'              => $task->skor,
                'prioritas'         => $task->prioritas,
                'mentor'            => $task->mentor ? $task->mentor->nama : null,
                'progress_harian'   => $task->progressHarian,
                'clarification_history' => $task->clarificationHistory,
                'catatan_klarifikasi' => $task->catatan_klarifikasi,
                'jawaban_klarifikasi' => $task->jawaban_klarifikasi,
                'clarification_requested_at' => $task->clarification_requested_at,
                'clarification_answered_at' => $task->clarification_answered_at,
                // Icon dan detail untuk UI
                'status_icon'       => $this->getStatusIcon($statusPengiriman),
                'prioritas_icon'    => $this->getPrioritasIcon($task->prioritas),
                'deadline_formatted' => Carbon::parse($task->deadline)->format('d M Y'),
                'tanggal_submit_formatted' => $task->tanggal_submit ? Carbon::parse($task->tanggal_submit)->format('d M Y H:i') : null,
                'skor_badge'        => $this->getSkorBadge($task->skor),
                'progress_color'    => $this->getProgressColor($task->progres),
                // Tombol aksi
                'detail_button'     => [
                    'icon' => '🔍',
                    'text' => 'Lihat Detail',
                    'action' => 'view_detail',
                    'url' => "/tugas/{$task->tugas_id}/detail"
                ],
                'has_project_file'  => !empty($task->project_file),
                'download_button'   => $task->project_file ? [
                    'icon' => '📎',
                    'text' => 'Download Project',
                    'action' => 'download',
                    'url' => url("uploads/project/{$task->project_file}")
                ] : null
            ];
        });

        return response()->json([
            'status'  => true,
            'message' => 'Riwayat tugas berhasil diambil',
            'data'    => $riwayat
        ], 200);
    }

    // GET /api/tugas/{id}/detail - Detail tugas untuk riwayat
    public function detailRiwayat(Request $request, $id)
    {
        $tugas = Tugas::with(['mentor', 'karyawan', 'progressHarian'])->find($id);

        if (!$tugas) {
            return response()->json(['status' => false, 'message' => 'Tugas tidak ditemukan'], 404);
        }

        $user = $request->user();
        
        // Cek akses: karyawan hanya bisa lihat tugasnya sendiri
        if ($user->role === 'Karyawan' && $tugas->karyawan_id !== $user->user_id) {
            return response()->json(['status' => false, 'message' => 'Anda tidak memiliki akses untuk tugas ini'], 403);
        }
        
        // Cek akses: mentor hanya bisa lihat tugasnya sendiri
        if ($user->role === 'Mentor' && $tugas->mentor_id !== $user->user_id) {
            return response()->json(['status' => false, 'message' => 'Anda tidak memiliki akses untuk tugas ini'], 403);
        }

        $deadline = Carbon::parse($tugas->deadline);
        $submittedAt = $tugas->tanggal_submit ? Carbon::parse($tugas->tanggal_submit) : null;
        $statusPengiriman = 'Belum Dikumpulkan';

        if ($submittedAt) {
            $statusPengiriman = $submittedAt->lte($deadline) ? 'Tepat Waktu' : 'Terlambat';
        }

        $lampiran = [];
        if ($tugas->progressHarian) {
            foreach ($tugas->progressHarian as $progress) {
                if ($progress->bukti_file) {
                    $lampiran[] = [
                        'hari_ke'  => $progress->hari_ke,
                        'tanggal'  => $progress->created_at->format('d M Y'),
                        'catatan'  => $progress->catatan,
                        'progress' => $progress->progress_persen . '%',
                        'file_url' => url('uploads/bukti/' . $progress->bukti_file),
                        'filename' => $progress->bukti_file
                    ];
                }
            }
        }

        $detail = [
            'id'                => $tugas->tugas_id,
            'judul'             => $tugas->judul_tugas,
            'deskripsi'         => $tugas->deskripsi_tugas,
            'instruksi'         => $tugas->instruksi ?? [],
            'prioritas'         => $tugas->prioritas,
            'prioritas_icon'    => $this->getPrioritasIcon($tugas->prioritas),
            'deadline'          => $deadline->format('d M Y H:i'),
            'tanggal_mulai'     => Carbon::parse($tugas->tanggal_mulai)->format('d M Y'),
            'tanggal_submit'    => $submittedAt ? $submittedAt->format('d M Y H:i') : null,
            'status_pengiriman' => $statusPengiriman,
            'status_icon'       => $this->getStatusIcon($statusPengiriman),
            'progres'           => $tugas->progres,
            'progress_color'    => $this->getProgressColor($tugas->progres),
            'skor'              => $tugas->skor,
            'skor_badge'        => $this->getSkorBadge($tugas->skor),
            'mentor'            => $tugas->mentor->nama ?? 'Unknown',
            'catatan_karyawan'  => $tugas->catatan_karyawan ?? '',
            'catatan_mentor'    => $tugas->catatan_mentor ?? '',
            'project_file'      => $tugas->project_file,
            'project_download'  => $tugas->project_file ? url("uploads/project/{$tugas->project_file}") : null,
            'lampiran_harian'   => $lampiran,
            'total_lampiran'    => count($lampiran),
            'elapsed_time'      => $tugas->elapsed_time ? gmdate('H:i:s', $tugas->elapsed_time) : '00:00:00'
        ];

        return response()->json([
            'status'  => true,
            'message' => 'Detail tugas berhasil diambil',
            'data'    => $detail
        ], 200);
    }

    // Helper methods untuk icon dan formatting
    private function getStatusIcon($status)
    {
        switch ($status) {
            case 'Tepat Waktu':
                return '✅';
            case 'Terlambat':
                return '⚠️';
            case 'Belum Dikumpulkan':
                return '⏳';
            default:
                return '📋';
        }
    }

    private function getPrioritasIcon($prioritas)
    {
        switch ($prioritas) {
            case 'Tinggi':
                return '🔴';
            case 'Normal':
                return '🟡';
            case 'Rendah':
                return '🟢';
            default:
                return '⚪';
        }
    }

    private function getSkorBadge($skor)
    {
        if (!$skor) return null;
        
        if ($skor >= 90) {
            return ['icon' => '🏆', 'text' => 'Excellent', 'color' => 'success'];
        } elseif ($skor >= 80) {
            return ['icon' => '⭐', 'text' => 'Good', 'color' => 'primary'];
        } elseif ($skor >= 70) {
            return ['icon' => '👍', 'text' => 'Fair', 'color' => 'warning'];
        } else {
            return ['icon' => '📝', 'text' => 'Needs Improvement', 'color' => 'danger'];
        }
    }

    private function getProgressColor($progres)
    {
        if ($progres == 100) {
            return 'success';
        } elseif ($progres >= 75) {
            return 'info';
        } elseif ($progres >= 50) {
            return 'warning';
        } else {
            return 'danger';
        }
    }
}