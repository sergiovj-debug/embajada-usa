<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\CivilRegistryApplication;
use App\Services\AuditLogger;
use Barryvdh\DomPDF\Facade\Pdf;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class CivilRegistryController extends Controller
{
    private const PREFIX_MAP = [
        'birth' => 'NAC-DC',
        'marriage' => 'MAT-DC',
        'death' => 'DEF-DC',
    ];

    public function index(Request $request): JsonResponse
    {
        $apps = CivilRegistryApplication::where('user_id', $request->user()->id)
            ->latest('id')
            ->get()
            ->map(fn (CivilRegistryApplication $a) => self::formatApplication($a));

        return response()->json(['data' => $apps]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => 'required|in:birth,marriage,death',
            'form_data' => 'required|array',
            'signature_data' => 'nullable|string',
        ]);

        $type = $validated['type'];
        $prefix = self::PREFIX_MAP[$type];
        $code = $prefix . '-' . now()->format('Y') . '-' . strtoupper(Str::random(6));
        while (CivilRegistryApplication::where('application_code', $code)->exists()) {
            $code = $prefix . '-' . now()->format('Y') . '-' . strtoupper(Str::random(6));
        }

        $app = CivilRegistryApplication::create([
            'user_id' => $request->user()->id,
            'type' => $type,
            'application_code' => $code,
            'verification_token' => (string) Str::uuid(),
            'status' => 'pending',
            'form_data' => $validated['form_data'],
            'signature_data' => $validated['signature_data'] ?? null,
            'submitted_at' => now('America/New_York')->toDateString(),
        ]);

        AuditLogger::record($request, 'civil_registry_submitted', 'CivilRegistryApplication', $app->id, null, [
            'type' => $type,
            'code' => $code,
        ]);

        return response()->json([
            'message' => 'Planilla de Registro Civil guardada exitosamente.',
            'data' => self::formatApplication($app),
        ], 201);
    }

    public function pdf(Request $request, string $code): Response
    {
        $token = $request->string('token')->trim()->value();
        $doc = $request->string('doc', 'planilla')->trim()->value();
        $authUser = $request->user('sanctum');

        $app = CivilRegistryApplication::where('application_code', strtoupper(trim($code)))
            ->firstOrFail();

        $tokenMatches = $token && hash_equals($app->verification_token, $token);
        $isOwner = $authUser && $app->user_id === $authUser->id;
        $isAdmin = $authUser && $authUser->isAdmin();

        if (! $tokenMatches && ! $isOwner && ! $isAdmin) {
            return response()->json(['message' => 'Token de verificación inválido.'], 403);
        }

        $qrPayload = "CIVIL:{$app->application_code}|{$app->type}|VE-US-DC|{$app->submitted_at?->toDateString()}";
        $qrOptions = new QROptions([
            'outputInterface' => \chillerlan\QRCode\Output\QRGdImagePNG::class,
            'outputBase64' => true,
            'scale' => 5,
            'quietzoneSize' => 1,
        ]);
        $qrDataUri = (new QRCode($qrOptions))->render($qrPayload);

        if ($app->type === 'birth' && $doc === 'ine') {
            $view = 'pdf.civil-birth-ine';
            $filename = "Formulario-INE-Nacimiento-{$app->application_code}.pdf";
        } else {
            $view = match ($app->type) {
                'birth' => 'pdf.civil-birth',
                'marriage' => 'pdf.civil-marriage',
                'death' => 'pdf.civil-death',
            };
            $filename = "Planilla-{$app->application_code}.pdf";
        }

        $pdf = Pdf::loadView($view, [
            'application' => $app,
            'data' => $app->form_data ?? [],
            'qrDataUri' => $qrDataUri,
        ])->setPaper('letter', 'portrait');

        return $pdf->stream($filename);
    }

    public static function formatApplication(CivilRegistryApplication $app): array
    {
        $d = $app->form_data ?? [];
        $subjectName = match ($app->type) {
            'birth' => trim(($d['child_first_names'] ?? '') . ' ' . ($d['child_last_names'] ?? '')),
            'marriage' => trim(($d['spouse1_first_names'] ?? '') . ' ' . ($d['spouse1_last_names'] ?? '') . ' & ' . ($d['spouse2_first_names'] ?? '') . ' ' . ($d['spouse2_last_names'] ?? '')),
            'death' => trim(($d['deceased_first_names'] ?? '') . ' ' . ($d['deceased_last_names'] ?? '')),
            default => '',
        };

        $baseUrl = url("/api/v1/civil-registry/{$app->application_code}/pdf?token={$app->verification_token}");

        return [
            'id' => $app->id,
            'type' => $app->type,
            'application_code' => $app->application_code,
            'verification_token' => $app->verification_token,
            'status' => $app->status,
            'subject_name' => $subjectName ?: $app->application_code,
            'submitted_at' => $app->submitted_at?->toDateString(),
            'pdf_url' => $baseUrl,
            'ine_pdf_url' => $app->type === 'birth' ? ($baseUrl . '&doc=ine') : null,
        ];
    }
}
