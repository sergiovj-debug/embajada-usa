# Embajada de la República Bolivariana de Venezuela en Estados Unidos — Portal Consular Digital

Plataforma web moderna, bilingüe (**ES / EN**) y completamente desacoplada para la **Sección Consular de la Embajada de Venezuela en Washington, D.C.**

## Arquitectura

- **`/backend`**: API REST versionada (`/api/v1`) construida en **Laravel 13** + **PostgreSQL 18** + **Laravel Sanctum** + **DomPDF** + **QRCode** (`chillerlan/php-qrcode`).
- **`/frontend`**: SPA dinámica construida en **React 19** + **TypeScript** + **Vite** + **Tailwind CSS v4** + **Framer Motion** + **TipTap** (editor visual bilingüe en el CMS).

## Módulos Principales

1. **Portal Público (`/`, `/tramites`, `/tramites/:slug`)**: Estética diplomática con *glassmorphism*, reloj en vivo de Washington, D.C. (ET), buscador global instantáneo, asistente interactivo *"¿Qué trámite necesitas?"*, Bento Grid de módulos activos, checklist interactiva de recaudos, bases legales (VE · EE. UU. · Internacional) y FAQs contextuales.
2. **Registro Consular Único Digital (`/registro-consular`)**: Wizard dinámico de 6 pasos con el 100% de los campos y los 7 recaudos condicionales oficiales, autoguardado local, cálculo automático de edad, pad de firma digital en canvas y generación instantánea de **Planilla Oficial en PDF con código QR** y espacio reservado para huella dactilar presencial.
3. **Sistema de Citas Consulares (`/citas`)**: Pre-filtro de requisitos y verificación de código RCU, calendario inteligente con **doble zona horaria** (ET sede + hora local del usuario), bloqueo transaccional anti-sobrecupo en PostgreSQL, pase digital QR, descarga `.ics`, consulta y cancelación/reprogramación.
4. **Centro de Ayuda y Comunidad en EE. UU. (`/ayuda`, `/comunidad-usa`)**: Guía de apostillas (estatal *Secretary of State* vs. federal *U.S. Office of Authentications* vs. *SAREN/SLAE*), derechos consulares (*Convención de Viena Art. 36* · `28 CFR § 50.5`), emergencias (**911**), y explorador del marco legal bilateral.
5. **Panel CMS Administrativo (`/admin`)**: Rutas completamente separadas con autenticación Sanctum:
   - Interruptores **ON/OFF** de 1 clic para ocultar/mostrar cualquier trámite en tiempo real.
   - Editor visual **TipTap bilingüe (ES/EN)** de textos, notas importantes, recaudos dinámicos, aranceles en USD y bases legales.
   - Visor de **Registros Consulares** con descarga de PDF oficial y adjuntos.
   - Gestor de **Citas, Horarios semanales, Cupos y Feriados** (EE. UU. / Venezuela).
   - **Anuncios globales** e **historial de auditoría**.

## Cómo Ejecutar en Local

### 1. Backend (`/backend`)
```bash
cd backend
php artisan serve --host=127.0.0.1 --port=8000
```
*(La base de datos PostgreSQL 18 `embajada_usa` ya fue migrada y poblada con `php artisan migrate:fresh --seed`).*

### 2. Frontend (`/frontend`)
```bash
cd frontend
npm run dev
```
Abrir en el navegador: **http://127.0.0.1:5173**

### Acceso CMS Administrativo
- URL: **http://127.0.0.1:5173/admin/login**
- Correo: `admin@embajadavenezuela-us.org`
- Contraseña: `AdminEmbajada2026!`
*(Cambie esta contraseña antes de pasar a producción.)*

## Verificación Ejecutada

```bash
cd backend && php artisan test
cd frontend && npm run build
```
