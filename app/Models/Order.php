<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    protected $table = 'orders';

    protected $fillable = [
        'order_id',
        'customer_name',
        'phone_last4',
        'item',
        'amount',
        'payment_type',
        'status',
        'tracking_number',
        'notes',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
    ];
}
