<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\CivilRegistryApplication;
use App\Models\ConsularRegistration;
use Illuminate\Http\JsonResponse;

class VerificationController extends Controller
{
    public function show(string $code): JsonResponse
    {
        $normalized = strtoupper(trim($code));

        // 1. Consular Registration (RCU)
        $rcu = ConsularRegistration::with('user:id,email_verified_at')
            ->where('registration_code', $normalized)
            ->first();

        if ($rcu) {
            return response()->json([
                'valid' => true,
                'document_type' => 'rcu',
                'code' => $rcu->registration_code,
                'status' => $rcu->status,
                'holder_name' => trim($rcu->first_names . ' ' . $rcu->last_names),
                'registered_at' => $rcu->registered_at?->toDateString(),
                'location' => trim(($rcu->us_city ? $rcu->us_city . ', ' : '') . ($rcu->us_state ?? '')),
                'email_verified' => $rcu->user?->email_verified_at !== null,
                'mission' => 'Embajada de la República Bolivariana de Venezuela en los EE. UU. (Washington, D.C.)',
            ]);
        }

        // 2. Consular Appointment (CITA)
        $appt = Appointment::with('procedure:id,slug,title_es,title_en')
            ->where('confirmation_code', $normalized)
            ->first();

        if ($appt) {
            return response()->json([
                'valid' => true,
                'document_type' => 'appointment',
                'code' => $appt->confirmation_code,
                'status' => $appt->status,
                'holder_name' => trim($appt->applicant_first_names . ' ' . $appt->applicant_last_names),
                'procedure_es' => $appt->procedure?->title_es,
                'procedure_en' => $appt->procedure?->title_en,
                'appointment_date' => $appt->appointment_date?->toDateString(),
                'start_time' => substr((string) $appt->start_time, 0, 5),
                'end_time' => substr((string) $appt->end_time, 0, 5),
                'timezone' => $appt->timezone,
                'rcu_code' => $appt->rcu_code,
                'mission' => 'Embajada de la República Bolivariana de Venezuela en los EE. UU. (Washington, D.C.)',
            ]);
        }

        // 3. Civil Registry Application (NAC / MAT / DEF)
        $civil = CivilRegistryApplication::where('application_code', $normalized)->first();

        if ($civil) {
            $formatted = CivilRegistryController::formatApplication($civil);

            return response()->json([
                'valid' => true,
                'document_type' => 'civil_registry',
                'civil_type' => $civil->type,
                'code' => $civil->application_code,
                'status' => $civil->status,
                'holder_name' => $formatted['subject_name'],
                'submitted_at' => $civil->submitted_at?->toDateString(),
                'mission' => 'Embajada de la República Bolivariana de Venezuela en los EE. UU. (Washington, D.C.)',
            ]);
        }

        return response()->json([
            'valid' => false,
            'code' => $normalized,
            'message' => 'No se encontró ningún Registro Consular, cita o planilla oficial con ese código.',
        ], 404);
    }
}
