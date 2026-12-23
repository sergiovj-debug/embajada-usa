<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\ConsularRegistration;
use App\Models\Procedure;
use App\Models\UsCity;
use App\Models\UsCounty;
use App\Models\UsState;
use App\Models\VeCity;
use App\Models\VeState;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DemoDiasporaSeeder extends Seeder
{
    public function run(): void
    {
        // Idempotent guard: only run if fewer than 1,000 registrations exist
        if (ConsularRegistration::count() >= 1000) {
            return;
        }

        // Ensure geo catalog is populated first
        if (UsState::count() === 0) {
            $this->call(GeoCatalogSeeder::class);
        }

        mt_srand(20261223);

        $usStates = UsState::with(['counties', 'cities.county'])->get()->keyBy('code');
        $veStates = VeState::with('cities')->get()->keyBy('name');

        // Realistic Venezuelan diaspora distribution across all 52 US jurisdictions
        $stateWeights = [
            'FL' => 3400, 'TX' => 1750, 'NY' => 720, 'GA' => 540, 'CA' => 520,
            'NJ' => 420,  'VA' => 380,  'NC' => 340, 'MD' => 280, 'IL' => 250,
            'PA' => 220,  'UT' => 210,  'CO' => 180, 'MA' => 170, 'DC' => 160,
            'AZ' => 150,  'WA' => 140,  'NV' => 130, 'OH' => 110, 'TN' => 100,
            'IN' => 95,   'MI' => 90,   'SC' => 85,  'CT' => 80,  'LA' => 75,
            'PR' => 70,   'OK' => 65,   'MO' => 60,  'MN' => 55,  'OR' => 50,
            'WI' => 45,   'KY' => 40,   'AL' => 38,  'KS' => 35,  'AR' => 30,
            'DE' => 28,   'NM' => 25,   'IA' => 22,  'NE' => 20,  'MS' => 18,
            'RI' => 18,   'ID' => 16,   'NH' => 15,  'HI' => 14,  'WV' => 12,
            'ME' => 12,   'AK' => 10,   'MT' => 10,  'ND' => 8,   'SD' => 8,
            'VT' => 8,    'WY' => 8,
        ];

        $veStateWeights = [
            'Zulia' => 175, 'Distrito Capital' => 165, 'Miranda' => 145, 'Carabobo' => 105,
            'Lara' => 72,   'Anzoátegui' => 62,       'Aragua' => 58,   'Bolívar' => 52,
            'Táchira' => 48,'Mérida' => 40,           'Nueva Esparta' => 32, 'Monagas' => 26,
            'Falcón' => 24, 'Barinas' => 22,          'Sucre' => 20,    'Portuguesa' => 18,
            'Trujillo' => 17,'La Guaira' => 16,       'Guárico' => 15,  'Yaracuy' => 14,
            'Apure' => 10,  'Cojedes' => 9,           'Delta Amacuro' => 5, 'Amazonas' => 4,
            'Dependencias Federales' => 2,
        ];

        $firstNamesMale = [
            'Carlos Eduardo', 'José Gregorio', 'Luis Alejandro', 'Gabriel Antonio', 'Jesús Rafael',
            'Miguel Ángel', 'Alejandro José', 'Juan Carlos', 'Andrés Felipe', 'Ricardo Javier',
            'Diego Armando', 'Sebastián Enrique', 'Víctor Manuel', 'Fernando José', 'Rafael Eduardo',
            'Héctor Luis', 'Eduardo José', 'Gustavo Adolfo', 'Daniel Alejandro', 'Francisco Javier',
            'César Augusto', 'Óscar Eduardo', 'Jorge Luis', 'Pedro Pablo', 'Leonardo José',
        ];
        $firstNamesFemale = [
            'María Gabriela', 'Oriana Valentina', 'Andreína del Valle', 'Daniela Sofía', 'Mariana Victoria',
            'Valentina Isabel', 'Camila Andrea', 'Patricia Carolina', 'Yelitza Coromoto', 'Verónica Lucía',
            'Fabiola Alejandra', 'Génesis Paola', 'Paola Cristina', 'Sofía Elena', 'Carla Vanessa',
            'Ana María', 'Laura Beatriz', 'Stephanie Michelle', 'Natalia Beatriz', 'Claudia Marcela',
            'Gabriela Alejandra', 'Isabella Cristina', 'Michelle Carolina', 'Adriana Lucía', 'Mariángel Sofía',
        ];
        $lastNames = [
            'Rodríguez', 'González', 'Hernández', 'Pérez', 'García', 'Martínez', 'Sánchez', 'López',
            'Díaz', 'Mendoza', 'Rojas', 'Castillo', 'Vargas', 'Briceño', 'Urdaneta', 'Quintero',
            'Salazar', 'Medina', 'Rincón', 'Colmenares', 'Jiménez', 'Morales', 'Romero', 'Torres',
            'Flores', 'Rivera', 'Gómez', 'Herrera', 'Navarro', 'Ramos', 'Paredes', 'Alvarado',
            'Delgado', 'Chacón', 'Contreras', 'Peña', 'Suárez', 'Márquez', 'Cedeño', 'Zambrano',
        ];

        $professions = [
            ['Ingeniero de Sistemas', 'Software Engineer', 'Universitario', 14],
            ['Administrador de Empresas', 'Operations Manager', 'Universitario', 12],
            ['Médico Cirujano', 'Healthcare Specialist', 'Postgrado / Maestría / PhD', 8],
            ['Contador Público', 'Financial Analyst', 'Universitario', 9],
            ['Abogado', 'Paralegal / Legal Consultant', 'Universitario', 7],
            ['Ingeniero Civil', 'Project Engineer', 'Universitario', 6],
            ['Ingeniero Petrolero', 'Energy Consultant', 'Postgrado / Maestría / PhD', 5],
            ['Docente / Educador', 'Bilingual Teacher', 'Universitario', 7],
            ['Enfermero/a', 'Registered Nurse / Medical Assistant', 'Técnico Superior', 6],
            ['Diseñador Gráfico', 'UX/UI & Digital Designer', 'Universitario', 5],
            ['Odontólogo', 'Dental Assistant / Specialist', 'Universitario', 4],
            ['Psicólogo', 'Behavioral Therapist', 'Postgrado / Maestría / PhD', 4],
            ['Comerciante / Emprendedor', 'Small Business Owner', 'Bachillerato / High School', 8],
            ['Técnico en Logística', 'Logistics & Supply Coordinator', 'Técnico Superior', 7],
            ['Chef / Gastronomía', 'Culinary Specialist', 'Técnico Superior', 4],
            ['Estudiante', 'Estudiante', 'Bachillerato / High School', 10],
            ['Comunicador Social', 'Marketing & Media Specialist', 'Universitario', 5],
            ['Arquitecto', 'Architectural Designer', 'Universitario', 4],
        ];

        $customUsCities = [
            'Lakewood Ranch', 'Celebration', 'Winder', 'Fulshear', 'Buda', 'Hutto',
            'Seffner', 'Lutz', 'Astatula', 'Mount Dora', 'Davenport Oaks', 'Sienna',
        ];
        $customVeCities = [
            'Montalbán', 'Boconó Alto', 'Clarines', 'Tovar Nuevo', 'San Mateo', 'Yagua',
        ];

        $hairColors = ['Negro', 'Castaño oscuro', 'Castaño claro', 'Rubio', 'Canoso'];
        $eyeColors = ['Marrones', 'Negros', 'Miel', 'Verdes', 'Azules'];
        $faceShapes = ['oval', 'round', 'square'];
        $maritalStatuses = ['Soltero/a', 'Casado/a', 'Divorciado/a', 'Viudo/a'];
        $relationships = ['Madre', 'Padre', 'Esposo/a', 'Hermano/a', 'Hijo/a', 'Tío/a'];

        $weightedUsCodes = $this->buildWeightedPool($stateWeights);
        $weightedVeNames = $this->buildWeightedPool($veStateWeights);
        $weightedProfs = [];
        foreach ($professions as $idx => $p) {
            for ($w = 0; $w < $p[3]; $w++) {
                $weightedProfs[] = $idx;
            }
        }

        $today = Carbon::now('America/New_York')->startOfDay();
        $nowStr = now()->toDateTimeString();

        $totalTarget = 10000;
        $batch = [];
        $sampleForAppointments = [];

        DB::transaction(function () use (
            $totalTarget, $usStates, $veStates, $weightedUsCodes, $weightedVeNames,
            $firstNamesMale, $firstNamesFemale, $lastNames, $professions, $weightedProfs,
            $customUsCities, $customVeCities, $hairColors, $eyeColors, $faceShapes,
            $maritalStatuses, $relationships, $today, $nowStr, &$batch, &$sampleForAppointments
        ) {
            for ($i = 1; $i <= $totalTarget; $i++) {
                $isFemale = ($i % 2 === 0);
                $firstName = $isFemale
                    ? $firstNamesFemale[mt_rand(0, count($firstNamesFemale) - 1)]
                    : $firstNamesMale[mt_rand(0, count($firstNamesMale) - 1)];
                $lastName = $lastNames[mt_rand(0, count($lastNames) - 1)] . ' ' . $lastNames[mt_rand(0, count($lastNames) - 1)];

                // Realistic age distribution
                $ageRoll = mt_rand(1, 100);
                if ($ageRoll <= 16) {
                    $age = mt_rand(1, 17);
                } elseif ($ageRoll <= 40) {
                    $age = mt_rand(18, 29);
                } elseif ($ageRoll <= 74) {
                    $age = mt_rand(30, 44);
                } elseif ($ageRoll <= 92) {
                    $age = mt_rand(45, 59);
                } else {
                    $age = mt_rand(60, 82);
                }

                $birthDate = $today->copy()->subYears($age)->subDays(mt_rand(0, 360));
                $isMinor = $age < 18;
                $isIvss = $age >= 60 ? (mt_rand(1, 100) <= 68) : false;

                // Pick US State, County, City
                $stCode = $weightedUsCodes[mt_rand(0, count($weightedUsCodes) - 1)];
                /** @var UsState $usState */
                $usState = $usStates[$stCode];
                $useCustomUsCity = (mt_rand(1, 100) <= 4);

                $usCityId = null;
                $usCountyId = null;
                $usCountyName = null;
                $usCityName = '';

                if (! $useCustomUsCity && $usState->cities->count() > 0) {
                    $cityObj = $usState->cities[mt_rand(0, $usState->cities->count() - 1)];
                    $usCityId = $cityObj->id;
                    $usCityName = $cityObj->name;
                    if ($cityObj->county) {
                        $usCountyId = $cityObj->county->id;
                        $usCountyName = $cityObj->county->name;
                    }
                } else {
                    $usCityName = $customUsCities[mt_rand(0, count($customUsCities) - 1)];
                    if ($usState->counties->count() > 0) {
                        $countyObj = $usState->counties[mt_rand(0, $usState->counties->count() - 1)];
                        $usCountyId = $countyObj->id;
                        $usCountyName = $countyObj->name;
                    }
                }

                // Pick VE State & City
                $veStateName = $weightedVeNames[mt_rand(0, count($weightedVeNames) - 1)];
                /** @var VeState $veState */
                $veState = $veStates[$veStateName];
                $useCustomVeCity = (mt_rand(1, 100) <= 4);
                $veCityId = null;
                if (! $useCustomVeCity && $veState->cities->count() > 0) {
                    $veCityObj = $veState->cities[mt_rand(0, $veState->cities->count() - 1)];
                    $veCityId = $veCityObj->id;
                    $veCityName = $veCityObj->name;
                } else {
                    $veCityName = $customVeCities[mt_rand(0, count($customVeCities) - 1)];
                }

                // Passport health: 28% expired, 16% expiring <= 6m, 56% valid
                $passRoll = mt_rand(1, 100);
                if ($passRoll <= 28) {
                    $passExpiry = $today->copy()->subDays(mt_rand(15, 1100));
                } elseif ($passRoll <= 44) {
                    $passExpiry = $today->copy()->addDays(mt_rand(5, 175));
                } else {
                    $passExpiry = $today->copy()->addDays(mt_rand(200, 3200));
                }
                $passIssue = $passExpiry->copy()->subYears(5);

                // Migratory status
                $migRoll = mt_rand(1, 100);
                $migStatus = $migRoll <= 44 ? 'temporary_resident'
                    : ($migRoll <= 72 ? 'permanent_resident'
                        : ($migRoll <= 88 ? 'us_citizen_dual' : 'tourist'));

                // Entry date (waves 2014–2026)
                $entryYear = mt_rand(2014, 2026);
                $entryDate = Carbon::create($entryYear, mt_rand(1, 12), mt_rand(1, 28));
                if ($entryDate->gt($today)) {
                    $entryDate = $today->copy()->subDays(mt_rand(10, 180));
                }

                // Profession & education
                if ($isMinor) {
                    $profession = 'Estudiante';
                    $occupation = 'Estudiante';
                    $academic = $age < 12 ? 'Primaria' : 'Bachillerato / High School';
                } else {
                    $profEntry = $professions[$weightedProfs[mt_rand(0, count($weightedProfs) - 1)]];
                    $profession = $profEntry[0];
                    $occupation = $profEntry[1];
                    $academic = $profEntry[2];
                }

                $hasChildren = ! $isMinor && (mt_rand(1, 100) <= ($age >= 30 ? 62 : 22));
                $daughters = $hasChildren ? mt_rand(0, 2) : 0;
                $sons = $hasChildren ? max($daughters === 0 ? 1 : 0, mt_rand(0, 2)) : 0;

                // Status distribution: 68% verified, 24% pending, 8% needs_correction
                $stRoll = mt_rand(1, 100);
                $status = $stRoll <= 68 ? 'verified' : ($stRoll <= 92 ? 'pending' : 'needs_correction');

                $venStatus = (mt_rand(1, 100) <= 94) ? 'birth' : 'naturalization';
                $regCode = sprintf('RCU-DC-2026-D%05d', $i);
                $registeredAt = $today->copy()->subDays(mt_rand(0, 180))->toDateString();

                $phoneUs = sprintf('+1 (%03d) 555-%04d', mt_rand(202, 954), mt_rand(1000, 9999));
                $phoneVe = sprintf('+58 4%02d-%07d', [12, 14, 16, 24, 26][mt_rand(0, 4)], mt_rand(1000000, 9999999));
                $emailSlug = Str::slug(explode(' ', $firstName)[0] . '.' . explode(' ', $lastName)[0]) . $i . '@demo-consular.org';

                $batch[] = [
                    'user_id' => null,
                    'registration_code' => $regCode,
                    'verification_token' => (string) Str::uuid(),
                    'status' => $status,
                    'photo_path' => null,
                    'first_names' => $firstName,
                    'last_names' => $lastName,
                    'birth_place' => $veCityName . ', ' . $veState->name,
                    'birth_date' => $birthDate->toDateString(),
                    'age' => $age,
                    'marital_status' => $isMinor ? 'Soltero/a' : $maritalStatuses[mt_rand(0, 3)],
                    'phones' => $phoneUs,
                    'email' => $emailSlug,
                    'cedula_number' => $isMinor && $age < 9 ? null : ('V-' . mt_rand(6000000, 32000000)),
                    'passport_number' => 'P' . mt_rand(10000000, 99999999),
                    'passport_issuing_country' => 'Venezuela',
                    'passport_issue_date' => $passIssue->toDateString(),
                    'passport_expiry_date' => $passExpiry->toDateString(),
                    'is_ivss_pensioner' => $isIvss,
                    'venezuelan_status' => $venStatus,
                    'naturalization_date' => $venStatus === 'naturalization' ? '2012-06-15' : null,
                    'gaceta_number' => $venStatus === 'naturalization' ? (string) mt_rand(38000, 41500) : null,
                    'migratory_status' => $migStatus,
                    'other_nationality' => $migStatus === 'us_citizen_dual' ? 'Estadounidense' : null,
                    'academic_level' => $academic,
                    'profession' => $profession,
                    'current_occupation' => $occupation,
                    'has_children' => $hasChildren,
                    'daughters_count' => $daughters,
                    'sons_count' => $sons,
                    'workplace' => $isMinor ? null : 'Sector Privado EE. UU.',
                    'face_shape' => $faceShapes[mt_rand(0, 2)],
                    'hair_color' => $hairColors[mt_rand(0, count($hairColors) - 1)],
                    'eye_color' => $eyeColors[mt_rand(0, count($eyeColors) - 1)],
                    'distinguishing_marks' => 'Ninguna',
                    'us_entry_date' => $entryDate->toDateString(),
                    'us_state' => $usState->name,
                    'us_state_id' => $usState->id,
                    'us_region' => $usState->region,
                    'us_county_id' => $usCountyId,
                    'us_county' => $usCountyName,
                    'us_city' => $usCityName,
                    'us_city_id' => $usCityId,
                    'us_address' => mt_rand(100, 9800) . ' NW ' . mt_rand(1, 140) . 'th Ave Apt ' . mt_rand(101, 905),
                    'us_zip_code' => sprintf('%05d', mt_rand(10001, 99501)),
                    'us_landline' => null,
                    'us_mobile' => $phoneUs,
                    'us_emergency_name' => $firstNamesFemale[mt_rand(0, count($firstNamesFemale) - 1)] . ' ' . $lastNames[mt_rand(0, count($lastNames) - 1)],
                    'us_emergency_relationship' => $relationships[mt_rand(0, count($relationships) - 1)],
                    'us_emergency_id' => 'V-' . mt_rand(8000000, 28000000),
                    'us_emergency_landline' => null,
                    'us_emergency_mobile' => sprintf('+1 (%03d) 555-%04d', mt_rand(202, 954), mt_rand(1000, 9999)),
                    've_state' => $veState->name,
                    've_state_id' => $veState->id,
                    've_city' => $veCityName,
                    've_city_id' => $veCityId,
                    've_address' => 'Av. Principal, Sector Centro, Edif. Residencias ' . mt_rand(1, 99),
                    've_zip_code' => (string) mt_rand(1010, 8050),
                    've_landline' => null,
                    've_mobile' => $phoneVe,
                    've_emergency_name' => $firstNamesMale[mt_rand(0, count($firstNamesMale) - 1)] . ' ' . $lastNames[mt_rand(0, count($lastNames) - 1)],
                    've_emergency_relationship' => $relationships[mt_rand(0, count($relationships) - 1)],
                    've_emergency_id' => 'V-' . mt_rand(5000000, 22000000),
                    've_emergency_landline' => null,
                    've_emergency_mobile' => $phoneVe,
                    'is_minor' => $isMinor,
                    'born_abroad_without_cedula' => $isMinor && (mt_rand(1, 100) <= 30),
                    'has_us_residence_doc' => $migStatus !== 'tourist',
                    'signature_data' => null,
                    'registered_at' => $registeredAt,
                    'admin_notes' => 'Registro de demostración ejecutiva',
                    'created_at' => $nowStr,
                    'updated_at' => $nowStr,
                ];

                if ($i <= 240) {
                    $sampleForAppointments[] = [
                        'rcu_code' => $regCode,
                        'first_names' => $firstName,
                        'last_names' => $lastName,
                        'email' => $emailSlug,
                        'phone' => $phoneUs,
                    ];
                }

                if (count($batch) === 500) {
                    ConsularRegistration::insert($batch);
                    $batch = [];
                }
            }

            if (! empty($batch)) {
                ConsularRegistration::insert($batch);
            }
        });

        // Also seed 240 realistic Consular Appointments so the Admin Dashboard & Agenda shine
        $procedures = Procedure::where('is_active', true)->where('requires_appointment', true)->pluck('id')->all();
        if (! empty($procedures) && Appointment::count() < 50) {
            $apptBatch = [];
            $slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00'];
            $apptStatuses = ['confirmed', 'confirmed', 'confirmed', 'completed', 'checked_in', 'cancelled'];

            foreach ($sampleForAppointments as $idx => $person) {
                $dayOffset = ($idx % 45) - 15;
                $date = $today->copy()->addDays($dayOffset);
                while ($date->isWeekend()) {
                    $date->addDay();
                }
                $start = $slots[$idx % count($slots)];
                $end = Carbon::parse($start)->addMinutes(30)->format('H:i:s');

                $apptBatch[] = [
                    'user_id' => null,
                    'confirmation_code' => sprintf('CITA-DC-2026-D%04d', $idx + 1),
                    'verification_token' => (string) Str::uuid(),
                    'procedure_id' => $procedures[$idx % count($procedures)],
                    'consular_registration_id' => null,
                    'rcu_code' => $person['rcu_code'],
                    'appointment_date' => $date->toDateString(),
                    'start_time' => $start . ':00',
                    'end_time' => $end,
                    'timezone' => 'America/New_York',
                    'user_timezone' => 'America/New_York',
                    'applicant_first_names' => $person['first_names'],
                    'applicant_last_names' => $person['last_names'],
                    'applicant_email' => $person['email'],
                    'applicant_phone' => $person['phone'],
                    'applicant_cedula' => null,
                    'applicant_passport' => null,
                    'checklist_confirmed' => true,
                    'notes' => 'Cita de demostración ejecutiva',
                    'status' => $dayOffset < 0 ? 'completed' : $apptStatuses[$idx % count($apptStatuses)],
                    'cancellation_reason' => null,
                    'created_at' => $nowStr,
                    'updated_at' => $nowStr,
                ];
            }

            Appointment::insert($apptBatch);
        }
    }

    private function buildWeightedPool(array $weights): array
    {
        $pool = [];
        foreach ($weights as $key => $weight) {
            $scaled = max(1, (int) round($weight / 4));
            for ($i = 0; $i < $scaled; $i++) {
                $pool[] = $key;
            }
        }

        return $pool;
    }
}
