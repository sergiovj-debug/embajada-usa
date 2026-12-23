<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('us_states', function (Blueprint $table) {
            $table->id();
            $table->char('code', 2)->unique();
            $table->string('name', 80)->unique();
            $table->string('region', 80)->index();
            $table->timestamps();
        });

        Schema::create('us_counties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('us_state_id')->constrained('us_states')->cascadeOnDelete();
            $table->string('name', 120);
            $table->timestamps();

            $table->unique(['us_state_id', 'name']);
        });

        Schema::create('us_cities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('us_state_id')->constrained('us_states')->cascadeOnDelete();
            $table->foreignId('us_county_id')->nullable()->constrained('us_counties')->nullOnDelete();
            $table->string('name', 120);
            $table->timestamps();

            $table->unique(['us_state_id', 'name']);
        });

        Schema::create('ve_states', function (Blueprint $table) {
            $table->id();
            $table->string('code', 10)->unique();
            $table->string('name', 100)->unique();
            $table->timestamps();
        });

        Schema::create('ve_cities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ve_state_id')->constrained('ve_states')->cascadeOnDelete();
            $table->string('name', 120);
            $table->timestamps();

            $table->unique(['ve_state_id', 'name']);
        });

        Schema::table('consular_registrations', function (Blueprint $table) {
            $table->foreignId('us_state_id')->nullable()->after('us_state')->constrained('us_states')->nullOnDelete();
            $table->foreignId('us_county_id')->nullable()->after('us_region')->constrained('us_counties')->nullOnDelete();
            $table->string('us_county', 120)->nullable()->after('us_county_id');
            $table->foreignId('us_city_id')->nullable()->after('us_city')->constrained('us_cities')->nullOnDelete();
            $table->foreignId('ve_state_id')->nullable()->after('ve_state')->constrained('ve_states')->nullOnDelete();
            $table->foreignId('ve_city_id')->nullable()->after('ve_city')->constrained('ve_cities')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('consular_registrations', function (Blueprint $table) {
            $table->dropConstrainedForeignId('ve_city_id');
            $table->dropConstrainedForeignId('ve_state_id');
            $table->dropConstrainedForeignId('us_city_id');
            $table->dropColumn('us_county');
            $table->dropConstrainedForeignId('us_county_id');
            $table->dropConstrainedForeignId('us_state_id');
        });

        Schema::dropIfExists('ve_cities');
        Schema::dropIfExists('ve_states');
        Schema::dropIfExists('us_cities');
        Schema::dropIfExists('us_counties');
        Schema::dropIfExists('us_states');
    }
};
