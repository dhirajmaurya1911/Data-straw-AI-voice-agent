<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\CallLog;
use App\Models\Handoff;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB as FacadesDB;
use Illuminate\Support\Facades\Log;

class VapiWebhookController extends Controller
{
    public function handle(Request $request)
    {
        $message = $request->input('message', []);

        Log::info('Vapi webhook hit', [$request]);

        if (($message['type'] ?? '') !== 'tool-calls') {
            return response()->json([
                'message' => 'Event received'
            ]);
        }

        $results = [];

        foreach ($message['toolCallList'] ?? [] as $toolCall) {

            $toolCallId = $toolCall['id'];

            // Vapi sends either function.{name,arguments} or name + arguments/parameters
            $name = $toolCall['function']['name'] ?? $toolCall['name'] ?? '';

            $args = $toolCall['function']['arguments']
                ?? $toolCall['arguments']
                ?? $toolCall['parameters']
                ?? [];

            if (is_string($args)) {
                $args = json_decode($args, true) ?? [];
            }

            // Speech-to-text may give "ord 103" or "ORD103"
            if (!empty($args['order_id'])) {
                $args['order_id'] = 'ORD-' . preg_replace('/\D/', '', $args['order_id']);
            }

            Log::info('Vapi tool call', ['name' => $name, 'order_id' => $args['order_id'] ?? null]);

            try {
                $result = match ($name) {
                    'get_order_details' =>
                    $this->getOrderDetails($args),

                    'cancel_order' =>
                    $this->cancelOrder($args),

                    'transfer_to_human' =>
                    $this->transferToHuman($args, $message),

                    default => [
                        'success' => false,
                        'message' => 'Unknown tool.'
                    ]
                };
            } catch (\Throwable $e) {
                Log::error('Vapi tool failed', ['name' => $name, 'error' => $e->getMessage()]);

                $result = ['success' => false, 'message' => 'System error. Offer a human agent.'];
            }

            $results[] = [
                'toolCallId' => $toolCallId,
                'result' => json_encode($result)
            ];
        }

        return response()->json([
            'results' => $results
        ]);
    }

    private function getOrderDetails($args)
    {
        Log::info('getOrderDetails before query');
        $order = Order::where(
            'order_id',
            $args['order_id'] ?? ''
        )->where(
            'phone_last4',
            $args['phone_last4'] ?? ''
        )->first();
        Log::info('getOrderDetails after query', [$order]);
        if (!$order) {
            return [
                'success' => false,
                'message' => 'Verification failed. Please check your details.'
            ];
        }

        return [
            'success' => true,
            'message' => 'Customer verified.',
            'order' => [
                'order_id' => $order->order_id,
                'customer_name' => $order->customer_name,
                'item' => $order->item,
                'amount' => $order->amount,
                'status' => $order->status,
                'tracking_number' => $order->tracking_number,
                'notes' => $order->notes
            ]
        ];
    }

    private function cancelOrder($args)
    {
        if (!filter_var($args['confirmed'] ?? false, FILTER_VALIDATE_BOOLEAN)) {
            return [
                'success' => false,
                'message' => 'Customer confirmation required.'
            ];
        }

        $order = Order::where(
            'order_id',
            $args['order_id'] ?? ''
        )->where(
            'phone_last4',
            $args['phone_last4'] ?? ''
        )->lockForUpdate()->first();

        if (!$order) {
            return [
                'success' => false,
                'message' => 'Verification failed.'
            ];
        }

        return FacadesDB::transaction(function () use ($order) {

            $order = Order::whereKey($order->id)
                ->lockForUpdate()
                ->first();

            if ($order->status !== 'Processing') {
                return [
                    'success' => false,
                    'message' => 'Cancellation not allowed.',
                    'current_status' => $order->status
                ];
            }

            $order->update([
                'status' => 'Cancelled'
            ]);

            return [
                'success' => true,
                'message' => 'Order cancelled successfully.',
                'order_id' => $order->order_id,
                'status' => $order->status
            ];
        });
    }

    private function transferToHuman($args, $message)
    {
        $path = 'handoffs.json';

        $handoffs = \Storage::exists($path)
            ? json_decode(\Storage::get($path), true)
            : [];

        $handoffs = is_array($handoffs) ? $handoffs : [];

        $handoff = [
            'id' => count($handoffs) + 1,
            'call_id' => $message['call']['id'] ?? 'UNKNOWN',
            'customer' => $args['customer_name'] ?? 'Unknown',
            'order_id' => $args['order_id'] ?? null,
            'reason' => $args['reason'] ?? 'Customer requested assistance',
            'summary' => $args['summary'] ?? '',
            'status' => 'pending',
            'created_at' => now()->toDateTimeString()
        ];

        $handoffs[] = $handoff;

        \Storage::put(
            $path,
            json_encode($handoffs, JSON_PRETTY_PRINT)
        );

        return [
            'success' => true,
            'message' => 'Human handoff request saved successfully.',
            'handoff' => $handoff
        ];
    }

    public function handoffHistory()
    {
        $path = 'handoffs.json';

        $handoffs = \Storage::exists($path)
            ? json_decode(\Storage::get($path), true)
            : [];

        return response()->json([
            'success' => true,
            'handoffs' => array_reverse($handoffs ?? [])
        ]);
    }
}
