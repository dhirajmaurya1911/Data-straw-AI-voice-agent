<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class OrderController extends Controller
{
    // Read orders from JSON file
    private function getOrders()
    {
        $file = storage_path('app/orders.json');

        if (!file_exists($file)) {
            Log::error('Orders JSON file not found: ' . $file);
            return [];
        }

        $orders = json_decode(
            file_get_contents($file),
            true
        );

        if (!is_array($orders)) {
            Log::error('Invalid orders.json', [
                'error' => json_last_error_msg()
            ]);

            return [];
        }

        return $orders;
    }

    // Save orders to JSON file
    private function saveOrders($orders)
    {
        file_put_contents(
            storage_path('app/orders.json'),
            json_encode($orders, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
        );
    }

    // Get all orders
    public function index()
    {
        Log::info('JSON ORDER index function');

        return response()->json(
            collect($this->getOrders())->sortBy('order_id')->values()
        );
    }

    // Get order details
    public function getOrderDetails(Request $request)
    {
        $validated = $request->validate([
            'order_id' => 'required|string',
            'phone_last4' => 'required|digits:4'
        ]);

        $orders = $this->getOrders();

        $orderId = strtoupper(trim($validated['order_id']));
        $phone = $validated['phone_last4'];

        $order = collect($orders)->first(function ($item) use ($orderId, $phone) {

            return strtoupper(trim($item['order_id'])) === $orderId
                && (string) $item['phone_last4'] === $phone;
        });

        if (!$order) {
            return response()->json([
                'success' => false,
                'message' => 'Order not found or verification failed.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Order verified successfully.',
            'order' => $order
        ]);
    }

    // Cancel order
    public function cancelOrder(Request $request)
    {
        $request->validate([
            'order_id' => 'required|string',
            'phone_last4' => 'required|digits:4',
            'confirmed' => 'required|boolean'
        ]);

        $orders = $this->getOrders();

        $orderIndex = null;

        foreach ($orders as $index => $order) {
            if (
                strtoupper($order['order_id']) ===
                strtoupper($request->order_id)
                && $order['phone_last4'] === $request->phone_last4
            ) {
                $orderIndex = $index;
                break;
            }
        }

        if ($orderIndex === null) {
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

        if ($orders[$orderIndex]['status'] !== 'Processing') {
            return response()->json([
                'success' => false,
                'message' => 'Only Processing orders can be cancelled.',
                'current_status' => $orders[$orderIndex]['status']
            ], 422);
        }

        $orders[$orderIndex]['status'] = 'Cancelled';

        $this->saveOrders($orders);

        return response()->json([
            'success' => true,
            'message' => 'Order cancelled successfully.',
            'order' => $orders[$orderIndex]
        ]);
    }

    // Reset demo data
    public function resetDemoData()
    {
        return response()->json([
            'success' => false,
            'message' => 'Database seeder reset is disabled in JSON mode.'
        ], 422);
    }
}
