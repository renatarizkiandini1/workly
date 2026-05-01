<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TugasProgress extends Model
{
    protected $table = 'tugas_progress';

    protected $fillable = [
        'tugas_id',
        'hari_ke',
        'catatan',
        'bukti_file',
        'checklist_selesai',
        'progress_persen',
        'elapsed_time'
    ];

    protected $casts = [
        'checklist_selesai' => 'array'
    ];

    public function tugas()
    {
        return $this->belongsTo(Tugas::class, 'tugas_id', 'tugas_id');
    }
}
