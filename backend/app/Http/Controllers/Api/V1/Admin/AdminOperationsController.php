<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ConsularRegistrationController;
use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\AppointmentSchedule;
use App\Models\ConsularRegistration;
use App\Models\HolidayClosure;
use App\Models\RegistrationDocument;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class AdminOperationsController extends Controller
{
    // --- Consular Registrations ---
    public function listRegistrations(Request $request): JsonResponse
    {
        $query = ConsularRegistration::withCount('documents')->latest();

        if ($status = $request->string('status')->trim()->value()) {
            $query->where('status', $status);
        }

        if ($search = $request->string('q')->trim()->value()) {
            $like = '%' . mb_strtolower($search) . '%';
            $query->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(registration_code) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(first_names) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(last_names) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(email) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(passport_number) LIKE ?', [$like]);
            });
        }

        return response()->json($query->paginate(20));
    }

    public function showRegistration(int $id): JsonResponse
    {
        $registration = ConsularRegistration::with(['documents', 'user:id,email,email_verified_at'])->findOrFail($id);

        $photoDataUri = null;
        if ($registration->photo_path && Storage::disk('local')->exists($registration->photo_path)) {
            $content = Storage::disk('local')->get($registration->photo_path);
            $mime = Storage::disk('local')->mimeType($registration->photo_path) ?: 'image/jpeg';
            $photoDataUri = 'data:' . $mime . ';base64,' . base64_encode($content);
        }

        $payload = $registration->toArray();
        $payload['photo_data_uri'] = $photoDataUri;
        $payload['email_verified'] = $registration->user?->email_verified_at !== null;

        return response()->json(['data' => $payload]);
    }

    public function updateRegistrationStatus(Request $request, int $id): JsonResponse
    {
        $registration = ConsularRegistration::findOrFail($id);
        $validated = $request->validate([
            'status' => 'required|in:pending,verified,needs_correction,archived',
            'admin_notes' => 'nullable|string|max:2000',
        ]);

        $old = ['status' => $registration->status];
        $registration->update($validated);

        AuditLogger::record($request, 'status_updated', 'ConsularRegistration', $registration->id, $old, $validated);

        return response()->json(['data' => $registration]);
    }

    public function registrationPdf(int $id): Response
    {
        $registration = ConsularRegistration::with('documents')->findOrFail($id);

        return app(ConsularRegistrationController::class)->streamRegistrationPdf($registration);
    }

    public function downloadRegistrationDocument(int $id, int $docId): Response
    {
        $doc = RegistrationDocument::where('consular_registration_id', $id)->findOrFail($docId);
        if (! Storage::disk('local')->exists($doc->file_path)) {
            return response()->json(['message' => 'Archivo no encontrado.'], 404);
        }

        return Storage::disk('local')->download($doc->file_path, $doc->original_filename);
    }

    // --- Appointments ---
    public function listAppointments(Request $request): JsonResponse
    {
        $query = Appointment::with('procedure:id,slug,title_es,title_en')
            ->orderByDesc('appointment_date')
            ->orderBy('start_time');

        if ($status = $request->string('status')->trim()->value()) {
            $query->where('status', $status);
        }

        if ($date = $request->string('date')->trim()->value()) {
            $query->whereDate('appointment_date', $date);
        }

        if ($procId = $request->integer('procedure_id')) {
            $query->where('procedure_id', $procId);
        }

        if ($search = $request->string('q')->trim()->value()) {
            $like = '%' . mb_strtolower($search) . '%';
            $query->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(confirmation_code) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(applicant_first_names) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(applicant_last_names) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(applicant_email) LIKE ?', [$like]);
            });
        }

        return response()->json($query->paginate(25));
    }

    public function updateAppointmentStatus(Request $request, int $id): JsonResponse
    {
        $appointment = Appointment::findOrFail($id);
        $validated = $request->validate([
            'status' => 'required|in:confirmed,checked_in,completed,cancelled,no_show,rescheduled',
            'cancellation_reason' => 'nullable|string|max:500',
        ]);

        $old = ['status' => $appointment->status];
        $appointment->update($validated);

        AuditLogger::record($request, 'status_updated', 'Appointment', $appointment->id, $old, $validated);

        return response()->json(['data' => $appointment->load('procedure:id,slug,title_es,title_en')]);
    }

    // --- Schedules ---
    public function listSchedules(): JsonResponse
    {
        return response()->json([
            'data' => AppointmentSchedule::with('procedure:id,title_es,title_en')
                ->orderBy('day_of_week')
                ->get(),
        ]);
    }

    public function updateSchedules(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'schedules' => 'required|array',
            'schedules.*.id' => 'nullable|integer|exists:appointment_schedules,id',
            'schedules.*.procedure_id' => 'nullable|integer|exists:procedures,id',
            'schedules.*.day_of_week' => 'required|integer|min:1|max:7',
            'schedules.*.start_time' => 'required|string',
            'schedules.*.end_time' => 'required|string',
            'schedules.*.slot_duration_minutes' => 'required|integer|min:15|max:120',
            'schedules.*.capacity_per_slot' => 'required|integer|min:1|max:50',
            'schedules.*.is_active' => 'required|boolean',
        ]);

        foreach ($validated['schedules'] as $s) {
            $start = strlen($s['start_time']) === 5 ? $s['start_time'] . ':00' : $s['start_time'];
            $end = strlen($s['end_time']) === 5 ? $s['end_time'] . ':00' : $s['end_time'];

            if (! empty($s['id'])) {
                AppointmentSchedule::where('id', $s['id'])->update([
                    'start_time' => $start,
                    'end_time' => $end,
                    'slot_duration_minutes' => $s['slot_duration_minutes'],
                    'capacity_per_slot' => $s['capacity_per_slot'],
                    'is_active' => $s['is_active'],
                ]);
            } else {
                AppointmentSchedule::updateOrCreate(
                    ['procedure_id' => $s['procedure_id'] ?? null, 'day_of_week' => $s['day_of_week']],
                    [
                        'start_time' => $start,
                        'end_time' => $end,
                        'slot_duration_minutes' => $s['slot_duration_minutes'],
                        'capacity_per_slot' => $s['capacity_per_slot'],
                        'is_active' => $s['is_active'],
                    ]
                );
            }
        }

        AuditLogger::record($request, 'updated', 'AppointmentSchedule', null, null, ['count' => count($validated['schedules'])]);

        return response()->json([
            'message' => 'Horarios de atención actualizados.',
            'data' => AppointmentSchedule::orderBy('day_of_week')->get(),
        ]);
    }

    // --- Holidays ---
    public function listHolidays(): JsonResponse
    {
        return response()->json([
            'data' => HolidayClosure::orderBy('date')->get(),
        ]);
    }

    public function storeHoliday(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date' => 'required|date|unique:holiday_closures,date',
            'name_es' => 'required|string|max:255',
            'name_en' => 'required|string|max:255',
            'country' => 'required|in:usa,venezuela,embassy',
            'is_active' => 'boolean',
        ]);

        $holiday = HolidayClosure::create($validated);
        AuditLogger::record($request, 'created', 'HolidayClosure', $holiday->id, null, $validated);

        return response()->json(['data' => $holiday], 201);
    }

    public function deleteHoliday(Request $request, int $id): JsonResponse
    {
        $holiday = HolidayClosure::findOrFail($id);
        AuditLogger::record($request, 'deleted', 'HolidayClosure', $holiday->id, ['date' => $holiday->date?->toDateString()]);
        $holiday->delete();

        return response()->json(['message' => 'Feriado eliminado.']);
    }
}
