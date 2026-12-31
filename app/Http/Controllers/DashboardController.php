<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Http;

class DashboardController extends Controller
{
    public function index()
    {
        $calls = [];
        $handoffs = [];

        try {
            $response = Http::withToken(config('services.vapi.secret'))
                ->acceptJson()
                ->timeout(20)
                ->get('https://api.vapi.ai/call', [
                    'limit' => 100,
                    'assistantId' => config('services.vapi.assistant_id'),
                ]);

            if ($response->successful()) {
                $data = $response->json();

                $calls = is_array($data) && array_is_list($data)
                    ? $data
                    : ($data['data'] ?? $data['calls'] ?? []);
            }
        } catch (\Throwable $e) {
            report($e);
        }

        try {
            $response = Http::acceptJson()
                ->timeout(10)
                ->get(url('/api/handoffs'));

            if ($response->successful()) {
                $data = $response->json();

                $handoffs = is_array($data) && array_is_list($data)
                    ? $data
                    : ($data['handoffs'] ?? $data['data'] ?? []);
            }
        } catch (\Throwable $e) {
            report($e);
        }

        $totalCalls = count($calls);

        $resolvedCalls = collect($calls)->filter(function ($call) {
            $evaluation = data_get($call, 'analysis.successEvaluation');

            return $evaluation === true || $evaluation === 'true';
        })->count();

        $pendingCalls = max(0, $totalCalls - $resolvedCalls);

        $humanCalls = count($handoffs);

        $recentCalls = array_slice($calls, 0, 10);

        return view('dashboard', compact(
            'totalCalls',
            'resolvedCalls',
            'pendingCalls',
            'humanCalls',
            'recentCalls'
        ));
    }
}
