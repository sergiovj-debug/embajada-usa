<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\Faq;
use App\Models\LegalBasis;
use App\Models\Procedure;
use App\Models\ProcedureCategory;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PublicCatalogController extends Controller
{
    public function health(): JsonResponse
    {
        $dbStatus = 'ok';
        $driver = DB::connection()->getDriverName();
        try {
            DB::select('SELECT 1');
        } catch (\Throwable $e) {
            $dbStatus = 'error';
        }

        return response()->json([
            'status' => $dbStatus === 'ok' ? 'ok' : 'degraded',
            'database' => $dbStatus,
            'driver' => $driver,
            'service' => 'Embajada de Venezuela en EE. UU. — Consular API v1',
            'timezone' => 'America/New_York',
            'timestamp' => now('America/New_York')->toIso8601String(),
        ]);
    }

    public function bootstrap(): JsonResponse
    {
        $settings = SiteSetting::all()->pluck('value', 'key');

        $now = now();
        $announcements = Announcement::where('is_active', true)
            ->where(fn ($q) => $q->whereNull('starts_at')->orWhere('starts_at', '<=', $now))
            ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>=', $now))
            ->orderByDesc('priority')
            ->orderByDesc('id')
            ->get();

        $categories = ProcedureCategory::where('is_active', true)
            ->withCount(['procedures as active_procedures_count' => fn ($q) => $q->where('is_active', true)])
            ->orderBy('sort_order')
            ->get();

        $featuredFaqs = Faq::where('is_active', true)
            ->where('is_featured', true)
            ->orderBy('sort_order')
            ->take(8)
            ->get();

        return response()->json([
            'settings' => $settings,
            'announcements' => $announcements,
            'categories' => $categories,
            'featured_faqs' => $featuredFaqs,
            'stats' => [
                'active_procedures' => Procedure::where('is_active', true)->count(),
                'appointment_procedures' => Procedure::where('is_active', true)->where('requires_appointment', true)->count(),
                'legal_bases' => LegalBasis::where('is_active', true)->count(),
                'coverage_states' => 50,
            ],
        ]);
    }

    public function procedures(Request $request): JsonResponse
    {
        $query = Procedure::with(['category:id,slug,name_es,name_en,icon,accent_color'])
            ->withCount(['activeRequirements as requirements_count'])
            ->where('is_active', true)
            ->whereHas('category', fn ($q) => $q->where('is_active', true))
            ->orderBy('sort_order')
            ->orderBy('id');

        if ($category = $request->string('category')->trim()->value()) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category));
        }

        if ($status = $request->string('status')->trim()->value()) {
            $query->where('status', $status);
        }

        if ($request->boolean('requires_appointment')) {
            $query->where('requires_appointment', true);
        }

        if ($search = $request->string('q')->trim()->value()) {
            $like = '%' . mb_strtolower($search) . '%';
            $query->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(title_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(title_en) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(short_description_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(short_description_en) LIKE ?', [$like]);
            });
        }

        return response()->json([
            'data' => $query->get(),
        ]);
    }

    public function showProcedure(string $slug): JsonResponse
    {
        $procedure = Procedure::with([
            'category',
            'activeRequirements',
            'legalBases' => fn ($q) => $q->where('legal_bases.is_active', true)->orderBy('legal_bases.sort_order'),
            'activeFaqs',
        ])
            ->where('slug', $slug)
            ->where('is_active', true)
            ->first();

        if (! $procedure || ! $procedure->category?->is_active) {
            return response()->json(['message' => 'Trámite no encontrado o no disponible.'], 404);
        }

        return response()->json(['data' => $procedure]);
    }

    public function faqs(Request $request): JsonResponse
    {
        $query = Faq::with('procedure:id,slug,title_es,title_en')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id');

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        if ($cat = $request->string('category_slug')->trim()->value()) {
            $query->where('category_slug', $cat);
        }

        if ($procId = $request->integer('procedure_id')) {
            $query->where('procedure_id', $procId);
        }

        if ($search = $request->string('q')->trim()->value()) {
            $like = '%' . mb_strtolower($search) . '%';
            $query->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(question_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(question_en) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(answer_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(answer_en) LIKE ?', [$like]);
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function legalBases(Request $request): JsonResponse
    {
        $query = LegalBasis::where('is_active', true)->orderBy('sort_order');

        if ($jurisdiction = $request->string('jurisdiction')->trim()->value()) {
            $query->where('jurisdiction', $jurisdiction);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function search(Request $request): JsonResponse
    {
        $term = $request->string('q')->trim()->value();
        if (mb_strlen($term) < 2) {
            return response()->json([
                'procedures' => [],
                'faqs' => [],
                'legal_bases' => [],
            ]);
        }

        $like = '%' . mb_strtolower($term) . '%';

        $procedures = Procedure::with('category:id,slug,name_es,name_en')
            ->where('is_active', true)
            ->whereHas('category', fn ($q) => $q->where('is_active', true))
            ->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(title_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(title_en) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(short_description_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(short_description_en) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(full_content_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(full_content_en) LIKE ?', [$like]);
            })
            ->orderBy('sort_order')
            ->take(8)
            ->get(['id', 'category_id', 'slug', 'title_es', 'title_en', 'short_description_es', 'short_description_en', 'status', 'internal_route', 'external_url', 'icon']);

        $faqs = Faq::where('is_active', true)
            ->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(question_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(question_en) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(answer_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(answer_en) LIKE ?', [$like]);
            })
            ->take(6)
            ->get(['id', 'procedure_id', 'category_slug', 'question_es', 'question_en', 'answer_es', 'answer_en']);

        $legalBases = LegalBasis::where('is_active', true)
            ->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(title_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(title_en) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(citation_es) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(summary_es) LIKE ?', [$like]);
            })
            ->take(5)
            ->get(['id', 'code', 'jurisdiction', 'title_es', 'title_en', 'citation_es', 'citation_en']);

        return response()->json([
            'procedures' => $procedures,
            'faqs' => $faqs,
            'legal_bases' => $legalBases,
        ]);
    }
}
