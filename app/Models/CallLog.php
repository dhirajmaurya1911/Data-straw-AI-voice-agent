<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CallLog extends Model
{
    protected $fillable = [
        'call_id',
        'customer_intent',
        'order_id',
        'customer_verified',
        'resolution_status',
        'tools_used',
        'handed_off_to_human',
        'language',
        'customer_sentiment',
        'voice_settings',
        'transcript',
        'call_summary'
    ];

    protected $casts = [
        'customer_verified' => 'boolean',
        'handed_off_to_human' => 'boolean',
        'tools_used' => 'array',
        'voice_settings' => 'array'
    ];
}
