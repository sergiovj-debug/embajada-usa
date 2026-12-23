<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\ConsularRegistration;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminReportsController extends Controller
{
    private const MIGRATORY_LABELS = [
        'tourist' => 'Turista / Visitante',
        'temporary_resident' => 'Residente Temporal / Visa / TPS',
        'permanent_resident' => 'Residente Permanente (Green Card)',
        'us_citizen_dual' => 'Ciudadano EE. UU. (Doble Nacionalidad)',
    ];

    public function consularIntelligence(Request $request): JsonResponse
    {
        // Build filter options from full dataset (cascading cities by selected state)
        $allQuery = ConsularRegistration::query();
        $usRegions = (clone $allQuery)->whereNotNull('us_region')->where('us_region', '!=', '')
            ->distinct()->orderBy('us_region')->pluck('us_region')->values();
        $usStates = (clone $allQuery)->whereNotNull('us_state')->where('us_state', '!=', '')
            ->distinct()->orderBy('us_state')->pluck('us_state')->values();
        $veStates = (clone $allQuery)->whereNotNull('ve_state')->where('ve_state', '!=', '')
            ->distinct()->orderBy('ve_state')->pluck('ve_state')->values();

        $cityOptionsQuery = (clone $allQuery)->whereNotNull('us_city')->where('us_city', '!=', '');
        if ($selectedState = $request->string('us_state')->trim()->value()) {
            $cityOptionsQuery->where('us_state', $selectedState);
        }
        $usCities = $cityOptionsQuery->distinct()->orderBy('us_city')->pluck('us_city')->values();

        // Filtered collection
        $records = $this->applyFilters(ConsularRegistration::query(), $request)
            ->latest('id')
            ->get();

        $total = $records->count();
        $today = Carbon::now('America/New_York')->startOfDay();
        $sixMonths = $today->copy()->addMonths(6);

        $verifiedCount = 0;
        $pendingCount = 0;
        $needsCorrectionCount = 0;
        $minorsCount = 0;
        $seniorsCount = 0;
        $ivssCount = 0;
        $withChildrenCount = 0;
        $totalChildren = 0;
        $dualCitizensCount = 0;
        $naturalizedCount = 0;
        $universityPlusCount = 0;
        $passportsExpired = 0;
        $passportsExpiring = 0;
        $passportsValid = 0;
        $ageSum = 0;
        $yearsInUsSum = 0.0;
        $yearsInUsSamples = 0;

        $stateBuckets = [];
        $cityBuckets = [];
        $regionBuckets = [];
        $migratoryBuckets = [];
        $academicBuckets = [];
        $professionBuckets = [];
        $veStateBuckets = [];
        $entryYearBuckets = [];
        $ageGroups = [
            '0–17 (Menores)' => 0,
            '18–29 (Jóvenes)' => 0,
            '30–44 (Adultos Jóvenes)' => 0,
            '45–59 (Adultos)' => 0,
            '60+ (Adultos Mayores)' => 0,
        ];

        foreach ($records as $r) {
            if ($r->status === 'verified') {
                $verifiedCount++;
            } elseif ($r->status === 'needs_correction') {
                $needsCorrectionCount++;
            } elseif ($r->status === 'pending') {
                $pendingCount++;
            }

            $age = (int) $r->age;
            $ageSum += $age;
            if ($age < 18 || $r->is_minor) {
                $minorsCount++;
                $ageGroups['0–17 (Menores)']++;
            } elseif ($age <= 29) {
                $ageGroups['18–29 (Jóvenes)']++;
            } elseif ($age <= 44) {
                $ageGroups['30–44 (Adultos Jóvenes)']++;
            } elseif ($age <= 59) {
                $ageGroups['45–59 (Adultos)']++;
            } else {
                $seniorsCount++;
                $ageGroups['60+ (Adultos Mayores)']++;
            }

            if ($r->is_ivss_pensioner) {
                $ivssCount++;
            }
            if ($r->has_children) {
                $withChildrenCount++;
                $totalChildren += (int) $r->daughters_count + (int) $r->sons_count;
            }
            if ($r->migratory_status === 'us_citizen_dual') {
                $dualCitizensCount++;
            }
            if ($r->venezuelan_status === 'naturalization') {
                $naturalizedCount++;
            }

            $acadLower = mb_strtolower((string) $r->academic_level);
            if (str_contains($acadLower, 'universit') || str_contains($acadLower, 'postgrado') || str_contains($acadLower, 'maestr') || str_contains($acadLower, 'doctor') || str_contains($acadLower, 'licenc') || str_contains($acadLower, 'ingenier')) {
                $universityPlusCount++;
            }

            // Passport health
            $isExpiredOrSoon = false;
            if ($r->passport_expiry_date) {
                if ($r->passport_expiry_date->lt($today)) {
                    $passportsExpired++;
                    $isExpiredOrSoon = true;
                } elseif ($r->passport_expiry_date->lte($sixMonths)) {
                    $passportsExpiring++;
                    $isExpiredOrSoon = true;
                } else {
                    $passportsValid++;
                }
            }

            // Years in U.S. & Entry year
            if ($r->us_entry_date) {
                $yrs = max(0, $r->us_entry_date->diffInDays($today) / 365.25);
                $yearsInUsSum += $yrs;
                $yearsInUsSamples++;
                $entryYear = (string) $r->us_entry_date->format('Y');
                $entryYearBuckets[$entryYear] = ($entryYearBuckets[$entryYear] ?? 0) + 1;
            }

            // Geography: US State
            $st = trim((string) $r->us_state) ?: 'No especificado';
            if (! isset($stateBuckets[$st])) {
                $stateBuckets[$st] = ['label' => $st, 'count' => 0, 'passport_alert' => 0, 'cities' => []];
            }
            $stateBuckets[$st]['count']++;
            if ($isExpiredOrSoon) {
                $stateBuckets[$st]['passport_alert']++;
            }

            // Geography: US City + State
            $city = trim((string) $r->us_city) ?: 'No especificada';
            $stateBuckets[$st]['cities'][$city] = true;
            $cityKey = "{$city}, {$st}";
            if (! isset($cityBuckets[$cityKey])) {
                $cityBuckets[$cityKey] = [
                    'city' => $city,
                    'state' => $st,
                    'region' => trim((string) $r->us_region) ?: 'N/A',
                    'label' => $cityKey,
                    'count' => 0,
                    'passport_alert' => 0,
                ];
            }
            $cityBuckets[$cityKey]['count']++;
            if ($isExpiredOrSoon) {
                $cityBuckets[$cityKey]['passport_alert']++;
            }

            // Region
            $reg = trim((string) $r->us_region) ?: 'Sin región';
            $regionBuckets[$reg] = ($regionBuckets[$reg] ?? 0) + 1;

            // Migratory status
            $migLabel = self::MIGRATORY_LABELS[$r->migratory_status] ?? (string) $r->migratory_status;
            $migratoryBuckets[$migLabel] = ($migratoryBuckets[$migLabel] ?? 0) + 1;

            // Academic level
            $acad = trim((string) $r->academic_level) ?: 'No especificado';
            $academicBuckets[$acad] = ($academicBuckets[$acad] ?? 0) + 1;

            // Profession
            $prof = trim((string) $r->profession) ?: 'No especificada';
            $professionBuckets[$prof] = ($professionBuckets[$prof] ?? 0) + 1;

            // Venezuela origin state
            $veSt = trim((string) $r->ve_state) ?: 'No especificado';
            $veStateBuckets[$veSt] = ($veStateBuckets[$veSt] ?? 0) + 1;
        }

        // Format sorted arrays
        $byUsState = collect($stateBuckets)
            ->sortByDesc('count')
            ->take(15)
            ->map(fn ($b) => [
                'label' => $b['label'],
                'count' => $b['count'],
                'pct' => $total > 0 ? round(($b['count'] / $total) * 100, 1) : 0,
                'passport_alert' => $b['passport_alert'],
                'cities_count' => count($b['cities']),
            ])->values()->all();

        $byUsCity = collect($cityBuckets)
            ->sortByDesc('count')
            ->take(15)
            ->map(fn ($b) => [
                'label' => $b['label'],
                'city' => $b['city'],
                'state' => $b['state'],
                'region' => $b['region'],
                'count' => $b['count'],
                'pct' => $total > 0 ? round(($b['count'] / $total) * 100, 1) : 0,
                'passport_alert' => $b['passport_alert'],
            ])->values()->all();

        $formatSimple = fn (array $map, int $limit = 12) => collect($map)
            ->sortDesc()
            ->take($limit)
            ->map(fn ($count, $label) => [
                'label' => (string) $label,
                'count' => $count,
                'pct' => $total > 0 ? round(($count / $total) * 100, 1) : 0,
            ])->values()->all();

        ksort($entryYearBuckets);
        $byEntryYear = collect($entryYearBuckets)
            ->map(fn ($count, $year) => ['label' => (string) $year, 'count' => $count])
            ->values()->all();

        $byAgeGroup = collect($ageGroups)
            ->map(fn ($count, $label) => [
                'label' => $label,
                'count' => $count,
                'pct' => $total > 0 ? round(($count / $total) * 100, 1) : 0,
            ])->values()->all();

        $byPassportHealth = [
            ['label' => 'Vigente (> 6 meses)', 'key' => 'valid', 'count' => $passportsValid, 'pct' => $total > 0 ? round(($passportsValid / $total) * 100, 1) : 0],
            ['label' => 'Por vencer (≤ 6 meses)', 'key' => 'expiring_soon', 'count' => $passportsExpiring, 'pct' => $total > 0 ? round(($passportsExpiring / $total) * 100, 1) : 0],
            ['label' => 'Vencido', 'key' => 'expired', 'count' => $passportsExpired, 'pct' => $total > 0 ? round(($passportsExpired / $total) * 100, 1) : 0],
        ];

        $kpis = [
            'total' => $total,
            'verified_count' => $verifiedCount,
            'pending_count' => $pendingCount,
            'needs_correction_count' => $needsCorrectionCount,
            'avg_age' => $total > 0 ? round($ageSum / $total, 1) : 0,
            'minors_count' => $minorsCount,
            'seniors_count' => $seniorsCount,
            'ivss_pensioners_count' => $ivssCount,
            'with_children_count' => $withChildrenCount,
            'total_children_declared' => $totalChildren,
            'passports_expired' => $passportsExpired,
            'passports_expiring_6m' => $passportsExpiring,
            'passports_valid' => $passportsValid,
            'states_covered' => count($stateBuckets),
            'cities_covered' => count($cityBuckets),
            'dual_citizens_count' => $dualCitizensCount,
            'naturalized_count' => $naturalizedCount,
            'university_plus_count' => $universityPlusCount,
            'avg_years_in_us' => $yearsInUsSamples > 0 ? round($yearsInUsSum / $yearsInUsSamples, 1) : 0,
        ];

        // Executive Data Storytelling Insights for Cancillería
        $storytelling = $this->buildStorytelling($kpis, $byUsState, $byUsCity, $formatSimple($professionBuckets, 3), $formatSimple($veStateBuckets, 3));

        return response()->json([
            'generated_at' => Carbon::now('America/New_York')->toIso8601String(),
            'filter_options' => [
                'us_regions' => $usRegions,
                'us_states' => $usStates,
                'us_cities' => $usCities,
                've_states' => $veStates,
            ],
            'kpis' => $kpis,
            'storytelling' => $storytelling,
            'charts' => [
                'by_us_state' => $byUsState,
                'by_us_city' => $byUsCity,
                'by_us_region' => $formatSimple($regionBuckets, 10),
                'by_migratory_status' => $formatSimple($migratoryBuckets, 6),
                'by_age_group' => $byAgeGroup,
                'by_passport_health' => $byPassportHealth,
                'by_academic_level' => $formatSimple($academicBuckets, 8),
                'by_profession' => $formatSimple($professionBuckets, 10),
                'by_ve_state' => $formatSimple($veStateBuckets, 10),
                'by_entry_year' => $byEntryYear,
            ],
            'records_preview' => $records->take(50)->map(fn (ConsularRegistration $r) => [
                'id' => $r->id,
                'registration_code' => $r->registration_code,
                'full_name' => trim($r->first_names . ' ' . $r->last_names),
                'age' => $r->age,
                'us_city' => $r->us_city,
                'us_state' => $r->us_state,
                'us_region' => $r->us_region,
                've_state' => $r->ve_state,
                'migratory_status' => self::MIGRATORY_LABELS[$r->migratory_status] ?? $r->migratory_status,
                'profession' => $r->profession,
                'passport_expiry_date' => $r->passport_expiry_date?->toDateString(),
                'is_ivss_pensioner' => $r->is_ivss_pensioner,
                'status' => $r->status,
                'registered_at' => $r->registered_at?->toDateString(),
            ])->values(),
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $records = $this->applyFilters(ConsularRegistration::query(), $request)
            ->latest('id')
            ->get();

        $filename = 'reporte-consular-rcu-' . now('America/New_York')->format('Y-m-d_His') . '.csv';

        return response()->streamDownload(function () use ($records) {
            $out = fopen('php://output', 'w');
            // UTF-8 BOM for clean Excel Spanish accents
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'Codigo RCU', 'Estatus', 'Fecha Registro', 'Nombres', 'Apellidos',
                'Edad', 'Estado Civil', 'Correo', 'Telefonos', 'Cedula',
                'Pasaporte', 'Pais Emisor', 'Vencimiento Pasaporte', 'Pensionado IVSS',
                'Condicion VE', 'Estatus Migratorio', 'Nivel Academico', 'Profesion',
                'Ocupacion', 'Hijos', 'Ingreso EE.UU.', 'Region EE.UU.', 'Estado EE.UU.',
                'Ciudad EE.UU.', 'ZIP EE.UU.', 'Estado VE', 'Ciudad VE',
            ]);

            foreach ($records as $r) {
                fputcsv($out, [
                    $r->registration_code,
                    $r->status,
                    $r->registered_at?->toDateString(),
                    $r->first_names,
                    $r->last_names,
                    $r->age,
                    $r->marital_status,
                    $r->email,
                    $r->phones,
                    $r->cedula_number,
                    $r->passport_number,
                    $r->passport_issuing_country,
                    $r->passport_expiry_date?->toDateString(),
                    $r->is_ivss_pensioner ? 'Si' : 'No',
                    $r->venezuelan_status,
                    self::MIGRATORY_LABELS[$r->migratory_status] ?? $r->migratory_status,
                    $r->academic_level,
                    $r->profession,
                    $r->current_occupation,
                    $r->has_children ? ((int) $r->daughters_count + (int) $r->sons_count) : 0,
                    $r->us_entry_date?->toDateString(),
                    $r->us_region,
                    $r->us_state,
                    $r->us_city,
                    $r->us_zip_code,
                    $r->ve_state,
                    $r->ve_city,
                ]);
            }
            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    private function applyFilters(Builder $query, Request $request): Builder
    {
        if ($v = $request->string('us_region')->trim()->value()) {
            $query->where('us_region', $v);
        }
        if ($v = $request->string('us_state')->trim()->value()) {
            $query->where('us_state', $v);
        }
        if ($v = $request->string('us_city')->trim()->value()) {
            $query->where('us_city', $v);
        }
        if ($v = $request->string('ve_state')->trim()->value()) {
            $query->where('ve_state', $v);
        }
        if ($v = $request->string('migratory_status')->trim()->value()) {
            $query->where('migratory_status', $v);
        }
        if ($v = $request->string('venezuelan_status')->trim()->value()) {
            $query->where('venezuelan_status', $v);
        }
        if ($v = $request->string('status')->trim()->value()) {
            $query->where('status', $v);
        }
        if ($v = $request->string('date_from')->trim()->value()) {
            $query->whereDate('registered_at', '>=', $v);
        }
        if ($v = $request->string('date_to')->trim()->value()) {
            $query->whereDate('registered_at', '<=', $v);
        }
        if ($health = $request->string('passport_health')->trim()->value()) {
            $today = Carbon::now('America/New_York')->toDateString();
            $sixMonths = Carbon::now('America/New_York')->addMonths(6)->toDateString();
            if ($health === 'expired') {
                $query->whereDate('passport_expiry_date', '<', $today);
            } elseif ($health === 'expiring_soon') {
                $query->whereDate('passport_expiry_date', '>=', $today)
                    ->whereDate('passport_expiry_date', '<=', $sixMonths);
            } elseif ($health === 'valid') {
                $query->whereDate('passport_expiry_date', '>', $sixMonths);
            }
        }

        return $query;
    }

    private function buildStorytelling(array $kpis, array $byState, array $byCity, array $topProfs, array $topVeStates): array
    {
        $total = $kpis['total'];
        if ($total === 0) {
            return [[
                'category' => 'Sin registros en este filtro',
                'severity' => 'info',
                'headline' => 'No existen registros consulares para la combinación de filtros seleccionada',
                'narrative' => 'Ajuste los filtros geográficos (Estado, Ciudad o Región) o el rango de fechas para analizar la comunidad venezolana censada.',
                'recommendation' => 'Limpie los filtros para visualizar el panorama nacional en los 50 estados de EE. UU.',
            ]];
        }

        $insights = [];
        $topState = $byState[0] ?? null;
        $topCity = $byCity[0] ?? null;

        if ($topState) {
            $cityNote = $topCity ? " con foco principal en {$topCity['city']}, {$topCity['state']} ({$topCity['count']} personas, {$topCity['pct']}%)" : '';
            $insights[] = [
                'category' => 'Despliegue Territorial · Consulado Móvil',
                'severity' => 'opportunity',
                'headline' => "{$topState['label']} concentra el {$topState['pct']}% de la población censada",
                'narrative' => "De los {$total} connacionales en el segmento analizado (distribuidos en {$kpis['states_covered']} estado(s) y {$kpis['cities_covered']} ciudad(es)), {$topState['count']} residen en {$topState['label']}{$cityNote}.",
                'recommendation' => "Priorizar jornadas de Consulado Móvil y captación biométrica SAIME en {$topState['label']}" . ($topCity ? " ({$topCity['city']})" : '') . '.',
            ];
        }

        $alertPassports = $kpis['passports_expired'] + $kpis['passports_expiring_6m'];
        $alertPct = round(($alertPassports / $total) * 100, 1);
        $insights[] = [
            'category' => 'Demanda Consular SAIME · Pasaportes',
            'severity' => $alertPct >= 30 ? 'warning' : 'info',
            'headline' => "{$alertPct}% requiere renovación o atención de pasaporte a corto plazo",
            'narrative' => "Se detectan {$kpis['passports_expired']} pasaporte(s) vencido(s) y {$kpis['passports_expiring_6m']} próximo(s) a vencer en los siguientes 6 meses, frente a {$kpis['passports_valid']} documento(s) vigente(s).",
            'recommendation' => $alertPassports > 0
                ? 'Activar campaña informativa dirigida a estos ciudadanos sobre citas SAIME y documentos de viaje.'
                : 'La vigencia documental en este segmento se mantiene saludable (> 6 meses).',
        ];

        $vulnerable = $kpis['minors_count'] + $kpis['seniors_count'] + $kpis['ivss_pensioners_count'];
        $insights[] = [
            'category' => 'Protección Consular y Demografía',
            'severity' => $vulnerable > 0 ? 'warning' : 'info',
            'headline' => "Edad promedio de {$kpis['avg_age']} años · {$kpis['minors_count']} menor(es) y {$kpis['ivss_pensioners_count']} pensionado(s) IVSS",
            'narrative' => "El segmento registra {$kpis['minors_count']} niños/adolescentes (demanda potencial de Registro de Nacimiento gratuito LOPNNA y permisos de viaje), {$kpis['seniors_count']} adultos mayores (60+) y {$kpis['ivss_pensioners_count']} pensionados del IVSS (demanda de Fe de Vida). Además, {$kpis['with_children_count']} declararon tener hijos ({$kpis['total_children_declared']} en total).",
            'recommendation' => 'Garantizar canales prioritarios para Fe de Vida (IVSS) e inscripción de menores en el Registro Civil.',
        ];

        $univPct = round(($kpis['university_plus_count'] / $total) * 100, 1);
        $topProf = $topProfs[0]['label'] ?? 'Diversas áreas';
        $topVe = $topVeStates[0]['label'] ?? 'Venezuela';
        $insights[] = [
            'category' => 'Capital Humano y Corredor Migratorio',
            'severity' => 'info',
            'headline' => "{$univPct}% posee formación universitaria/postgrado · Origen principal: {$topVe}",
            'narrative' => "La estadía promedio en EE. UU. es de {$kpis['avg_years_in_us']} años. La profesión más frecuente es \"{$topProf}\" y el principal estado de procedencia en Venezuela es {$topVe}.",
            'recommendation' => 'Aprovechar el perfil profesional para redes de vinculación académica, empresarial y cultural de la Misión Diplomática.',
        ];

        return $insights;
    }
}
