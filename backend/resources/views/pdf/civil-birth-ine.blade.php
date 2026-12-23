<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Formulario INE Estadística de Nacimiento · {{ $application->application_code }}</title>
<style>
  @page { margin: 14mm 14mm 14mm 14mm; }
  body { font-family: DejaVu Sans, sans-serif; font-size: 9px; color: #0F172A; line-height: 1.35; }
  .header { border-bottom: 2px solid #0B1B3B; padding-bottom: 7px; margin-bottom: 8px; }
  .title { font-size: 12.5px; font-weight: bold; color: #0B1B3B; }
  .subtitle { font-size: 8px; color: #475569; text-transform: uppercase; }
  .sec-title { background: #0B1B3B; color: #FFFFFF; font-weight: bold; font-size: 9px; padding: 4px 8px; margin: 8px 0 4px; text-transform: uppercase; }
  .grid { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
  .grid td { border: 1px solid #CBD5E1; padding: 3.5px 6px; vertical-align: top; }
  .lbl { font-size: 7.5px; color: #475569; text-transform: uppercase; display: block; font-weight: bold; }
  .val { font-size: 9px; color: #0F172A; }
</style>
</head>
<body>
@php $d = $data; $ine = $d['ine'] ?? []; @endphp

<div class="header">
  <table style="width:100%; border-collapse:collapse;">
    <tr>
      <td style="width:82%;">
        <div class="subtitle">República Bolivariana de Venezuela · Instituto Nacional de Estadística (INE)</div>
        <div class="title">ESTADÍSTICA DE NACIMIENTO VIVO OCURRIDO EN EL EXTERIOR</div>
        <div class="subtitle">Referencia Planilla: {{ $application->application_code }} · Boleta N°: {{ $ine['boleta_number'] ?? '________' }}</div>
      </td>
      <td style="width:18%; text-align:right;">
        <img src="{{ $qrDataUri }}" style="width:56px; height:56px;" alt="QR">
      </td>
    </tr>
  </table>
</div>

<table class="grid">
  <tr>
    <td style="width:25%;"><span class="lbl">Primer Apellido</span><span class="val">{{ $ine['child_last_name_1'] ?? ($d['child_last_names'] ?? '') }}</span></td>
    <td style="width:25%;"><span class="lbl">Segundo Apellido</span><span class="val">{{ $ine['child_last_name_2'] ?? '' }}</span></td>
    <td style="width:25%;"><span class="lbl">Primer Nombre</span><span class="val">{{ $ine['child_first_name_1'] ?? ($d['child_first_names'] ?? '') }}</span></td>
    <td style="width:25%;"><span class="lbl">Segundo Nombre</span><span class="val">{{ $ine['child_first_name_2'] ?? '' }}</span></td>
  </tr>
</table>

<div class="sec-title">Sección I. Datos del Registro</div>
<table class="grid">
  <tr>
    <td style="width:30%;"><span class="lbl">1. País / Localidad del Registro</span><span class="val">Estados Unidos · Washington, D.C.</span></td>
    <td style="width:35%;"><span class="lbl">Embajada o Consulado</span><span class="val">Embajada de Venezuela en EE. UU.</span></td>
    <td style="width:20%;"><span class="lbl">2. Fecha del Registro</span><span class="val">{{ $application->submitted_at?->toDateString() }}</span></td>
    <td style="width:15%;"><span class="lbl">3. N° Partida</span><span class="val">{{ $ine['partida_number'] ?? 'Uso Consular' }}</span></td>
  </tr>
</table>

<div class="sec-title">Sección II. Datos del Nacimiento</div>
<table class="grid">
  <tr>
    <td style="width:35%;"><span class="lbl">4. Lugar de ocurrencia (País / Localidad)</span><span class="val">{{ $d['child_birth_country'] ?? 'Estados Unidos' }} · {{ $d['child_birth_place'] ?? '' }}</span></td>
    <td style="width:20%;"><span class="lbl">5. Fecha de nacimiento</span><span class="val">{{ $d['child_birth_date'] ?? '' }}</span></td>
    <td style="width:20%;"><span class="lbl">6. Sexo</span><span class="val">{{ $d['child_sex'] ?? '' }}</span></td>
    <td style="width:25%;"><span class="lbl">7. Peso al nacer (Kgs.)</span><span class="val">{{ $ine['birth_weight_kg'] ?? '' }} kg</span></td>
  </tr>
  <tr>
    <td><span class="lbl">8. Nacimiento ocurrido en</span><span class="val">{{ $ine['birth_facility'] ?? '' }}</span></td>
    <td><span class="lbl">9. Tipo de parto</span><span class="val">{{ $ine['birth_type'] ?? '' }}</span></td>
    <td colspan="2"><span class="lbl">10. Asistente del parto</span><span class="val">{{ $ine['birth_attendant'] ?? '' }}</span></td>
  </tr>
</table>

<div class="sec-title">Sección III. Datos de la Madre al Nacer el Niño</div>
<table class="grid">
  <tr>
    <td style="width:50%;"><span class="lbl">1. Residencia habitual en el Exterior (País / Localidad / Tiempo)</span><span class="val">{{ $ine['mother_ext_country'] ?? 'Estados Unidos' }} · {{ $ine['mother_ext_city'] ?? '' }} · {{ $ine['mother_ext_years'] ?? '' }}</span></td>
    <td style="width:50%;"><span class="lbl">2. Residencia habitual en Venezuela (Entidad / Municipio / Parroquia)</span><span class="val">{{ $d['ve_last_state'] ?? '' }} · {{ $d['ve_last_municipality'] ?? '' }} · {{ $d['ve_last_parish'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">3. Lugar de Nacimiento (Venezuela / Exterior)</span><span class="val">{{ $ine['mother_birth_place'] ?? '' }}</span></td>
    <td><span class="lbl">4. Fecha de Nacimiento / 5. Edad al nacer el niño</span><span class="val">{{ $ine['mother_birth_date'] ?? '' }} · {{ $ine['mother_age_at_birth'] ?? ($d['mother_age'] ?? '') }} años</span></td>
  </tr>
  <tr>
    <td><span class="lbl">6. Situación Conyugal</span><span class="val">{{ $ine['mother_marital_status'] ?? '' }}</span></td>
    <td><span class="lbl">7. Años de Matrimonio o Unión</span><span class="val">{{ $ine['mother_union_years'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="2"><span class="lbl">8. Número de hijos tenidos</span><span class="val">A. Nacidos vivos (incl. presente): {{ $ine['mother_children_born_alive'] ?? '1' }} · B. Actualmente vivos: {{ $ine['mother_children_alive_now'] ?? '1' }} · C. Fallecidos: {{ $ine['mother_children_deceased'] ?? '0' }} · D. Muertes fetales: {{ $ine['mother_fetal_deaths'] ?? '0' }}</span></td>
  </tr>
  <tr>
    <td><span class="lbl">9. Sabe leer y escribir / 10. Nivel educativo y grado</span><span class="val">{{ $ine['mother_literate'] ?? 'Sí' }} · {{ $ine['mother_education_level'] ?? '' }} ({{ $ine['mother_education_grade'] ?? '' }})</span></td>
    <td><span class="lbl">11. Profesión u ocupación habitual</span><span class="val">{{ $d['mother_profession'] ?? '' }}</span></td>
  </tr>
</table>

<div class="sec-title">Sección IV. Datos del Padre al Nacer el Niño</div>
<table class="grid">
  <tr>
    <td style="width:50%;"><span class="lbl">1. Lugar de Nacimiento (Venezuela / Exterior)</span><span class="val">{{ $ine['father_birth_place'] ?? '' }}</span></td>
    <td style="width:50%;"><span class="lbl">2. Fecha de Nacimiento / 3. Edad al nacer el niño</span><span class="val">{{ $ine['father_birth_date'] ?? '' }} · {{ $ine['father_age_at_birth'] ?? ($d['father_age'] ?? '') }} años</span></td>
  </tr>
  <tr>
    <td><span class="lbl">4. Sabe leer y escribir / 5. Nivel educativo y grado</span><span class="val">{{ $ine['father_literate'] ?? 'Sí' }} · {{ $ine['father_education_level'] ?? '' }} ({{ $ine['father_education_grade'] ?? '' }})</span></td>
    <td><span class="lbl">6. Profesión u ocupación habitual</span><span class="val">{{ $d['father_profession'] ?? '' }}</span></td>
  </tr>
  <tr>
    <td colspan="2"><span class="lbl">Observaciones</span><span class="val">{{ $ine['observations'] ?? 'Ninguna' }}</span></td>
  </tr>
</table>

<table class="grid" style="margin-top: 10px;">
  <tr>
    <td style="width:50%; height:48px; text-align:center;">
      <span class="lbl">Firma del Declarante / Solicitante</span>
      @if($application->signature_data)
        <img src="{{ $application->signature_data }}" style="max-height:34px; margin-top:2px;" alt="Firma">
      @endif
    </td>
    <td style="width:50%; height:48px; text-align:center;">
      <span class="lbl">Sello y Firma de la Autoridad Consular</span>
    </td>
  </tr>
</table>
</body>
</html>
