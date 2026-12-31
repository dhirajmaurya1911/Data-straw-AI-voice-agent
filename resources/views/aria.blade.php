<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Aura Skincare | Aria AI Voice Agent</title>

    <meta name="csrf-token" content="{{ csrf_token() }}">

    @vite(['resources/css/app.css', 'resources/js/app.js'])

    <style>
        body {
            background: #f4f6fb;
            font-family: Arial, sans-serif;
            color: #273043;
        }

        .main-container {
            max-width: 1250px;
            margin: 35px auto;
            padding: 15px;
        }

        .main-card {
            background: white;
            padding: 25px;
            border-radius: 16px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, .06);
            margin-bottom: 25px;
        }

        .brand {
            color: #198754;
            font-weight: bold;
        }

        .call-button {
            padding: 13px 30px;
            border: none;
            border-radius: 30px;
            color: white;
            cursor: pointer;
            margin: 5px;
        }

        #startCall {
            background: #198754;
        }

        #endCall {
            background: #dc3545;
        }

        #endCall:disabled {
            opacity: .5;
            cursor: not-allowed;
        }

        .status-badge {
            padding: 8px 18px;
            border-radius: 20px;
            background: #e9ecef;
            display: inline-block;
            margin: 10px;
        }

        .settings {
            background: #f8f9fa;
            padding: 22px;
            border-radius: 12px;
        }

        .setting-group {
            margin-bottom: 20px;
        }

        .setting-group label {
            font-weight: 600;
            margin-bottom: 7px;
            display: block;
        }

        #transcript {
            height: 320px;
            overflow-y: auto;
            background: #f8f9fa;
            padding: 15px;
            border-radius: 10px;
            border: 1px solid #dee2e6;
        }

        .message {
            padding: 12px;
            border-radius: 10px;
            margin-bottom: 12px;
            max-width: 85%;
        }

        .customer-message {
            background: #e3f2fd;
            margin-left: auto;
        }

        .aria-message {
            background: #e8f5e9;
        }

        .message small {
            display: block;
            color: #6c757d;
            margin-top: 5px;
        }

        .metric-card {
            border: 1px solid #eee;
            border-radius: 12px;
            padding: 18px;
            background: white;
            height: 100%;
        }

        .metric-card h3 {
            color: #198754;
        }

        .section-title {
            font-weight: 700;
            margin-bottom: 18px;
        }

        .response-box {
            background: #f8f9fa;
            padding: 12px;
            border-radius: 8px;
        }

        .voice-note {
            color: #dc3545;
            font-size: 12px;
        }

        .handoff-card {
            border-left: 5px solid #dc3545;
            background: #fff5f5;
            padding: 20px;
            border-radius: 8px;
        }

        .hidden-section {
            display: none;
        }

        .form-control,
        .form-select {
            padding: 10px;
        }

        .table {
            vertical-align: middle;
        }

        @media(max-width: 768px) {
            .main-card {
                padding: 15px;
            }

            .call-button {
                width: 100%;
            }
        }
    </style>
</head>

<body>

    <div class="main-container">

        <!-- HEADER -->

        <div class="main-card">
            <div class="d-flex justify-content-between align-items-center flex-wrap">

                <div>
                    <h2 class="brand">Aura Skincare</h2>
                    <p class="text-muted mb-0">Aria AI Customer Support Assistant</p>
                </div>

                <span class="badge bg-success p-2">
                    AI Voice Agent
                </span>

            </div>
        </div>


        <!-- CALL SUMMARY -->

        <div class="row g-3 mb-4">

            <div class="col-md-3 col-6">
                <div class="metric-card">
                    <small>Total Calls</small>
                    <h3 id="totalCalls">0</h3>
                </div>
            </div>

            <div class="col-md-3 col-6">
                <div class="metric-card">
                    <small>Resolved</small>
                    <h3 id="resolvedCalls">0</h3>
                </div>
            </div>

            <div class="col-md-3 col-6">
                <div class="metric-card">
                    <small>Pending</small>
                    <h3 id="pendingCalls">0</h3>
                </div>
            </div>

            <div class="col-md-3 col-6">
                <div class="metric-card">
                    <small>Human Handoffs</small>
                    <h3 id="humanCalls">0</h3>
                </div>
            </div>

        </div>


        <div class="row g-4">

            <!-- LEFT SIDE -->

            <div class="col-lg-7">

                <!-- VOICE CALL -->

                <div class="main-card text-center">

                    <h4 class="section-title">Live Voice Conversation</h4>

                    <div class="mb-3">

                        <span class="status-badge">
                            Status:
                            <strong id="callStatus" aria-live="polite">
                                Not Connected
                            </strong>
                        </span>

                    </div>

                    <div class="mb-3">

                        <button id="startCall" class="call-button">
                            🎙 Start Call
                        </button>

                        <button id="endCall" class="call-button" disabled>
                            End Call
                        </button>

                    </div>

                    <div id="errorMessage" class="alert alert-danger hidden-section" role="alert"></div>

                    <p class="text-muted">
                        Speak naturally with Aria in English, Hindi or Hinglish.
                    </p>

                    <hr>

                    <div class="text-start">

                        <div class="d-flex justify-content-between align-items-center mb-3">

                            <h5>Conversation Transcript</h5>

                            <span class="badge bg-success" id="conversationLanguage">
                                Auto Language
                            </span>

                        </div>

                        <div id="transcript" aria-live="polite">

                            <p class="text-muted text-center">
                                Your conversation will appear here.
                            </p>

                        </div>

                    </div>

                    <div class="response-box mt-3 text-start">

                        <strong>Response Time:</strong>

                        <span id="responseTime">--</span>

                        <br>

                        <strong>Last Reply:</strong>

                        <span id="lastReplyTime">--</span>

                    </div>

                </div>


                <!-- ORDER VERIFICATION -->

                <div class="main-card">

                    <h5 class="section-title">Order Verification</h5>

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label class="form-label">Order ID</label>

                            <input type="text" id="order_id" class="form-control" placeholder="Example: ORD-103">

                        </div>

                        <div class="col-md-6">

                            <label class="form-label">Phone Last 4 Digits</label>

                            <input type="text" id="phone_last4" class="form-control" maxlength="4"
                                inputmode="numeric" placeholder="Example: 1177">

                        </div>

                    </div>

                    <div class="mt-3">

                        <button type="button" id="verifyOrder" class="btn btn-primary">
                            Verify Order
                        </button>

                    </div>

                    <div id="orderResult" class="mt-3"></div>

                </div>


                <!-- HUMAN HANDOFF -->

                <div class="main-card">

                    <h4>Human Handoff</h4>

                    <div id="handoffHistory">
                        <p>Loading handoff requests...</p>
                    </div>

                    <div id="handoffPanel" class="handoff-card hidden-section">

                        <h6 class="text-danger">
                            Customer Support Transfer
                        </h6>

                        <p>
                            <strong>Customer:</strong>
                            <span id="handoffCustomer">--</span>
                        </p>

                        <p>
                            <strong>Order:</strong>
                            <span id="handoffOrder">--</span>
                        </p>

                        <p>
                            <strong>Reason:</strong>
                            <span id="handoffReason">--</span>
                        </p>

                        <p>
                            <strong>Summary:</strong>
                            <span id="handoffSummary">--</span>
                        </p>

                        <span class="badge bg-danger">
                            Human Handoff Requested
                        </span>

                    </div>

                    <p id="noHandoff" class="text-muted">
                        No human handoff requested during this call.
                    </p>

                </div>

            </div>


            <!-- RIGHT SIDE -->

            <div class="col-lg-5">

                <!-- VOICE CONTROL PANEL -->

                <div class="main-card">

                    <h5 class="section-title">Voice Control Panel</h5>

                    <div class="settings">

                        <!-- SPEED -->

                        <div class="setting-group">

                            <label for="speed">
                                Voice Speed:
                                <span id="speedValue"></span>
                            </label>

                            <input type="range" id="speed" class="form-range" min="0.7" max="1.3"
                                step="0.1" value="1">

                        </div>


                        <!-- TONE -->

                        <div class="setting-group">

                            <label for="tone">Tone</label>

                            <select id="tone" class="form-select">

                                <option value="Friendly">Friendly</option>

                                <option value="Formal">Formal</option>

                                <option value="Empathetic">Empathetic</option>

                            </select>

                        </div>


                        <!-- VOICE -->

                        <div class="setting-group">

                            <label for="voice">Voice</label>

                            <select id="voice" class="form-select">

                                <option value="voice1">Voice 1</option>

                                <option value="voice2">Voice 2</option>

                            </select>

                            <button type="button" id="previewVoice" class="btn btn-outline-secondary btn-sm mt-2">
                                ▶ Preview Voice
                            </button>

                        </div>


                        <!-- LANGUAGE -->

                        <div class="setting-group">

                            <label for="language">Language</label>

                            <select id="language" class="form-select">

                                <option value="Auto">Auto Detect</option>

                                <option value="English">English</option>

                                <option value="Hindi">Hindi</option>

                                <option value="Hinglish">Hinglish</option>

                            </select>

                        </div>


                        <!-- REPLY LENGTH -->

                        <div class="setting-group">

                            <label for="replyLength">Reply Length</label>

                            <select id="replyLength" class="form-select">

                                <option value="Short">Short</option>

                                <option value="Detailed">Detailed</option>

                            </select>

                        </div>


                        <!-- CUSTOM INSTRUCTIONS -->

                        <div class="setting-group">

                            <label for="instructions">
                                Custom Instructions
                            </label>

                            <textarea id="instructions" class="form-control" rows="4"
                                placeholder="Example: Tell customers about this week's offer, 10% off orders above 999."></textarea>

                            <small class="text-muted">
                                Brand policies always override custom instructions.
                            </small>

                        </div>


                        <div class="alert alert-info p-2">

                            <small>
                                Speed and tone apply from the next reply.
                                Other settings may apply from the next call,
                                depending on voice provider support.
                            </small>

                        </div>


                        <button type="button" id="resetSettings" class="btn btn-warning w-100">

                            Reset Settings

                        </button>

                    </div>

                </div>


                <!-- SAMPLE ORDERS -->

                <div class="main-card">

                    <h5 class="section-title">Test Helper - Sample Orders</h5>

                    <p class="text-muted">
                        Use these details to test order verification.
                    </p>

                    <div class="table-responsive">

                        <table class="table table-bordered table-sm">

                            <thead class="table-light">

                                <tr>
                                    <th>Order ID</th>
                                    <th>Phone</th>
                                    <th>Status</th>
                                </tr>

                            </thead>

                            <tbody id="orders">

                                <tr>
                                    <td>ORD-101</td>
                                    <td>4321</td>
                                    <td>Out for Delivery</td>
                                </tr>

                                <tr>
                                    <td>ORD-102</td>
                                    <td>8890</td>
                                    <td>Delivered</td>
                                </tr>

                                <tr>
                                    <td>ORD-103</td>
                                    <td>1177</td>
                                    <td>Processing</td>
                                </tr>

                                <tr>
                                    <td>ORD-104</td>
                                    <td>5602</td>
                                    <td>Delivered</td>
                                </tr>

                                <tr>
                                    <td>ORD-105</td>
                                    <td>7345</td>
                                    <td>Shipped</td>
                                </tr>

                                <tr>
                                    <td>ORD-106</td>
                                    <td>2468</td>
                                    <td>Delivered</td>
                                </tr>

                            </tbody>

                        </table>

                    </div>

                    <button type="button" id="resetDemo" class="btn btn-outline-warning w-100">

                        Reset Demo Data

                    </button>

                </div>

            </div>

        </div>


        <!-- CALL HISTORY -->

        <div class="main-card">

            <h5 class="section-title">Call History</h5>

            <div class="table-responsive">

                <table class="table table-bordered table-hover">

                    <thead class="table-light">

                        <tr>
                            <th>Call ID</th>
                            <th>Customer Intent</th>
                            <th>Order ID</th>
                            <th>Resolution</th>
                            <th>Language</th>
                            <th>Date</th>
                            <th>Action</th>
                        </tr>

                    </thead>

                    <tbody id="callHistory">

                        <tr>
                            <td colspan="7" class="text-center text-muted">
                                No call history available.
                            </td>
                        </tr>

                    </tbody>

                </table>

            </div>

            <div id="callRecordDetails" class="mt-3"></div>

        </div>


        <!-- FOOTER -->

        <div class="text-center text-muted mb-4">

            <small>
                Aura Skincare | Powered by Aria AI Voice Assistant
            </small>

        </div>

    </div>

</body>

</html>
