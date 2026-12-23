<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Planilla de Registro de Matrimonio · {{ $application->application_code }}</title>
<style>
  @page { margin: 14mm 14mm 14mm 14mm; }
  body { font-family: DejaVu Sans, sans-serif; font-size: 9px; color: #0F172A; line-height: 1.35; }
  .header { border-bottom: 2px solid #0B1B3B; padding-bottom: 8px; margin-bottom: 10px; }
  .title { font-size: 13px; font-weight: bold; color: #0B1B3B; margin: 2px 0; }
  .subtitle { font-size: 8.5px; color: #475569; text-transform: uppercase; }
  .code-badge { font-family: monospace; font-size: 10px; font-weight: bold; color: #8E6C0B; }
  .sec-title { background: #0B1B3B; color: #FFFFFF; font-weight: bold; font-size: 9.5px; padding: 4px 8px; margin: 10px 0 4px; text-transform: uppercase; }
  .grid { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
  .grid td { border: 1px solid #CBD5E1; padding: 4px 6px; vertical-align: top; }
  .lbl { font-size: 7.5px; color: #475569; text-transform: uppercase; display: block; font-weight: bold; }
  .val { font-size: 9px; color: #0F172A; }
  .sig-box { border: 1px solid #94A3B8; height: 56px; text-align: center; padding: 4px; }
  .footer { margin-top: 12px; font-size: 7.5px; color: #64748B; text-align: center; border-top: 1px solid #E2E8F0; padding-top: 5px; }
</style>
</head>
<body>
@php $d = $data; @endphp

<div class="header">
  <table style="width:100%; border-collapse:collapse;">
    <tr>
      <td style="width:82%;">
        <div class="subtitle">República Bolivariana de Venezuela · Ministerio del Poder Popular para Relaciones Exteriores</div>
        <div class="subtitle">Embajada de la República Bolivariana de Venezuela en los Estados Unidos de América · Washington, D.C.</div>
        <div class="title">PLANILLA DE EXTRACTO / REGISTRO DE MATRIMONIO</div>
        <div class="code-badge">Código Digital: {{ $application->application_code }} · Fecha: {{ $application->submitted_at?->toDateString() }}</div>
      </td>
      <td style="width:18%; text-align:right;">
        <img src="{{ $qrDataUri }}" style="width:62px; height:62px;" alt="QR">
      </td>
    </tr>
  </table>
</div>

<div class="sec-title">Datos del Cónyuge (1)</div>
<table class="grid">
  <tr>
    <td style="width:50%;"><span class="lbl">Nombres</span><span class="val">{{ $d['spouse1_first_names'] ?? '' }}</span></td>
    <td style="width:50%;"><span class="lbl">Apellidos</span><span class="val">{{ $d['spouse1_last_names'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Fecha de nacimiento / Edad</span><span class="val">{{ $d['spouse1_birth_date'] ?? '' }} ({{ $d['spouse1_age'] ?? '' }} años)</span></td>
    <td><span class="lbl">Documento de identidad (Pasaporte / Extranjero)</span><span class="val">{{ $d['spouse1_id_number'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Lugar de nacimiento / Estado / País</span><span class="val">{{ $d['spouse1_birth_place'] ?? '' }}, {{ $d['spouse1_birth_state'] ?? '' }}, {{ $d['spouse1_birth_country'] ?? '' }}</span></td>
    <td><span class="lbl">Profesión u ocupación / Estado civil anterior</span><span class="val">{{ $d['spouse1_profession'] ?? '' }} · {{ $d['spouse1_marital_status'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Nacionalidad (Originaria / Adquirida)</span><span class="val">{{ $d['spouse1_nationality'] ?? '' }} ({{ $d['spouse1_nationality_type'] ?? '' }})</span></td>
    <td><span class="lbl">Residencia actual</span><span class="val">{{ $d['spouse1_residence'] ?? '' }}</span></td>
  </tr>
</table>

<div class="sec-title">Datos de la Cónyuge (2)</div>
<table class="grid">
  <tr>
    <td style="width:50%;"><span class="lbl">Nombres</span><span class="val">{{ $d['spouse2_first_names'] ?? '' }}</span></td>
    <td style="width:50%;"><span class="lbl">Apellidos</span><span class="val">{{ $d['spouse2_last_names'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Fecha de nacimiento / Edad</span><span class="val">{{ $d['spouse2_birth_date'] ?? '' }} ({{ $d['spouse2_age'] ?? '' }} años)</span></td>
    <td><span class="lbl">Documento de identidad (Pasaporte / Extranjero)</span><span class="val">{{ $d['spouse2_id_number'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Lugar de nacimiento / Estado / País</span><span class="val">{{ $d['spouse2_birth_place'] ?? '' }}, {{ $d['spouse2_birth_state'] ?? '' }}, {{ $d['spouse2_birth_country'] ?? '' }}</span></td>
    <td><span class="lbl">Profesión u ocupación / Estado civil anterior</span><span class="val">{{ $d['spouse2_profession'] ?? '' }} · {{ $d['spouse2_marital_status'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">Nacionalidad (Originaria / Adquirida)</span><span class="val">{{ $d['spouse2_nationality'] ?? '' }} ({{ $d['spouse2_nationality_type'] ?? '' }})</span></td>
    <td><span class="lbl">Residencia actual</span><span class="val">{{ $d['spouse2_residence'] ?? '' }}</span></td>
  </tr>
</table>

<div class="sec-title">D.- Datos del Acta Local de Matrimonio</div>
<table class="grid">
  <tr>
    <td style="width:33%;"><span class="lbl">Fecha del Matrimonio</span><span class="val">{{ $d['marriage_date'] ?? '' }}</span></td>
    <td style="width:67%;" colspan="2"><span class="lbl">Lugar / Estado / País del Matrimonio</span><span class="val">{{ $d['marriage_place'] ?? '' }}, {{ $d['marriage_state'] ?? '' }}, {{ $d['marriage_country'] ?? 'Estados Unidos' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">N° del Acta</span><span class="val">{{ $d['local_cert_number'] ?? '' }}</span></td>
    <td style="width:33%;"><span class="lbl">Fecha del Acta</span><span class="val">{{ $d['local_cert_date'] ?? '' }}</span></td>
    <td style="width:34%;"><span class="lbl">Autoridad que celebró el matrimonio</span><span class="val">{{ $d['marriage_authority'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">País Apostilla / Legalización</span><span class="val">{{ $d['apostille_country'] ?? '' }}</span></td>
    <td><span class="lbl">Firmado por / Carácter</span><span class="val">{{ $d['apostille_signed_by'] ?? '' }} ({{ $d['apostille_role'] ?? '' }})</span></td>
    <td><span class="lbl">N° Apostilla / Fecha</span><span class="val">{{ $d['apostille_number'] ?? '' }} · {{ $d['apostille_date'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="3"><span class="lbl">Datos del Traductor(a) Público</span><span class="val">{{ $d['translator_info'] ?? 'N/A' }}</span></td>
  </tr>
</table>

<div class="sec-title">E.- Datos del Último Domicilio de los Cónyuges en Venezuela</div>
<table class="grid">
  <tr>
    <td style="width:40%;"><span class="lbl">Residencia</span><span class="val">{{ $d['ve_last_residence'] ?? '' }}</span></td>
    <td style="width:20%;"><span class="lbl">Parroquia</span><span class="val">{{ $d['ve_last_parish'] ?? '' }}</span></td>
    <td style="width:20%;"><span class="lbl">Municipio</span><span class="val">{{ $d['ve_last_municipality'] ?? '' }}</span></td>
    <td style="width:20%;"><span class="lbl">Estado</span><span class="val">{{ $d['ve_last_state'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="2"><span class="lbl">Teléfono de contacto</span><span class="val">{{ $d['contact_phone'] ?? '' }}</span></td>
    <td colspan="2"><span class="lbl">Correo electrónico</span><span class="val">{{ $d['contact_email'] ?? '' }}</span></td>
  </tr>
</table>

<table class="grid" style="margin-top: 10px;">
  <tr>
    <td style="width:55%;" class="sig-box">
      <span class="lbl">Firma del Solicitante</span>
      @if($application->signature_data)
        <img src="{{ $application->signature_data }}" style="max-height: 40px; margin-top: 3px;" alt="Firma">
      @endif
    </td>
    <td style="width:45%;" class="sig-box">
      <span class="lbl">Uso Exclusivo de la Sección Consular (Sello y Firma)</span>
    </td>
  </tr>
</table>

<div class="footer">
  Art. 92 y 103 del Código Civil · No genera aranceles consulares · Envío postal: 1099 30th St NW, Washington, DC 20007, EE. UU.
</div>
</body>
</html>
