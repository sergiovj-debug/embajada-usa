<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\UsCity;
use App\Models\UsCounty;
use App\Models\UsState;
use App\Models\VeCity;
use App\Models\VeState;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GeoCatalogController extends Controller
{
    public function usStates(Request $request): JsonResponse
    {
        $query = UsState::query()->orderBy('name');
        if ($region = $request->string('region')->trim()->value()) {
            $query->where('region', $region);
        }

        return response()->json([
            'data' => $query->get(['id', 'code', 'name', 'region']),
        ]);
    }

    public function usCounties(Request $request): JsonResponse
    {
        $query = UsCounty::query()->orderBy('name');
        if ($stateId = $request->integer('state_id')) {
            $query->where('us_state_id', $stateId);
        } elseif ($stateName = $request->string('state')->trim()->value()) {
            $state = UsState::where('name', $stateName)->orWhere('code', $stateName)->first();
            if ($state) {
                $query->where('us_state_id', $state->id);
            } else {
                return response()->json(['data' => []]);
            }
        }

        return response()->json([
            'data' => $query->get(['id', 'us_state_id', 'name']),
        ]);
    }

    public function usCities(Request $request): JsonResponse
    {
        $query = UsCity::query()->orderBy('name');
        if ($countyId = $request->integer('county_id')) {
            $query->where('us_county_id', $countyId);
        } elseif ($countyName = $request->string('county')->trim()->value()) {
            $countyQuery = UsCounty::where('name', $countyName);
            if ($stateName = $request->string('state')->trim()->value()) {
                $state = UsState::where('name', $stateName)->orWhere('code', $stateName)->first();
                if ($state) {
                    $countyQuery->where('us_state_id', $state->id);
                }
            }
            $county = $countyQuery->first();
            if ($county) {
                $query->where('us_county_id', $county->id);
            }
        }

        if ($stateId = $request->integer('state_id')) {
            $query->where('us_state_id', $stateId);
        } elseif ($stateName = $request->string('state')->trim()->value()) {
            $state = UsState::where('name', $stateName)->orWhere('code', $stateName)->first();
            if ($state) {
                $query->where('us_state_id', $state->id);
            } else {
                return response()->json(['data' => []]);
            }
        }

        return response()->json([
            'data' => $query->get(['id', 'us_state_id', 'us_county_id', 'name']),
        ]);
    }

    public function veStates(): JsonResponse
    {
        return response()->json([
            'data' => VeState::orderBy('name')->get(['id', 'code', 'name']),
        ]);
    }

    public function veCities(Request $request): JsonResponse
    {
        $query = VeCity::query()->orderBy('name');
        if ($stateId = $request->integer('state_id')) {
            $query->where('ve_state_id', $stateId);
        } elseif ($stateName = $request->string('state')->trim()->value()) {
            $state = VeState::where('name', $stateName)->orWhere('code', $stateName)->first();
            if ($state) {
                $query->where('ve_state_id', $state->id);
            } else {
                return response()->json(['data' => []]);
            }
        }

        return response()->json([
            'data' => $query->get(['id', 've_state_id', 'name']),
        ]);
    }
}
