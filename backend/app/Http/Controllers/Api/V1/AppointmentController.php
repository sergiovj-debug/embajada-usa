<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\AppointmentSchedule;
use App\Models\ConsularRegistration;
use App\Models\HolidayClosure;
use App\Models\Procedure;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class AppointmentController extends Controller
{
    private const TZ = 'America/New_York';

    public function availability(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'procedure_id' => 'required|integer|exists:procedures,id',
            'month' => 'required|regex:/^\d{4}-\d{2}$/',
        ]);

        $procedure = Procedure::findOrFail($validated['procedure_id']);
        if (! $procedure->is_active || ! $procedure->requires_appointment) {
            return response()->json(['message' => 'Este trámite no tiene citas habilitadas.'], 422);
        }

        $monthStart = Carbon::createFromFormat('Y-m', $validated['month'], self::TZ)->startOfMonth();
        $monthEnd = $monthStart->copy()->endOfMonth();
        $today = Carbon::now(self::TZ)->startOfDay();

        $holidays = HolidayClosure::where('is_active', true)
            ->whereDate('date', '>=', $monthStart->toDateString())
            ->whereDate('date', '<=', $monthEnd->toDateString())
            ->get()
            ->keyBy(fn ($h) => $h->date->toDateString());

        $schedules = AppointmentSchedule::where('is_active', true)
            ->where(function ($q) use ($procedure) {
                $q->where('procedure_id', $procedure->id)->orWhereNull('procedure_id');
            })
            ->get();

        // Prefer procedure-specific schedule for a given day_of_week; else global
        $scheduleByDay = [];
        foreach ($schedules as $s) {
            if ($s->procedure_id === $procedure->id || ! isset($scheduleByDay[$s->day_of_week])) {
                $scheduleByDay[$s->day_of_week] = $s;
            }
        }

        $bookedCounts = Appointment::select('appointment_date', 'start_time', DB::raw('COUNT(*) as total'))
            ->where('procedure_id', $procedure->id)
            ->whereDate('appointment_date', '>=', $monthStart->toDateString())
            ->whereDate('appointment_date', '<=', $monthEnd->toDateString())
            ->whereIn('status', ['confirmed', 'checked_in'])
            ->groupBy('appointment_date', 'start_time')
            ->get()
            ->reduce(function ($carry, $row) {
                $d = Carbon::parse($row->appointment_date)->toDateString();
                $t = substr((string) $row->start_time, 0, 5);
                $carry["{$d}|{$t}"] = (int) $row->total;

                return $carry;
            }, []);

        $days = [];
        $now = Carbon::now(self::TZ);

        foreach (CarbonPeriod::create($monthStart, $monthEnd) as $date) {
            $dateStr = $date->toDateString();
            $dow = $date->dayOfWeekIso; // 1=Mon..7=Sun

            if (isset($holidays[$dateStr])) {
                $h = $holidays[$dateStr];
                $days[] = [
                    'date' => $dateStr,
                    'status' => 'holiday',
                    'holiday_name_es' => $h->name_es,
                    'holiday_name_en' => $h->name_en,
                    'slots' => [],
                ];
                continue;
            }

            if ($date->lt($today) || ! isset($scheduleByDay[$dow])) {
                $days[] = [
                    'date' => $dateStr,
                    'status' => $date->lt($today) ? 'past' : 'closed',
                    'slots' => [],
                ];
                continue;
            }

            $schedule = $scheduleByDay[$dow];
            $slots = $this->generateSlotsForDate($dateStr, $schedule, $bookedCounts, $now);
            $hasOpen = collect($slots)->contains(fn ($s) => $s['available'] > 0);

            $days[] = [
                'date' => $dateStr,
                'status' => $hasOpen ? 'available' : 'full',
                'slots' => $slots,
            ];
        }

        return response()->json([
            'timezone' => self::TZ,
            'month' => $validated['month'],
            'procedure' => [
                'id' => $procedure->id,
                'slug' => $procedure->slug,
                'title_es' => $procedure->title_es,
                'title_en' => $procedure->title_en,
            ],
            'days' => $days,
        ]);
    }

    private function generateSlotsForDate(string $dateStr, AppointmentSchedule $schedule, array $bookedCounts, Carbon $now): array
    {
        $slots = [];
        $cursor = Carbon::parse("{$dateStr} {$schedule->start_time}", self::TZ);
        $end = Carbon::parse("{$dateStr} {$schedule->end_time}", self::TZ);
        $duration = max(15, (int) $schedule->slot_duration_minutes);
        $capacity = max(1, (int) $schedule->capacity_per_slot);

        while ($cursor->copy()->addMinutes($duration)->lte($end)) {
            $slotStart = $cursor->format('H:i');
            $slotEnd = $cursor->copy()->addMinutes($duration)->format('H:i');
            $key = "{$dateStr}|{$slotStart}";
            $booked = $bookedCounts[$key] ?? 0;
            $isPastSlot = $cursor->lte($now->copy()->addHour());
            $available = $isPastSlot ? 0 : max(0, $capacity - $booked);

            $slots[] = [
                'start_time' => $slotStart,
                'end_time' => $slotEnd,
                'start_iso' => $cursor->toIso8601String(),
                'end_iso' => $cursor->copy()->addMinutes($duration)->toIso8601String(),
                'capacity' => $capacity,
                'booked' => $booked,
                'available' => $available,
            ];

            $cursor->addMinutes($duration);
        }

        return $slots;
    }

    public function myAppointments(Request $request): JsonResponse
    {
        $appointments = Appointment::with('procedure:id,slug,title_es,title_en,fee_usd,is_free')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('appointment_date')
            ->orderByDesc('start_time')
            ->get()
            ->map(fn (Appointment $a) => $this->formatAppointment($a));

        return response()->json(['data' => $appointments]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'procedure_id' => 'required|integer|exists:procedures,id',
            'appointment_date' => 'required|date|after_or_equal:today',
            'start_time' => 'required|regex:/^\d{2}:\d{2}$/',
            'user_timezone' => 'nullable|string|max:60',
            'rcu_code' => 'nullable|string|max:40',
            'applicant_first_names' => 'nullable|string|max:200',
            'applicant_last_names' => 'nullable|string|max:200',
            'applicant_email' => 'nullable|email|max:200',
            'applicant_phone' => 'nullable|string|max:40',
            'applicant_cedula' => 'nullable|string|max:40',
            'applicant_passport' => 'nullable|string|max:50',
            'checklist_confirmed' => 'required|accepted',
            'notes' => 'nullable|string|max:1000',
        ]);

        $procedure = Procedure::findOrFail($validated['procedure_id']);
        if (! $procedure->is_active || ! $procedure->requires_appointment) {
            return response()->json(['message' => 'Este trámite no acepta citas actualmente.'], 422);
        }

        // Bind strictly to authenticated citizen's own Consular Registration
        $rcuRecord = ConsularRegistration::where('user_id', $user->id)->latest('id')->first();
        if ($procedure->requires_consular_registration && ! $rcuRecord) {
            return response()->json([
                'message' => 'Debe completar su Registro Consular Único (RCU) antes de agendar cita para este trámite.',
                'code' => 'RCU_REQUIRED',
            ], 422);
        }

        $date = Carbon::parse($validated['appointment_date'], self::TZ);
        if (HolidayClosure::where('is_active', true)->whereDate('date', $date->toDateString())->exists()) {
            return response()->json(['message' => 'La fecha seleccionada corresponde a un feriado o cierre consular.'], 422);
        }

        $schedule = AppointmentSchedule::where('is_active', true)
            ->where('day_of_week', $date->dayOfWeekIso)
            ->where(fn ($q) => $q->where('procedure_id', $procedure->id)->orWhereNull('procedure_id'))
            ->orderByRaw('CASE WHEN procedure_id IS NOT NULL THEN 0 ELSE 1 END')
            ->first();

        if (! $schedule) {
            return response()->json(['message' => 'No hay atención consular programada para ese día.'], 422);
        }

        $startTime = $validated['start_time'] . ':00';
        $slotCarbon = Carbon::parse($date->toDateString() . ' ' . $startTime, self::TZ);
        $scheduleStart = Carbon::parse($date->toDateString() . ' ' . $schedule->start_time, self::TZ);
        $scheduleEnd = Carbon::parse($date->toDateString() . ' ' . $schedule->end_time, self::TZ);
        $endCarbon = $slotCarbon->copy()->addMinutes((int) $schedule->slot_duration_minutes);

        if ($slotCarbon->lt($scheduleStart) || $endCarbon->gt($scheduleEnd)) {
            return response()->json(['message' => 'El horario seleccionado está fuera de la jornada de atención.'], 422);
        }

        $firstNames = $rcuRecord?->first_names ?: ($user->first_names ?: ($validated['applicant_first_names'] ?? $user->name));
        $lastNames = $rcuRecord?->last_names ?: ($user->last_names ?: ($validated['applicant_last_names'] ?? ''));
        $phone = ! empty($validated['applicant_phone']) ? $validated['applicant_phone'] : ($rcuRecord?->us_mobile ?: ($user->phone ?: ''));
        $cedula = ! empty($validated['applicant_cedula']) ? $validated['applicant_cedula'] : ($rcuRecord?->cedula_number ?: $user->document_number);
        $passport = ! empty($validated['applicant_passport']) ? $validated['applicant_passport'] : $rcuRecord?->passport_number;

        try {
            $appointment = DB::transaction(function () use ($user, $procedure, $schedule, $date, $startTime, $endCarbon, $validated, $rcuRecord, $firstNames, $lastNames, $phone, $cedula, $passport) {
                // Lock schedule row to serialize concurrent bookings for this schedule
                AppointmentSchedule::where('id', $schedule->id)->lockForUpdate()->first();

                $booked = Appointment::where('procedure_id', $procedure->id)
                    ->whereDate('appointment_date', $date->toDateString())
                    ->where('start_time', $startTime)
                    ->whereIn('status', ['confirmed', 'checked_in'])
                    ->lockForUpdate()
                    ->count();

                if ($booked >= $schedule->capacity_per_slot) {
                    abort(409, 'Este horario ya no tiene cupos disponibles. Por favor elija otro.');
                }

                $code = 'CITA-DC-' . now()->format('Y') . '-' . strtoupper(Str::random(6));
                while (Appointment::where('confirmation_code', $code)->exists()) {
                    $code = 'CITA-DC-' . now()->format('Y') . '-' . strtoupper(Str::random(6));
                }

                return Appointment::create([
                    'user_id' => $user->id,
                    'confirmation_code' => $code,
                    'verification_token' => (string) Str::uuid(),
                    'procedure_id' => $procedure->id,
                    'consular_registration_id' => $rcuRecord?->id,
                    'rcu_code' => $rcuRecord?->registration_code,
                    'appointment_date' => $date->toDateString(),
                    'start_time' => $startTime,
                    'end_time' => $endCarbon->format('H:i:s'),
                    'timezone' => self::TZ,
                    'user_timezone' => $validated['user_timezone'] ?? self::TZ,
                    'applicant_first_names' => $firstNames,
                    'applicant_last_names' => $lastNames,
                    'applicant_email' => strtolower($user->email),
                    'applicant_phone' => $phone,
                    'applicant_cedula' => $cedula,
                    'applicant_passport' => $passport,
                    'checklist_confirmed' => true,
                    'notes' => $validated['notes'] ?? null,
                    'status' => 'confirmed',
                ]);
            });
        } catch (\Symfony\Component\HttpKernel\Exception\HttpException $e) {
            return response()->json(['message' => $e->getMessage()], $e->getStatusCode());
        }

        $appointment->load('procedure:id,slug,title_es,title_en,fee_usd,is_free');

        return response()->json([
            'message' => 'Cita confirmada exitosamente.',
            'data' => $this->formatAppointment($appointment),
        ], 201);
    }

    public function lookup(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|max:40',
            'email' => 'required|email|max:200',
        ]);

        $appointment = Appointment::with('procedure:id,slug,title_es,title_en,fee_usd,is_free')
            ->where('confirmation_code', strtoupper(trim($validated['code'])))
            ->whereRaw('LOWER(applicant_email) = ?', [strtolower(trim($validated['email']))])
            ->first();

        if (! $appointment) {
            return response()->json(['message' => 'No se encontró ninguna cita con ese código y correo.'], 404);
        }

        return response()->json(['data' => $this->formatAppointment($appointment)]);
    }

    public function cancel(Request $request, string $code): JsonResponse
    {
        $validated = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        $appointment = Appointment::where('confirmation_code', strtoupper(trim($code)))
            ->where('user_id', $request->user()->id)
            ->first();

        if (! $appointment) {
            return response()->json(['message' => 'Cita no encontrada o no pertenece a su cuenta.'], 404);
        }

        if ($appointment->status === 'cancelled') {
            return response()->json(['message' => 'La cita ya se encontraba cancelada.'], 422);
        }

        $appointment->update([
            'status' => 'cancelled',
            'cancellation_reason' => $validated['reason'] ?? 'Cancelada por el usuario',
        ]);

        $appointment->load('procedure:id,slug,title_es,title_en,fee_usd,is_free');

        return response()->json([
            'message' => 'Cita cancelada exitosamente.',
            'data' => $this->formatAppointment($appointment),
        ]);
    }

    public function reschedule(Request $request, string $code): JsonResponse
    {
        $validated = $request->validate([
            'appointment_date' => 'required|date|after_or_equal:today',
            'start_time' => 'required|regex:/^\d{2}:\d{2}$/',
        ]);

        $appointment = Appointment::where('confirmation_code', strtoupper(trim($code)))
            ->where('user_id', $request->user()->id)
            ->first();

        if (! $appointment) {
            return response()->json(['message' => 'Cita no encontrada o no pertenece a su cuenta.'], 404);
        }

        $date = Carbon::parse($validated['appointment_date'], self::TZ);
        if (HolidayClosure::where('is_active', true)->whereDate('date', $date->toDateString())->exists()) {
            return response()->json(['message' => 'Fecha no disponible por feriado.'], 422);
        }

        $schedule = AppointmentSchedule::where('is_active', true)
            ->where('day_of_week', $date->dayOfWeekIso)
            ->where(fn ($q) => $q->where('procedure_id', $appointment->procedure_id)->orWhereNull('procedure_id'))
            ->orderByRaw('CASE WHEN procedure_id IS NOT NULL THEN 0 ELSE 1 END')
            ->first();

        if (! $schedule) {
            return response()->json(['message' => 'Día no laborable.'], 422);
        }

        $startTime = $validated['start_time'] . ':00';
        $slotCarbon = Carbon::parse($date->toDateString() . ' ' . $startTime, self::TZ);
        $endCarbon = $slotCarbon->copy()->addMinutes((int) $schedule->slot_duration_minutes);

        try {
            DB::transaction(function () use ($appointment, $schedule, $date, $startTime, $endCarbon) {
                AppointmentSchedule::where('id', $schedule->id)->lockForUpdate()->first();

                $booked = Appointment::where('procedure_id', $appointment->procedure_id)
                    ->where('id', '!=', $appointment->id)
                    ->whereDate('appointment_date', $date->toDateString())
                    ->where('start_time', $startTime)
                    ->whereIn('status', ['confirmed', 'checked_in'])
                    ->lockForUpdate()
                    ->count();

                if ($booked >= $schedule->capacity_per_slot) {
                    abort(409, 'El nuevo horario seleccionado no tiene cupos disponibles.');
                }

                $appointment->update([
                    'appointment_date' => $date->toDateString(),
                    'start_time' => $startTime,
                    'end_time' => $endCarbon->format('H:i:s'),
                    'status' => 'confirmed',
                    'cancellation_reason' => null,
                ]);
            });
        } catch (\Symfony\Component\HttpKernel\Exception\HttpException $e) {
            return response()->json(['message' => $e->getMessage()], $e->getStatusCode());
        }

        $appointment->load('procedure:id,slug,title_es,title_en,fee_usd,is_free');

        return response()->json([
            'message' => 'Cita reprogramada exitosamente.',
            'data' => $this->formatAppointment($appointment),
        ]);
    }

    public function ics(Request $request, string $code): Response
    {
        $token = $request->string('token')->trim()->value();
        $appointment = Appointment::with('procedure')
            ->where('confirmation_code', strtoupper(trim($code)))
            ->firstOrFail();

        if (! $token || ! hash_equals($appointment->verification_token, $token)) {
            return response()->json(['message' => 'Token inválido.'], 403);
        }

        $start = Carbon::parse($appointment->appointment_date->toDateString() . ' ' . $appointment->start_time, self::TZ)->utc();
        $end = Carbon::parse($appointment->appointment_date->toDateString() . ' ' . $appointment->end_time, self::TZ)->utc();
        $now = Carbon::now('UTC')->format('Ymd\THis\Z');
        $summary = 'Cita Consular: ' . ($appointment->procedure?->title_es ?? 'Trámite') . ' (' . $appointment->confirmation_code . ')';
        $desc = 'Código: ' . $appointment->confirmation_code . '\nSolicitante: ' . $appointment->applicant_first_names . ' ' . $appointment->applicant_last_names . '\nPresentarse 15 minutos antes con sus recaudos originales.';

        $ics = implode("\r\n", [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Embajada de Venezuela en EE.UU.//Consular Portal//ES',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            'UID:' . $appointment->confirmation_code . '@embajadavenezuela-us.org',
            'DTSTAMP:' . $now,
            'DTSTART:' . $start->format('Ymd\THis\Z'),
            'DTEND:' . $end->format('Ymd\THis\Z'),
            'SUMMARY:' . $this->escapeIcs($summary),
            'LOCATION:1099 30th Street\, NW\, Washington\, D.C. 20007',
            'DESCRIPTION:' . $this->escapeIcs($desc),
            'STATUS:CONFIRMED',
            'END:VEVENT',
            'END:VCALENDAR',
            '',
        ]);

        return response($ics, 200, [
            'Content-Type' => 'text/calendar; charset=utf-8',
            'Content-Disposition' => "attachment; filename=\"{$appointment->confirmation_code}.ics\"",
        ]);
    }

    private function formatAppointment(Appointment $a): array
    {
        return [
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
        ];
    }

    private function escapeIcs(string $value): string
    {
        return str_replace([',', ';'], ['\,', '\;'], $value);
    }
}
