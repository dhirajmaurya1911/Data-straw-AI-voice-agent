    <!DOCTYPE html>
    <html lang="en">

    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">

        <title>Aria Manager Dashboard</title>

        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>

    <body class="bg-light">

        <div class="container mt-5">

            <h2>Aura Skincare - Manager Dashboard</h2>
            <p class="text-muted">Aria AI Customer Support Overview</p>

            <!-- Dashboard Statistics -->
            <div class="row mt-4">

                <div class="col-md-3 mb-3">
                    <div class="card p-3 shadow-sm border-0">
                        <h6>Total Calls</h6>
                        <h2 id="totalCalls">{{ $totalCalls }}</h2>
                    </div>
                </div>

                <div class="col-md-3 mb-3">
                    <div class="card p-3 shadow-sm border-0">
                        <h6>Resolved</h6>
                        <h2 id="resolvedCalls" class="text-success">
                            {{ $resolvedCalls }}
                        </h2>
                    </div>
                </div>

                <div class="col-md-3 mb-3">
                    <div class="card p-3 shadow-sm border-0">
                        <h6>Pending</h6>
                        <h2 id="pendingCalls" class="text-warning">
                            {{ $pendingCalls }}
                        </h2>
                    </div>
                </div>

                <div class="col-md-3 mb-3">
                    <div class="card p-3 shadow-sm border-0">
                        <h6>Human Handoffs</h6>
                        <h2 id="humanCalls" class="text-primary">
                            {{ $humanCalls }}
                        </h2>
                    </div>
                </div>

            </div>

            <!-- Recent Calls -->
            <div class="card shadow-sm border-0 mt-4 mb-5">

                <div class="card-header bg-white py-3">
                    <h4 class="mb-0">Recent Calls</h4>
                </div>

                <div class="card-body">

                    <div class="table-responsive">

                        <table class="table table-bordered table-hover bg-white align-middle">

                            <thead class="table-light">
                                <tr>
                                    <th>Call ID</th>
                                    <th>Summary</th>
                                    <th>Order ID</th>
                                    <th>End Reason</th>
                                    <th>Language</th>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <!-- JavaScript loads Vapi call history here -->
                            <tbody id="callHistory">

                                <tr>
                                    <td colspan="7" class="text-center text-muted py-4">
                                        Loading calls...
                                    </td>
                                </tr>

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

        </div>


        <!-- ========================================= -->
        <!-- CALL DETAILS MODAL -->
        <!-- ========================================= -->

        <div class="modal fade" id="callDetailsModal" tabindex="-1" aria-labelledby="callDetailsModalLabel"
            aria-hidden="true">

            <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">

                <div class="modal-content">

                    <!-- Modal Header -->
                    <div class="modal-header bg-dark text-white">

                        <div>
                            <h5 class="modal-title" id="callDetailsModalLabel">
                                <i class="bi bi-telephone"></i>
                                Call Details
                            </h5>

                            <small class="text-light">
                                Call ID:
                                <span id="detailCallId">Loading...</span>
                            </small>
                        </div>

                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close">
                        </button>

                    </div>


                    <!-- Modal Body -->
                    <div class="modal-body">

                        <!-- Loading -->
                        <div id="callDetailsLoading" class="text-center py-5">

                            <div class="spinner-border text-primary" role="status">
                            </div>

                            <p class="mt-3 text-muted">
                                Loading call details...
                            </p>

                        </div>


                        <!-- Error -->
                        <div id="callDetailsError" class="alert alert-danger d-none">
                            Unable to load call details.
                        </div>


                        <!-- Details Content -->
                        <div id="callDetailsContent" class="d-none">

                            <!-- Summary Cards -->
                            <div class="row mb-4">

                                <div class="col-md-3 mb-3">
                                    <div class="card border-0 shadow-sm p-3 h-100">
                                        <small class="text-muted">Customer</small>
                                        <h6 id="detailCustomer" class="mt-2">
                                            Unknown Customer
                                        </h6>
                                    </div>
                                </div>

                                <div class="col-md-3 mb-3">
                                    <div class="card border-0 shadow-sm p-3 h-100">
                                        <small class="text-muted">Assistant</small>
                                        <h6 id="detailAssistant" class="mt-2">N/A</h6>
                                    </div>
                                </div>

                                <div class="col-md-3 mb-3">
                                    <div class="card border-0 shadow-sm p-3 h-100">
                                        <small class="text-muted">Duration</small>
                                        <h6 id="detailDuration" class="mt-2">N/A</h6>
                                    </div>
                                </div>

                                <div class="col-md-3 mb-3">
                                    <div class="card border-0 shadow-sm p-3 h-100">
                                        <small class="text-muted">Call Cost</small>
                                        <h6 id="detailCost" class="mt-2">N/A</h6>
                                    </div>
                                </div>

                            </div>


                            <!-- Tabs -->
                            <ul class="nav nav-tabs mb-3" id="callDetailsTabs">

                                <li class="nav-item">
                                    <button class="nav-link active" data-bs-toggle="tab" data-bs-target="#overviewTab"
                                        type="button">
                                        Overview
                                    </button>
                                </li>

                                <li class="nav-item">
                                    <button class="nav-link" data-bs-toggle="tab" data-bs-target="#transcriptTab"
                                        type="button">
                                        Transcript
                                    </button>
                                </li>

                                <li class="nav-item">
                                    <button class="nav-link" data-bs-toggle="tab" data-bs-target="#recordingTab"
                                        type="button">
                                        Recording
                                    </button>
                                </li>

                                <li class="nav-item">
                                    <button class="nav-link" data-bs-toggle="tab" data-bs-target="#technicalTab"
                                        type="button">
                                        Technical Details
                                    </button>
                                </li>

                            </ul>


                            <div class="tab-content">

                                <!-- Overview Tab -->
                                <div class="tab-pane fade show active" id="overviewTab">

                                    <div class="card border-0 bg-light p-3 mb-3">

                                        <h6>Call Summary</h6>

                                        <p id="detailSummary" class="mb-0 text-muted">
                                            No summary available.
                                        </p>

                                    </div>


                                    <div class="card border-0 bg-light p-3">

                                        <h6>Call Information</h6>

                                        <div class="table-responsive">

                                            <table class="table table-sm mb-0">

                                                <tbody>

                                                    <tr>
                                                        <th>Status</th>
                                                        <td id="detailStatus">N/A</td>
                                                    </tr>

                                                    <tr>
                                                        <th>Call Type</th>
                                                        <td id="detailType">N/A</td>
                                                    </tr>

                                                    <tr>
                                                        <th>Started At</th>
                                                        <td id="detailStartedAt">N/A</td>
                                                    </tr>

                                                    <tr>
                                                        <th>Ended At</th>
                                                        <td id="detailEndedAt">N/A</td>
                                                    </tr>

                                                    <tr>
                                                        <th>Result</th>
                                                        <td id="detailResult">Not evaluated</td>
                                                    </tr>

                                                    <tr>
                                                        <th>End Reason</th>
                                                        <td id="detailEndReason">N/A</td>
                                                    </tr>

                                                </tbody>

                                            </table>

                                        </div>

                                    </div>

                                </div>


                                <!-- Transcript Tab -->
                                <div class="tab-pane fade" id="transcriptTab">

                                    <div class="card border-0 bg-light p-3">

                                        <h6 class="mb-3">Conversation Transcript</h6>

                                        <div id="detailTranscript" style="max-height:400px; overflow-y:auto;">

                                            <p class="text-muted">
                                                No transcript available.
                                            </p>

                                        </div>

                                    </div>

                                </div>


                                <!-- Recording Tab -->
                                <div class="tab-pane fade" id="recordingTab">

                                    <div class="card border-0 bg-light p-4 text-center">

                                        <h6 class="mb-3">Call Recording</h6>

                                        <audio id="detailAudio" controls class="w-100">

                                            Your browser does not support audio playback.

                                        </audio>

                                        <p id="recordingMessage" class="text-muted mt-3 mb-0">

                                            Recording not available.

                                        </p>

                                    </div>

                                </div>


                                <!-- Technical Details Tab -->
                                <div class="tab-pane fade" id="technicalTab">

                                    <h6>Raw API Response</h6>

                                    <pre id="detailRawJson" class="bg-dark text-light p-3 rounded"
                                        style="max-height:450px; overflow:auto; font-size:12px;"></pre>

                                </div>

                            </div>

                        </div>

                    </div>


                    <!-- Modal Footer -->
                    <div class="modal-footer">

                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                            Close
                        </button>

                    </div>

                </div>

            </div>

        </div>

        <script>
            document.addEventListener('DOMContentLoaded', function() {
                console.log('MANAGER DASHBOARD BLADE LOADED');

                console.log(
                    'Call Details Modal:',
                    document.getElementById('callDetailsModal')
                );

                console.log(
                    'Call History:',
                    document.getElementById('callHistory')
                );
            });
        </script>
    </body>

    </html>
