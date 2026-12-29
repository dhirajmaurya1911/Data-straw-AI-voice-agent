<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Order;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $orders = [
            [
                'order_id' => 'ORD-101',
                'customer_name' => 'Priya Sharma',
                'phone_last4' => '4321',
                'item' => 'Vitamin C Serum (30ml)',
                'amount' => 699,
                'payment_type' => 'Prepaid',
                'status' => 'Out for Delivery',
                'tracking_number' => 'BD-982103',
                'notes' => 'Expected by 6 PM today'
            ],
            [
                'order_id' => 'ORD-102',
                'customer_name' => 'Rahul Verma',
                'phone_last4' => '8890',
                'item' => 'Hydrating Sunscreen SPF 50',
                'amount' => 499,
                'payment_type' => 'Prepaid',
                'status' => 'Delivered',
                'tracking_number' => 'DL-441029',
                'notes' => 'Delivered 14 days ago'
            ],
            [
                'order_id' => 'ORD-103',
                'customer_name' => 'Ananya Patel',
                'phone_last4' => '1177',
                'item' => 'Green Tea Face Wash + Toner',
                'amount' => 850,
                'payment_type' => 'COD',
                'status' => 'Processing',
                'tracking_number' => null,
                'notes' => 'Ordered 3 hours ago'
            ],
            [
                'order_id' => 'ORD-104',
                'customer_name' => 'Karan Mehta',
                'phone_last4' => '5602',
                'item' => 'Night Repair Cream',
                'amount' => 1250,
                'payment_type' => 'Prepaid',
                'status' => 'Delivered',
                'tracking_number' => 'BD-982377',
                'notes' => 'Delivered 3 days ago'
            ],
            [
                'order_id' => 'ORD-105',
                'customer_name' => 'Sneha Iyer',
                'phone_last4' => '7345',
                'item' => 'Skincare Gift Box',
                'amount' => 2799,
                'payment_type' => 'Prepaid',
                'status' => 'Shipped',
                'tracking_number' => 'DL-441506',
                'notes' => 'Expected in 2 days'
            ],
            [
                'order_id' => 'ORD-106',
                'customer_name' => 'Imran Khan',
                'phone_last4' => '2468',
                'item' => 'Rose Toner (glass bottle)',
                'amount' => 450,
                'payment_type' => 'COD',
                'status' => 'Delivered',
                'tracking_number' => 'BD-982410',
                'notes' => 'Delivered yesterday'
            ],
        ];

        foreach ($orders as $order) {
            Order::updateOrCreate(
                ['order_id' => $order['order_id']],
                $order
            );
        }
    }
}
