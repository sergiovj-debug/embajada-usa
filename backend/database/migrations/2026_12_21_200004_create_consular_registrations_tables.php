<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('consular_registrations', function (Blueprint $table) {
            $table->id();
            $table->string('registration_code', 40)->unique();
            $table->uuid('verification_token')->unique();
            $table->string('status', 30)->default('pending'); // pending|verified|needs_correction|archived

            // Personal info
            $table->string('photo_path')->nullable();
            $table->string('first_names');
            $table->string('last_names');
            $table->string('birth_place');
            $table->date('birth_date');
            $table->smallInteger('age');
            $table->string('marital_status', 50);
            $table->string('phones', 120);
            $table->string('email');

            // Docs & IVSS
            $table->string('cedula_number', 40)->nullable();
            $table->string('passport_number', 50);
            $table->string('passport_issuing_country', 100);
            $table->date('passport_issue_date');
            $table->date('passport_expiry_date');
            $table->boolean('is_ivss_pensioner')->default(false);

            // Nationality & Migration
            $table->string('venezuelan_status', 30); // birth|naturalization
            $table->date('naturalization_date')->nullable();
            $table->string('gaceta_number', 80)->nullable();
            $table->string('migratory_status', 40); // tourist|temporary_resident|permanent_resident|us_citizen_dual
            $table->string('other_nationality', 120)->nullable();

            // Socio-academic & Family
            $table->string('academic_level', 120);
            $table->string('profession', 150);
            $table->string('current_occupation', 150);
            $table->boolean('has_children')->default(false);
            $table->smallInteger('daughters_count')->default(0);
            $table->smallInteger('sons_count')->default(0);
            $table->string('workplace')->nullable();

            // Physical traits
            $table->string('face_shape', 20); // oval|round|square
            $table->string('hair_color', 60);
            $table->string('eye_color', 60);
            $table->text('distinguishing_marks')->nullable();

            // US Address & Emergency
            $table->date('us_entry_date');
            $table->string('us_state', 60);
            $table->string('us_region', 120)->nullable();
            $table->string('us_city', 120);
            $table->string('us_address', 350);
            $table->string('us_zip_code', 20);
            $table->string('us_landline', 40)->nullable();
            $table->string('us_mobile', 40);
            $table->string('us_emergency_name');
            $table->string('us_emergency_relationship', 80);
            $table->string('us_emergency_id', 60)->nullable();
            $table->string('us_emergency_landline', 40)->nullable();
            $table->string('us_emergency_mobile', 40);

            // Venezuela Address & Emergency
            $table->string('ve_state', 100);
            $table->string('ve_city', 120);
            $table->string('ve_address', 350);
            $table->string('ve_zip_code', 20)->nullable();
            $table->string('ve_landline', 40)->nullable();
            $table->string('ve_mobile', 40);
            $table->string('ve_emergency_name');
            $table->string('ve_emergency_relationship', 80);
            $table->string('ve_emergency_id', 60)->nullable();
            $table->string('ve_emergency_landline', 40)->nullable();
            $table->string('ve_emergency_mobile', 40);

            // Conditional Flags & Signature
            $table->boolean('is_minor')->default(false);
            $table->boolean('born_abroad_without_cedula')->default(false);
            $table->boolean('has_us_residence_doc')->default(false);
            $table->longText('signature_data')->nullable();
            $table->date('registered_at');
            $table->text('admin_notes')->nullable();
            $table->timestamps();
        });

        Schema::create('registration_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('consular_registration_id')->constrained('consular_registrations')->cascadeOnDelete();
            $table->string('requirement_type', 60);
            $table->string('original_filename');
            $table->string('file_path');
            $table->string('mime_type', 100);
            $table->unsignedBigInteger('size_bytes');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registration_documents');
        Schema::dropIfExists('consular_registrations');
    }
};
