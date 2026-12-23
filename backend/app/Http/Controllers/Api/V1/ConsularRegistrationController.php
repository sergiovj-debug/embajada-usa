<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ConsularRegistration;
use App\Models\UsCity;
use App\Models\UsCounty;
use App\Models\UsState;
use App\Models\VeCity;
use App\Models\VeState;
use Barryvdh\DomPDF\Facade\Pdf;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class ConsularRegistrationController extends Controller
{
    private const ALLOWED_DOC_TYPES = [
        'cedula',
        'passport_bio',
        'minor_birth_and_parents',
        'foreign_born_birth_cert',
        'naturalization_gaceta',
        'us_residence_doc',
        'proof_of_address',
    ];

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $existing = ConsularRegistration::where('user_id', $user->id)
            ->latest('id')
            ->first();

        if ($existing && $existing->status !== 'needs_correction') {
            return response()->json([
                'message' => 'Ya posee un Registro Consular Único activo asociado a su cuenta.',
                'code' => 'RCU_ALREADY_EXISTS',
                'registration_code' => $existing->registration_code,
            ], 409);
        }

        $validated = $request->validate([
            'first_names' => 'required|string|max:200',
            'last_names' => 'required|string|max:200',
            'birth_place' => 'required|string|max:200',
            'birth_date' => 'required|date|before_or_equal:today',
            'age' => 'required|integer|min:0|max:125',
            'marital_status' => 'required|string|max:50',
            'phones' => 'required|string|max:120',
            'email' => 'nullable|email|max:200',

            'cedula_number' => 'nullable|string|max:40',
            'passport_number' => 'required|string|max:50',
            'passport_issuing_country' => 'required|string|max:100',
            'passport_issue_date' => 'required|date',
            'passport_expiry_date' => 'required|date|after:passport_issue_date',
            'is_ivss_pensioner' => 'required|boolean',

            'venezuelan_status' => 'required|in:birth,naturalization',
            'naturalization_date' => 'required_if:venezuelan_status,naturalization|nullable|date',
            'gaceta_number' => 'required_if:venezuelan_status,naturalization|nullable|string|max:80',
            'migratory_status' => 'required|in:tourist,temporary_resident,permanent_resident,us_citizen_dual',
            'other_nationality' => 'nullable|string|max:120',

            'academic_level' => 'required|string|max:120',
            'profession' => 'required|string|max:150',
            'current_occupation' => 'required|string|max:150',
            'has_children' => 'required|boolean',
            'daughters_count' => 'nullable|integer|min:0|max:30',
            'sons_count' => 'nullable|integer|min:0|max:30',
            'workplace' => 'nullable|string|max:200',

            'face_shape' => 'required|in:oval,round,square',
            'hair_color' => 'required|string|max:60',
            'eye_color' => 'required|string|max:60',
            'distinguishing_marks' => 'nullable|string|max:1000',

            'us_entry_date' => 'required|date',
            'us_state' => 'required|string|max:60',
            'us_state_id' => 'nullable|integer|exists:us_states,id',
            'us_region' => 'nullable|string|max:120',
            'us_county' => 'nullable|string|max:120',
            'us_county_id' => 'nullable|integer|exists:us_counties,id',
            'us_city' => 'required|string|max:120',
            'us_city_id' => 'nullable|integer|exists:us_cities,id',
            'us_address' => 'required|string|max:350',
            'us_zip_code' => 'required|string|max:20',
            'us_landline' => 'nullable|string|max:40',
            'us_mobile' => 'required|string|max:40',
            'us_emergency_name' => 'required|string|max:200',
            'us_emergency_relationship' => 'required|string|max:80',
            'us_emergency_id' => 'nullable|string|max:60',
            'us_emergency_landline' => 'nullable|string|max:40',
            'us_emergency_mobile' => 'required|string|max:40',

            've_state' => 'required|string|max:100',
            've_state_id' => 'nullable|integer|exists:ve_states,id',
            've_city' => 'required|string|max:120',
            've_city_id' => 'nullable|integer|exists:ve_cities,id',
            've_address' => 'required|string|max:350',
            've_zip_code' => 'nullable|string|max:20',
            've_landline' => 'nullable|string|max:40',
            've_mobile' => 'required|string|max:40',
            've_emergency_name' => 'required|string|max:200',
            've_emergency_relationship' => 'required|string|max:80',
            've_emergency_id' => 'nullable|string|max:60',
            've_emergency_landline' => 'nullable|string|max:40',
            've_emergency_mobile' => 'required|string|max:40',

            'is_minor' => 'nullable|boolean',
            'born_abroad_without_cedula' => 'nullable|boolean',
            'has_us_residence_doc' => 'nullable|boolean',
            'signature_data' => 'nullable|string',

            'photo' => 'nullable|file|mimes:jpg,jpeg,png|max:15360',
            'documents' => 'nullable|array',
            'documents.*' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:15360',
        ]);

        $code = 'RCU-DC-' . now()->format('Y') . '-' . strtoupper(Str::random(6));
        while (ConsularRegistration::where('registration_code', $code)->exists()) {
            $code = 'RCU-DC-' . now()->format('Y') . '-' . strtoupper(Str::random(6));
        }

        $token = (string) Str::uuid();
        $photoPath = null;

        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store("registrations/{$code}", 'local');
        }

        $data = collect($validated)->except(['photo', 'documents'])->toArray();
        $data['daughters_count'] = $validated['has_children'] ? (int) ($validated['daughters_count'] ?? 0) : 0;
        $data['sons_count'] = $validated['has_children'] ? (int) ($validated['sons_count'] ?? 0) : 0;
        $data['is_minor'] = (bool) ($validated['is_minor'] ?? ((int) $validated['age'] < 18));
        $data['born_abroad_without_cedula'] = (bool) ($validated['born_abroad_without_cedula'] ?? false);
        $data['has_us_residence_doc'] = (bool) ($validated['has_us_residence_doc'] ?? false);

        if ($data['venezuelan_status'] !== 'naturalization') {
            $data['naturalization_date'] = null;
            $data['gaceta_number'] = null;
        }

        // Canonicalize US State, County, City & Venezuela State, City from normalized geo tables
        $usState = ! empty($data['us_state_id'])
            ? UsState::find($data['us_state_id'])
            : UsState::whereRaw('LOWER(name) = ?', [mb_strtolower(trim($data['us_state']))])->first();
        if ($usState) {
            $data['us_state_id'] = $usState->id;
            $data['us_state'] = $usState->name;
            $data['us_region'] = $usState->region;

            $usCounty = ! empty($data['us_county_id'])
                ? UsCounty::where('us_state_id', $usState->id)->find($data['us_county_id'])
                : (! empty($data['us_county'])
                    ? UsCounty::where('us_state_id', $usState->id)->whereRaw('LOWER(name) = ?', [mb_strtolower(trim($data['us_county']))])->first()
                    : null);
            if ($usCounty) {
                $data['us_county_id'] = $usCounty->id;
                $data['us_county'] = $usCounty->name;
            }

            $usCity = ! empty($data['us_city_id'])
                ? UsCity::with('county')->where('us_state_id', $usState->id)->find($data['us_city_id'])
                : UsCity::with('county')->where('us_state_id', $usState->id)->whereRaw('LOWER(name) = ?', [mb_strtolower(trim($data['us_city']))])->first();
            if ($usCity) {
                $data['us_city_id'] = $usCity->id;
                $data['us_city'] = $usCity->name;
                if ($usCity->county && empty($data['us_county_id'])) {
                    $data['us_county_id'] = $usCity->county->id;
                    $data['us_county'] = $usCity->county->name;
                }
            }
        }

        $veState = ! empty($data['ve_state_id'])
            ? VeState::find($data['ve_state_id'])
            : VeState::whereRaw('LOWER(name) = ?', [mb_strtolower(trim($data['ve_state']))])->first();
        if ($veState) {
            $data['ve_state_id'] = $veState->id;
            $data['ve_state'] = $veState->name;

            $veCity = ! empty($data['ve_city_id'])
                ? VeCity::where('ve_state_id', $veState->id)->find($data['ve_city_id'])
                : VeCity::where('ve_state_id', $veState->id)->whereRaw('LOWER(name) = ?', [mb_strtolower(trim($data['ve_city']))])->first();
            if ($veCity) {
                $data['ve_city_id'] = $veCity->id;
                $data['ve_city'] = $veCity->name;
            }
        }

        $registration = ConsularRegistration::create(array_merge($data, [
            'user_id' => $user->id,
            'email' => $user->email,
            'registration_code' => $code,
            'verification_token' => $token,
            'status' => 'pending',
            'photo_path' => $photoPath,
            'registered_at' => now('America/New_York')->toDateString(),
        ]));

        if ($request->hasFile('documents')) {
            foreach ($request->file('documents') as $docType => $file) {
                if (! $file || ! in_array($docType, self::ALLOWED_DOC_TYPES, true)) {
                    continue;
                }
                $storedPath = $file->store("registrations/{$code}/docs", 'local');
                $registration->documents()->create([
                    'requirement_type' => $docType,
                    'original_filename' => $file->getClientOriginalName(),
                    'file_path' => $storedPath,
                    'mime_type' => $file->getClientMimeType(),
                    'size_bytes' => $file->getSize(),
                ]);
            }
        }

        $registration->load('documents');

        return response()->json([
            'message' => 'Registro Consular completado exitosamente.',
            'data' => [
                'id' => $registration->id,
                'registration_code' => $registration->registration_code,
                'verification_token' => $registration->verification_token,
                'status' => $registration->status,
                'registered_at' => $registration->registered_at?->toDateString(),
                'documents_count' => $registration->documents->count(),
                'pdf_url' => url("/api/v1/consular-registrations/{$registration->registration_code}/pdf?token={$registration->verification_token}"),
            ],
        ], 201);
    }

    public function verify(string $code): JsonResponse
    {
        $registration = ConsularRegistration::where('registration_code', strtoupper(trim($code)))->first();

        if (! $registration) {
            return response()->json([
                'exists' => false,
                'message' => 'Código RCU no encontrado.',
            ], 404);
        }

        $firstInitial = mb_substr($registration->first_names, 0, 1);
        $lastInitial = mb_substr($registration->last_names, 0, 1);

        return response()->json([
            'exists' => true,
            'registration_code' => $registration->registration_code,
            'status' => $registration->status,
            'registered_at' => $registration->registered_at?->toDateString(),
            'initials' => mb_strtoupper("{$firstInitial}.{$lastInitial}."),
        ]);
    }

    public function mine(Request $request): JsonResponse
    {
        $reg = ConsularRegistration::with('documents')
            ->where('user_id', $request->user()->id)
            ->latest('id')
            ->first();

        if (! $reg) {
            return response()->json(['data' => null]);
        }

        return response()->json([
            'data' => [
                'id' => $reg->id,
                'registration_code' => $reg->registration_code,
                'verification_token' => $reg->verification_token,
                'status' => $reg->status,
                'registered_at' => $reg->registered_at?->toDateString(),
                'first_names' => $reg->first_names,
                'last_names' => $reg->last_names,
                'email' => $reg->email,
                'us_city' => $reg->us_city,
                'us_state' => $reg->us_state,
                'documents_count' => $reg->documents->count(),
                'has_signature' => ! empty($reg->signature_data),
                'admin_notes' => $reg->admin_notes,
                'pdf_url' => url("/api/v1/consular-registrations/{$reg->registration_code}/pdf?token={$reg->verification_token}"),
            ],
        ]);
    }

    public function updateSignature(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'signature_data' => 'required|string|starts_with:data:image/',
        ]);

        $reg = ConsularRegistration::where('user_id', $request->user()->id)
            ->latest('id')
            ->first();

        if (! $reg) {
            return response()->json(['message' => 'No se encontró un Registro Consular asociado a su cuenta.'], 404);
        }

        $reg->update(['signature_data' => $validated['signature_data']]);

        return response()->json([
            'message' => 'Firma digital guardada correctamente en su planilla RCU.',
            'has_signature' => true,
            'pdf_url' => url("/api/v1/consular-registrations/{$reg->registration_code}/pdf?token={$reg->verification_token}"),
        ]);
    }

    public function pdf(Request $request, string $code): Response
    {
        $token = $request->string('token')->trim()->value();
        $authUser = $request->user('sanctum');

        $registration = ConsularRegistration::with('documents')
            ->where('registration_code', strtoupper(trim($code)))
            ->firstOrFail();

        $tokenMatches = $token && hash_equals($registration->verification_token, $token);
        $isOwner = $authUser && $registration->user_id === $authUser->id;
        $isAdmin = $authUser && $authUser->isAdmin();

        if (! $tokenMatches && ! $isOwner && ! $isAdmin) {
            return response()->json(['message' => 'Token de verificación inválido.'], 403);
        }

        return $this->streamRegistrationPdf($registration);
    }

    public function streamRegistrationPdf(ConsularRegistration $registration): Response
    {
        $photoDataUri = null;
        if ($registration->photo_path && Storage::disk('local')->exists($registration->photo_path)) {
            $content = Storage::disk('local')->get($registration->photo_path);
            $mime = Storage::disk('local')->mimeType($registration->photo_path) ?: 'image/jpeg';
            $photoDataUri = 'data:' . $mime . ';base64,' . base64_encode($content);
        }

        $qrPayload = rtrim((string) config('app.url'), '/') . "/verificar/{$registration->registration_code}";
        $qrOptions = new QROptions([
            'outputInterface' => \chillerlan\QRCode\Output\QRGdImagePNG::class,
            'outputBase64' => true,
            'scale' => 5,
            'quietzoneSize' => 1,
        ]);
        $qrDataUri = (new QRCode($qrOptions))->render($qrPayload);

        $pdf = Pdf::loadView('pdf.consular-registration', [
            'registration' => $registration,
            'photoDataUri' => $photoDataUri,
            'qrDataUri' => $qrDataUri,
        ])->setPaper('letter', 'portrait');

        return $pdf->stream("Registro-Consular-{$registration->registration_code}.pdf");
    }
}
