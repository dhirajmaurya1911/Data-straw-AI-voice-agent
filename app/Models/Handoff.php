<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Handoff extends Model
{
    use HasFactory;

    protected $fillable = [
        'call_id',
        'customer_name',
        'order_id',
        'reason',
        'summary',
    ];
}
