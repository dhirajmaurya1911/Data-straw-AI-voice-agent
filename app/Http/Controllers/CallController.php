<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\CallLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class CallController extends Controller
{
    // public function store(Request $request)
    // {
    //     $data = $request->validate([
    //         'call_id' => 'required|string',
    //         'transcript' => 'required|array',
    //         'settings' => 'required|array'
    //     ]);

    //     $log = CallLog::updateOrCreate(
    //         ['call_id' => $data['call_id']],
    //         [
    //             'transcript' => json_encode($data['transcript']),
    //             'voice_settings' => $data['settings'],
    //             'resolution_status' => 'PENDING'
    //         ]
    //     );

    //     return response()->json([
    //         'success' => true,
    //         'message' => 'Call saved.',
    //         'call' => $log
    //     ]);
    // }

    public function history()
    {
        $response = Http::withToken(
            config('services.vapi.secret')
        )->acceptJson()->get('https://api.vapi.ai/call', [
            'limit' => 100,
            'assistantId' => config('services.vapi.assistant_id'),
        ]);

        if ($response->failed()) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to fetch Vapi call history.',
                'error' => $response->json()
            ], $response->status());
        }

        return response()->json([
            'success' => true,
            'calls' => $response->json()
        ]);
    }

    public function show($id)
    {
        $response = Http::withToken(
            config('services.vapi.secret')
        )->acceptJson()->get(
            'https://api.vapi.ai/call/' . $id
        );

        if ($response->failed()) {
            return response()->json([
                'success' => false,
                'message' => 'Unable to fetch call details.',
                'error' => $response->json()
            ], $response->status());
        }

        return response()->json([
            'success' => true,
            'call' => $response->json()
        ]);
    }
}
