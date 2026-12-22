<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class SiteSettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            'mission_info' => [
                'name_es' => 'Embajada de la República Bolivariana de Venezuela en los Estados Unidos de América',
                'name_en' => 'Embassy of the Bolivarian Republic of Venezuela in the United States of America',
                'section_es' => 'Sección Consular — Sede Central Washington, D.C.',
                'section_en' => 'Consular Section — Washington, D.C. Headquarters',
                'address' => '1099 30th Street, NW, Washington, D.C. 20007',
                'neighborhood' => 'Georgetown, Washington, D.C.',
                'timezone' => 'America/New_York',
                'jurisdiction_es' => 'Cobertura nacional: los 50 estados de EE. UU., Distrito de Columbia, Puerto Rico y territorios estadounidenses.',
                'jurisdiction_en' => 'Nationwide coverage: all 50 U.S. states, District of Columbia, Puerto Rico, and U.S. territories.',
                'hours_es' => 'Lunes a viernes: 9:00 a.m. – 3:00 p.m. (ET). Atención presencial con cita previa (excepto Fe de Vida y retiro de documentos).',
                'hours_en' => 'Monday to Friday: 9:00 a.m. – 3:00 p.m. (ET). In-person service by appointment (except Proof of Life and document pickup).',
                'email' => 'consular@embajadavenezuela-us.org',
                'phone' => '+1 (202) 342-2214',
                'emergency_phone' => '+1 (202) 555-0199',
                'emergency_note_es' => 'En caso de peligro inminente o emergencia médica en EE. UU., llame de inmediato al 911. La línea de protección consular está reservada exclusivamente para detenciones, riesgo vital, repatriaciones y situaciones críticas (Art. 36 Convención de Viena).',
                'emergency_note_en' => 'For immediate danger or medical emergencies in the U.S., call 911 immediately. The consular protection hotline is strictly reserved for detentions, life-threatening events, repatriations, and critical emergencies (Vienna Convention Art. 36).',
                'currency' => 'USD',
                'accepted_payments_es' => 'Money Order (USPS o banco estadounidense) a nombre de la Embajada, o medios electrónicos oficialmente habilitados. No se aceptan cheques personales ni efectivo en trámites por correo.',
                'accepted_payments_en' => 'Money Order (USPS or U.S. bank) payable to the Embassy, or officially enabled electronic payment methods. Personal checks and cash by mail are not accepted.',
                'mailing_carrier_es' => 'Para trámites postales y retorno seguro de documentos, se recomienda USPS Priority Mail Express, FedEx o UPS con número de rastreo (tracking) y guía prepagada.',
                'mailing_carrier_en' => 'For mail-in procedures and secure document return, USPS Priority Mail Express, FedEx, or UPS with tracking number and prepaid return label is recommended.',
            ],
            'legal_disclaimer' => [
                'text_es' => 'Aviso Legal: Este portal brinda orientación e infraestructura digital para trámites consulares venezolanos en los Estados Unidos. La información publicada sobre procedimientos federales o estatales de EE. UU. (USCIS, CBP, Departamentos de Estado) es meramente referencial y no constituye asesoría legal migratoria estadounidense. Los datos personales recolectados se tratan bajo estrictas medidas de confidencialidad y cifrado.',
                'text_en' => 'Legal Disclaimer: This portal provides guidance and digital infrastructure for Venezuelan consular services in the United States. Information regarding U.S. federal or state procedures (USCIS, CBP, Secretaries of State) is for informational purposes only and does not constitute U.S. immigration legal advice. Personal data is handled under strict confidentiality and encryption standards.',
            ],
            'hero_stats' => [
                'coverage_states' => 50,
                'mission_city' => 'Washington, D.C.',
                'response_mode_es' => 'Atención híbrida y digital',
                'response_mode_en' => 'Hybrid & digital services',
            ],
        ];

        foreach ($settings as $key => $value) {
            SiteSetting::updateOrCreate(
                ['key' => $key],
                ['value' => $value]
            );
        }
    }
}
