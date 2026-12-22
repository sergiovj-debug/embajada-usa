<?php

namespace Database\Seeders;

use App\Models\AppointmentSchedule;
use App\Models\HolidayClosure;
use Illuminate\Database\Seeder;

class ScheduleSeeder extends Seeder
{
    public function run(): void
    {
        // Monday (1) to Friday (5): 09:00 - 15:00 ET, 30-min slots, capacity 4
        for ($day = 1; $day <= 5; $day++) {
            AppointmentSchedule::updateOrCreate(
                ['procedure_id' => null, 'day_of_week' => $day],
                [
                    'start_time' => '09:00:00',
                    'end_time' => '15:00:00',
                    'slot_duration_minutes' => 30,
                    'capacity_per_slot' => 4,
                    'is_active' => true,
                ]
            );
        }

        // Key 2026–2027 U.S. Federal & Venezuelan Holidays
        $holidays = [
            ['date' => '2026-12-24', 'name_es' => 'Víspera de Navidad', 'name_en' => 'Christmas Eve', 'country' => 'embassy'],
            ['date' => '2026-12-25', 'name_es' => 'Navidad', 'name_en' => 'Christmas Day', 'country' => 'usa'],
            ['date' => '2026-12-31', 'name_es' => 'Víspera de Año Nuevo', 'name_en' => 'New Year\'s Eve', 'country' => 'embassy'],
            ['date' => '2027-01-01', 'name_es' => 'Año Nuevo', 'name_en' => 'New Year\'s Day', 'country' => 'usa'],
            ['date' => '2027-01-18', 'name_es' => 'Día de Martin Luther King Jr.', 'name_en' => 'Martin Luther King Jr. Day', 'country' => 'usa'],
            ['date' => '2027-02-15', 'name_es' => 'Día de los Presidentes', 'name_en' => 'Presidents\' Day', 'country' => 'usa'],
            ['date' => '2027-04-19', 'name_es' => 'Declaración de la Independencia (Venezuela)', 'name_en' => 'Declaration of Independence (Venezuela)', 'country' => 'venezuela'],
            ['date' => '2027-05-01', 'name_es' => 'Día del Trabajador', 'name_en' => 'Labor Day (Venezuela)', 'country' => 'venezuela'],
            ['date' => '2027-05-31', 'name_es' => 'Día de los Caídos (Memorial Day)', 'name_en' => 'Memorial Day', 'country' => 'usa'],
            ['date' => '2027-06-18', 'name_es' => 'Juneteenth (observado)', 'name_en' => 'Juneteenth (observed)', 'country' => 'usa'],
            ['date' => '2027-06-24', 'name_es' => 'Batalla de Carabobo', 'name_en' => 'Battle of Carabobo', 'country' => 'venezuela'],
            ['date' => '2027-07-05', 'name_es' => 'Independencia de EE. UU. / Venezuela', 'name_en' => 'U.S. & Venezuela Independence Day', 'country' => 'embassy'],
            ['date' => '2027-09-06', 'name_es' => 'Día del Trabajo (EE. UU.)', 'name_en' => 'Labor Day (U.S.)', 'country' => 'usa'],
            ['date' => '2027-10-12', 'name_es' => 'Día de la Resistencia Indígena', 'name_en' => 'Indigenous Resistance Day', 'country' => 'venezuela'],
            ['date' => '2027-11-11', 'name_es' => 'Día de los Veteranos', 'name_en' => 'Veterans Day', 'country' => 'usa'],
            ['date' => '2027-11-25', 'name_es' => 'Día de Acción de Gracias', 'name_en' => 'Thanksgiving Day', 'country' => 'usa'],
            ['date' => '2027-12-24', 'name_es' => 'Navidad (observado)', 'name_en' => 'Christmas Day (observed)', 'country' => 'usa'],
        ];

        foreach ($holidays as $h) {
            HolidayClosure::updateOrCreate(
                ['date' => $h['date']],
                array_merge($h, ['is_active' => true])
            );
        }
    }
}
