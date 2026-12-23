<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Mail\CitizenOtpMail;
use App\Models\Appointment;
use App\Models\CivilRegistryApplication;
use App\Models\ConsularRegistration;
use App\Models\EmailOtp;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;

class CitizenAuthController extends Controller
{
    private const OTP_TTL_MINUTES = 10;
    private const OTP_COOLDOWN_SECONDS = 60;
    private const OTP_MAX_ATTEMPTS = 5;

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'first_names' => 'required|string|max:150',
            'last_names' => 'required|string|max:150',
            'document_number' => 'nullable|string|max:50',
            'phone' => 'required|string|max:40',
            'email' => 'required|email|max:200|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $email = strtolower(trim($validated['email']));
        $user = User::create([
            'name' => trim($validated['first_names'] . ' ' . $validated['last_names']),
            'first_names' => trim($validated['first_names']),
            'last_names' => trim($validated['last_names']),
            'document_number' => ! empty($validated['document_number']) ? trim($validated['document_number']) : null,
            'phone' => trim($validated['phone']),
            'email' => $email,
            'email_verified_at' => null,
            'password' => Hash::make($validated['password']),
            'role' => 'citizen',
            'is_active' => true,
        ]);

        $devPreview = $this->issueAndSendOtp($user, $request);
        $token = $user->createToken('citizen-portal')->plainTextToken;

        $request->setUserResolver(fn () => $user);
        AuditLogger::record($request, 'citizen_registered', 'User', $user->id, null, ['email' => $user->email]);

        $response = [
            'message' => 'Cuenta creada. Hemos enviado un código OTP de 6 dígitos a su correo electrónico.',
            'token' => $token,
            'user' => $this->formatUser($user),
            'consular_registration' => null,
            'appointments' => [],
            'otp_sent' => true,
            'otp_expires_in_minutes' => self::OTP_TTL_MINUTES,
            'cooldown_seconds' => self::OTP_COOLDOWN_SECONDS,
        ];

        if ($devPreview !== null) {
            $response['dev_otp_preview'] = $devPreview;
        }

        return response()->json($response, 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', strtolower(trim($validated['email'])))->first();

        if (! $user || ! $user->is_active || ! Hash::check($validated['password'], $user->password)) {
            return response()->json(['message' => 'Correo o contraseña incorrectos.'], 401);
        }

        $token = $user->createToken('citizen-portal')->plainTextToken;
        $request->setUserResolver(fn () => $user);
        AuditLogger::record($request, 'citizen_login', 'User', $user->id, null, ['email' => $user->email]);

        return response()->json(array_merge(
            ['token' => $token],
            $this->buildProfilePayload($user)
        ));
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json($this->buildProfilePayload($request->user()));
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json(['message' => 'Sesión cerrada correctamente.']);
    }

    public function resendOtp(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->email_verified_at !== null) {
            return response()->json([
                'message' => 'Su correo electrónico ya está verificado.',
                'email_verified' => true,
            ]);
        }

        $latest = EmailOtp::where('user_id', $user->id)
            ->where('purpose', 'email_verification')
            ->latest('id')
            ->first();

        if ($latest && $latest->created_at) {
            $elapsed = $latest->created_at->diffInSeconds(now());
            if ($elapsed < self::OTP_COOLDOWN_SECONDS) {
                $retryAfter = max(1, (int) (self::OTP_COOLDOWN_SECONDS - $elapsed));

                return response()->json([
                    'message' => "Por favor espere {$retryAfter} segundos antes de solicitar otro código.",
                    'retry_after' => $retryAfter,
                ], 429);
            }
        }

        // Invalidate previous unconsumed OTPs
        EmailOtp::where('user_id', $user->id)
            ->where('purpose', 'email_verification')
            ->whereNull('consumed_at')
            ->update(['consumed_at' => now()]);

        $devPreview = $this->issueAndSendOtp($user, $request);

        $response = [
            'message' => 'Nuevo código OTP enviado a su correo electrónico.',
            'otp_sent' => true,
            'otp_expires_in_minutes' => self::OTP_TTL_MINUTES,
            'cooldown_seconds' => self::OTP_COOLDOWN_SECONDS,
        ];

        if ($devPreview !== null) {
            $response['dev_otp_preview'] = $devPreview;
        }

        return response()->json($response);
    }

    public function verifyOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|regex:/^\d{6}$/',
        ]);

        $user = $request->user();

        if ($user->email_verified_at !== null) {
            return response()->json(array_merge(
                ['message' => 'Su correo electrónico ya se encontraba verificado.'],
                $this->buildProfilePayload($user)
            ));
        }

        $otp = EmailOtp::where('user_id', $user->id)
            ->where('purpose', 'email_verification')
            ->whereNull('consumed_at')
            ->latest('id')
            ->first();

        if (! $otp) {
            return response()->json([
                'message' => 'No hay un código OTP activo. Solicite uno nuevo.',
                'code' => 'OTP_MISSING',
            ], 422);
        }

        if ($otp->expires_at->isPast()) {
            $otp->update(['consumed_at' => now()]);

            return response()->json([
                'message' => 'El código OTP ha expirado. Solicite uno nuevo.',
                'code' => 'OTP_EXPIRED',
            ], 422);
        }

        if ($otp->attempts >= self::OTP_MAX_ATTEMPTS) {
            return response()->json([
                'message' => 'Demasiados intentos fallidos. Solicite un nuevo código OTP.',
                'code' => 'OTP_LOCKED',
            ], 429);
        }

        if (! Hash::check($validated['code'], $otp->code_hash)) {
            $otp->increment('attempts');
            $remaining = max(0, self::OTP_MAX_ATTEMPTS - $otp->attempts);

            return response()->json([
                'message' => "Código OTP incorrecto. Intentos restantes: {$remaining}.",
                'code' => 'OTP_INVALID',
                'attempts_remaining' => $remaining,
            ], 422);
        }

        $otp->update(['consumed_at' => now()]);
        $user->forceFill(['email_verified_at' => now()])->save();

        AuditLogger::record($request, 'email_otp_verified', 'User', $user->id, null, ['email' => $user->email]);

        return response()->json(array_merge(
            ['message' => 'Correo electrónico verificado exitosamente.'],
            $this->buildProfilePayload($user->fresh())
        ));
    }

    private function issueAndSendOtp(User $user, Request $request): ?string
    {
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        EmailOtp::create([
            'user_id' => $user->id,
            'email' => $user->email,
            'purpose' => 'email_verification',
            'code_hash' => Hash::make($code),
            'attempts' => 0,
            'expires_at' => now()->addMinutes(self::OTP_TTL_MINUTES),
            'ip_address' => $request->ip(),
        ]);

        Mail::to($user->email)->send(new CitizenOtpMail($user, $code, 'email_verification'));

        // Strictly only expose preview in local dev when MAIL_MAILER=log
        if (app()->environment('local') && config('mail.default') === 'log') {
            return $code;
        }

        return null;
    }

    private function buildProfilePayload(User $user): array
    {
        $reg = ConsularRegistration::withCount('documents')
            ->where('user_id', $user->id)
            ->latest('id')
            ->first();

        $appointments = Appointment::with('procedure:id,slug,title_es,title_en,fee_usd,is_free')
            ->where('user_id', $user->id)
            ->orderByDesc('appointment_date')
            ->orderByDesc('start_time')
            ->get()
            ->map(fn (Appointment $a) => [
                'id' => $a->id,
                'confirmation_code' => $a->confirmation_code,
                'verification_token' => $a->verification_token,
                'procedure_id' => $a->procedure_id,
                'procedure' => $a->procedure,
                'rcu_code' => $a->rcu_code,
                'appointment_date' => $a->appointment_date?->toDateString(),
                'start_time' => substr((string) $a->start_time, 0, 5),
                'end_time' => substr((string) $a->end_time, 0, 5),
                'timezone' => $a->timezone,
                'user_timezone' => $a->user_timezone,
                'applicant_first_names' => $a->applicant_first_names,
                'applicant_last_names' => $a->applicant_last_names,
                'applicant_email' => $a->applicant_email,
                'applicant_phone' => $a->applicant_phone,
                'applicant_cedula' => $a->applicant_cedula,
                'applicant_passport' => $a->applicant_passport,
                'status' => $a->status,
                'notes' => $a->notes,
                'cancellation_reason' => $a->cancellation_reason,
                'ics_url' => url("/api/v1/appointments/{$a->confirmation_code}/ics?token={$a->verification_token}"),
            ]);

        $civilApplications = CivilRegistryApplication::where('user_id', $user->id)
            ->latest('id')
            ->get()
            ->map(fn (CivilRegistryApplication $app) => CivilRegistryController::formatApplication($app));

        return [
            'user' => $this->formatUser($user),
            'consular_registration' => $reg ? [
                'id' => $reg->id,
                'registration_code' => $reg->registration_code,
                'verification_token' => $reg->verification_token,
                'status' => $reg->status,
                'registered_at' => $reg->registered_at?->toDateString(),
                'first_names' => $reg->first_names,
                'last_names' => $reg->last_names,
                'us_city' => $reg->us_city,
                'us_state' => $reg->us_state,
                'documents_count' => $reg->documents_count,
                'has_signature' => ! empty($reg->signature_data),
                'admin_notes' => $reg->admin_notes,
                'pdf_url' => url("/api/v1/consular-registrations/{$reg->registration_code}/pdf?token={$reg->verification_token}"),
            ] : null,
            'appointments' => $appointments,
            'civil_registry_applications' => $civilApplications,
        ];
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'first_names' => $user->first_names,
            'last_names' => $user->last_names,
            'email' => $user->email,
            'document_number' => $user->document_number,
            'phone' => $user->phone,
            'role' => $user->role,
            'email_verified' => $user->email_verified_at !== null,
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
        ];
    }
}
