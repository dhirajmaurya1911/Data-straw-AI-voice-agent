<!DOCTYPE html>
<html>

<head>
    <title>Order Details</title>
</head>

<body>

    <h2>Check Order Details</h2>

    <input type="text" id="order_id" placeholder="Enter Order ID" required>

    <input type="text" id="phone_last4" placeholder="Last 4 digits" required>

    <button onclick="getOrderDetails()">Get Order Details</button>

    <pre id="result"></pre>

    <script>
        async function getOrderDetails() {
            const orderId = document.getElementById('order_id').value;
            const phoneLast4 = document.getElementById('phone_last4').value;

            try {
                const response = await fetch('/api/orders/details', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        order_id: orderId,
                        phone_last4: phoneLast4
                    })
                });

                const data = await response.json();

                document.getElementById('result').textContent =
                    JSON.stringify(data, null, 4);

            } catch (error) {
                document.getElementById('result').textContent =
                    'Error: ' + error.message;
            }
        }
    </script>

</body>

</html>
