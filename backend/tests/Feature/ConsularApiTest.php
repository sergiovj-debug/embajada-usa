<?php

namespace Tests\Feature;

use App\Mail\CitizenOtpMail;
use App\Models\AppointmentSchedule;
use App\Models\AuditLog;
use App\Models\Procedure;
use Carbon\Carbon;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ConsularApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function registerAndVerifyCitizen(string $email = 'maria.perez@example.com', string $firstNames = 'María Gabriela', string $lastNames = 'Pérez Gómez'): string
    {
        Mail::fake();
        $capturedCode = null;

        $register = $this->postJson('/api/v1/auth/register', [
            'first_names' => $firstNames,
            'last_names' => $lastNames,
            'document_number' => 'V-20.123.456',
            'phone' => '+1 202-555-0145',
            'email' => $email,
            'password' => 'ClaveSegura2026!',
            'password_confirmation' => 'ClaveSegura2026!',
        ])->assertCreated()
            ->assertJsonPath('user.email_verified', false)
            ->assertJsonPath('otp_sent', true);

        Mail::assertSent(CitizenOtpMail::class, function (CitizenOtpMail $mail) use ($email, &$capturedCode) {
            $capturedCode = $mail->code;

            return $mail->hasTo($email) && preg_match('/^\d{6}$/', $mail->code) === 1;
        });

        $this->assertNotNull($capturedCode);
        $token = $register->json('token');

        $this->withToken($token)
            ->postJson('/api/v1/auth/otp/verify', ['code' => $capturedCode])
            ->assertOk()
            ->assertJsonPath('user.email_verified', true);

        return $token;
    }

    public function test_health_and_bootstrap_endpoints(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJson(['status' => 'ok', 'database' => 'ok']);

        $this->getJson('/api/v1/bootstrap')
            ->assertOk()
            ->assertJsonStructure(['settings', 'announcements', 'categories', 'featured_faqs', 'stats'])
            ->assertJsonPath('stats.active_procedures', 15);
    }

    public function test_citizen_otp_verification_gates_census_and_appointments(): void
    {
        Mail::fake();
        $capturedCode = null;

        // Unauthenticated requests are blocked
        $this->postJson('/api/v1/consular-registrations', [])->assertStatus(401);
        $this->postJson('/api/v1/appointments', [])->assertStatus(401);

        // Register citizen -> receives 6-digit OTP email
        $register = $this->postJson('/api/v1/auth/register', [
            'first_names' => 'Carlos',
            'last_names' => 'Mendoza',
            'phone' => '+1 305-555-0190',
            'email' => 'carlos.mendoza@example.com',
            'password' => 'ClaveSegura2026!',
            'password_confirmation' => 'ClaveSegura2026!',
        ])->assertCreated();

        Mail::assertSent(CitizenOtpMail::class, function (CitizenOtpMail $mail) use (&$capturedCode) {
            $capturedCode = $mail->code;

            return $mail->hasTo('carlos.mendoza@example.com');
        });

        $token = $register->json('token');

        // Unverified citizen cannot submit RCU or book appointment
        $this->withToken($token)
            ->postJson('/api/v1/consular-registrations', [])
            ->assertStatus(403)
            ->assertJsonPath('code', 'EMAIL_NOT_VERIFIED');

        $this->withToken($token)
            ->postJson('/api/v1/appointments', [])
            ->assertStatus(403)
            ->assertJsonPath('code', 'EMAIL_NOT_VERIFIED');

        // Invalid OTP fails with 422
        $wrongCode = $capturedCode === '000000' ? '111111' : '000000';
        $this->withToken($token)
            ->postJson('/api/v1/auth/otp/verify', ['code' => $wrongCode])
            ->assertStatus(422)
            ->assertJsonPath('code', 'OTP_INVALID');

        // Correct OTP verifies email
        $this->withToken($token)
            ->postJson('/api/v1/auth/otp/verify', ['code' => $capturedCode])
            ->assertOk()
            ->assertJsonPath('user.email_verified', true);
    }

    public function test_admin_can_login_and_toggle_procedure_visibility(): void
    {
        $login = $this->postJson('/api/v1/admin/login', [
            'email' => 'admin@embajadavenezuela-us.org',
            'password' => 'AdminEmbajada2026!',
        ])->assertOk();

        $token = $login->json('token');
        $proc = Procedure::where('slug', 'carta-de-solteria')->firstOrFail();

        // Toggle OFF
        $this->withToken($token)
            ->patchJson("/api/v1/admin/procedures/{$proc->id}/toggle")
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        // Public catalog must hide it immediately
        $publicList = $this->getJson('/api/v1/procedures')->assertOk()->json('data');
        $this->assertFalse(collect($publicList)->contains('slug', 'carta-de-solteria'));
        $this->getJson('/api/v1/procedures/carta-de-solteria')->assertNotFound();

        // AuditLog recorded
        $this->assertTrue(AuditLog::where('action', 'disabled')->where('entity_type', 'Procedure')->where('entity_id', $proc->id)->exists());

        // Toggle back ON
        $this->withToken($token)
            ->patchJson("/api/v1/admin/procedures/{$proc->id}/toggle")
            ->assertOk()
            ->assertJsonPath('data.is_active', true);

        $this->getJson('/api/v1/procedures/carta-de-solteria')->assertOk();
    }

    public function test_consular_registration_submission_and_pdf_generation(): void
    {
        Storage::fake('local');
        $citizenToken = $this->registerAndVerifyCitizen('maria.perez@example.com');

        $payload = [
            'first_names' => 'María Gabriela',
            'last_names' => 'Pérez Gómez',
            'birth_place' => 'Caracas, Distrito Capital',
            'birth_date' => '1992-05-14',
            'age' => 34,
            'marital_status' => 'Soltera',
            'phones' => '+1 202-555-0145',
            'email' => 'maria.perez@example.com',
            'cedula_number' => 'V-20.123.456',
            'passport_number' => '123456789',
            'passport_issuing_country' => 'Venezuela',
            'passport_issue_date' => '2022-03-01',
            'passport_expiry_date' => '2032-03-01',
            'is_ivss_pensioner' => false,
            'venezuelan_status' => 'naturalization',
            'naturalization_date' => '2010-08-20',
            'gaceta_number' => '39.492',
            'migratory_status' => 'permanent_resident',
            'other_nationality' => 'Estadounidense',
            'academic_level' => 'Universitario',
            'profession' => 'Ingeniera de Software',
            'current_occupation' => 'Senior Developer',
            'has_children' => true,
            'daughters_count' => 1,
            'sons_count' => 1,
            'workplace' => 'Tech DC LLC',
            'face_shape' => 'oval',
            'hair_color' => 'Castaño',
            'eye_color' => 'Marrones',
            'distinguishing_marks' => 'Ninguna',
            'us_entry_date' => '2019-06-10',
            'us_state' => 'Virginia',
            'us_region' => 'Mid-Atlantic',
            'us_city' => 'Arlington',
            'us_address' => '1234 Wilson Blvd Apt 502',
            'us_zip_code' => '22201',
            'us_landline' => '',
            'us_mobile' => '+1 202-555-0145',
            'us_emergency_name' => 'Carlos Pérez',
            'us_emergency_relationship' => 'Hermano',
            'us_emergency_id' => 'V-18.654.321',
            'us_emergency_landline' => '',
            'us_emergency_mobile' => '+1 305-555-0188',
            've_state' => 'Distrito Capital',
            've_city' => 'Caracas',
            've_address' => 'Av. Francisco de Miranda, Chacao',
            've_zip_code' => '1060',
            've_landline' => '+58 212-555-0100',
            've_mobile' => '+58 412-555-0199',
            've_emergency_name' => 'Ana Gómez',
            've_emergency_relationship' => 'Madre',
            've_emergency_id' => 'V-10.111.222',
            've_emergency_landline' => '',
            've_emergency_mobile' => '+58 414-555-0177',
            'is_minor' => false,
            'born_abroad_without_cedula' => false,
            'has_us_residence_doc' => true,
            'documents' => [
                'passport_bio' => UploadedFile::fake()->create('passport.pdf', 120, 'application/pdf'),
                'proof_of_address' => UploadedFile::fake()->create('utility.pdf', 100, 'application/pdf'),
                'naturalization_gaceta' => UploadedFile::fake()->create('gaceta.pdf', 150, 'application/pdf'),
            ],
        ];

        $response = $this->withToken($citizenToken)
            ->post('/api/v1/consular-registrations', $payload, ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonStructure(['data' => ['registration_code', 'verification_token', 'pdf_url']]);

        $code = $response->json('data.registration_code');
        $token = $response->json('data.verification_token');

        $this->getJson("/api/v1/consular-registrations/verify/{$code}")
            ->assertOk()
            ->assertJson(['exists' => true, 'registration_code' => $code]);

        // PDF generation returns 200 application/pdf
        $pdfRes = $this->get("/api/v1/consular-registrations/{$code}/pdf?token={$token}");
        $pdfRes->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $pdfRes->headers->get('content-type'));
    }

    public function test_appointment_booking_capacity_lock_and_ics(): void
    {
        $juanToken = $this->registerAndVerifyCitizen('juan@example.com', 'Juan', 'Rodríguez');
        $pedroToken = $this->registerAndVerifyCitizen('pedro@example.com', 'Pedro', 'López');

        $proc = Procedure::where('slug', 'pasaporte-biometrico-saime')->firstOrFail();
        $proc->update(['requires_consular_registration' => false]);

        // Pick a valid non-holiday future weekday
        $targetDate = Carbon::now('America/New_York')->addDays(14);
        while ($targetDate->isWeekend() || \App\Models\HolidayClosure::whereDate('date', $targetDate->toDateString())->exists()) {
            $targetDate->addDay();
        }
        $dateStr = $targetDate->toDateString();

        // Set capacity to 1 on that day to test double-booking block
        AppointmentSchedule::where('day_of_week', $targetDate->dayOfWeekIso)->update(['capacity_per_slot' => 1]);

        $avail = $this->getJson("/api/v1/appointments/availability?procedure_id={$proc->id}&month=" . $targetDate->format('Y-m'))
            ->assertOk()
            ->json('days');
        $dayEntry = collect($avail)->firstWhere('date', $dateStr);
        $this->assertNotNull($dayEntry);
        $this->assertEquals('available', $dayEntry['status']);

        $booking = $this->withToken($juanToken)->postJson('/api/v1/appointments', [
            'procedure_id' => $proc->id,
            'appointment_date' => $dateStr,
            'start_time' => '10:00',
            'user_timezone' => 'America/Los_Angeles',
            'applicant_phone' => '+1 310-555-0123',
            'checklist_confirmed' => true,
        ])->assertCreated();

        $code = $booking->json('data.confirmation_code');
        $token = $booking->json('data.verification_token');

        // Second booking in the exact same full slot must return 409 Conflict
        $this->withToken($pedroToken)->postJson('/api/v1/appointments', [
            'procedure_id' => $proc->id,
            'appointment_date' => $dateStr,
            'start_time' => '10:00',
            'applicant_phone' => '+1 310-555-0999',
            'checklist_confirmed' => true,
        ])->assertStatus(409);

        // ICS download works
        $ics = $this->get("/api/v1/appointments/{$code}/ics?token={$token}");
        $ics->assertOk();
        $this->assertStringContainsString('text/calendar', (string) $ics->headers->get('content-type'));
        $this->assertStringContainsString('BEGIN:VCALENDAR', $ics->getContent());

        // My appointments & Cancel
        $this->withToken($juanToken)
            ->getJson('/api/v1/citizen/appointments')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->withToken($juanToken)
            ->postJson("/api/v1/appointments/{$code}/cancel")
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled');
    }
}
