<?php

namespace Database\Seeders;

use App\Models\LegalBasis;
use Illuminate\Database\Seeder;

class LegalBasisSeeder extends Seeder
{
    public function run(): void
    {
        $bases = [
            // Venezuela (8)
            [
                'code' => 'CRBV-1999',
                'jurisdiction' => 'venezuela',
                'title_es' => 'Constitución de la República Bolivariana de Venezuela',
                'title_en' => 'Constitution of the Bolivarian Republic of Venezuela',
                'citation_es' => 'G.O. N° 36.860 (1999) · Arts. 32, 33 y 77',
                'citation_en' => 'Official Gazette No. 36,860 (1999) · Arts. 32, 33 & 77',
                'summary_es' => 'Regula los principios de nacionalidad venezolana por nacimiento y naturalización (Arts. 32 y 33), la doble nacionalidad y la protección jurídica del matrimonio civil (Art. 77).',
                'summary_en' => 'Establishes the principles of Venezuelan nationality by birth and naturalization (Arts. 32 & 33), dual citizenship, and legal protection of civil marriage (Art. 77).',
                'official_url' => null,
                'sort_order' => 1,
            ],
            [
                'code' => 'LOSC-1987',
                'jurisdiction' => 'venezuela',
                'title_es' => 'Ley Orgánica del Servicio Consular',
                'title_en' => 'Organic Law of the Consular Service',
                'citation_es' => 'G.O. N° 3.998 Extraordinario (21/08/1987) · Arts. 54 y 55',
                'citation_en' => 'Official Gazette No. 3,998 Ext. (08/21/1987) · Arts. 54 & 55',
                'summary_es' => 'Establece el marco de actuaciones notariales, civiles y documentales de las oficinas consulares, la percepción de aranceles consulares (Art. 54) y las exenciones gratuitas (Art. 55: fe de vida, trámites laborales y de seguridad social, registro consular).',
                'summary_en' => 'Governs notarial, civil, and documentary consular functions, consular fee collection (Art. 54), and statutory fee exemptions (Art. 55: proof of life, labor and social security matters, consular registration).',
                'official_url' => null,
                'sort_order' => 2,
            ],
            [
                'code' => 'LOSE-2013',
                'jurisdiction' => 'venezuela',
                'title_es' => 'Ley Orgánica del Servicio Exterior y Resoluciones de Aranceles',
                'title_en' => 'Organic Law of the Foreign Service & Fee Schedules',
                'citation_es' => 'G.O. N° 40.217 (30/07/2013), Disp. Derogatoria Segunda · G.O. N° 42.485 (18/10/2022)',
                'citation_en' => 'Official Gazette No. 40,217 (07/30/2013), Second Repealing Provision · No. 42,485 (10/18/2022)',
                'summary_es' => 'Mantiene vigente la aplicación de los artículos arancelarios y operativos de la Ley Orgánica del Servicio Consular y actualiza los parámetros de derechos consulares vigentes en el exterior.',
                'summary_en' => 'Preserves the applicability of the consular fee and operational articles of the Organic Law of the Consular Service and updates consular fee schedules abroad.',
                'official_url' => null,
                'sort_order' => 3,
            ],
            [
                'code' => 'LORC-2009',
                'jurisdiction' => 'venezuela',
                'title_es' => 'Ley Orgánica de Registro Civil',
                'title_en' => 'Organic Law of Civil Registry',
                'citation_es' => 'G.O. N° 39.264 (15/09/2009) · Art. 94',
                'citation_en' => 'Official Gazette No. 39,264 (09/15/2009) · Art. 94',
                'summary_es' => 'Regula la inscripción de nacimientos, matrimonios, defunciones y reconocimientos. Su Artículo 94 dispone expresamente que las actas de nacimiento no tienen fecha de vencimiento.',
                'summary_en' => 'Governs the registration of births, marriages, deaths, and recognitions. Article 94 expressly establishes that Venezuelan birth certificates do not expire.',
                'official_url' => null,
                'sort_order' => 4,
            ],
            [
                'code' => 'LNC-2004',
                'jurisdiction' => 'venezuela',
                'title_es' => 'Ley de Nacionalidad y Ciudadanía',
                'title_en' => 'Nationality and Citizenship Law',
                'citation_es' => 'G.O. N° 37.971 (01/07/2004) · Arts. 7, 15, 16 y 21–34',
                'citation_en' => 'Official Gazette No. 37,971 (07/01/2004) · Arts. 7, 15, 16 & 21–34',
                'summary_es' => 'Desarrolla los procedimientos sobre conservación y uso de la nacionalidad venezolana, doble nacionalidad, naturalización, recuperación y renuncia de la nacionalidad.',
                'summary_en' => 'Details procedures governing retention and exercise of Venezuelan nationality, dual citizenship, naturalization, recovery, and renunciation of nationality.',
                'official_url' => null,
                'sort_order' => 5,
            ],
            [
                'code' => 'LOPNNA-2007',
                'jurisdiction' => 'venezuela',
                'title_es' => 'Ley Orgánica para la Protección de Niños, Niñas y Adolescentes (LOPNNA)',
                'title_en' => 'Organic Law for the Protection of Children and Adolescents (LOPNNA)',
                'citation_es' => 'G.O. N° 5.859 Extraordinario (10/12/2007)',
                'citation_en' => 'Official Gazette No. 5,859 Ext. (12/10/2007)',
                'summary_es' => 'Establece el régimen de protección integral y gratuidad en actuaciones relativas a menores de 18 años, incluyendo autorizaciones de viaje internacional, inscripción de nacimiento y emisión de pasaportes.',
                'summary_en' => 'Establishes comprehensive protection and fee-exempt treatment for acts involving minors under 18, including international travel authorizations, birth registrations, and passport issuance.',
                'official_url' => null,
                'sort_order' => 6,
            ],
            [
                'code' => 'CCV-1982',
                'jurisdiction' => 'venezuela',
                'title_es' => 'Código Civil de Venezuela',
                'title_en' => 'Civil Code of Venezuela',
                'citation_es' => 'G.O. N° 2.990 Extraordinario (26/07/1982) · Arts. 44, 224, 235 y 238',
                'citation_en' => 'Official Gazette No. 2,990 Ext. (07/26/1982) · Arts. 44, 224, 235 & 238',
                'summary_es' => 'Normativa sustantiva aplicable a filiación, orden de apellidos, capacidad civil, poderes y celebración o registro de matrimonios.',
                'summary_en' => 'Substantive legislation governing filiation, surname order, civil capacity, powers of attorney, and marriage registration.',
                'official_url' => null,
                'sort_order' => 7,
            ],
            [
                'code' => 'LCIEP-2017',
                'jurisdiction' => 'venezuela',
                'title_es' => 'Ley Constitucional de Inversión Extranjera Productiva',
                'title_en' => 'Constitutional Law on Productive Foreign Investment',
                'citation_es' => 'G.O. N° 41.310 (29/12/2017)',
                'citation_en' => 'Official Gazette No. 41,310 (12/29/2017)',
                'summary_es' => 'Sustenta los requisitos y definiciones aplicables a las solicitudes de visado de transeúnte inversionista (TR-I) y actividades comerciales bilaterales.',
                'summary_en' => 'Underpins the eligibility definitions and documentation requirements for Investor Transient Visas (TR-I) and bilateral commercial activities.',
                'official_url' => null,
                'sort_order' => 8,
            ],

            // International & USA (4)
            [
                'code' => 'VCCR-1963',
                'jurisdiction' => 'international',
                'title_es' => 'Convención de Viena sobre Relaciones Consulares (1963)',
                'title_en' => 'Vienna Convention on Consular Relations (1963)',
                'citation_es' => 'Tratado Multilateral · Arts. 5 y 36 (ratificado por EE. UU. y Venezuela)',
                'citation_en' => 'Multilateral Treaty · Arts. 5 & 36 (ratified by the U.S. & Venezuela)',
                'summary_es' => 'El Artículo 5 enumera las funciones consulares reconocidas en el Estado receptor. El Artículo 36 garantiza el derecho de toda persona detenida a ser informada sin demora de su derecho a notificación y acceso consular.',
                'summary_en' => 'Article 5 enumerates recognized consular functions in the receiving state. Article 36 guarantees any detained national the right to be informed without delay of their right to consular notification and access.',
                'official_url' => 'https://treaties.un.org/pages/ViewDetails.aspx?src=IND&mtdsg_no=III-6&chapter=3',
                'sort_order' => 9,
            ],
            [
                'code' => 'HAGUE-1961',
                'jurisdiction' => 'international',
                'title_es' => 'Convenio de La Haya sobre la Apostilla (1961)',
                'title_en' => 'Hague Apostille Convention (1961)',
                'citation_es' => 'Art. 1 · Exención diplomática + Secretary of State / U.S. Office of Authentications',
                'citation_en' => 'Art. 1 · Consular Exemption + State Secretary of State / U.S. Office of Authentications',
                'summary_es' => 'Los documentos emitidos directamente por agentes consulares están exentos de apostilla (Art. 1). En EE. UU., los documentos estatales se apostillan ante el Secretary of State de cada estado, y los federales ante el U.S. Department of State — Office of Authentications.',
                'summary_en' => 'Documents executed directly by consular agents are exempt from apostille (Art. 1). In the U.S., state-issued records are apostilled by the respective Secretary of State, while federal records go through the U.S. Department of State Office of Authentications.',
                'official_url' => 'https://travel.state.gov/content/travel/en/replace-certify-docs/authenticate-your-document/office-of-authentications.html',
                'sort_order' => 10,
            ],
            [
                'code' => 'US-CFR-CNA',
                'jurisdiction' => 'usa',
                'title_es' => 'Regulaciones Federales de Notificación Consular en EE. UU.',
                'title_en' => 'U.S. Federal Consular Notification Regulations',
                'citation_es' => '28 CFR § 50.5 (DOJ) y 8 CFR § 236.1(e) (DHS)',
                'citation_en' => '28 CFR § 50.5 (DOJ) & 8 CFR § 236.1(e) (DHS)',
                'summary_es' => 'Regulan el procedimiento obligatorio de las autoridades federales estadounidenses (FBI, U.S. Marshals, DHS/ICE/CBP) para informar a ciudadanos extranjeros detenidos sobre su derecho de contactar a su consulado.',
                'summary_en' => 'Establish mandatory procedures for U.S. federal law enforcement and immigration authorities (FBI, U.S. Marshals, DHS/ICE/CBP) to advise detained foreign nationals of their right to contact their consulate.',
                'official_url' => 'https://travel.state.gov/content/travel/en/consularnotification.html',
                'sort_order' => 11,
            ],
            [
                'code' => 'US-USCIS-CBP',
                'jurisdiction' => 'usa',
                'title_es' => 'Lineamientos USCIS / CBP sobre Pasaportes y Viajes de Menores',
                'title_en' => 'USCIS / CBP Guidelines on Passport Validity & Minor Travel',
                'citation_es' => 'Orientación federal referencial · CBP & USCIS',
                'citation_en' => 'Reference Federal Guidance · CBP & USCIS',
                'summary_es' => 'Referencia informativa sobre el reconocimiento estadounidense de extensiones de vigencia de pasaportes venezolanos elegibles para trámites migratorios/admisión, así como la recomendación de CBP de portar una carta notarizada (Notary Public) cuando menores viajen con un solo progenitor.',
                'summary_en' => 'Informational reference regarding U.S. recognition of eligible Venezuelan passport validity extensions for admission/immigration purposes, and CBP guidance strongly recommending a notarized travel consent letter when minors travel with one parent.',
                'official_url' => 'https://www.cbp.gov/',
                'sort_order' => 12,
            ],
        ];

        foreach ($bases as $basis) {
            LegalBasis::updateOrCreate(
                ['code' => $basis['code']],
                array_merge($basis, ['is_active' => true])
            );
        }
    }
}
