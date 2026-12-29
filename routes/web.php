<?php

use Illuminate\Support\Facades\Route;
use App\Models\Order;

Route::get('/', function () {
    return view('aria');
});

Route::get('/orders-test', function () {
    return view('orders');
});
