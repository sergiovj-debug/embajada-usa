<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('procedure_categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 120)->unique();
            $table->string('name_es');
            $table->string('name_en');
            $table->text('description_es')->nullable();
            $table->text('description_en')->nullable();
            $table->string('icon', 60)->default('FileText');
            $table->string('accent_color', 30)->default('#C9A227');
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('legal_bases', function (Blueprint $table) {
            $table->id();
            $table->string('code', 80)->unique();
            $table->string('jurisdiction', 30); // venezuela|usa|international
            $table->string('title_es');
            $table->string('title_en');
            $table->string('citation_es')->nullable();
            $table->string('citation_en')->nullable();
            $table->text('summary_es');
            $table->text('summary_en');
            $table->string('official_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('procedures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('procedure_categories')->cascadeOnDelete();
            $table->string('slug', 140)->unique();
            $table->string('title_es');
            $table->string('title_en');
            $table->text('short_description_es');
            $table->text('short_description_en');
            $table->longText('full_content_es');
            $table->longText('full_content_en');
            $table->longText('important_notes_es')->nullable();
            $table->longText('important_notes_en')->nullable();
            $table->string('status', 30)->default('available'); // available|external_online|coming_soon|suspended
            $table->boolean('is_active')->default(true);
            $table->boolean('requires_appointment')->default(false);
            $table->boolean('requires_consular_registration')->default(false);
            $table->boolean('is_free')->default(false);
            $table->decimal('fee_usd', 8, 2)->nullable();
            $table->string('fee_notes_es')->nullable();
            $table->string('fee_notes_en')->nullable();
            $table->string('processing_time_es')->nullable();
            $table->string('processing_time_en')->nullable();
            $table->string('delivery_method', 30)->default('in_person'); // in_person|mail|online|hybrid
            $table->string('external_url')->nullable();
            $table->string('external_label_es')->nullable();
            $table->string('external_label_en')->nullable();
            $table->string('internal_route')->nullable();
            $table->string('icon', 60)->default('FileText');
            $table->integer('sort_order')->default(0);
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('procedure_requirements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('procedure_id')->constrained('procedures')->cascadeOnDelete();
            $table->string('title_es');
            $table->string('title_en');
            $table->text('description_es')->nullable();
            $table->text('description_en')->nullable();
            $table->boolean('is_mandatory')->default(true);
            $table->string('condition_label_es')->nullable();
            $table->string('condition_label_en')->nullable();
            $table->string('accepted_formats', 80)->nullable();
            $table->integer('max_size_mb')->default(15);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('procedure_legal_basis', function (Blueprint $table) {
            $table->id();
            $table->foreignId('procedure_id')->constrained('procedures')->cascadeOnDelete();
            $table->foreignId('legal_basis_id')->constrained('legal_bases')->cascadeOnDelete();
            $table->text('relevance_note_es')->nullable();
            $table->text('relevance_note_en')->nullable();
            $table->unique(['procedure_id', 'legal_basis_id']);
        });

        Schema::create('faqs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('procedure_id')->nullable()->constrained('procedures')->cascadeOnDelete();
            $table->string('category_slug', 120)->nullable();
            $table->string('question_es', 500);
            $table->string('question_en', 500);
            $table->longText('answer_es');
            $table->longText('answer_en');
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('faqs');
        Schema::dropIfExists('procedure_legal_basis');
        Schema::dropIfExists('procedure_requirements');
        Schema::dropIfExists('procedures');
        Schema::dropIfExists('legal_bases');
        Schema::dropIfExists('procedure_categories');
    }
};
