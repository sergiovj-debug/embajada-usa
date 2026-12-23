<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Planilla de Registro de Nacimiento · {{ $application->application_code }}</title>
<style>
  @page { margin: 14mm 14mm 14mm 14mm; }
  body { font-family: DejaVu Sans, sans-serif; font-size: 9px; color: #0F172A; line-height: 1.35; }
  .header { border-bottom: 2px solid #0B1B3B; padding-bottom: 8px; margin-bottom: 10px; }
  .header-table { width: 100%; border-collapse: collapse; }
  .title { font-size: 13px; font-weight: bold; color: #0B1B3B; margin: 2px 0; }
  .subtitle { font-size: 8.5px; color: #475569; text-transform: uppercase; letter-spacing: 0.6px; }
  .code-badge { font-family: monospace; font-size: 10px; font-weight: bold; color: #8E6C0B; }
  .sec-title { background: #0B1B3B; color: #FFFFFF; font-weight: bold; font-size: 9.5px; padding: 4px 8px; margin: 9px 0 4px; text-transform: uppercase; }
  .grid { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
  .grid td { border: 1px solid #CBD5E1; padding: 3.5px 6px; vertical-align: top; }
  .lbl { font-size: 7.5px; color: #475569; text-transform: uppercase; display: block; font-weight: bold; }
  .val { font-size: 9px; color: #0F172A; font-weight: normal; }
  .sig-box { border: 1px solid #94A3B8; height: 54px; text-align: center; padding: 4px; }
  .footer { margin-top: 10px; font-size: 7.5px; color: #64748B; text-align: center; border-top: 1px solid #E2E8F0; padding-top: 5px; }
</style>
</head>
<body>
@php $d = $data; @endphp

<div class="header">
  <table class="header-table">
    <tr>
      <td style="width: 82%;">
        <div class="subtitle">República Bolivariana de Venezuela · Ministerio del Poder Popular para Relaciones Exteriores</div>
        <div class="subtitle">Embajada de la República Bolivariana de Venezuela en los Estados Unidos de América · Washington, D.C.</div>
        <div class="title">PLANILLA DE SOLICITUD DE REGISTRO DE NACIMIENTO</div>
        <div class="code-badge">Código Digital: {{ $application->application_code }} · Fecha: {{ $application->submitted_at?->toDateString() }}</div>
      </td>
      <td style="width: 18%; text-align: right;">
        <img src="{{ $qrDataUri }}" style="width: 62px; height: 62px;" alt="QR">
      </td>
    </tr>
  </table>
</div>

<div class="sec-title">B.- Datos del Presentado o Presentada (Menor de 18 años)</div>
<table class="grid">
  <tr>
    <td style="width: 50%;"><span class="lbl">Nombres</span><span class="val">{{ $d['child_first_names'] ?? '' }}</span></td>
    <td style="width: 50%;"><span class="lbl">Apellidos</span><span class="val">{{ $d['child_last_names'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Fecha de nacimiento</span><span class="val">{{ $d['child_birth_date'] ?? '' }}</span></td>
    <td><span class="lbl">Sexo / Hora de nacimiento</span><span class="val">{{ $d['child_sex'] ?? '' }} · {{ $d['child_birth_time'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Lugar de nacimiento</span><span class="val">{{ $d['child_birth_place'] ?? '' }}</span></td>
    <td><span class="lbl">País</span><span class="val">{{ $d['child_birth_country'] ?? 'Estados Unidos' }}</span></td>
  </tr>
</table>

<div class="sec-title">C.- Datos del Acta Local o Certificado Local de Nacimiento</div>
<table class="grid">
  <tr>
    <td style="width: 34%;"><span class="lbl">N° del Acta o Certificado</span><span class="val">{{ $d['local_cert_number'] ?? '' }}</span></td>
    <td style="width: 33%;"><span class="lbl">Fecha del Acta</span><span class="val">{{ $d['local_cert_date'] ?? '' }}</span></td>
    <td style="width: 33%;"><span class="lbl">Autoridad que expide el acta</span><span class="val">{{ $d['local_cert_authority'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Tipo / País de Apostilla o Legalización</span><span class="val">{{ $d['apostille_type'] ?? 'Apostilla' }} · {{ $d['apostille_country'] ?? '' }}</span></td>
    <td><span class="lbl">Firmado por / Carácter</span><span class="val">{{ $d['apostille_signed_by'] ?? '' }} ({{ $d['apostille_role'] ?? '' }})</span></td>
    <td><span class="lbl">N° Apostilla / Fecha</span><span class="val">{{ $d['apostille_number'] ?? '' }} · {{ $d['apostille_date'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="3"><span class="lbl">Datos del Traductor(a) Público</span><span class="val">{{ $d['translator_info'] ?? 'N/A' }}</span></td>
  </tr>
</table>

<div class="sec-title">D.- Hijo o Hija de (Datos de la Madre)</div>
<table class="grid">
  <tr>
    <td style="width: 40%;"><span class="lbl">Nombres y Apellidos</span><span class="val">{{ $d['mother_first_names'] ?? '' }} {{ $d['mother_last_names'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Declarante / ¿Vive?</span><span class="val">{{ !empty($d['mother_is_declarant']) ? 'Sí' : 'No' }} / {{ $d['mother_alive'] ?? 'Sí' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Documento / Pasaporte</span><span class="val">{{ $d['mother_id_number'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Edad</span><span class="val">{{ $d['mother_age'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Nacionalidad (Originaria / Adquirida)</span><span class="val">{{ $d['mother_nationality'] ?? '' }} ({{ $d['mother_nationality_type'] ?? '' }})</span></td>
    <td><span class="lbl">Profesión u Ocupación</span><span class="val">{{ $d['mother_profession'] ?? '' }}</span></td>
    <td><span class="lbl">Teléfono</span><span class="val">{{ $d['mother_phone'] ?? '' }}</span></td>
    <td><span class="lbl">Correo electrónico</span><span class="val">{{ $d['mother_email'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="4"><span class="lbl">Residencia actual</span><span class="val">{{ $d['mother_residence'] ?? '' }}</span></td>
  </tr>
</table>

<div class="sec-title">E.- Hijo o Hija de (Datos del Padre)</div>
<table class="grid">
  <tr>
    <td style="width: 40%;"><span class="lbl">Nombres y Apellidos</span><span class="val">{{ $d['father_first_names'] ?? '' }} {{ $d['father_last_names'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Declarante / ¿Vive?</span><span class="val">{{ !empty($d['father_is_declarant']) ? 'Sí' : 'No' }} / {{ $d['father_alive'] ?? 'Sí' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Documento / Pasaporte</span><span class="val">{{ $d['father_id_number'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Edad</span><span class="val">{{ $d['father_age'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Nacionalidad (Originaria / Adquirida)</span><span class="val">{{ $d['father_nationality'] ?? '' }} ({{ $d['father_nationality_type'] ?? '' }})</span></td>
    <td><span class="lbl">Profesión u Ocupación</span><span class="val">{{ $d['father_profession'] ?? '' }}</span></td>
    <td><span class="lbl">Teléfono</span><span class="val">{{ $d['father_phone'] ?? '' }}</span></td>
    <td><span class="lbl">Correo electrónico</span><span class="val">{{ $d['father_email'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="4"><span class="lbl">Residencia actual</span><span class="val">{{ $d['father_residence'] ?? '' }}</span></td>
  </tr>
</table>

<div class="sec-title">F.- Datos del Último Domicilio de los Padres en Venezuela</div>
<table class="grid">
  <tr>
    <td style="width: 40%;"><span class="lbl">Residencia</span><span class="val">{{ $d['ve_last_residence'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Parroquia</span><span class="val">{{ $d['ve_last_parish'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Municipio</span><span class="val">{{ $d['ve_last_municipality'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Estado</span><span class="val">{{ $d['ve_last_state'] ?? '' }}</span></td>
  </tr>
</table>

@if(!empty($d['declarant_first_names']))
<div class="sec-title">G.- Datos del Declarante (Distinto a Madre o Padre)</div>
<table class="grid">
  <tr>
    <td style="width: 35%;"><span class="lbl">Nombres y Apellidos</span><span class="val">{{ $d['declarant_first_names'] ?? '' }} {{ $d['declarant_last_names'] ?? '' }}</span></td>
    <td style="width: 25%;"><span class="lbl">Carácter con que actúa</span><span class="val">{{ $d['declarant_role'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Documento / Edad</span><span class="val">{{ $d['declarant_id_number'] ?? '' }} ({{ $d['declarant_age'] ?? '' }})</span></td>
    <td style="width: 20%;"><span class="lbl">Nacionalidad / Profesión</span><span class="val">{{ $d['declarant_nationality'] ?? '' }} · {{ $d['declarant_profession'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="2"><span class="lbl">Residencia</span><span class="val">{{ $d['declarant_residence'] ?? '' }}</span></td>
    <td><span class="lbl">Teléfono</span><span class="val">{{ $d['declarant_phone'] ?? '' }}</span></td>
    <td><span class="lbl">Correo</span><span class="val">{{ $d['declarant_email'] ?? '' }}</span></td>
  </tr>
</table>
@endif

<div class="sec-title">H.- Datos de los Testigos (2 Testigos Mayores de Edad, No Familiares hasta 3.er Grado)</div>
<table class="grid">
  <tr>
    <td style="width: 35%;"><span class="lbl">Primer Testigo · Nombres y Apellidos</span><span class="val">{{ $d['witness1_first_names'] ?? '' }} {{ $d['witness1_last_names'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Documento / Edad</span><span class="val">{{ $d['witness1_id_number'] ?? '' }} ({{ $d['witness1_age'] ?? '' }})</span></td>
    <td style="width: 20%;"><span class="lbl">Nacionalidad / Profesión</span><span class="val">{{ $d['witness1_nationality'] ?? '' }} · {{ $d['witness1_profession'] ?? '' }}</span></td>
    <td style="width: 25%;"><span class="lbl">Residencia</span><span class="val">{{ $d['witness1_residence'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Segundo Testigo · Nombres y Apellidos</span><span class="val">{{ $d['witness2_first_names'] ?? '' }} {{ $d['witness2_last_names'] ?? '' }}</span></td>
    <td><span class="lbl">Documento / Edad</span><span class="val">{{ $d['witness2_id_number'] ?? '' }} ({{ $d['witness2_age'] ?? '' }})</span></td>
    <td><span class="lbl">Nacionalidad / Profesión</span><span class="val">{{ $d['witness2_nationality'] ?? '' }} · {{ $d['witness2_profession'] ?? '' }}</span></td>
    <td><span class="lbl">Residencia</span><span class="val">{{ $d['witness2_residence'] ?? '' }}</span></td>
  </tr>
</table>

@if(!empty($d['mandatary_first_names']))
<div class="sec-title">I.- Datos del Mandatario / Apoderado Especial</div>
<table class="grid">
  <tr>
    <td style="width: 35%;"><span class="lbl">Nombres y Apellidos</span><span class="val">{{ $d['mandatary_first_names'] ?? '' }} {{ $d['mandatary_last_names'] ?? '' }}</span></td>
    <td style="width: 25%;"><span class="lbl">Documento / Edad / Nacionalidad</span><span class="val">{{ $d['mandatary_id_number'] ?? '' }} · {{ $d['mandatary_age'] ?? '' }} · {{ $d['mandatary_nationality'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">Profesión</span><span class="val">{{ $d['mandatary_profession'] ?? '' }}</span></td>
    <td style="width: 20%;"><span class="lbl">N° Poder / Fecha</span><span class="val">{{ $d['mandatary_poa_number'] ?? '' }} · {{ $d['mandatary_poa_date'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="4"><span class="lbl">Autoridad pública que registró el poder</span><span class="val">{{ $d['mandatary_poa_authority'] ?? '' }}</span></td>
  </tr>
</table>
@endif

<table class="grid" style="margin-top: 8px;">
  <tr>
    <td style="width: 55%;" class="sig-box">
      <span class="lbl">Firma del Solicitante</span>
      @if($application->signature_data)
        <img src="{{ $application->signature_data }}" style="max-height: 38px; margin-top: 3px;" alt="Firma">
      @endif
    </td>
    <td style="width: 45%;" class="sig-box">
      <span class="lbl">Uso Exclusivo de la Sección Consular (Sello y Firma)</span>
    </td>
  </tr>
</table>

<div class="footer">
  Envío postal: Embajada de la República Bolivariana de Venezuela, 1099 30th St NW, Washington, DC 20007, EE. UU. · Trámite exento de derechos consulares.
</div>
</body>
</html>
