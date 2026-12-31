
import './bootstrap';
import Vapi from '@vapi-ai/web';
import * as bootstrap from 'bootstrap';

// ======================================
// 1. VAPI CONFIGURATION
// ======================================s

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

    // Refresh call history after a call ends.
    loadCallHistory();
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

        if (message.role === 'user') {

            userStoppedAt =
                message.status === 'stopped' ? Date.now() : null;

        } else if (
            message.status === 'started' &&
            userStoppedAt !== null
        ) {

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
            console.error('CALL END REASON:', message.endedReason);
        }
    }

    // Tool calls
    if (message.type === 'tool-calls') {
        console.log('TOOL CALL DETECTED:', message);
    }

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

    const actualError = [
        error?.error?.message?.msg,
        error?.error?.message,
        error?.error?.msg,
        error?.error?.errorMsg,
        error?.errorMsg,
        error?.message
    ].find((value) => typeof value === 'string' && value) ||
        'Unknown Vapi error';

    console.error('ERROR MESSAGE:', actualError);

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

            showError(error?.message || 'Unable to start call.');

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

            showError(error?.message || 'Unable to end call.');

            endButton.disabled = false;
        }
    });
}

// ======================================
// 13. ORDER VERIFICATION
// ======================================

const verifyButton = document.getElementById('verifyOrder');
const orderIdField = document.getElementById('order_id');
const phoneField = document.getElementById('phone_last4');
const resultBox = document.getElementById('orderResult');

if (verifyButton) {

    verifyButton.addEventListener('click', async function () {

        const orderId = orderIdField?.value.trim().toUpperCase();
        const phone = phoneField?.value.trim();

        if (!resultBox) return;

        resultBox.innerHTML = '';

        if (!orderId || !phone) {
            resultBox.className = 'alert alert-warning mt-3';
            resultBox.textContent =
                'Please enter both Order ID and Phone Last 4 Digits.';
            return;
        }

        if (!/^\d{4}$/.test(phone)) {
            resultBox.className = 'alert alert-warning mt-3';
            resultBox.textContent =
                'Phone number must contain exactly 4 digits.';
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
                throw new Error(
                    data.message || 'Order verification failed.'
                );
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
                p.appendChild(
                    document.createTextNode(String(value ?? ''))
                );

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

// ======================================
// 14. HUMAN HANDOFF HISTORY
// ======================================

async function loadHandoffHistory() {

    const container = document.getElementById('handoffHistory');

    if (!container) return;

    try {

        const response = await fetch('/api/handoffs', {
            headers: {
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error('Unable to load handoff history.');
        }

        const handoffs = await response.json();

        if (!Array.isArray(handoffs) || handoffs.length === 0) {
            container.innerHTML =
                '';
            return;
        }

        container.innerHTML = '';

        handoffs.forEach(item => {

            const card = document.createElement('div');
            card.className = 'card p-3 mb-3';

            const customer = document.createElement('strong');
            customer.textContent = item.customer || 'Unknown Customer';

            const details = [
                `Order ID: ${item.order_id || 'N/A'}`,
                `Reason: ${item.reason || 'N/A'}`,
                `Summary: ${item.summary || 'N/A'}`,
                `Status: ${item.status || 'N/A'}`,
                `Created: ${item.created_at || 'N/A'}`
            ];

            card.appendChild(customer);

            details.forEach(value => {
                const p = document.createElement('p');
                p.textContent = value;
                card.appendChild(p);
            });

            container.appendChild(card);
        });

    } catch (error) {
        console.error('Handoff history error:', error);
    }
}

// ======================================
// 15. CALL HISTORY FROM VAPI
// ======================================

async function loadCallHistory() {

    const historyBody = document.getElementById('callHistory');

    if (!historyBody) return;

    try {

        const response = await fetch('/api/calls', {
            headers: {
                'Accept': 'application/json'
            }
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || 'Failed to load call history'
            );
        }

        // Vapi call API may return an array directly.
        const calls = Array.isArray(result.calls)
            ? result.calls
            : [];

        if (calls.length === 0) {

            historyBody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-muted">
                        No call history available.
                    </td>
                </tr>
            `;

            return;
        }

        historyBody.innerHTML = '';

        calls.forEach(call => {

            const callId = call.id || call.callId || '';

            const row = document.createElement('tr');

            const values = [
                callId || '-',
                call.analysis?.summary || '-',
                call.metadata?.order_id || '-',
                call.endedReason || '-',
                call.assistant?.transcriber?.language || '-',
                call.createdAt
                    ? new Date(call.createdAt).toLocaleString()
                    : '-'
            ];

            values.forEach(value => {

                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actionCell = document.createElement('td');

            if (callId) {

                const viewButton = document.createElement('button');

                viewButton.type = 'button';
                viewButton.className = 'btn btn-sm btn-primary';
                viewButton.textContent = 'View';

                viewButton.addEventListener('click', () => {
                    viewCallDetails(callId);
                });

                actionCell.appendChild(viewButton);

            } else {
                actionCell.textContent = '-';
            }

            row.appendChild(actionCell);
            historyBody.appendChild(row);
        });

    } catch (error) {

        console.error('Call history error:', error);

        historyBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger">
                    Unable to load call history.
                </td>
            </tr>
        `;
    }
}

// ======================================
// 16. VIEW INDIVIDUAL CALL DETAILS
// ======================================


async function viewCallDetails(callId) {
    const modalElement = document.getElementById('callDetailsModal');

    if (!modalElement) {
        console.error('callDetailsModal not found. Check the dashboard Blade view.');
        return;
    }

    if (!bootstrap?.Modal) {
        console.error('Bootstrap Modal is not loaded.');
        return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    const loading = document.getElementById('callDetailsLoading');
    const content = document.getElementById('callDetailsContent');
    const error = document.getElementById('callDetailsError');

    // Show modal immediately
    modal.show();

    if (loading) loading.classList.remove('d-none');
    if (content) content.classList.add('d-none');
    if (error) error.classList.add('d-none');

    try {
        const response = await fetch(`/api/calls/${encodeURIComponent(callId)}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            }
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const result = await response.json();
        const call = result.call || result.data || result;

        if (!call || !call.id) {
            throw new Error('Invalid call details response.');
        }

        const setText = (id, value) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value ?? 'N/A';
        };

        const formatDate = (date) => {
            if (!date) return 'N/A';
            const parsed = new Date(date);
            return Number.isNaN(parsed.getTime()) ? 'N/A' : parsed.toLocaleString();
        };

        const duration = call.startedAt && call.endedAt
            ? Math.max(0, Math.floor(
                (new Date(call.endedAt) - new Date(call.startedAt)) / 1000
            ))
            : 0;

        setText('detailCallId', call.id);
        setText('detailCustomer', call.customer?.name || 'Unknown Customer');
        setText('detailAssistant', call.assistantName || 'N/A');
        setText('detailDuration', `${Math.floor(duration / 60)}m ${duration % 60}s`);
        setText('detailCost', call.cost != null ? `$${Number(call.cost).toFixed(4)}` : 'N/A');
        setText('detailSummary', call.summary || call.analysis?.summary || 'No summary available.');
        setText('detailStatus', call.status || 'N/A');
        setText('detailType', call.type || 'N/A');
        setText('detailStartedAt', formatDate(call.startedAt));
        setText('detailEndedAt', formatDate(call.endedAt));
        setText(
            'detailResult',
            call.analysis?.successEvaluation === true ||
            call.analysis?.successEvaluation === 'true'
                ? 'Resolved'
                : 'Unresolved'
        );
        setText('detailEndReason', call.endedReason || 'N/A');

        // Transcript: show conversation messages, not system instructions
        const transcriptElement = document.getElementById('detailTranscript');

        if (transcriptElement) {
            transcriptElement.replaceChildren();

            const messages = (call.messages || []).filter(message =>
                ['user', 'bot', 'assistant'].includes(
                    String(message.role || '').toLowerCase()
                )
            );

            if (messages.length) {
                messages.forEach(message => {
                    const role = document.createElement('strong');
                    role.textContent =
                        String(message.role).toLowerCase() === 'user'
                            ? 'Customer: '
                            : 'Aria: ';

                    const paragraph = document.createElement('p');
                    paragraph.className = 'mb-3';

                    const text = document.createElement('span');
                    text.textContent =
                        message.message ||
                        message.content ||
                        message.text ||
                        '';

                    paragraph.append(role, text);
                    transcriptElement.appendChild(paragraph);
                });
            } else {
                const paragraph = document.createElement('p');
                paragraph.className = 'text-muted';
                paragraph.textContent = call.transcript || 'No transcript available.';
                transcriptElement.appendChild(paragraph);
            }
        }

        // Recording
        const audio = document.getElementById('detailAudio');
        const recordingMessage = document.getElementById('recordingMessage');

        const recordingUrl =
            call.recordingUrl ||
            call.artifact?.recordingUrl ||
            call.artifact?.recording?.mono?.combinedUrl ||
            '';

        if (audio) {
            audio.pause();
            audio.removeAttribute('src');

            if (recordingUrl) {
                audio.src = recordingUrl;
                audio.load();
                if (recordingMessage) {
                    recordingMessage.textContent = 'Recording available.';
                }
            } else if (recordingMessage) {
                recordingMessage.textContent = 'Recording not available.';
            }
        }

        // Raw response
        setText('detailRawJson', JSON.stringify(call, null, 2));

        if (loading) loading.classList.add('d-none');
        if (content) content.classList.remove('d-none');

    } catch (err) {
        console.error('Call details error:', err);

        if (loading) loading.classList.add('d-none');

        if (error) {
            error.textContent = err.message || 'Unable to load call details.';
            error.classList.remove('d-none');
        }
    }
}

// Make function accessible to dynamically created View buttons
window.viewCallDetails = viewCallDetails;


// ======================================
// 17. INITIALIZE DASHBOARD
// ======================================

document.addEventListener('DOMContentLoaded', () => {

    loadCallHistory();
    loadHandoffHistory();
    loadDashboardStats();

    setInterval(() => {
        loadCallHistory();
        loadDashboardStats();
        loadHandoffHistory();
    }, 30000);
});
async function loadDashboardStats() {
    try {
        const [callsResponse, handoffsResponse] = await Promise.all([
            fetch('/api/calls'),
            fetch('/api/handoffs')
        ]);

        const callsResult = await callsResponse.json();
        const handoffs = await handoffsResponse.json();

        if (!callsResponse.ok || !callsResult.success) {
            throw new Error('Unable to load call statistics.');
        }

        const calls = Array.isArray(callsResult.calls)
            ? callsResult.calls
            : [];

        const totalCalls = calls.length;

        // Count calls with an explicit resolution classification.
        const resolvedCalls = calls.filter(call =>
            String(
                call.metadata?.resolution_status ||
                call.analysis?.structuredData?.resolution_status ||
                ''
            ).toUpperCase() === 'RESOLVED'
        ).length;

        const pendingCalls = totalCalls - resolvedCalls;

        const humanCalls = Array.isArray(handoffs)
            ? handoffs.length
            : 0;

        document.getElementById('totalCalls').textContent = totalCalls;
        document.getElementById('resolvedCalls').textContent = resolvedCalls;
        document.getElementById('pendingCalls').textContent = pendingCalls;
        document.getElementById('humanCalls').textContent = humanCalls;

    } catch (error) {
        console.error('Dashboard statistics error:', error);
    }
}
console.log('ARIA VAPI INITIALIZED SUCCESSFULLY');
console.log('JSON ORDER VERIFICATION READY');
