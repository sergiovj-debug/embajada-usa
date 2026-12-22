<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointment_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('procedure_id')->nullable()->constrained('procedures')->cascadeOnDelete();
            $table->tinyInteger('day_of_week'); // 1=Mon ... 5=Fri
            $table->time('start_time');
            $table->time('end_time');
            $table->smallInteger('slot_duration_minutes')->default(30);
            $table->smallInteger('capacity_per_slot')->default(4);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('holiday_closures', function (Blueprint $table) {
            $table->id();
            $table->date('date')->unique();
            $table->string('name_es');
            $table->string('name_en');
            $table->string('country', 20)->default('usa'); // usa|venezuela|embassy
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->string('confirmation_code', 40)->unique();
            $table->uuid('verification_token')->unique();
            $table->foreignId('procedure_id')->constrained('procedures')->cascadeOnDelete();
            $table->foreignId('consular_registration_id')->nullable()->constrained('consular_registrations')->nullOnDelete();
            $table->string('rcu_code', 40)->nullable();
            $table->date('appointment_date');
            $table->time('start_time');
            $table->time('end_time');
            $table->string('timezone', 60)->default('America/New_York');
            $table->string('user_timezone', 60)->nullable();
            $table->string('applicant_first_names');
            $table->string('applicant_last_names');
            $table->string('applicant_email');
            $table->string('applicant_phone', 40);
            $table->string('applicant_cedula', 40)->nullable();
            $table->string('applicant_passport', 50)->nullable();
            $table->boolean('checklist_confirmed')->default(true);
            $table->text('notes')->nullable();
            $table->string('status', 30)->default('confirmed'); // confirmed|checked_in|completed|cancelled|no_show|rescheduled
            $table->text('cancellation_reason')->nullable();
            $table->timestamps();

            $table->index(['procedure_id', 'appointment_date', 'start_time', 'status'], 'appointments_slot_lookup_idx');
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 80);
            $table->string('entity_type', 100);
            $table->unsignedBigInteger('entity_id')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('appointments');
        Schema::dropIfExists('holiday_closures');
        Schema::dropIfExists('appointment_schedules');
    }
};
