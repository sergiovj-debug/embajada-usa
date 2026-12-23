<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Registro Consular — {{ $registration->registration_code }}</title>
    <style>
        @page { margin: 28px 34px 28px 34px; }
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 9.2px;
            color: #111827;
            line-height: 1.32;
        }
        .header-table {
            width: 100%;
            border-bottom: 2px solid #0B1B3B;
            padding-bottom: 8px;
            margin-bottom: 10px;
        }
        .header-title {
            font-size: 13px;
            font-weight: bold;
            color: #0B1B3B;
            letter-spacing: 0.4px;
            text-align: center;
        }
        .header-sub {
            font-size: 8px;
            color: #475569;
            text-align: center;
            margin-top: 2px;
        }
        .code-pill {
            font-family: DejaVu Sans Mono, monospace;
            font-size: 9px;
            font-weight: bold;
            color: #0B1B3B;
            background: #FEF3C7;
            border: 1px solid #C9A227;
            padding: 3px 6px;
            display: inline-block;
            margin-top: 4px;
        }
        .photo-box {
            width: 96px;
            height: 112px;
            border: 1.5px solid #16A34A;
            text-align: center;
            vertical-align: middle;
            font-size: 8px;
            color: #475569;
        }
        .photo-box img {
            width: 92px;
            height: 108px;
            object-fit: cover;
        }
        .field-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 6px;
        }
        .field-table td {
            padding: 3px 4px;
            vertical-align: bottom;
            border-bottom: 0.5px solid #CBD5E1;
        }
        .label {
            font-weight: bold;
            color: #0B1B3B;
            font-size: 8.3px;
        }
        .value {
            color: #111827;
            font-size: 9.2px;
        }
        .box {
            border: 1px solid #0B1B3B;
            padding: 7px 9px;
            margin-top: 8px;
        }
        .box-title {
            font-size: 9.5px;
            font-weight: bold;
            color: #0B1B3B;
            text-transform: uppercase;
            border-bottom: 1px solid #C9A227;
            padding-bottom: 3px;
            margin-bottom: 5px;
        }
        .radio {
            display: inline-block;
            width: 9px;
            height: 9px;
            border: 1.2px solid #16A34A;
            border-radius: 50%;
            margin-right: 3px;
            vertical-align: middle;
            text-align: center;
            line-height: 7px;
            font-size: 7px;
            color: #0B1B3B;
            font-weight: bold;
        }
        .radio.checked {
            background-color: #16A34A;
            color: #FFFFFF;
        }
        .footer-table {
            width: 100%;
            margin-top: 14px;
        }
        .fingerprint-circle {
            width: 78px;
            height: 78px;
            border: 1.5px solid #16A34A;
            border-radius: 50%;
            margin: 4px auto 0 auto;
            text-align: center;
            font-size: 7px;
            color: #64748B;
            padding-top: 31px;
        }
        .signature-box {
            border-bottom: 1px solid #0B1B3B;
            height: 52px;
            text-align: center;
            vertical-align: bottom;
            padding-bottom: 2px;
        }
        .signature-box img {
            max-height: 46px;
            max-width: 180px;
        }
        .meta {
            margin-top: 10px;
            font-size: 7.4px;
            color: #64748B;
            border-top: 0.5px solid #CBD5E1;
            padding-top: 5px;
        }
    </style>
</head>
<body>
    <table class="header-table">
        <tr>
            <td style="width: 105px; vertical-align: middle;">
                @if($qrDataUri)
                    <img src="{{ $qrDataUri }}" alt="QR" style="width: 72px; height: 72px;">
                @endif
            </td>
            <td style="vertical-align: middle; text-align: center;">
                <div class="header-sub">REPÚBLICA BOLIVARIANA DE VENEZUELA · EMBAJADA EN LOS ESTADOS UNIDOS DE AMÉRICA</div>
                <div class="header-title">REGISTRO CONSULAR</div>
                <div class="header-sub">SECCIÓN CONSULAR — WASHINGTON, D.C. · (DEBE COMPLETAR TODOS LOS CAMPOS)</div>
                <div class="code-pill">{{ $registration->registration_code }}</div>
            </td>
            <td class="photo-box">
                @if($photoDataUri)
                    <img src="{{ $photoDataUri }}" alt="Foto reciente">
                @else
                    Foto<br>reciente
                @endif
            </td>
        </tr>
    </table>

    <table class="field-table">
        <tr>
            <td style="width: 50%;"><span class="label">Nombre(s):</span> <span class="value">{{ $registration->first_names }}</span></td>
            <td style="width: 50%;"><span class="label">Apellido(s):</span> <span class="value">{{ $registration->last_names }}</span></td>
        </tr>
        <tr>
            <td><span class="label">Lugar y Fecha de Nacimiento:</span> <span class="value">{{ $registration->birth_place }} — {{ $registration->birth_date?->format('d/m/Y') }}</span></td>
            <td><span class="label">Edad:</span> <span class="value">{{ $registration->age }}</span> &nbsp;&nbsp; <span class="label">Estado civil:</span> <span class="value">{{ $registration->marital_status }}</span></td>
        </tr>
        <tr>
            <td><span class="label">Teléfono(s):</span> <span class="value">{{ $registration->phones }}</span></td>
            <td><span class="label">Correo electrónico:</span> <span class="value">{{ $registration->email }}</span></td>
        </tr>
        <tr>
            <td><span class="label">Cédula de Identidad N°:</span> <span class="value">{{ $registration->cedula_number ?: 'N/A' }}</span></td>
            <td><span class="label">Pasaporte N°:</span> <span class="value">{{ $registration->passport_number }}</span> &nbsp; <span class="label">País emisor:</span> <span class="value">{{ $registration->passport_issuing_country }}</span></td>
        </tr>
        <tr>
            <td><span class="label">Fecha de expedición:</span> <span class="value">{{ $registration->passport_issue_date?->format('d/m/Y') }}</span> &nbsp;&nbsp; <span class="label">Fecha de caducidad:</span> <span class="value">{{ $registration->passport_expiry_date?->format('d/m/Y') }}</span></td>
            <td>
                <span class="label">¿Es usted pensionado del IVSS?:</span>&nbsp;
                <span class="radio {{ $registration->is_ivss_pensioner ? 'checked' : '' }}">{{ $registration->is_ivss_pensioner ? 'x' : '' }}</span> SÍ &nbsp;
                <span class="radio {{ !$registration->is_ivss_pensioner ? 'checked' : '' }}">{{ !$registration->is_ivss_pensioner ? 'x' : '' }}</span> NO
            </td>
        </tr>
        <tr>
            <td colspan="2">
                <span class="label">Estatus Venezolano:</span>&nbsp;
                <span class="radio {{ $registration->venezuelan_status === 'birth' ? 'checked' : '' }}">{{ $registration->venezuelan_status === 'birth' ? 'x' : '' }}</span> VENEZOLANO POR NACIMIENTO &nbsp;&nbsp;
                <span class="radio {{ $registration->venezuelan_status === 'naturalization' ? 'checked' : '' }}">{{ $registration->venezuelan_status === 'naturalization' ? 'x' : '' }}</span> VENEZOLANO POR NATURALIZACIÓN
                @if($registration->venezuelan_status === 'naturalization')
                    &nbsp;|&nbsp; <span class="label">Fecha:</span> {{ $registration->naturalization_date?->format('d/m/Y') }} &nbsp; <span class="label">N° Gaceta:</span> {{ $registration->gaceta_number }}
                @endif
            </td>
        </tr>
        <tr>
            <td colspan="2">
                <span class="label">Estatus Migratorio:</span>&nbsp;
                <span class="radio {{ $registration->migratory_status === 'tourist' ? 'checked' : '' }}">{{ $registration->migratory_status === 'tourist' ? 'x' : '' }}</span> TURISTA &nbsp;
                <span class="radio {{ $registration->migratory_status === 'temporary_resident' ? 'checked' : '' }}">{{ $registration->migratory_status === 'temporary_resident' ? 'x' : '' }}</span> RESIDENTE TEMPORAL &nbsp;
                <span class="radio {{ $registration->migratory_status === 'permanent_resident' ? 'checked' : '' }}">{{ $registration->migratory_status === 'permanent_resident' ? 'x' : '' }}</span> RESIDENTE PERMANENTE &nbsp;
                <span class="radio {{ $registration->migratory_status === 'us_citizen_dual' ? 'checked' : '' }}">{{ $registration->migratory_status === 'us_citizen_dual' ? 'x' : '' }}</span> CIUDADANO EE. UU. (DOBLE)
            </td>
        </tr>
        <tr>
            <td><span class="label">Otra nacionalidad (si aplica):</span> <span class="value">{{ $registration->other_nationality ?: 'N/A' }}</span></td>
            <td><span class="label">Nivel Académico:</span> <span class="value">{{ $registration->academic_level }}</span></td>
        </tr>
        <tr>
            <td><span class="label">Profesión:</span> <span class="value">{{ $registration->profession }}</span></td>
            <td><span class="label">Ocupación actual:</span> <span class="value">{{ $registration->current_occupation }}</span></td>
        </tr>
        <tr>
            <td>
                <span class="label">¿Posee hijos?:</span>&nbsp;
                <span class="radio {{ $registration->has_children ? 'checked' : '' }}">{{ $registration->has_children ? 'x' : '' }}</span> SÍ &nbsp;
                <span class="radio {{ !$registration->has_children ? 'checked' : '' }}">{{ !$registration->has_children ? 'x' : '' }}</span> NO
                @if($registration->has_children)
                    &nbsp;|&nbsp; <span class="label">Hembras:</span> {{ $registration->daughters_count }} &nbsp; <span class="label">Varones:</span> {{ $registration->sons_count }}
                @endif
            </td>
            <td><span class="label">Empresa o Institución:</span> <span class="value">{{ $registration->workplace ?: 'N/A' }}</span></td>
        </tr>
        <tr>
            <td>
                <span class="label">Forma del rostro:</span>&nbsp;
                <span class="radio {{ $registration->face_shape === 'oval' ? 'checked' : '' }}">{{ $registration->face_shape === 'oval' ? 'x' : '' }}</span> Ovalado &nbsp;
                <span class="radio {{ $registration->face_shape === 'round' ? 'checked' : '' }}">{{ $registration->face_shape === 'round' ? 'x' : '' }}</span> Redondo &nbsp;
                <span class="radio {{ $registration->face_shape === 'square' ? 'checked' : '' }}">{{ $registration->face_shape === 'square' ? 'x' : '' }}</span> Cuadrado
            </td>
            <td><span class="label">Color de cabello:</span> <span class="value">{{ $registration->hair_color }}</span> &nbsp;&nbsp; <span class="label">Color de ojos:</span> <span class="value">{{ $registration->eye_color }}</span></td>
        </tr>
        <tr>
            <td colspan="2"><span class="label">Señas particulares:</span> <span class="value">{{ $registration->distinguishing_marks ?: 'Ninguna' }}</span></td>
        </tr>
    </table>

    <div class="box">
        <div class="box-title">Dirección en los Estados Unidos de América</div>
        <table class="field-table" style="margin-bottom: 0;">
            <tr>
                <td style="width: 30%;"><span class="label">Fecha ingreso:</span> {{ $registration->us_entry_date?->format('d/m/Y') }}</td>
                <td style="width: 35%;"><span class="label">Estado / Región:</span> {{ $registration->us_state }}{{ $registration->us_region ? ' — '.$registration->us_region : '' }}</td>
                <td style="width: 35%;"><span class="label">Ciudad:</span> {{ $registration->us_city }}</td>
            </tr>
            <tr>
                <td colspan="2"><span class="label">Dirección:</span> {{ $registration->us_address }}</td>
                <td><span class="label">Cód. Postal (ZIP):</span> {{ $registration->us_zip_code }}</td>
            </tr>
            <tr>
                <td><span class="label">Teléfono fijo:</span> {{ $registration->us_landline ?: 'N/A' }}</td>
                <td colspan="2"><span class="label">Móvil:</span> {{ $registration->us_mobile }}</td>
            </tr>
            <tr>
                <td colspan="2"><span class="label">En caso de emergencia, llamar a:</span> {{ $registration->us_emergency_name }}</td>
                <td><span class="label">Vínculo:</span> {{ $registration->us_emergency_relationship }}</td>
            </tr>
            <tr>
                <td><span class="label">C.I. / ID:</span> {{ $registration->us_emergency_id ?: 'N/A' }}</td>
                <td><span class="label">Tel. fijo:</span> {{ $registration->us_emergency_landline ?: 'N/A' }}</td>
                <td><span class="label">Móvil:</span> {{ $registration->us_emergency_mobile }}</td>
            </tr>
        </table>
    </div>

    <div class="box">
        <div class="box-title">Dirección en Venezuela</div>
        <table class="field-table" style="margin-bottom: 0;">
            <tr>
                <td style="width: 50%;"><span class="label">Estado:</span> {{ $registration->ve_state }}</td>
                <td style="width: 50%;"><span class="label">Ciudad:</span> {{ $registration->ve_city }}</td>
            </tr>
            <tr>
                <td><span class="label">Dirección:</span> {{ $registration->ve_address }}</td>
                <td><span class="label">Cód. Postal:</span> {{ $registration->ve_zip_code ?: 'N/A' }}</td>
            </tr>
            <tr>
                <td><span class="label">Teléfono fijo:</span> {{ $registration->ve_landline ?: 'N/A' }}</td>
                <td><span class="label">Móvil:</span> {{ $registration->ve_mobile }}</td>
            </tr>
            <tr>
                <td><span class="label">En caso de emergencia, llamar a:</span> {{ $registration->ve_emergency_name }}</td>
                <td><span class="label">Vínculo:</span> {{ $registration->ve_emergency_relationship }}</td>
            </tr>
            <tr>
                <td><span class="label">C.I.:</span> {{ $registration->ve_emergency_id ?: 'N/A' }} &nbsp;&nbsp; <span class="label">Tel. fijo:</span> {{ $registration->ve_emergency_landline ?: 'N/A' }}</td>
                <td><span class="label">Móvil:</span> {{ $registration->ve_emergency_mobile }}</td>
            </tr>
        </table>
    </div>

    @if($registration->documents->count() > 0)
        <div class="box" style="margin-top: 8px; padding: 5px 9px;">
            <div class="box-title" style="font-size: 8.5px;">Recaudos Digitales Consignados ({{ $registration->documents->count() }})</div>
            <div style="font-size: 8px; color: #334155;">
                @foreach($registration->documents as $doc)
                    • <strong>{{ str_replace('_', ' ', strtoupper($doc->requirement_type)) }}</strong>: {{ $doc->original_filename }} &nbsp;
                @endforeach
            </div>
        </div>
    @endif

    <table class="footer-table">
        <tr>
            <td style="width: 32%; vertical-align: bottom; padding-bottom: 10px;">
                <span class="label">Fecha:</span> {{ $registration->registered_at?->format('d / m / Y') }}<br>
                @php
                    $statusEs = ['pending' => 'PENDIENTE', 'verified' => 'VERIFICADO', 'needs_correction' => 'REQUIERE CORRECCIÓN', 'archived' => 'ARCHIVADO'][$registration->status] ?? strtoupper($registration->status);
                @endphp
                <span style="font-size: 7.5px; color: #64748B;">Estatus: {{ $statusEs }}</span>
            </td>
            <td style="width: 42%; vertical-align: bottom; text-align: center; padding: 0 18px 8px 18px;">
                <div class="signature-box">
                    @if($registration->signature_data)
                        <img src="{{ $registration->signature_data }}" alt="Firma">
                    @endif
                </div>
                <div class="label" style="margin-top: 3px;">Firma del Interesado(a)</div>
            </td>
            <td style="width: 26%; text-align: center; vertical-align: top;">
                <div class="label">Huella dactilar</div>
                <div class="fingerprint-circle">Pulgar derecho<br>(presencial)</div>
            </td>
        </tr>
    </table>

    <div class="meta">
        Documento oficial generado por el Portal Consular Digital — Embajada de la República Bolivariana de Venezuela en Estados Unidos (1099 30th Street, NW, Washington, D.C. 20007).
        Los datos suministrados son de carácter confidencial y se protegen conforme a la Ley Orgánica del Servicio Consular y la normativa internacional vigente.
    </div>
</body>
</html>
