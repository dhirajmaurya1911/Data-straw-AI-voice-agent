<!DOCTYPE html>
<html>

<head>
    <title>Aria Manager Dashboard</title>

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>

<body class="bg-light">

    <div class="container mt-5">

        <h2>Aura Skincare - Manager Dashboard</h2>

        <div class="row mt-4">

            <div class="col-md-3">
                <div class="card p-3">
                    <h6>Total Calls</h6>
                    <h2>{{ $totalCalls }}</h2>
                </div>
            </div>

            <div class="col-md-3">
                <div class="card p-3">
                    <h6>Resolved</h6>
                    <h2>{{ $resolvedCalls }}</h2>
                </div>
            </div>

            <div class="col-md-3">
                <div class="card p-3">
                    <h6>Pending</h6>
                    <h2>{{ $pendingCalls }}</h2>
                </div>
            </div>

            <div class="col-md-3">
                <div class="card p-3">
                    <h6>Human Handoffs</h6>
                    <h2>{{ $humanCalls }}</h2>
                </div>
            </div>

        </div>

        <h4 class="mt-5">Recent Calls</h4>

        <table class="table table-bordered bg-white">

            <thead>
                <tr>
                    <th>Call ID</th>
                    <th>Order ID</th>
                    <th>Intent</th>
                    <th>Status</th>
                    <th>Language</th>
                    <th>Date</th>
                </tr>
            </thead>

            <tbody>

                @foreach ($recentCalls as $call)
                    <tr>
                        <td>{{ $call->call_id }}</td>
                        <td>{{ $call->order_id }}</td>
                        <td>{{ $call->customer_intent }}</td>
                        <td>{{ $call->resolution_status }}</td>
                        <td>{{ $call->language }}</td>
                        <td>{{ $call->created_at }}</td>
                    </tr>
                @endforeach

            </tbody>

        </table>

    </div>

</body>

</html>
