<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('civil_registry_applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('type', 20)->index(); // birth, marriage, death
            $table->string('application_code', 40)->unique();
            $table->uuid('verification_token');
            $table->string('status', 30)->default('pending');
            $table->json('form_data');
            $table->longText('signature_data')->nullable();
            $table->text('admin_notes')->nullable();
            $table->date('submitted_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('civil_registry_applications');
    }
};
