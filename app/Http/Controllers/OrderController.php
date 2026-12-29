<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class OrderController extends Controller
{
    public function index()
    {
        Log::info('ORDER index function');
        return response()->json(
            Order::orderBy('order_id')->get()
        );
    }

    public function getOrderDetails(Request $request)
    {
        $request->validate([
            'order_id' => 'required|string',
            'phone_last4' => 'required|digits:4'
        ]);

        $order = Order::where('order_id', $request->order_id)
            ->where('phone_last4', $request->phone_last4)
            ->first();

        Log::info('DATABASE ORDER getOrderDetails', [
            'request' => $request,
        ]);
        $startTime = microtime(true);

        Log::info('ORDER API STARTED', [
            'order_id' => $request->input('order_id'),
            'time' => now()->toDateTimeString()
        ]);
        Log::info('ORDER DATABASE QUERY COMPLETED', [
            'found' => (bool) $order,
            'duration_ms' => round(
                (microtime(true) - $startTime) * 1000,
                2
            )
        ]);
        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found or verification failed.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'order' => $order,
            Log::info('DATABASE ORDER getOrderDetails', [
                'order' => $order
            ]),
        ]);
    }

    public function cancelOrder(Request $request)
    {
        $request->validate([
            'order_id' => 'required|string',
            'phone_last4' => 'required|digits:4',
            'confirmed' => 'required|boolean'
        ]);

        $order = Order::where('order_id', $request->order_id)
            ->where('phone_last4', $request->phone_last4)
            ->first();

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Order verification failed.'
            ], 404);
        }

        if (!$request->boolean('confirmed')) {
            return response()->json([
                'success' => false,
                'message' => 'Customer confirmation is required.'
            ], 422);
        }

        if ($order->status !== 'Processing') {
            return response()->json([
                'success' => false,
                'message' => 'Only Processing orders can be cancelled.',
                'current_status' => $order->status
            ], 422);
        }

        $order->update([
            'status' => 'Cancelled'
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Order cancelled successfully.',
            'order' => $order
        ]);
    }

    public function resetDemoData()
    {
        \Illuminate\Support\Facades\Artisan::call(
            'db:seed',
            ['--class' => 'OrderSeeder']
        );

        return response()->json([
            'success' => true,
            'message' => 'Demo orders restored.'
        ]);
    }
}
