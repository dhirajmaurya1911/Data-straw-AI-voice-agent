import './bootstrap';
import Vapi from '@vapi-ai/web';

// ======================================
// 1. VAPI CONFIGURATION
// ======================================

const publicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY;
const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;

if (!publicKey || !assistantId) {
    throw new Error('Vapi Public Key or Assistant ID is missing.');
}

const vapi = new Vapi(publicKey);

// ======================================
// 2. HTML ELEMENTS
// ======================================

const startButton = document.getElementById('startCall');
const endButton = document.getElementById('endCall');
const statusElement = document.getElementById('callStatus');
const transcriptElement = document.getElementById('transcript');
const errorElement = document.getElementById('errorMessage');
const responseTimeElement = document.getElementById('responseTime');
const lastReplyElement = document.getElementById('lastReplyTime');

// ======================================
// 3. CALL VARIABLES
// ======================================

let callActive = false;
let startingCall = false;
let userStoppedAt = null;
let transcript = [];

// ======================================
// 4. UI FUNCTIONS
// ======================================

function updateStatus(message) {
    if (statusElement) {
        statusElement.textContent = message;
    }
}

function showError(message) {
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden-section');
    }
}

function hideError() {
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.classList.add('hidden-section');
    }
}

function resetCallUI(status = 'Call ended') {
    callActive = false;
    startingCall = false;

    if (startButton) startButton.disabled = false;
    if (endButton) endButton.disabled = true;

    updateStatus(status);
}

// ======================================
// 5. TRANSCRIPT FUNCTION
// ======================================

function addTranscript(role, message) {
    if (!transcriptElement || !message) return;

    const emptyMessage =
        transcriptElement.querySelector('p.text-muted');

    if (emptyMessage) {
        transcriptElement.innerHTML = '';
    }

    const item = {
        role,
        text: message,
        time: new Date().toISOString()
    };

    transcript.push(item);

    const messageBox = document.createElement('div');

    messageBox.className =
        role === 'user'
            ? 'message customer-message'
            : 'message aria-message';

    const heading = document.createElement('strong');

    heading.textContent =
        role === 'user' ? 'Customer' : 'Aria';

    const content = document.createElement('div');
    content.textContent = message;

    const time = document.createElement('small');
    time.textContent = new Date().toLocaleTimeString();

    messageBox.append(heading, content, time);

    transcriptElement.appendChild(messageBox);

    transcriptElement.scrollTop =
        transcriptElement.scrollHeight;
}

// ======================================
// 6. CALL START EVENT
// ======================================

vapi.on('call-start', () => {
    console.log('VAPI CALL STARTED');

    callActive = true;
    startingCall = false;

    hideError();

    if (startButton) startButton.disabled = true;
    if (endButton) endButton.disabled = false;

    updateStatus('Listening');
});

// ======================================
// 7. CALL END EVENT
// ======================================

vapi.on('call-end', () => {
    console.log('VAPI CALL ENDED');

    resetCallUI('Call ended');
});

// ======================================
// 8. SPEECH EVENTS
// ======================================

vapi.on('speech-start', () => {
    console.log('ASSISTANT SPEECH STARTED');

    if (callActive) {
        updateStatus('Speaking');
    }
});

vapi.on('speech-end', () => {
    console.log('ASSISTANT SPEECH ENDED');

    if (callActive) {
        updateStatus('Listening');
    }
});

// ======================================
// 9. ALL VAPI MESSAGE EVENTS
// ======================================

vapi.on('message', (message) => {

    console.log(
        'VAPI FULL MESSAGE:',
        JSON.stringify(message, null, 2)
    );

    // Transcript
    if (message.type === 'transcript') {

        console.log('TRANSCRIPT EVENT:', {
            role: message.role,
            transcriptType: message.transcriptType,
            transcript: message.transcript
        });

        if (
            message.transcriptType &&
            message.transcriptType !== 'final'
        ) {
            return;
        }

        const role = message.role;
        const text = message.transcript;

        if (!text) return;

        if (role === 'user') {

            updateStatus('Thinking');

            addTranscript('user', text);

        } else if (role === 'assistant') {

            addTranscript('assistant', text);
        }
    }

    // Speech activity
    if (message.type === 'speech-update') {
        console.log(
            'SPEECH ACTIVITY:',
            message.role,
            message.status
        );

        // Response time: customer stops speaking -> Aria starts speaking
        if (message.role === 'user') {

            userStoppedAt =
                message.status === 'stopped' ? Date.now() : null;

        } else if (message.status === 'started' && userStoppedAt !== null) {

            const duration = Date.now() - userStoppedAt;

            if (responseTimeElement) {
                responseTimeElement.textContent =
                    (duration / 1000).toFixed(2) + ' seconds';
            }

            if (lastReplyElement) {
                lastReplyElement.textContent =
                    new Date().toLocaleTimeString();
            }

            userStoppedAt = null;
        }
    }

    // Call status
    if (message.type === 'status-update') {

        console.log(
            'CALL STATUS:',
            message.status,
            message.endedReason || ''
        );

        if (message.status === 'ended') {
            console.error(
                'CALL END REASON:',
                message.endedReason
            );
        }
    }

    // Tool calls
    if (message.type === 'tool-calls') {
        console.log('TOOL CALL DETECTED:', message);
    }

    // Tool call result (if emitted by the SDK)
    if (message.type === 'tool.completed') {
        console.log('TOOL COMPLETED:', message);
    }

    // Conversation updates
    if (message.type === 'conversation-update') {
        console.log('CONVERSATION UPDATE:', message);
    }
});

// ======================================
// 10. VAPI ERROR HANDLING
// ======================================

vapi.on('error', (error) => {

    console.error(
        'FULL VAPI ERROR:',
        JSON.stringify(error, null, 2)
    );

    // Vapi errors can be nested objects, so pick the first text value
    const actualError =
        [
            error?.error?.message?.msg,
            error?.error?.message,
            error?.error?.msg,
            error?.error?.errorMsg,
            error?.errorMsg,
            error?.message
        ].find((value) => typeof value === 'string' && value) ||
        'Unknown Vapi error';

    console.error('ERROR MESSAGE:', actualError);

    // Meeting ejected after call ended is not necessarily
    // the original cause of the disconnection.
    const isMeetingEnded =
        actualError.toLowerCase().includes('meeting has ended');

    if (!isMeetingEnded) {
        showError(actualError);
        updateStatus('Call error');
    }
});

// ======================================
// 11. START CALL
// ======================================

if (startButton) {

    startButton.addEventListener('click', async () => {

        if (callActive || startingCall) return;

        try {

            startingCall = true;

            hideError();

            transcript = [];
            userStoppedAt = null;

            if (transcriptElement) {
                transcriptElement.innerHTML = '';
            }

            if (responseTimeElement) {
                responseTimeElement.textContent = '-';
            }

            if (lastReplyElement) {
                lastReplyElement.textContent = '-';
            }

            updateStatus('Connecting...');

            startButton.disabled = true;

            if (endButton) {
                endButton.disabled = true;
            }

            console.log('STARTING ARIA ASSISTANT...');

            await vapi.start(assistantId);

        } catch (error) {

            console.error('START CALL FAILED:', error);

            showError(
                error?.message || 'Unable to start call.'
            );

            resetCallUI('Call failed');
        }
    });
}

// ======================================
// 12. END CALL
// ======================================

if (endButton) {

    endButton.addEventListener('click', async () => {

        if (!callActive) return;

        try {

            updateStatus('Ending call...');

            endButton.disabled = true;

            await vapi.stop();

        } catch (error) {

            console.error('END CALL FAILED:', error);

            showError(
                error?.message || 'Unable to end call.'
            );

            endButton.disabled = false;
        }
    });
}

console.log('ARIA VAPI INITIALIZED SUCCESSFULLY');
const verifyButton = document.getElementById('verifyOrder');
const orderIdField = document.getElementById('order_id');
const phoneField = document.getElementById('phone_last4');
const resultBox = document.getElementById('orderResult');

if (verifyButton) {

    verifyButton.addEventListener('click', async function () {

        const orderId = orderIdField.value.trim().toUpperCase();
        const phone = phoneField.value.trim();

        resultBox.innerHTML = '';

        if (!orderId || !phone) {
            resultBox.className = 'alert alert-warning mt-3';
            resultBox.textContent = 'Please enter both Order ID and Phone Last 4 Digits.';
            return;
        }

        if (!/^\d{4}$/.test(phone)) {
            resultBox.className = 'alert alert-warning mt-3';
            resultBox.textContent = 'Phone number must contain exactly 4 digits.';
            return;
        }

        try {

            verifyButton.disabled = true;
            verifyButton.textContent = 'Verifying...';

            const response = await fetch('/api/orders/details', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },

                body: JSON.stringify({
                    order_id: orderId,
                    phone_last4: phone
                })

            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Order verification failed.');
            }

            const order = data.order;

            resultBox.className = 'alert alert-success mt-3';

            const heading = document.createElement('h5');
            heading.textContent = 'Order Verified Successfully!';

            resultBox.appendChild(heading);

            const fields = [
                ['Order ID', order.order_id],
                ['Customer Name', order.customer_name],
                ['Product', order.item],
                ['Amount', '₹' + order.amount],
                ['Payment Type', order.payment_type],
                ['Status', order.status],
                ['Tracking Number', order.tracking_number || 'Not available'],
                ['Notes', order.notes || 'No additional information']
            ];

            fields.forEach(([label, value]) => {

                const p = document.createElement('p');

                const strong = document.createElement('strong');
                strong.textContent = label + ': ';

                p.appendChild(strong);
                p.appendChild(document.createTextNode(String(value)));

                resultBox.appendChild(p);

            });

        } catch (error) {

            console.error('Order verification error:', error);

            resultBox.className = 'alert alert-danger mt-3';
            resultBox.textContent = error.message;

        } finally {

            verifyButton.disabled = false;
            verifyButton.textContent = 'Verify Order';

        }

    });

}

async function loadHandoffHistory() {
    const container = document.getElementById('handoffHistory');

    if (!container) return;

    try {
        const response = await fetch('/api/handoffs');
        const handoffs = await response.json();

        if (!handoffs.length) {
            container.innerHTML =
                '<p>No human handoff requested during this call.</p>';
            return;
        }

        container.innerHTML = handoffs.map(item => `
            <div class="card p-3 mb-3">
                <strong>${item.customer_name || 'Unknown Customer'}</strong>
                <p>Order ID: ${item.order_id || 'N/A'}</p>
                <p>Reason: ${item.reason}</p>
                <p>Summary: ${item.summary}</p>
                <p>Status: ${item.status}</p>
                <small>${item.created_at}</small>
            </div>
        `).join('');

    } catch (error) {
        console.error('Handoff history error:', error);
    }
}

loadHandoffHistory();

console.log('JSON ORDER VERIFICATION READY');
