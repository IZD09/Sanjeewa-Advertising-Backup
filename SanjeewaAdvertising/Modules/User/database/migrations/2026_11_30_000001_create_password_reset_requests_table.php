<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('password_reset_requests')) {
            return;
        }

        Schema::create('password_reset_requests', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('user_id');
            $table->string('username', 30);
            $table->string('mobile', 20);
            $table->string('status', 20)->default('pending'); // pending, approved, completed, rejected, expired
            $table->string('code_hash', 255)->nullable();
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->unsignedInteger('approved_by_admin_id')->nullable();
            $table->string('approved_by_name', 80)->nullable();
            $table->string('rejection_reason', 255)->nullable();
            $table->string('request_ip', 45)->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['username', 'status']);
            $table->foreign('user_id')
                ->references('id')
                ->on('users')
                ->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('password_reset_requests');
    }
};
