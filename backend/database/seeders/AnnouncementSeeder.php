<?php

namespace Database\Seeders;

use App\Models\Announcement;
use Illuminate\Database\Seeder;

class AnnouncementSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            [
                'title_es' => 'Registro Consular Único (RCU) Digital Habilitado',
                'title_en' => 'Digital Single Consular Registration (RCU) Now Available',
                'body_es' => 'Complete su Registro Consular en línea antes de agendar cualquier cita presencial en nuestra sede central de Washington, D.C. El trámite es totalmente gratuito y genera su planilla oficial en PDF con código QR.',
                'body_en' => 'Complete your Consular Registration online before scheduling any in-person appointment at our Washington, D.C. headquarters. The process is completely free and generates your official PDF form with a QR code.',
                'type' => 'info',
                'link_url' => '/registro-consular',
                'link_label_es' => 'Iniciar Registro Consular',
                'link_label_en' => 'Start Consular Registration',
                'is_active' => true,
                'priority' => 10,
            ],
            [
                'title_es' => 'Apostillas y Antecedentes Penales: Trámite 100% en línea',
                'title_en' => 'Apostilles & Criminal Records: 100% Online Procedure',
                'body_es' => 'La Sección Consular no emite apostillas ni certificados de antecedentes penales presenciales. Conozca cómo gestionar documentos venezolanos vía SAREN/SLAE/MPPRIJP y documentos estadounidenses ante su Secretary of State o el U.S. Department of State.',
                'body_en' => 'The Consular Section does not issue in-person apostilles or criminal record certificates. Learn how to process Venezuelan documents via SAREN/SLAE/MPPRIJP and U.S. documents through your Secretary of State or the U.S. Department of State.',
                'type' => 'warning',
                'link_url' => '/tramites/apostilla-y-antecedentes-externos',
                'link_label_es' => 'Ver guía oficial',
                'link_label_en' => 'View official guide',
                'is_active' => true,
                'priority' => 8,
            ],
        ];

        foreach ($items as $item) {
            Announcement::updateOrCreate(
                ['title_es' => $item['title_es']],
                $item
            );
        }
    }
}
