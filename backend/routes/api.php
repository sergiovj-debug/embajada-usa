<?php

use App\Http\Controllers\Api\V1\Admin\AdminAuthController;
use App\Http\Controllers\Api\V1\Admin\AdminCmsController;
use App\Http\Controllers\Api\V1\Admin\AdminOperationsController;
use App\Http\Controllers\Api\V1\Admin\AdminReportsController;
use App\Http\Controllers\Api\V1\AppointmentController;
use App\Http\Controllers\Api\V1\CitizenAuthController;
use App\Http\Controllers\Api\V1\CivilRegistryController;
use App\Http\Controllers\Api\V1\ConsularRegistrationController;
use App\Http\Controllers\Api\V1\GeoCatalogController;
use App\Http\Controllers\Api\V1\PublicCatalogController;
use App\Http\Controllers\Api\V1\VerificationController;
use App\Http\Middleware\EnsureAdminRole;
use App\Http\Middleware\EnsureVerifiedCitizen;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public catalog & health
    Route::get('/health', [PublicCatalogController::class, 'health']);
    Route::get('/bootstrap', [PublicCatalogController::class, 'bootstrap']);
    Route::get('/procedures', [PublicCatalogController::class, 'procedures']);
    Route::get('/procedures/{slug}', [PublicCatalogController::class, 'showProcedure']);
    Route::get('/faqs', [PublicCatalogController::class, 'faqs']);
    Route::get('/legal-bases', [PublicCatalogController::class, 'legalBases']);
    Route::get('/search', [PublicCatalogController::class, 'search']);

    // Normalized Geographic Catalogs (US States/Counties/Cities & VE States/Cities)
    Route::get('/geo/us-states', [GeoCatalogController::class, 'usStates']);
    Route::get('/geo/us-counties', [GeoCatalogController::class, 'usCounties']);
    Route::get('/geo/us-cities', [GeoCatalogController::class, 'usCities']);
    Route::get('/geo/ve-states', [GeoCatalogController::class, 'veStates']);
    Route::get('/geo/ve-cities', [GeoCatalogController::class, 'veCities']);

    // Citizen Auth & Email OTP Verification
    Route::post('/auth/register', [CitizenAuthController::class, 'register']);
    Route::post('/auth/login', [CitizenAuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [CitizenAuthController::class, 'me']);
        Route::post('/auth/logout', [CitizenAuthController::class, 'logout']);
        Route::post('/auth/otp/verify', [CitizenAuthController::class, 'verifyOtp']);
        Route::post('/auth/otp/resend', [CitizenAuthController::class, 'resendOtp']);

        Route::get('/consular-registrations/mine', [ConsularRegistrationController::class, 'mine']);
        Route::get('/civil-registry', [CivilRegistryController::class, 'index']);
    });

    // Verified citizen-only writes & personal resources
    Route::middleware(['auth:sanctum', EnsureVerifiedCitizen::class])->group(function () {
        Route::post('/consular-registrations', [ConsularRegistrationController::class, 'store']);
        Route::patch('/consular-registrations/mine/signature', [ConsularRegistrationController::class, 'updateSignature']);
        Route::post('/civil-registry', [CivilRegistryController::class, 'store']);

        Route::get('/citizen/appointments', [AppointmentController::class, 'myAppointments']);
        Route::post('/appointments', [AppointmentController::class, 'store']);
        Route::post('/appointments/{code}/cancel', [AppointmentController::class, 'cancel']);
        Route::post('/appointments/{code}/reschedule', [AppointmentController::class, 'reschedule']);
    });

    // Public read/verification endpoints
    Route::get('/verify/{code}', [VerificationController::class, 'show']);
    Route::get('/consular-registrations/verify/{code}', [ConsularRegistrationController::class, 'verify']);
    Route::get('/consular-registrations/{code}/pdf', [ConsularRegistrationController::class, 'pdf']);
    Route::get('/civil-registry/{code}/pdf', [CivilRegistryController::class, 'pdf']);
    Route::get('/appointments/availability', [AppointmentController::class, 'availability']);
    Route::get('/appointments/{code}/ics', [AppointmentController::class, 'ics']);

    // Admin CMS auth
    Route::post('/admin/login', [AdminAuthController::class, 'login']);

    Route::middleware(['auth:sanctum', EnsureAdminRole::class])->prefix('admin')->group(function () {
        Route::get('/me', [AdminAuthController::class, 'me']);
        Route::post('/logout', [AdminAuthController::class, 'logout']);
        Route::get('/dashboard', [AdminCmsController::class, 'dashboard']);

        // Procedures CMS
        Route::get('/procedures', [AdminCmsController::class, 'listProcedures']);
        Route::post('/procedures', [AdminCmsController::class, 'storeProcedure']);
        Route::get('/procedures/{id}', [AdminCmsController::class, 'showProcedure']);
        Route::put('/procedures/{id}', [AdminCmsController::class, 'updateProcedure']);
        Route::patch('/procedures/{id}/toggle', [AdminCmsController::class, 'toggleProcedure']);
        Route::delete('/procedures/{id}', [AdminCmsController::class, 'deleteProcedure']);

        // Categories CMS
        Route::get('/categories', [AdminCmsController::class, 'listCategories']);
        Route::post('/categories', [AdminCmsController::class, 'storeCategory']);
        Route::put('/categories/{id}', [AdminCmsController::class, 'updateCategory']);
        Route::patch('/categories/{id}/toggle', [AdminCmsController::class, 'toggleCategory']);
        Route::delete('/categories/{id}', [AdminCmsController::class, 'deleteCategory']);

        // FAQs CMS
        Route::get('/faqs', [AdminCmsController::class, 'listFaqs']);
        Route::post('/faqs', [AdminCmsController::class, 'storeFaq']);
        Route::put('/faqs/{id}', [AdminCmsController::class, 'updateFaq']);
        Route::patch('/faqs/{id}/toggle', [AdminCmsController::class, 'toggleFaq']);
        Route::delete('/faqs/{id}', [AdminCmsController::class, 'deleteFaq']);

        // Legal Bases CMS
        Route::get('/legal-bases', [AdminCmsController::class, 'listLegalBases']);
        Route::post('/legal-bases', [AdminCmsController::class, 'storeLegalBasis']);
        Route::put('/legal-bases/{id}', [AdminCmsController::class, 'updateLegalBasis']);
        Route::patch('/legal-bases/{id}/toggle', [AdminCmsController::class, 'toggleLegalBasis']);
        Route::delete('/legal-bases/{id}', [AdminCmsController::class, 'deleteLegalBasis']);

        // Announcements CMS
        Route::get('/announcements', [AdminCmsController::class, 'listAnnouncements']);
        Route::post('/announcements', [AdminCmsController::class, 'storeAnnouncement']);
        Route::put('/announcements/{id}', [AdminCmsController::class, 'updateAnnouncement']);
        Route::patch('/announcements/{id}/toggle', [AdminCmsController::class, 'toggleAnnouncement']);
        Route::delete('/announcements/{id}', [AdminCmsController::class, 'deleteAnnouncement']);

        // Site Settings & Audit Logs
        Route::get('/settings', [AdminCmsController::class, 'getSettings']);
        Route::put('/settings', [AdminCmsController::class, 'updateSettings']);
        Route::get('/audit-logs', [AdminCmsController::class, 'auditLogs']);

        // Operations: Registrations
        Route::get('/registrations', [AdminOperationsController::class, 'listRegistrations']);
        Route::get('/registrations/{id}', [AdminOperationsController::class, 'showRegistration']);
        Route::patch('/registrations/{id}/status', [AdminOperationsController::class, 'updateRegistrationStatus']);
        Route::get('/registrations/{id}/pdf', [AdminOperationsController::class, 'registrationPdf']);
        Route::get('/registrations/{id}/documents/{docId}', [AdminOperationsController::class, 'downloadRegistrationDocument']);

        // Intelligence & Data Storytelling Reports
        Route::get('/reports/consular-intelligence', [AdminReportsController::class, 'consularIntelligence']);
        Route::get('/reports/consular-export', [AdminReportsController::class, 'exportCsv']);

        // Operations: Appointments, Schedules & Holidays
        Route::get('/appointments', [AdminOperationsController::class, 'listAppointments']);
        Route::patch('/appointments/{id}/status', [AdminOperationsController::class, 'updateAppointmentStatus']);
        Route::get('/schedules', [AdminOperationsController::class, 'listSchedules']);
        Route::put('/schedules', [AdminOperationsController::class, 'updateSchedules']);
        Route::get('/holidays', [AdminOperationsController::class, 'listHolidays']);
        Route::post('/holidays', [AdminOperationsController::class, 'storeHoliday']);
        Route::delete('/holidays/{id}', [AdminOperationsController::class, 'deleteHoliday']);
    });
});
