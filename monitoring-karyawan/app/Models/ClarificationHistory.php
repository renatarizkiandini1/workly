<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ClarificationHistory extends Model
{
    use HasFactory;

    protected $table = 'clarification_history';

    protected $fillable = [
        'tugas_id',
        'question',
        'question_date',
        'answer',
        'answer_date'
    ];

    protected $casts = [
        'question_date' => 'datetime',
        'answer_date' => 'datetime'
    ];

    public function tugas()
    {
        return $this->belongsTo(Tugas::class, 'tugas_id', 'tugas_id');
    }
}