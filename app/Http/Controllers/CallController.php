<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\CallLog;
use Illuminate\Http\Request;

class CallController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'call_id' => 'required|string',
            'transcript' => 'required|array',
            'settings' => 'required|array'
        ]);

        $log = CallLog::updateOrCreate(
            ['call_id' => $data['call_id']],
            [
                'transcript' => json_encode($data['transcript']),
                'voice_settings' => $data['settings'],
                'resolution_status' => 'PENDING'
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Call saved.',
            'call' => $log
        ]);
    }

    public function history()
    {
        return response()->json(
            CallLog::latest()->get()
        );
    }

    public function show($id)
    {
        return response()->json(
            CallLog::findOrFail($id)
        );
    }
}
