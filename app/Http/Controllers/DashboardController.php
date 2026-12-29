<?php

namespace App\Http\Controllers;

use App\Models\CallLog;

class DashboardController extends Controller
{
    public function index()
    {
        $totalCalls = CallLog::count();

        $resolvedCalls = CallLog::where(
            'resolution_status',
            'RESOLVED'
        )->count();

        $pendingCalls = CallLog::where(
            'resolution_status',
            'PENDING'
        )->count();

        $humanCalls = CallLog::where(
            'handed_off_to_human',
            true
        )->count();

        $recentCalls = CallLog::latest()
            ->take(10)
            ->get();

        return view('dashboard', compact(
            'totalCalls',
            'resolvedCalls',
            'pendingCalls',
            'humanCalls',
            'recentCalls'
        ));
    }
}
