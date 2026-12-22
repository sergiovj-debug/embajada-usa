<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\Procedure;
use Illuminate\Database\Seeder;

class FaqSeeder extends Seeder
{
    public function run(): void
    {
        $slugs = Procedure::pluck('id', 'slug')->toArray();

        $faqs = [
            // RCU
            [
                'procedure_id' => $slugs['registro-consular-unico'] ?? null,
                'category_slug' => 'registro-consular',
                'question_es' => '¿El Registro Consular Único (RCU) tiene algún costo?',
                'question_en' => 'Is there a fee for the Single Consular Registration (RCU)?',
                'answer_es' => '<p>No. El Registro Consular Único está completamente <strong>exento de pago</strong> conforme a la Ley Orgánica del Servicio Consular.</p>',
                'answer_en' => '<p>No. The Single Consular Registration is completely <strong>free of charge</strong> under the Organic Law of the Consular Service.</p>',
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'procedure_id' => $slugs['registro-consular-unico'] ?? null,
                'category_slug' => 'registro-consular',
                'question_es' => '¿Debo llevar el comprobante impreso del Registro Consular el día de mi cita?',
                'question_en' => 'Do I need to bring a printed copy of my Consular Registration to my appointment?',
                'answer_es' => '<p>El sistema verifica electrónicamente su código <code>RCU-DC-...</code>; sin embargo, recomendamos llevar su PDF oficial (impreso o en su teléfono) para agilizar el control de acceso y la estampa de huella dactilar.</p>',
                'answer_en' => '<p>Our system verifies your <code>RCU-DC-...</code> code electronically; however, we recommend carrying your official PDF (printed or digital) to speed up check-in and fingerprinting.</p>',
                'is_featured' => false,
                'sort_order' => 2,
            ],
            [
                'procedure_id' => $slugs['registro-consular-unico'] ?? null,
                'category_slug' => 'registro-consular',
                'question_es' => '¿Si estoy de visita como turista en EE. UU. debo registrarme?',
                'question_en' => 'Do I need to register if I am only visiting the U.S. as a tourist?',
                'answer_es' => '<p>No es obligatorio para turistas en estadía temporal. No obstante, cualquier ciudadano puede inscribirse voluntariamente para facilitar la comunicación en caso de emergencia consular.</p>',
                'answer_en' => '<p>It is not mandatory for short-term tourists. However, any Venezuelan citizen may register voluntarily to facilitate communication in a consular emergency.</p>',
                'is_featured' => false,
                'sort_order' => 3,
            ],

            // Pasaportes
            [
                'procedure_id' => $slugs['pasaporte-biometrico-saime'] ?? null,
                'category_slug' => 'pasaportes',
                'question_es' => '¿Pueden entregarme el pasaporte venezolano el mismo día en Washington, D.C.?',
                'question_en' => 'Can I receive my Venezuelan passport the same day in Washington, D.C.?',
                'answer_es' => '<p>No. Todos los pasaportes biométricos son fabricados e impresos en Venezuela y enviados por valija diplomática. El tiempo estimado de espera es de <strong>al menos seis (6) meses</strong>.</p>',
                'answer_en' => '<p>No. All biometric passports are produced in Venezuela and dispatched via diplomatic pouch. Estimated waiting time is <strong>at least six (6) months</strong>.</p>',
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'procedure_id' => $slugs['pasaporte-biometrico-saime'] ?? null,
                'category_slug' => 'pasaportes',
                'question_es' => '¿Los menores de 18 años pagan arancel consular por el pasaporte?',
                'question_en' => 'Do minors under 18 pay the consular fee for a passport?',
                'answer_es' => '<p>Los niños, niñas y adolescentes pagan la tarifa establecida por el SAIME en línea, pero están <strong>exentos del pago del arancel consular de USD $120</strong> conforme a la LOPNNA y la Ley Orgánica del Servicio Consular.</p>',
                'answer_en' => '<p>Minors pay the online SAIME fee, but are <strong>exempt from the USD $120 consular fee</strong> under LOPNNA and the Organic Law of the Consular Service.</p>',
                'is_featured' => true,
                'sort_order' => 2,
            ],
            [
                'procedure_id' => $slugs['pasaporte-biometrico-saime'] ?? null,
                'category_slug' => 'pasaportes',
                'question_es' => '¿Cómo puedo recibir mi pasaporte si vivo en otro estado fuera de Washington, D.C.?',
                'question_en' => 'How can I receive my passport if I live outside Washington, D.C.?',
                'answer_es' => '<p>Una vez que su libreta llegue a nuestra sede central, puede retirarla presencialmente o enviar una guía prepagada de <strong>USPS Priority Mail Express, FedEx o UPS</strong> con número de rastreo para su despacho seguro a cualquier estado de EE. UU.</p>',
                'answer_en' => '<p>Once your passport arrives at headquarters, you may pick it up in person or provide a prepaid <strong>USPS Priority Mail Express, FedEx, or UPS</strong> label with tracking for secure delivery anywhere in the U.S.</p>',
                'is_featured' => false,
                'sort_order' => 3,
            ],
            [
                'procedure_id' => $slugs['constancia-solicitud-pasaporte'] ?? null,
                'category_slug' => 'pasaportes',
                'question_es' => '¿La Constancia de Solicitud de Pasaporte sirve para viajar internacionalmente?',
                'question_en' => 'Is the Passport Application Certificate valid for international travel?',
                'answer_es' => '<p>No. Es únicamente una constancia administrativa de que su trámite está en proceso ante el SAIME. Para emergencias de retorno directo a Venezuela existe el <strong>Documento de Viaje (Salvoconducto)</strong>.</p>',
                'answer_en' => '<p>No. It is solely administrative proof that your application is pending with SAIME. For emergency direct return to Venezuela, apply for an <strong>Emergency Travel Document (Salvoconducto)</strong>.</p>',
                'is_featured' => false,
                'sort_order' => 1,
            ],

            // Apostillas y externos
            [
                'procedure_id' => $slugs['apostilla-y-antecedentes-externos'] ?? null,
                'category_slug' => 'tramites-externos',
                'question_es' => '¿La Embajada realiza apostillas presenciales o emite antecedentes penales?',
                'question_en' => 'Does the Embassy issue in-person apostilles or criminal record certificates?',
                'answer_es' => '<p><strong>No.</strong> Las apostillas de documentos venezolanos se procesan 100% en línea mediante SAREN/SLAE, y los antecedentes penales directamente ante el MPPRIJP. Los documentos emitidos en EE. UU. se apostillan ante el <em>Secretary of State</em> estatal (actas locales) o el <em>U.S. Department of State Office of Authentications</em> (documentos federales como el FBI).</p>',
                'answer_en' => '<p><strong>No.</strong> Venezuelan document apostilles are processed 100% online via SAREN/SLAE, and criminal records directly via MPPRIJP. U.S. documents are apostilled by the issuing state’s <em>Secretary of State</em> (state records) or the <em>U.S. Department of State Office of Authentications</em> (federal records such as FBI reports).</p>',
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'procedure_id' => $slugs['constancia-no-vencimiento-acta'] ?? null,
                'category_slug' => 'registro-civil',
                'question_es' => '¿Las partidas de nacimiento venezolanas vencen?',
                'question_en' => 'Do Venezuelan birth certificates expire?',
                'answer_es' => '<p>No. Conforme al <strong>Artículo 94 de la Ley Orgánica de Registro Civil</strong>, las actas de nacimiento venezolanas no tienen fecha de vencimiento. Si una autoridad estadounidense exige un respaldo reciente, puede solicitar nuestra Constancia de No Vencimiento.</p>',
                'answer_en' => '<p>No. Under <strong>Article 94 of the Organic Law of Civil Registry</strong>, Venezuelan birth certificates do not expire. If a U.S. authority asks for recent verification, you may request our Certificate of Non-Expiration.</p>',
                'is_featured' => true,
                'sort_order' => 1,
            ],

            // Poderes & Menores
            [
                'procedure_id' => $slugs['poderes-generales-especiales'] ?? null,
                'category_slug' => 'notaria-y-poderes',
                'question_es' => '¿En qué formato debo enviar el texto del poder antes de mi cita?',
                'question_en' => 'In what format should I submit the power of attorney draft before my appointment?',
                'answer_es' => '<p>Debe enviarse en formato digital editable (<strong>Word .docx u OpenDocument .odt</strong>), redactado por su abogado en Venezuela, junto con los documentos de identidad en PDF legible (máx. 15 MB).</p>',
                'answer_en' => '<p>It must be submitted in an editable digital format (<strong>Word .docx or OpenDocument .odt</strong>), drafted by your attorney in Venezuela, along with legible PDF identity documents (max 15 MB).</p>',
                'is_featured' => false,
                'sort_order' => 1,
            ],
            [
                'procedure_id' => $slugs['autorizacion-viaje-menores'] ?? null,
                'category_slug' => 'notaria-y-poderes',
                'question_es' => '¿Cuándo necesito autorización de viaje de menores (LOPNNA vs CBP)?',
                'question_en' => 'When do I need a minor travel authorization (LOPNNA vs CBP)?',
                'answer_es' => '<p>Bajo la <strong>LOPNNA</strong> es obligatoria para salir de Venezuela cuando el menor viaja solo, con un solo padre o con un tercero. Para salir de EE. UU. con un solo padre, <strong>CBP</strong> no la exige por estatuto, pero la recomienda fuertemente notarizada ante un <em>U.S. Notary Public</em>.</p>',
                'answer_en' => '<p>Under Venezuela’s <strong>LOPNNA</strong>, it is mandatory to depart Venezuela when a minor travels alone, with one parent, or with a third party. To depart the U.S. with one parent, <strong>CBP</strong> strongly recommends carrying a notarized letter signed before a <em>U.S. Notary Public</em>.</p>',
                'is_featured' => false,
                'sort_order' => 1,
            ],

            // Fe de Vida
            [
                'procedure_id' => $slugs['fe-de-vida'] ?? null,
                'category_slug' => 'constancias',
                'question_es' => '¿Puedo tramitar la Fe de Vida sin viajar a Washington, D.C.?',
                'question_en' => 'Can I obtain a Proof of Life without traveling to Washington, D.C.?',
                'answer_es' => '<p>Sí. Envíe por correo postal (USPS/FedEx/UPS) una certificación de comparecencia ante un <strong>U.S. Notary Public</strong> (emitida hace menos de 30 días), copia de su cédula o pasaporte y una guía prepagada de retorno. El trámite es gratuito.</p>',
                'answer_en' => '<p>Yes. Mail (via USPS/FedEx/UPS) a live-appearance notarization from a <strong>U.S. Notary Public</strong> (issued less than 30 days ago), copy of your ID or passport, and a prepaid return label. The service is free.</p>',
                'is_featured' => false,
                'sort_order' => 1,
            ],

            // Global FAQs
            [
                'procedure_id' => null,
                'category_slug' => 'general',
                'question_es' => '¿Qué métodos de pago se aceptan en la Sección Consular en EE. UU.?',
                'question_en' => 'Which payment methods are accepted at the U.S. Consular Section?',
                'answer_es' => '<p>Los aranceles consulares se expresan en <strong>dólares estadounidenses (USD)</strong> y se pagan mediante <strong>Money Order</strong> (USPS o banco estadounidense) o los medios electrónicos oficialmente habilitados. No se aceptan cheques personales.</p>',
                'answer_en' => '<p>Consular fees are denominated in <strong>U.S. Dollars (USD)</strong> and paid by <strong>Money Order</strong> (USPS or U.S. bank) or officially authorized electronic payment methods. Personal checks are not accepted.</p>',
                'is_featured' => true,
                'sort_order' => 10,
            ],
            [
                'procedure_id' => null,
                'category_slug' => 'emergencias',
                'question_es' => '¿Qué situaciones califican como una emergencia consular real?',
                'question_en' => 'What situations qualify as a true consular emergency?',
                'answer_es' => '<p>Únicamente riesgo vital, personas detenidas o privadas de libertad (<strong>Art. 36 Convención de Viena / 28 CFR § 50.5</strong>), accidentes graves o repatriación de restos/cenizas. Los trámites ordinarios de pasaporte o poderes <strong>no</strong> se consideran emergencias. Para peligro inmediato en EE. UU., llame primero al <strong>911</strong>.</p>',
                'answer_en' => '<p>Only life-threatening events, detentions or arrests (<strong>Vienna Convention Art. 36 / 28 CFR § 50.5</strong>), severe accidents, or repatriation of remains/ashes. Routine passport or notarial requests are <strong>not</strong> emergencies. For immediate danger in the U.S., call <strong>911</strong> first.</p>',
                'is_featured' => true,
                'sort_order' => 11,
            ],
            [
                'procedure_id' => null,
                'category_slug' => 'general',
                'question_es' => '¿Los documentos emitidos por la Embajada necesitan apostilla?',
                'question_en' => 'Do documents issued directly by the Embassy require an apostille?',
                'answer_es' => '<p>No. Conforme al <strong>Artículo 1 del Convenio de La Haya de 1961</strong>, los documentos ejecutados directamente por agentes diplomáticos o consulares están exentos del requisito ulterior de apostilla.</p>',
                'answer_en' => '<p>No. Under <strong>Article 1 of the 1961 Hague Apostille Convention</strong>, documents executed directly by diplomatic or consular agents are exempt from additional apostille certification.</p>',
                'is_featured' => false,
                'sort_order' => 12,
            ],
            [
                'procedure_id' => null,
                'category_slug' => 'general',
                'question_es' => '¿Cuál es el tamaño y formato permitido para adjuntar recaudos digitales?',
                'question_en' => 'What file format and size limit apply to digital document uploads?',
                'answer_es' => '<p>Todos los recaudos deben adjuntarse preferiblemente en <strong>PDF a color y legible, máximo 15 MB por archivo</strong>. Las fotografías tipo carnet deben estar en formato JPG o PNG con fondo blanco.</p>',
                'answer_en' => '<p>All supporting documents should preferably be uploaded as <strong>legible color PDFs, maximum 15 MB per file</strong>. Passport-style photos must be JPG or PNG on a white background.</p>',
                'is_featured' => false,
                'sort_order' => 13,
            ],
            [
                'procedure_id' => null,
                'category_slug' => 'citas',
                'question_es' => '¿En qué zona horaria se muestran las citas de la sede en Washington, D.C.?',
                'question_en' => 'Which time zone are Washington, D.C. appointment slots displayed in?',
                'answer_es' => '<p>Todas las citas se rigen por la hora oficial de Washington, D.C. (<strong>Eastern Time — ET</strong>). Nuestro calendario detecta automáticamente su zona horaria local en EE. UU. (CT, MT, PT, etc.) y le muestra ambas referencias para evitar confusiones.</p>',
                'answer_en' => '<p>All appointments follow official Washington, D.C. time (<strong>Eastern Time — ET</strong>). Our scheduler automatically detects your local U.S. time zone (CT, MT, PT, etc.) and displays both times side by side.</p>',
                'is_featured' => false,
                'sort_order' => 14,
            ],
            [
                'procedure_id' => null,
                'category_slug' => 'citas',
                'question_es' => '¿Puedo reprogramar o cancelar mi cita en línea?',
                'question_en' => 'Can I reschedule or cancel my appointment online?',
                'answer_es' => '<p>Sí. En la sección <strong>Citas → Consultar / Gestionar mi Cita</strong> ingrese su código de confirmación (<code>CITA-DC-...</code>) y su correo electrónico para reprogramar, cancelar o volver a descargar su pase QR y archivo <code>.ics</code>.</p>',
                'answer_en' => '<p>Yes. Go to <strong>Appointments → Manage My Appointment</strong>, enter your confirmation code (<code>CITA-DC-...</code>) and email address to reschedule, cancel, or re-download your QR pass and <code>.ics</code> calendar file.</p>',
                'is_featured' => false,
                'sort_order' => 15,
            ],
        ];

        foreach ($faqs as $faq) {
            Faq::updateOrCreate(
                ['question_es' => $faq['question_es']],
                array_merge($faq, ['is_active' => true])
            );
        }
    }
}
