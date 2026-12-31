<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DashboardController;

Route::get('/', function () {
    return view('aria');
});

Route::get('/orders-test', function () {
    return view('orders');
});

// Manager Dashboard
Route::get('/dashboard', [
    DashboardController::class,
    'index'
])->name('dashboard');
