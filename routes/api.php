<?php

use App\Http\Controllers\CallController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\VapiWebhookController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});


Route::get('/orders', [OrderController::class, 'index']);

Route::post('/orders/details', [
    OrderController::class,
    'getOrderDetails'
]);

Route::post('/orders/cancel', [
    OrderController::class,
    'cancelOrder'
]);

Route::post('/orders/reset', [
    OrderController::class,
    'resetDemoData'
]);

Route::post('/vapi/webhook', [
    VapiWebhookController::class,
    'handle'
]);

Route::get('/handoffs', [
    VapiWebhookController::class,
    'handoffHistory'
]);

// Route::post('/calls', [CallController::class, 'store']);

Route::get('/calls', [CallController::class, 'history']);
Route::get('/calls/{id}', [CallController::class, 'show']);

Route::get('/dashboard', [
    DashboardController::class,
    'index'
]);
