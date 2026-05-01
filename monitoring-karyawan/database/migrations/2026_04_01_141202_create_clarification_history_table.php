<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('clarification_history', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('tugas_id');
            $table->text('question');
            $table->timestamp('question_date');
            $table->text('answer')->nullable();
            $table->timestamp('answer_date')->nullable();
            $table->timestamps();

            $table->foreign('tugas_id')->references('tugas_id')->on('tugas')->onDelete('cascade');
            $table->index('tugas_id');
        });
    }

    public function down()
    {
        Schema::dropIfExists('clarification_history');
    }
};