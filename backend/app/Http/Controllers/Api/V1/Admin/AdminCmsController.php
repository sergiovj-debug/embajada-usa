<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\Appointment;
use App\Models\AuditLog;
use App\Models\ConsularRegistration;
use App\Models\Faq;
use App\Models\LegalBasis;
use App\Models\Procedure;
use App\Models\ProcedureCategory;
use App\Models\SiteSetting;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminCmsController extends Controller
{
    public function dashboard(): JsonResponse
    {
        $today = now('America/New_York')->toDateString();

        return response()->json([
            'metrics' => [
                'total_procedures' => Procedure::count(),
                'active_procedures' => Procedure::where('is_active', true)->count(),
                'inactive_procedures' => Procedure::where('is_active', false)->count(),
                'total_registrations' => ConsularRegistration::count(),
                'pending_registrations' => ConsularRegistration::where('status', 'pending')->count(),
                'today_appointments' => Appointment::whereDate('appointment_date', $today)->whereIn('status', ['confirmed', 'checked_in'])->count(),
                'upcoming_appointments' => Appointment::whereDate('appointment_date', '>=', $today)->whereIn('status', ['confirmed', 'checked_in'])->count(),
                'active_faqs' => Faq::where('is_active', true)->count(),
                'active_legal_bases' => LegalBasis::where('is_active', true)->count(),
                'active_announcements' => Announcement::where('is_active', true)->count(),
            ],
            'recent_logs' => AuditLog::with('user:id,name,email')->latest()->take(12)->get(),
            'upcoming_list' => Appointment::with('procedure:id,title_es,title_en')
                ->whereDate('appointment_date', '>=', $today)
                ->whereIn('status', ['confirmed', 'checked_in'])
                ->orderBy('appointment_date')
                ->orderBy('start_time')
                ->take(8)
                ->get(),
        ]);
    }

    // --- Procedures ---
    public function listProcedures(Request $request): JsonResponse
    {
        $query = Procedure::with(['category:id,slug,name_es,name_en,is_active'])
            ->withCount(['requirements', 'faqs', 'legalBases'])
            ->orderBy('category_id')
            ->orderBy('sort_order')
            ->orderBy('id');

        if ($catId = $request->integer('category_id')) {
            $query->where('category_id', $catId);
        }

        if ($search = $request->string('q')->trim()->value()) {
            $like = '%' . mb_strtolower($search) . '%';
            $query->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(title_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(title_en) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(slug) LIKE ?', [$like]);
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function showProcedure(int $id): JsonResponse
    {
        $procedure = Procedure::with(['category', 'requirements', 'legalBases', 'faqs'])->findOrFail($id);

        return response()->json(['data' => $procedure]);
    }

    public function storeProcedure(Request $request): JsonResponse
    {
        $validated = $this->validateProcedure($request);
        $validated['slug'] = ! empty($validated['slug']) ? Str::slug($validated['slug']) : Str::slug($validated['title_es']);
        $validated['updated_by'] = $request->user()?->id;

        $procedure = DB::transaction(function () use ($validated) {
            $requirements = $validated['requirements'] ?? [];
            $legalBasisIds = $validated['legal_basis_ids'] ?? [];
            unset($validated['requirements'], $validated['legal_basis_ids']);

            $proc = Procedure::create($validated);
            $this->syncRequirements($proc, $requirements);
            $proc->legalBases()->sync($legalBasisIds);

            return $proc;
        });

        AuditLogger::record($request, 'created', 'Procedure', $procedure->id, null, ['slug' => $procedure->slug, 'title_es' => $procedure->title_es]);

        return response()->json([
            'message' => 'Trámite creado correctamente.',
            'data' => $procedure->load(['category', 'requirements', 'legalBases', 'faqs']),
        ], 201);
    }

    public function updateProcedure(Request $request, int $id): JsonResponse
    {
        $procedure = Procedure::findOrFail($id);
        $old = ['title_es' => $procedure->title_es, 'is_active' => $procedure->is_active, 'status' => $procedure->status, 'fee_usd' => $procedure->fee_usd];

        $validated = $this->validateProcedure($request, $procedure->id);
        if (! empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }
        $validated['updated_by'] = $request->user()?->id;

        DB::transaction(function () use ($procedure, $validated) {
            $hasReqs = array_key_exists('requirements', $validated);
            $hasLegal = array_key_exists('legal_basis_ids', $validated);
            $requirements = $validated['requirements'] ?? [];
            $legalBasisIds = $validated['legal_basis_ids'] ?? [];
            unset($validated['requirements'], $validated['legal_basis_ids']);

            $procedure->update($validated);
            if ($hasReqs) {
                $this->syncRequirements($procedure, $requirements);
            }
            if ($hasLegal) {
                $procedure->legalBases()->sync($legalBasisIds);
            }
        });

        AuditLogger::record($request, 'updated', 'Procedure', $procedure->id, $old, [
            'title_es' => $procedure->title_es,
            'is_active' => $procedure->is_active,
            'status' => $procedure->status,
            'fee_usd' => $procedure->fee_usd,
        ]);

        return response()->json([
            'message' => 'Trámite actualizado correctamente.',
            'data' => $procedure->fresh()->load(['category', 'requirements', 'legalBases', 'faqs']),
        ]);
    }

    public function toggleProcedure(Request $request, int $id): JsonResponse
    {
        $procedure = Procedure::findOrFail($id);
        $oldState = $procedure->is_active;
        $procedure->update([
            'is_active' => ! $procedure->is_active,
            'updated_by' => $request->user()?->id,
        ]);

        AuditLogger::record(
            $request,
            $procedure->is_active ? 'enabled' : 'disabled',
            'Procedure',
            $procedure->id,
            ['is_active' => $oldState],
            ['is_active' => $procedure->is_active, 'title_es' => $procedure->title_es]
        );

        return response()->json([
            'message' => $procedure->is_active ? 'Trámite activado y visible en el portal público.' : 'Trámite ocultado del portal público.',
            'data' => $procedure,
        ]);
    }

    public function deleteProcedure(Request $request, int $id): JsonResponse
    {
        $procedure = Procedure::findOrFail($id);
        AuditLogger::record($request, 'deleted', 'Procedure', $procedure->id, ['slug' => $procedure->slug, 'title_es' => $procedure->title_es]);
        $procedure->delete();

        return response()->json(['message' => 'Trámite eliminado correctamente.']);
    }

    private function validateProcedure(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'category_id' => 'required|integer|exists:procedure_categories,id',
            'slug' => ['nullable', 'string', 'max:140', Rule::unique('procedures', 'slug')->ignore($ignoreId)],
            'title_es' => 'required|string|max:255',
            'title_en' => 'required|string|max:255',
            'short_description_es' => 'required|string',
            'short_description_en' => 'required|string',
            'full_content_es' => 'required|string',
            'full_content_en' => 'required|string',
            'important_notes_es' => 'nullable|string',
            'important_notes_en' => 'nullable|string',
            'status' => 'required|in:available,external_online,coming_soon,suspended',
            'is_active' => 'boolean',
            'requires_appointment' => 'boolean',
            'requires_consular_registration' => 'boolean',
            'is_free' => 'boolean',
            'fee_usd' => 'nullable|numeric|min:0|max:99999',
            'fee_notes_es' => 'nullable|string|max:255',
            'fee_notes_en' => 'nullable|string|max:255',
            'processing_time_es' => 'nullable|string|max:255',
            'processing_time_en' => 'nullable|string|max:255',
            'delivery_method' => 'required|in:in_person,mail,online,hybrid',
            'external_url' => 'nullable|url|max:500',
            'external_label_es' => 'nullable|string|max:120',
            'external_label_en' => 'nullable|string|max:120',
            'internal_route' => 'nullable|string|max:120',
            'icon' => 'nullable|string|max:60',
            'sort_order' => 'nullable|integer',
            'requirements' => 'nullable|array',
            'requirements.*.title_es' => 'required|string|max:255',
            'requirements.*.title_en' => 'required|string|max:255',
            'requirements.*.description_es' => 'nullable|string',
            'requirements.*.description_en' => 'nullable|string',
            'requirements.*.is_mandatory' => 'boolean',
            'requirements.*.condition_label_es' => 'nullable|string|max:120',
            'requirements.*.condition_label_en' => 'nullable|string|max:120',
            'requirements.*.accepted_formats' => 'nullable|string|max:80',
            'requirements.*.max_size_mb' => 'nullable|integer|min:1|max:50',
            'requirements.*.is_active' => 'boolean',
            'legal_basis_ids' => 'nullable|array',
            'legal_basis_ids.*' => 'integer|exists:legal_bases,id',
        ]);
    }

    private function syncRequirements(Procedure $procedure, array $requirements): void
    {
        $procedure->requirements()->delete();
        foreach ($requirements as $idx => $req) {
            $procedure->requirements()->create([
                'title_es' => $req['title_es'],
                'title_en' => $req['title_en'],
                'description_es' => $req['description_es'] ?? null,
                'description_en' => $req['description_en'] ?? null,
                'is_mandatory' => $req['is_mandatory'] ?? true,
                'condition_label_es' => $req['condition_label_es'] ?? null,
                'condition_label_en' => $req['condition_label_en'] ?? null,
                'accepted_formats' => $req['accepted_formats'] ?? null,
                'max_size_mb' => $req['max_size_mb'] ?? 15,
                'is_active' => $req['is_active'] ?? true,
                'sort_order' => $idx + 1,
            ]);
        }
    }

    // --- Categories ---
    public function listCategories(): JsonResponse
    {
        return response()->json([
            'data' => ProcedureCategory::withCount('procedures')->orderBy('sort_order')->get(),
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'slug' => 'nullable|string|max:120|unique:procedure_categories,slug',
            'name_es' => 'required|string|max:255',
            'name_en' => 'required|string|max:255',
            'description_es' => 'nullable|string',
            'description_en' => 'nullable|string',
            'icon' => 'nullable|string|max:60',
            'accent_color' => 'nullable|string|max:30',
            'sort_order' => 'nullable|integer',
            'is_active' => 'boolean',
        ]);
        $validated['slug'] = ! empty($validated['slug']) ? Str::slug($validated['slug']) : Str::slug($validated['name_es']);

        $category = ProcedureCategory::create($validated);
        AuditLogger::record($request, 'created', 'ProcedureCategory', $category->id, null, $validated);

        return response()->json(['data' => $category], 201);
    }

    public function updateCategory(Request $request, int $id): JsonResponse
    {
        $category = ProcedureCategory::findOrFail($id);
        $validated = $request->validate([
            'name_es' => 'required|string|max:255',
            'name_en' => 'required|string|max:255',
            'description_es' => 'nullable|string',
            'description_en' => 'nullable|string',
            'icon' => 'nullable|string|max:60',
            'accent_color' => 'nullable|string|max:30',
            'sort_order' => 'nullable|integer',
            'is_active' => 'boolean',
        ]);

        $category->update($validated);
        AuditLogger::record($request, 'updated', 'ProcedureCategory', $category->id, null, $validated);

        return response()->json(['data' => $category]);
    }

    public function toggleCategory(Request $request, int $id): JsonResponse
    {
        $category = ProcedureCategory::findOrFail($id);
        $category->update(['is_active' => ! $category->is_active]);
        AuditLogger::record($request, $category->is_active ? 'enabled' : 'disabled', 'ProcedureCategory', $category->id, null, ['is_active' => $category->is_active]);

        return response()->json(['data' => $category]);
    }

    public function deleteCategory(Request $request, int $id): JsonResponse
    {
        $category = ProcedureCategory::findOrFail($id);
        AuditLogger::record($request, 'deleted', 'ProcedureCategory', $category->id, ['slug' => $category->slug]);
        $category->delete();

        return response()->json(['message' => 'Categoría eliminada.']);
    }

    // --- FAQs ---
    public function listFaqs(Request $request): JsonResponse
    {
        $query = Faq::with('procedure:id,title_es,title_en')->orderBy('sort_order')->orderByDesc('id');
        if ($procId = $request->integer('procedure_id')) {
            $query->where('procedure_id', $procId);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeFaq(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'procedure_id' => 'nullable|integer|exists:procedures,id',
            'category_slug' => 'nullable|string|max:120',
            'question_es' => 'required|string|max:500',
            'question_en' => 'required|string|max:500',
            'answer_es' => 'required|string',
            'answer_en' => 'required|string',
            'sort_order' => 'nullable|integer',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
        ]);

        $faq = Faq::create($validated);
        AuditLogger::record($request, 'created', 'Faq', $faq->id, null, ['question_es' => $faq->question_es]);

        return response()->json(['data' => $faq->load('procedure:id,title_es,title_en')], 201);
    }

    public function updateFaq(Request $request, int $id): JsonResponse
    {
        $faq = Faq::findOrFail($id);
        $validated = $request->validate([
            'procedure_id' => 'nullable|integer|exists:procedures,id',
            'category_slug' => 'nullable|string|max:120',
            'question_es' => 'required|string|max:500',
            'question_en' => 'required|string|max:500',
            'answer_es' => 'required|string',
            'answer_en' => 'required|string',
            'sort_order' => 'nullable|integer',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
        ]);

        $faq->update($validated);
        AuditLogger::record($request, 'updated', 'Faq', $faq->id, null, ['question_es' => $faq->question_es]);

        return response()->json(['data' => $faq->load('procedure:id,title_es,title_en')]);
    }

    public function toggleFaq(Request $request, int $id): JsonResponse
    {
        $faq = Faq::findOrFail($id);
        $faq->update(['is_active' => ! $faq->is_active]);
        AuditLogger::record($request, $faq->is_active ? 'enabled' : 'disabled', 'Faq', $faq->id, null, ['is_active' => $faq->is_active]);

        return response()->json(['data' => $faq]);
    }

    public function deleteFaq(Request $request, int $id): JsonResponse
    {
        $faq = Faq::findOrFail($id);
        AuditLogger::record($request, 'deleted', 'Faq', $faq->id, ['question_es' => $faq->question_es]);
        $faq->delete();

        return response()->json(['message' => 'Pregunta eliminada.']);
    }

    // --- Legal Bases ---
    public function listLegalBases(): JsonResponse
    {
        return response()->json([
            'data' => LegalBasis::withCount('procedures')->orderBy('sort_order')->get(),
        ]);
    }

    public function storeLegalBasis(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|max:80|unique:legal_bases,code',
            'jurisdiction' => 'required|in:venezuela,usa,international',
            'title_es' => 'required|string|max:255',
            'title_en' => 'required|string|max:255',
            'citation_es' => 'nullable|string|max:255',
            'citation_en' => 'nullable|string|max:255',
            'summary_es' => 'required|string',
            'summary_en' => 'required|string',
            'official_url' => 'nullable|url|max:500',
            'is_active' => 'boolean',
            'sort_order' => 'nullable|integer',
        ]);

        $basis = LegalBasis::create($validated);
        AuditLogger::record($request, 'created', 'LegalBasis', $basis->id, null, ['code' => $basis->code]);

        return response()->json(['data' => $basis], 201);
    }

    public function updateLegalBasis(Request $request, int $id): JsonResponse
    {
        $basis = LegalBasis::findOrFail($id);
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:80', Rule::unique('legal_bases', 'code')->ignore($basis->id)],
            'jurisdiction' => 'required|in:venezuela,usa,international',
            'title_es' => 'required|string|max:255',
            'title_en' => 'required|string|max:255',
            'citation_es' => 'nullable|string|max:255',
            'citation_en' => 'nullable|string|max:255',
            'summary_es' => 'required|string',
            'summary_en' => 'required|string',
            'official_url' => 'nullable|url|max:500',
            'is_active' => 'boolean',
            'sort_order' => 'nullable|integer',
        ]);

        $basis->update($validated);
        AuditLogger::record($request, 'updated', 'LegalBasis', $basis->id, null, ['code' => $basis->code]);

        return response()->json(['data' => $basis]);
    }

    public function toggleLegalBasis(Request $request, int $id): JsonResponse
    {
        $basis = LegalBasis::findOrFail($id);
        $basis->update(['is_active' => ! $basis->is_active]);
        AuditLogger::record($request, $basis->is_active ? 'enabled' : 'disabled', 'LegalBasis', $basis->id, null, ['is_active' => $basis->is_active]);

        return response()->json(['data' => $basis]);
    }

    public function deleteLegalBasis(Request $request, int $id): JsonResponse
    {
        $basis = LegalBasis::findOrFail($id);
        AuditLogger::record($request, 'deleted', 'LegalBasis', $basis->id, ['code' => $basis->code]);
        $basis->delete();

        return response()->json(['message' => 'Base legal eliminada.']);
    }

    // --- Announcements ---
    public function listAnnouncements(): JsonResponse
    {
        return response()->json([
            'data' => Announcement::orderByDesc('priority')->orderByDesc('id')->get(),
        ]);
    }

    public function storeAnnouncement(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title_es' => 'required|string|max:255',
            'title_en' => 'required|string|max:255',
            'body_es' => 'required|string',
            'body_en' => 'required|string',
            'type' => 'required|in:info,warning,urgent,mobile_consulate',
            'link_url' => 'nullable|string|max:500',
            'link_label_es' => 'nullable|string|max:120',
            'link_label_en' => 'nullable|string|max:120',
            'is_active' => 'boolean',
            'priority' => 'nullable|integer',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date',
        ]);

        $ann = Announcement::create($validated);
        AuditLogger::record($request, 'created', 'Announcement', $ann->id, null, ['title_es' => $ann->title_es]);

        return response()->json(['data' => $ann], 201);
    }

    public function updateAnnouncement(Request $request, int $id): JsonResponse
    {
        $ann = Announcement::findOrFail($id);
        $validated = $request->validate([
            'title_es' => 'required|string|max:255',
            'title_en' => 'required|string|max:255',
            'body_es' => 'required|string',
            'body_en' => 'required|string',
            'type' => 'required|in:info,warning,urgent,mobile_consulate',
            'link_url' => 'nullable|string|max:500',
            'link_label_es' => 'nullable|string|max:120',
            'link_label_en' => 'nullable|string|max:120',
            'is_active' => 'boolean',
            'priority' => 'nullable|integer',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date',
        ]);

        $ann->update($validated);
        AuditLogger::record($request, 'updated', 'Announcement', $ann->id, null, ['title_es' => $ann->title_es]);

        return response()->json(['data' => $ann]);
    }

    public function toggleAnnouncement(Request $request, int $id): JsonResponse
    {
        $ann = Announcement::findOrFail($id);
        $ann->update(['is_active' => ! $ann->is_active]);
        AuditLogger::record($request, $ann->is_active ? 'enabled' : 'disabled', 'Announcement', $ann->id, null, ['is_active' => $ann->is_active]);

        return response()->json(['data' => $ann]);
    }

    public function deleteAnnouncement(Request $request, int $id): JsonResponse
    {
        $ann = Announcement::findOrFail($id);
        AuditLogger::record($request, 'deleted', 'Announcement', $ann->id, ['title_es' => $ann->title_es]);
        $ann->delete();

        return response()->json(['message' => 'Anuncio eliminado.']);
    }

    // --- Site Settings ---
    public function getSettings(): JsonResponse
    {
        return response()->json([
            'data' => SiteSetting::all()->pluck('value', 'key'),
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'key' => 'required|string|max:120',
            'value' => 'required|array',
        ]);

        $setting = SiteSetting::updateOrCreate(
            ['key' => $validated['key']],
            [
                'value' => $validated['value'],
                'updated_by' => $request->user()?->id,
            ]
        );

        AuditLogger::record($request, 'updated', 'SiteSetting', $setting->id, null, ['key' => $setting->key]);

        return response()->json([
            'message' => 'Configuración guardada correctamente.',
            'data' => $setting,
        ]);
    }

    // --- Audit Logs ---
    public function auditLogs(): JsonResponse
    {
        return response()->json(
            AuditLog::with('user:id,name,email')->latest()->paginate(30)
        );
    }
}
