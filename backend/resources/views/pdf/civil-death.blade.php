<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Planilla de Registro de Defunción · {{ $application->application_code }}</title>
<style>
  @page { margin: 14mm 14mm 14mm 14mm; }
  body { font-family: DejaVu Sans, sans-serif; font-size: 9px; color: #0F172A; line-height: 1.35; }
  .header { border-bottom: 2px solid #0B1B3B; padding-bottom: 8px; margin-bottom: 10px; }
  .title { font-size: 13px; font-weight: bold; color: #0B1B3B; margin: 2px 0; }
  .subtitle { font-size: 8.5px; color: #475569; text-transform: uppercase; }
  .code-badge { font-family: monospace; font-size: 10px; font-weight: bold; color: #8E6C0B; }
  .sec-title { background: #0B1B3B; color: #FFFFFF; font-weight: bold; font-size: 9.5px; padding: 4px 8px; margin: 9px 0 4px; text-transform: uppercase; }
  .grid { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
  .grid td, .grid th { border: 1px solid #CBD5E1; padding: 3.5px 6px; vertical-align: top; text-align: left; }
  .grid th { background: #F1F5F9; font-size: 7.5px; text-transform: uppercase; color: #334155; }
  .lbl { font-size: 7.5px; color: #475569; text-transform: uppercase; display: block; font-weight: bold; }
  .val { font-size: 9px; color: #0F172A; }
  .sig-box { border: 1px solid #94A3B8; height: 54px; text-align: center; padding: 4px; }
  .footer { margin-top: 10px; font-size: 7.5px; color: #64748B; text-align: center; border-top: 1px solid #E2E8F0; padding-top: 5px; }
</style>
</head>
<body>
@php $d = $data; $descendants = $d['descendants'] ?? []; @endphp

<div class="header">
  <table style="width:100%; border-collapse:collapse;">
    <tr>
      <td style="width:82%;">
        <div class="subtitle">República Bolivariana de Venezuela · Ministerio del Poder Popular para Relaciones Exteriores</div>
        <div class="subtitle">Embajada de la República Bolivariana de Venezuela en los Estados Unidos de América · Washington, D.C.</div>
        <div class="title">PLANILLA DE SOLICITUD DE REGISTRO DE DEFUNCIÓN</div>
        <div class="code-badge">Código Digital: {{ $application->application_code }} · Fecha: {{ $application->submitted_at?->toDateString() }}</div>
      </td>
      <td style="width:18%; text-align:right;">
        <img src="{{ $qrDataUri }}" style="width:62px; height:62px;" alt="QR">
      </td>
    </tr>
  </table>
</div>

<div class="sec-title">A.- Datos del Fallecido(a)</div>
<table class="grid">
  <tr>
    <td style="width:50%;"><span class="lbl">Nombres</span><span class="val">{{ $d['deceased_first_names'] ?? '' }}</span></td>
    <td style="width:50%;"><span class="lbl">Apellidos</span><span class="val">{{ $d['deceased_last_names'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Fecha de nacimiento / Edad</span><span class="val">{{ $d['deceased_birth_date'] ?? '' }} ({{ $d['deceased_age'] ?? '' }} años)</span></td>
    <td><span class="lbl">Lugar de nacimiento / Estado / País</span><span class="val">{{ $d['deceased_birth_place'] ?? '' }}, {{ $d['deceased_birth_state'] ?? '' }}, {{ $d['deceased_birth_country'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Documento de identidad (Pasaporte / Cédula)</span><span class="val">{{ $d['deceased_id_number'] ?? '' }}</span></td>
    <td><span class="lbl">Sexo / Estado Civil / Profesión</span><span class="val">{{ $d['deceased_sex'] ?? '' }} · {{ $d['deceased_marital_status'] ?? '' }} · {{ $d['deceased_profession'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="2"><span class="lbl">Residencia del fallecido(a) en el exterior</span><span class="val">{{ $d['deceased_foreign_residence'] ?? '' }}</span></td>
  </tr>
</table>

<div class="sec-title">B.- Datos de la Defunción</div>
<table class="grid">
  <tr>
    <td style="width:25%;"><span class="lbl">Fecha de la Defunción</span><span class="val">{{ $d['death_date'] ?? '' }}</span></td>
    <td style="width:25%;"><span class="lbl">Hora de Defunción</span><span class="val">{{ $d['death_time'] ?? '' }}</span></td>
    <td style="width:50%;"><span class="lbl">Lugar / Estado / País de Defunción</span><span class="val">{{ $d['death_place'] ?? '' }}, {{ $d['death_state'] ?? '' }}, {{ $d['death_country'] ?? 'Estados Unidos' }}</span></td>
  </tr>
  <tr>
    <td colspan="3"><span class="lbl">Causas del fallecimiento</span><span class="val">{{ $d['death_causes'] ?? '' }}</span></td>
  </tr>
</table>

<div class="sec-title">C.- Datos del Acta Local de Defunción</div>
<table class="grid">
  <tr>
    <td style="width:33%;"><span class="lbl">N° del Acta</span><span class="val">{{ $d['local_cert_number'] ?? '' }}</span></td>
    <td style="width:33%;"><span class="lbl">Fecha del Acta</span><span class="val">{{ $d['local_cert_date'] ?? '' }}</span></td>
    <td style="width:34%;"><span class="lbl">Autoridad que certifica la defunción</span><span class="val">{{ $d['local_cert_authority'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Tipo / País Apostilla o Legalización</span><span class="val">{{ $d['apostille_type'] ?? 'Apostilla' }} · {{ $d['apostille_country'] ?? '' }}</span></td>
    <td><span class="lbl">Firmado por / Carácter</span><span class="val">{{ $d['apostille_signed_by'] ?? '' }} ({{ $d['apostille_role'] ?? '' }})</span></td>
    <td><span class="lbl">N° Apostilla / Fecha</span><span class="val">{{ $d['apostille_number'] ?? '' }} · {{ $d['apostille_date'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="3"><span class="lbl">Datos del Traductor(a) Público</span><span class="val">{{ $d['translator_info'] ?? 'N/A' }}</span></td>
  </tr>
</table>

<div class="sec-title">D.- Datos del Último Domicilio del Fallecido en Venezuela</div>
<table class="grid">
  <tr>
    <td style="width:40%;"><span class="lbl">Residencia</span><span class="val">{{ $d['ve_last_residence'] ?? '' }}</span></td>
    <td style="width:20%;"><span class="lbl">Parroquia</span><span class="val">{{ $d['ve_last_parish'] ?? '' }}</span></td>
    <td style="width:20%;"><span class="lbl">Municipio</span><span class="val">{{ $d['ve_last_municipality'] ?? '' }}</span></td>
    <td style="width:20%;"><span class="lbl">Estado</span><span class="val">{{ $d['ve_last_state'] ?? '' }}</span></td>
  </tr>
</table>

<div class="sec-title">E.- Datos Familiares (Cónyuge, Ascendientes y Descendientes)</div>
<table class="grid">
  <tr>
    <td style="width:35%;"><span class="lbl">Cónyuge / Pareja estable · Nombres y Apellidos</span><span class="val">{{ $d['spouse_first_names'] ?? '' }} {{ $d['spouse_last_names'] ?? '' }}</span></td>
    <td style="width:15%;"><span class="lbl">¿Vive?</span><span class="val">{{ $d['spouse_alive'] ?? 'N/A' }}</span></td>
    <td style="width:25%;"><span class="lbl">Documento / Nacionalidad</span><span class="val">{{ $d['spouse_id_number'] ?? '' }} · {{ $d['spouse_nationality'] ?? '' }}</span></td>
    <td style="width:25%;"><span class="lbl">Profesión / Residencia</span><span class="val">{{ $d['spouse_profession'] ?? '' }} · {{ $d['spouse_residence'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Madre · Nombres y Apellidos</span><span class="val">{{ $d['mother_first_names'] ?? '' }} {{ $d['mother_last_names'] ?? '' }}</span></td>
    <td><span class="lbl">¿Vive?</span><span class="val">{{ $d['mother_alive'] ?? '' }}</span></td>
    <td><span class="lbl">Documento / Nacionalidad</span><span class="val">{{ $d['mother_id_number'] ?? '' }} · {{ $d['mother_nationality'] ?? '' }}</span></td>
    <td><span class="lbl">Profesión</span><span class="val">{{ $d['mother_profession'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Padre · Nombres y Apellidos</span><span class="val">{{ $d['father_first_names'] ?? '' }} {{ $d['father_last_names'] ?? '' }}</span></td>
    <td><span class="lbl">¿Vive?</span><span class="val">{{ $d['father_alive'] ?? '' }}</span></td>
    <td><span class="lbl">Documento / Nacionalidad</span><span class="val">{{ $d['father_id_number'] ?? '' }} · {{ $d['father_nationality'] ?? '' }}</span></td>
    <td><span class="lbl">Profesión</span><span class="val">{{ $d['father_profession'] ?? '' }}</span></td>
  </tr>
</table>

@if(count($descendants) > 0)
<table class="grid">
  <tr>
    <th style="width:45%;">Descendiente (Nombres y Apellidos)</th>
    <th style="width:25%;">Documento de Identidad</th>
    <th style="width:15%;">Edad</th>
    <th style="width:15%;">¿Vive?</th>
  </tr>
  @foreach($descendants as $desc)
  <tr>
    <td>{{ $desc['full_name'] ?? '' }}</td>
    <td>{{ $desc['id_number'] ?? '' }}</td>
    <td>{{ $desc['age'] ?? '' }}</td>
    <td>{{ $desc['alive'] ?? 'Sí' }}</td>
  </tr>
  @endforeach
</table>
@endif

<div class="sec-title">F.- Datos de la Persona que Declara la Defunción</div>
<table class="grid">
  <tr>
    <td style="width:35%;"><span class="lbl">Nombres y Apellidos</span><span class="val">{{ $d['declarant_first_names'] ?? '' }} {{ $d['declarant_last_names'] ?? '' }}</span></td>
    <td style="width:25%;"><span class="lbl">Carácter con que actúa</span><span class="val">{{ $d['declarant_role'] ?? '' }}</span></td>
    <td style="width:20%;"><span class="lbl">Documento / Edad</span><span class="val">{{ $d['declarant_id_number'] ?? '' }} ({{ $d['declarant_age'] ?? '' }})</span></td>
    <td style="width:20%;"><span class="lbl">Nacionalidad / Profesión</span><span class="val">{{ $d['declarant_nationality'] ?? '' }} · {{ $d['declarant_profession'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="4"><span class="lbl">Dirección del Declarante</span><span class="val">{{ $d['declarant_address'] ?? '' }}</span></td>
  </tr>
</table>

<table class="grid" style="margin-top: 8px;">
  <tr>
    <td style="width:55%;" class="sig-box">
      <span class="lbl">Firma del Solicitante / Declarante</span>
      @if($application->signature_data)
        <img src="{{ $application->signature_data }}" style="max-height: 38px; margin-top: 3px;" alt="Firma">
      @endif
    </td>
    <td style="width:45%;" class="sig-box">
      <span class="lbl">Uso Exclusivo de la Sección Consular (Sello y Firma)</span>
    </td>
  </tr>
</table>

<div class="footer">
  Trámite exento de arancel consular · Envío postal: Embajada de la República Bolivariana de Venezuela, 1099 30th St NW, Washington, DC 20007, EE. UU.
</div>
</body>
</html>
