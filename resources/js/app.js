
import './bootstrap';
import Vapi from '@vapi-ai/web';
import * as bootstrap from 'bootstrap';

// ======================================
// 1. VAPI CONFIGURATION
// ======================================

const publicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY;
const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;

if (!publicKey || !assistantId) {
    console.error('Vapi Public Key or Assistant ID is missing.');
}

const vapi = publicKey ? new Vapi(publicKey) : null;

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

    const emptyMessage = transcriptElement.querySelector('p.text-muted');

    if (emptyMessage) {
        transcriptElement.innerHTML = '';
    }

    transcript.push({
        role,
        text: message,
        time: new Date().toISOString()
    });

    const messageBox = document.createElement('div');

    messageBox.className =
        role === 'user'
            ? 'message customer-message'
            : 'message aria-message';

    const heading = document.createElement('strong');
    heading.textContent = role === 'user' ? 'Customer' : 'Aria';

    const content = document.createElement('div');
    content.textContent = message;

    const time = document.createElement('small');
    time.textContent = new Date().toLocaleTimeString();

    messageBox.append(heading, content, time);
    transcriptElement.appendChild(messageBox);

    transcriptElement.scrollTop = transcriptElement.scrollHeight;
}

// ======================================
// 6. VAPI CALL EVENTS
// ======================================

if (vapi) {

    vapi.on('call-start', () => {
        console.log('VAPI CALL STARTED');

        callActive = true;
        startingCall = false;

        hideError();

        if (startButton) startButton.disabled = true;
        if (endButton) endButton.disabled = false;

        updateStatus('Listening');
    });

    vapi.on('call-end', () => {
        console.log('VAPI CALL ENDED');

        resetCallUI('Call ended');

        loadCallHistory();
        loadDashboardStats();
    });

    vapi.on('speech-start', () => {
        if (callActive) {
            updateStatus('Speaking');
        }
    });

    vapi.on('speech-end', () => {
        if (callActive) {
            updateStatus('Listening');
        }
    });

    // ======================================
    // 7. VAPI MESSAGE EVENTS
    // ======================================

    vapi.on('message', (message) => {

        console.log('VAPI MESSAGE:', message);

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

        if (message.type === 'status-update') {
            console.log(
                'CALL STATUS:',
                message.status,
                message.endedReason || ''
            );
        }

        if (message.type === 'tool-calls') {
            console.log('TOOL CALL DETECTED:', message);
        }

        if (message.type === 'tool.completed') {
            console.log('TOOL COMPLETED:', message);
        }

        if (message.type === 'conversation-update') {
            console.log('CONVERSATION UPDATE:', message);
        }
    });

    // ======================================
    // 8. VAPI ERROR HANDLING
    // ======================================

    vapi.on('error', (error) => {

        console.error('FULL VAPI ERROR:', error);

        const actualError = [
            error?.error?.message?.msg,
            error?.error?.message,
            error?.error?.msg,
            error?.error?.errorMsg,
            error?.errorMsg,
            error?.message
        ].find(value => typeof value === 'string' && value)
            || 'Unknown Vapi error';

        const isMeetingEnded =
            actualError.toLowerCase().includes('meeting has ended');

        if (!isMeetingEnded) {
            showError(actualError);
            updateStatus('Call error');
        }
    });
}

// ======================================
// 9. START CALL
// ======================================

if (startButton && vapi) {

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
// 10. END CALL
// ======================================

if (endButton && vapi) {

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
// 11. ORDER VERIFICATION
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
// 12. HUMAN HANDOFF HISTORY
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

        const result = await response.json();

        const handoffs = Array.isArray(result)
            ? result
            : (result.handoffs || []);

        container.innerHTML = '';

        if (!handoffs.length) {
            container.textContent = 'No human handoffs available.';
            return;
        }

        handoffs.forEach(item => {

            const card = document.createElement('div');
            card.className = 'card p-3 mb-3';

            const customer = document.createElement('strong');
            customer.textContent = item.customer || 'Unknown Customer';

            card.appendChild(customer);

            const details = [
                `Order ID: ${item.order_id || 'N/A'}`,
                `Reason: ${item.reason || 'N/A'}`,
                `Summary: ${item.summary || 'N/A'}`,
                `Status: ${item.status || 'N/A'}`,
                `Created: ${item.created_at || 'N/A'}`
            ];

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
// 13. CALL HISTORY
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

        if (!response.ok || result.success === false) {
            throw new Error(
                result.message || 'Failed to load call history.'
            );
        }

        const calls = Array.isArray(result.calls)
            ? result.calls
            : (Array.isArray(result.data) ? result.data : []);

        historyBody.innerHTML = '';

        if (!calls.length) {

            const row = document.createElement('tr');
            const cell = document.createElement('td');

            cell.colSpan = 7;
            cell.className = 'text-center text-muted';
            cell.textContent = 'No call history available.';

            row.appendChild(cell);
            historyBody.appendChild(row);

            return;
        }

        calls.forEach(call => {

            const callId = call.id || call.callId || '';

            const row = document.createElement('tr');

            const values = [
                callId || '-',
                call.analysis?.summary || call.summary || '-',
                call.metadata?.order_id || '-',
                call.endedReason || '-',
                call.assistant?.transcriber?.language ||
                    call.language || '-',
                call.createdAt
                    ? new Date(call.createdAt).toLocaleString('en-IN')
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

        historyBody.innerHTML = '';

        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 7;
        cell.className = 'text-center text-danger';
        cell.textContent = 'Unable to load call history.';

        row.appendChild(cell);
        historyBody.appendChild(row);
    }
}

// ======================================
// 14. VIEW CALL DETAILS MODAL
// ======================================

async function viewCallDetails(callId) {

    const modalElement = document.getElementById('callDetailsModal');

    if (!modalElement) {
        console.error('callDetailsModal not found in dashboard.blade.php');
        return;
    }

    const modal = bootstrap.Modal.getOrCreateInstance(modalElement);

    const loading = document.getElementById('callDetailsLoading');
    const content = document.getElementById('callDetailsContent');
    const errorBox = document.getElementById('callDetailsError');

    const setText = (id, value) => {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value ?? 'N/A';
        }
    };

    modal.show();

    loading.classList.remove('d-none');
    content.classList.add('d-none');
    errorBox.classList.add('d-none');

    setText('detailCallId', callId);

    const audio = document.getElementById('detailAudio');

    if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
    }

    try {

        const response = await fetch(
            `/api/calls/${encodeURIComponent(callId)}`,
            {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            }
        );

        const result = await response.json();

        console.log('INDIVIDUAL CALL DETAILS:', result);

        if (!response.ok || result.success === false) {
            throw new Error(
                result.message || 'Unable to load call details.'
            );
        }

        const call = result.call || result.data || result;

        // Basic information
        setText('detailCallId', call.id || callId);
        setText('detailCustomer', call.customerName || 'Unknown Customer');
        setText('detailAssistant', call.assistantName || 'Aria AI');
        setText('detailType', call.type || 'N/A');
        setText('detailStatus', call.status || 'N/A');
        setText('detailEndReason', call.endedReason || 'N/A');

        // Dates
        const formatDate = date => {

            if (!date) return 'N/A';

            const parsedDate = new Date(date);

            return isNaN(parsedDate.getTime())
                ? 'N/A'
                : parsedDate.toLocaleString('en-IN');
        };

        setText('detailStartedAt', formatDate(call.startedAt));
        setText('detailEndedAt', formatDate(call.endedAt));

        // Duration
        let duration = 'N/A';

        if (call.startedAt && call.endedAt) {

            const seconds = Math.max(
                0,
                Math.round(
                    (new Date(call.endedAt) - new Date(call.startedAt)) / 1000
                )
            );

            duration = `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
        }

        setText('detailDuration', duration);

        // Cost
        setText(
            'detailCost',
            typeof call.cost === 'number'
                ? `$${call.cost.toFixed(4)}`
                : 'N/A'
        );

        // Summary
        setText(
            'detailSummary',
            call.summary ||
            call.analysis?.summary ||
            'No summary available.'
        );

        // Success evaluation
        const successValue = call.analysis?.successEvaluation;

        let resultText = 'Not evaluated';

        if (String(successValue).toLowerCase() === 'true') {
            resultText = 'Successful';
        } else if (String(successValue).toLowerCase() === 'false') {
            resultText = 'Unresolved';
        }

        setText('detailResult', resultText);

        // Transcript
        const transcriptBox = document.getElementById('detailTranscript');

        if (transcriptBox) {

            transcriptBox.replaceChildren();

            const messages = Array.isArray(call.messages)
                ? call.messages.filter(message =>
                    ['user', 'bot', 'assistant'].includes(
                        String(message.role).toLowerCase()
                    )
                )
                : [];

            if (messages.length > 0) {

                messages.forEach(message => {

                    const isUser = message.role === 'user';

                    const bubble = document.createElement('div');

                    bubble.className = isUser
                        ? 'p-3 mb-3 rounded bg-white border'
                        : 'p-3 mb-3 rounded bg-primary text-white';

                    const heading = document.createElement('strong');
                    heading.textContent = isUser ? 'Customer' : 'Aria AI';

                    const messageText = document.createElement('p');
                    messageText.className = 'mb-0 mt-2';
                    messageText.textContent = message.message || '';

                    bubble.append(heading, messageText);
                    transcriptBox.appendChild(bubble);
                });

            } else if (call.transcript) {

                const transcriptText = document.createElement('p');

                transcriptText.style.whiteSpace = 'pre-wrap';
                transcriptText.textContent = call.transcript;

                transcriptBox.appendChild(transcriptText);

            } else {

                transcriptBox.textContent = 'No transcript available.';
            }
        }

        // Recording
        const recordingUrl =
            call.recordingUrl ||
            call.artifact?.recordingUrl ||
            call.artifact?.recording?.mono?.combinedUrl;

        const recordingMessage = document.getElementById('recordingMessage');

        if (audio && recordingMessage) {

            if (recordingUrl) {
                audio.src = recordingUrl;
                audio.load();

                recordingMessage.textContent = 'Recording available.';
            } else {
                recordingMessage.textContent = 'Recording not available.';
            }
        }

        // Technical details
        setText('detailRawJson', JSON.stringify(call, null, 2));

        loading.classList.add('d-none');
        content.classList.remove('d-none');

    } catch (error) {

        console.error('CALL DETAILS ERROR:', error);

        loading.classList.add('d-none');
        errorBox.classList.remove('d-none');

        errorBox.textContent =
            error.message || 'Unable to load call details.';
    }
}

// ======================================
// 15. DASHBOARD STATISTICS
// ======================================

async function loadDashboardStats() {

    try {

        const [callsResponse, handoffsResponse] = await Promise.all([
            fetch('/api/calls', {
                headers: { 'Accept': 'application/json' }
            }),
            fetch('/api/handoffs', {
                headers: { 'Accept': 'application/json' }
            })
        ]);

        if (!callsResponse.ok || !handoffsResponse.ok) {
            throw new Error('Unable to load dashboard statistics.');
        }

        const callsResult = await callsResponse.json();
        const handoffsResult = await handoffsResponse.json();

        const calls = Array.isArray(callsResult.calls)
            ? callsResult.calls
            : (Array.isArray(callsResult.data) ? callsResult.data : []);

        const handoffs = Array.isArray(handoffsResult)
            ? handoffsResult
            : (handoffsResult.handoffs || []);

        const totalCalls = calls.length;

        const resolvedCalls = calls.filter(call => {

            const resolutionStatus =
                call.metadata?.resolution_status ||
                call.analysis?.structuredData?.resolution_status ||
                call.resolution_status ||
                '';

            return String(resolutionStatus).toUpperCase() === 'RESOLVED';

        }).length;

        const pendingCalls = totalCalls - resolvedCalls;
        const humanCalls = handoffs.length;

        const setStat = (id, value) => {
            const element = document.getElementById(id);

            if (element) {
                element.textContent = value;
            }
        };

        setStat('totalCalls', totalCalls);
        setStat('resolvedCalls', resolvedCalls);
        setStat('pendingCalls', pendingCalls);
        setStat('humanCalls', humanCalls);

    } catch (error) {

        console.error('Dashboard statistics error:', error);
    }
}

// ======================================
// 16. INITIALIZE DASHBOARD
// ======================================

document.addEventListener('DOMContentLoaded', () => {

    loadCallHistory();
    loadHandoffHistory();
    loadDashboardStats();

    // Refresh dashboard every 30 seconds
    setInterval(() => {
        loadCallHistory();
        loadDashboardStats();
        loadHandoffHistory();
    }, 30000);

    // Stop recording playback when modal closes
    const modalElement = document.getElementById('callDetailsModal');

    if (modalElement) {

        modalElement.addEventListener('hidden.bs.modal', () => {

            const audio = document.getElementById('detailAudio');

            if (audio) {
                audio.pause();
                audio.removeAttribute('src');
                audio.load();
            }
        });
    }
});

console.log('ARIA VAPI INITIALIZED SUCCESSFULLY');
console.log('ORDER VERIFICATION READY');
console.log('CALL DETAILS MODAL READY');
