<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\ConsularRegistration;
use App\Models\UsCity;
use App\Models\UsCounty;
use App\Models\UsState;
use App\Models\VeCity;
use App\Models\VeState;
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
        // Build cascading filter options from normalized PostgreSQL geo catalog tables
        $usRegions = UsState::query()->distinct()->orderBy('region')->pluck('region')->values();

        $usStatesQuery = UsState::query()->orderBy('name');
        if ($selectedRegion = $request->string('us_region')->trim()->value()) {
            $usStatesQuery->where('region', $selectedRegion);
        }
        $usStates = $usStatesQuery->pluck('name')->values();

        $selectedUsState = $request->string('us_state')->trim()->value();
        $selectedUsStateModel = $selectedUsState
            ? UsState::where('name', $selectedUsState)->first()
            : null;

        $usCountiesQuery = UsCounty::query()->orderBy('name');
        if ($selectedUsStateModel) {
            $usCountiesQuery->where('us_state_id', $selectedUsStateModel->id);
        } elseif ($selectedRegion) {
            $stateIds = UsState::where('region', $selectedRegion)->pluck('id');
            $usCountiesQuery->whereIn('us_state_id', $stateIds);
        }
        $usCounties = $usCountiesQuery->pluck('name')->unique()->values();

        $selectedUsCounty = $request->string('us_county')->trim()->value();
        $usCitiesQuery = UsCity::query()->orderBy('name');
        if ($selectedUsStateModel) {
            $usCitiesQuery->where('us_state_id', $selectedUsStateModel->id);
        } elseif ($selectedRegion) {
            $stateIds = UsState::where('region', $selectedRegion)->pluck('id');
            $usCitiesQuery->whereIn('us_state_id', $stateIds);
        }
        if ($selectedUsCounty) {
            $countyIds = UsCounty::where('name', $selectedUsCounty)
                ->when($selectedUsStateModel, fn ($q) => $q->where('us_state_id', $selectedUsStateModel->id))
                ->pluck('id');
            $usCitiesQuery->whereIn('us_county_id', $countyIds);
        }
        $usCities = $usCitiesQuery->pluck('name')->unique()->values();

        $veStates = VeState::query()->orderBy('name')->pluck('name')->values();
        $selectedVeState = $request->string('ve_state')->trim()->value();
        $veCitiesQuery = VeCity::query()->orderBy('name');
        if ($selectedVeState) {
            $veStateModel = VeState::where('name', $selectedVeState)->first();
            if ($veStateModel) {
                $veCitiesQuery->where('ve_state_id', $veStateModel->id);
            }
        }
        $veCities = $veCitiesQuery->pluck('name')->unique()->values();

        // Build full 52-state map dataset (respecting non-US-geo filters so all states remain clickable even when 1 state is selected)
        $allUsStatesMeta = UsState::orderBy('name')->get(['id', 'code', 'name', 'region']);
        $mapRequest = clone $request;
        $mapRequest->merge(['us_state' => '', 'us_county' => '', 'us_city' => '']);
        $mapRows = $this->applyFilters(ConsularRegistration::query(), $mapRequest)
            ->toBase()
            ->select([
                'us_state', 'us_county', 'us_city', 'status',
                'age', 'is_minor', 'is_ivss_pensioner', 'passport_expiry_date',
            ])
            ->get();

        $mapTotal = $mapRows->count();
        $mapBuckets = [];
        foreach ($allUsStatesMeta as $stMeta) {
            $mapBuckets[$stMeta->name] = [
                'code' => $stMeta->code,
                'name' => $stMeta->name,
                'region' => $stMeta->region,
                'count' => 0,
                'verified_count' => 0,
                'passport_alert' => 0,
                'minors_count' => 0,
                'ivss_count' => 0,
                'cities' => [],
                'counties' => [],
            ];
        }

        $todayForMap = Carbon::now('America/New_York')->startOfDay();
        $sixMonthsForMap = $todayForMap->copy()->addMonths(6);

        foreach ($mapRows as $mr) {
            $stName = trim((string) $mr->us_state);
            if (! isset($mapBuckets[$stName])) {
                continue;
            }
            $mapBuckets[$stName]['count']++;
            if ($mr->status === 'verified') {
                $mapBuckets[$stName]['verified_count']++;
            }
            if ((int) $mr->age < 18 || $mr->is_minor) {
                $mapBuckets[$stName]['minors_count']++;
            }
            if ($mr->is_ivss_pensioner) {
                $mapBuckets[$stName]['ivss_count']++;
            }
            if (! empty($mr->passport_expiry_date) && Carbon::parse($mr->passport_expiry_date)->lte($sixMonthsForMap)) {
                $mapBuckets[$stName]['passport_alert']++;
            }
            if ($mr->us_city) {
                $cName = trim((string) $mr->us_city);
                $mapBuckets[$stName]['cities'][$cName] = ($mapBuckets[$stName]['cities'][$cName] ?? 0) + 1;
            }
            if ($mr->us_county) {
                $mapBuckets[$stName]['counties'][trim((string) $mr->us_county)] = true;
            }
        }

        $mapStates = collect($mapBuckets)->map(function ($b) use ($mapTotal) {
            arsort($b['cities']);
            $topCity = array_key_first($b['cities']);

            return [
                'code' => $b['code'],
                'name' => $b['name'],
                'region' => $b['region'],
                'count' => $b['count'],
                'pct' => $mapTotal > 0 ? round(($b['count'] / $mapTotal) * 100, 1) : 0,
                'verified_count' => $b['verified_count'],
                'passport_alert' => $b['passport_alert'],
                'minors_count' => $b['minors_count'],
                'ivss_count' => $b['ivss_count'],
                'cities_count' => count($b['cities']),
                'counties_count' => count($b['counties']),
                'top_city' => $topCity,
            ];
        })->values()->all();

        // Filtered lightweight projection (fast on 10,000+ rows; avoids loading signature_data/blobs)
        $records = $this->applyFilters(ConsularRegistration::query(), $request)
            ->toBase()
            ->select([
                'id', 'registration_code', 'first_names', 'last_names', 'status',
                'age', 'is_minor', 'is_ivss_pensioner', 'has_children',
                'daughters_count', 'sons_count', 'migratory_status',
                'venezuelan_status', 'academic_level', 'profession',
                'passport_expiry_date', 'us_entry_date', 'us_state',
                'us_county', 'us_city', 'us_region', 've_state', 'registered_at',
            ])
            ->orderByDesc('id')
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
        $countyBuckets = [];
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
            if (! empty($r->passport_expiry_date)) {
                $expDate = Carbon::parse($r->passport_expiry_date);
                if ($expDate->lt($today)) {
                    $passportsExpired++;
                    $isExpiredOrSoon = true;
                } elseif ($expDate->lte($sixMonths)) {
                    $passportsExpiring++;
                    $isExpiredOrSoon = true;
                } else {
                    $passportsValid++;
                }
            }

            // Years in U.S. & Entry year
            if (! empty($r->us_entry_date)) {
                $entryDate = Carbon::parse($r->us_entry_date);
                $yrs = max(0, $entryDate->diffInDays($today) / 365.25);
                $yearsInUsSum += $yrs;
                $yearsInUsSamples++;
                $entryYear = (string) $entryDate->format('Y');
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

            // Geography: US County + State
            $county = trim((string) $r->us_county) ?: 'Sin condado especificado';
            $countyKey = "{$county}, {$st}";
            if (! isset($countyBuckets[$countyKey])) {
                $countyBuckets[$countyKey] = [
                    'county' => $county,
                    'state' => $st,
                    'label' => $countyKey,
                    'count' => 0,
                    'passport_alert' => 0,
                ];
            }
            $countyBuckets[$countyKey]['count']++;
            if ($isExpiredOrSoon) {
                $countyBuckets[$countyKey]['passport_alert']++;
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

        $byUsCounty = collect($countyBuckets)
            ->sortByDesc('count')
            ->take(15)
            ->map(fn ($b) => [
                'label' => $b['label'],
                'county' => $b['county'],
                'state' => $b['state'],
                'count' => $b['count'],
                'pct' => $total > 0 ? round(($b['count'] / $total) * 100, 1) : 0,
                'passport_alert' => $b['passport_alert'],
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
                'us_counties' => $usCounties,
                'us_cities' => $usCities,
                've_states' => $veStates,
                've_cities' => $veCities,
            ],
            'kpis' => $kpis,
            'storytelling' => $storytelling,
            'map_states' => $mapStates,
            'charts' => [
                'by_us_state' => $byUsState,
                'by_us_county' => $byUsCounty,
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
            'records_preview' => $records->take(50)->map(fn ($r) => [
                'id' => $r->id,
                'registration_code' => $r->registration_code,
                'full_name' => trim($r->first_names . ' ' . $r->last_names),
                'age' => (int) $r->age,
                'us_city' => $r->us_city,
                'us_county' => $r->us_county,
                'us_state' => $r->us_state,
                'us_region' => $r->us_region,
                've_state' => $r->ve_state,
                'migratory_status' => self::MIGRATORY_LABELS[$r->migratory_status] ?? $r->migratory_status,
                'profession' => $r->profession,
                'passport_expiry_date' => $r->passport_expiry_date ? substr((string) $r->passport_expiry_date, 0, 10) : null,
                'is_ivss_pensioner' => (bool) $r->is_ivss_pensioner,
                'status' => $r->status,
                'registered_at' => $r->registered_at ? substr((string) $r->registered_at, 0, 10) : null,
            ])->values(),
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $query = $this->applyFilters(ConsularRegistration::query(), $request)
            ->latest('id');

        $filename = 'reporte-consular-rcu-' . now('America/New_York')->format('Y-m-d_His') . '.csv';

        return response()->streamDownload(function () use ($query) {
            $out = fopen('php://output', 'w');
            // UTF-8 BOM for clean Excel Spanish accents
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'Codigo RCU', 'Estatus', 'Fecha Registro', 'Nombres', 'Apellidos',
                'Edad', 'Estado Civil', 'Correo', 'Telefonos', 'Cedula',
                'Pasaporte', 'Pais Emisor', 'Vencimiento Pasaporte', 'Pensionado IVSS',
                'Condicion VE', 'Estatus Migratorio', 'Nivel Academico', 'Profesion',
                'Ocupacion', 'Hijos', 'Ingreso EE.UU.', 'Region EE.UU.', 'Estado EE.UU.',
                'Condado EE.UU.', 'Ciudad EE.UU.', 'ZIP EE.UU.', 'Estado VE', 'Ciudad VE',
            ]);

            foreach ($query->cursor() as $r) {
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
                    $r->us_county,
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
        if ($v = $request->string('us_county')->trim()->value()) {
            $query->where('us_county', $v);
        }
        if ($v = $request->string('us_city')->trim()->value()) {
            if ($v === '__OTHER__') {
                $query->whereNull('us_city_id');
            } else {
                $query->where('us_city', $v);
            }
        }
        if ($v = $request->string('ve_state')->trim()->value()) {
            $query->where('ve_state', $v);
        }
        if ($v = $request->string('ve_city')->trim()->value()) {
            if ($v === '__OTHER__') {
                $query->whereNull('ve_city_id');
            } else {
                $query->where('ve_city', $v);
            }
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
