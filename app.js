// --- State Management ---
const state = {
    currentFile: null,
    fileText: '',
    chunks: [],
    summaries: [],
    finalSummary: '',
    isProcessing: false,
    settings: {
        apiKey: '',
        model: 'llama-3.3-70b-versatile',
        chunkSize: 2500,
        summaryLength: 'medium'
    },
    appearance: {
        fontSize: 16,
        theme: 'light',
        spacing: 1.6,
        headingColor: '#137fec'
    }
};

// --- DOM Elements ---
const views = {
    home: document.getElementById('view-home'),
    processing: document.getElementById('view-processing'),
    summary: document.getElementById('view-summary'),
    settings: document.getElementById('view-settings')
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    loadAppearance();
    setupEventListeners();
    setupDropZone();
    checkOfflineStatus();
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('Service Worker Registered'))
            .catch(err => console.error('Service Worker Failed'));
    }
});

// --- Helper Functions ---
function showView(viewName) {
    Object.values(views).forEach(el => el.classList.add('hidden'));
    views[viewName].classList.remove('hidden');
    window.scrollTo(0, 0);
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');

    // Icon based on type
    const icon = type === 'error' ? 'error' : (type === 'warn' ? 'warning' : 'check_circle');
    const colorClass = type === 'error' ? 'bg-red-500' : (type === 'warn' ? 'bg-orange-500' : 'bg-green-500');

    toast.className = `flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg shadow-black/10 text-white transform transition-all pointer-events-auto ${colorClass} animate-toast-in`;
    toast.innerHTML = `
        <span class="material-icons-round text-sm">${icon}</span>
        <span class="text-sm font-medium">${message}</span>
    `;

    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.classList.remove('animate-toast-in');
        toast.classList.add('animate-toast-out');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function showConfirm(title, message, onConfirm) {
    const modal = document.getElementById('confirm-modal');
    document.getElementById('confirm-title').innerText = title;
    document.getElementById('confirm-message').innerText = message;

    modal.classList.remove('hidden');

    const btnOk = document.getElementById('btn-confirm-ok');
    const btnCancel = document.getElementById('btn-confirm-cancel');

    const close = () => {
        modal.classList.add('hidden');
        btnOk.onclick = null;
        btnCancel.onclick = null;
    };

    btnOk.onclick = () => {
        onConfirm();
        close();
    };

    btnCancel.onclick = () => {
        close();
    };
}

function loadSettings() {
    const stored = localStorage.getItem('pdf_summarizer_settings');
    if (stored) {
        state.settings = { ...state.settings, ...JSON.parse(stored) };
    }
    const keyInput = document.getElementById('api-key-input');
    if (keyInput) keyInput.value = state.settings.apiKey;

    const chunkSlider = document.getElementById('chunk-slider');
    if (chunkSlider) chunkSlider.value = state.settings.chunkSize;

    const chunkDisplay = document.getElementById('chunk-display');
    if (chunkDisplay) chunkDisplay.textContent = state.settings.chunkSize.toLocaleString();

    updateLengthButtons(state.settings.summaryLength);
}

function updateLengthButtons(val) {
    document.querySelectorAll('.setting-len-btn').forEach(btn => {
        if (btn.dataset.val === val) {
            btn.classList.add('bg-primary', 'text-white', 'border-transparent');
            btn.classList.remove('border-slate-200', 'text-slate-600');
        } else {
            btn.classList.remove('bg-primary', 'text-white', 'border-transparent');
            btn.classList.add('border-slate-200', 'text-slate-600');
        }
    });
}

function loadAppearance() {
    const stored = localStorage.getItem('pdf_summarizer_appearance');
    if (stored) {
        state.appearance = { ...state.appearance, ...JSON.parse(stored) };
    }
    applyAppearance();
}

function applyAppearance() {
    const root = document.documentElement;
    // Theme
    if (state.appearance.theme === 'dark') {
        root.classList.add('dark');
        document.body.style.backgroundColor = '#0f172a';
        document.body.style.color = '#f1f5f9';
    } else if (state.appearance.theme === 'sepia') {
        root.classList.remove('dark');
        document.body.style.backgroundColor = '#fbf0d9';
        document.body.style.color = '#5f4b32';
    } else {
        root.classList.remove('dark');
        document.body.style.backgroundColor = '#ffffff';
        document.body.style.color = '#1e293b';
    }
    // Typography
    root.style.setProperty('--summary-font-size', state.appearance.fontSize + 'px');
    root.style.setProperty('--summary-line-height', state.appearance.spacing);
    root.style.setProperty('--summary-heading-color', state.appearance.headingColor);
}

function saveSettings() {
    const keyInput = document.getElementById('api-key-input');
    if (keyInput) state.settings.apiKey = keyInput.value.trim();

    const chunkSlider = document.getElementById('chunk-slider');
    if (chunkSlider) state.settings.chunkSize = parseInt(chunkSlider.value);

    localStorage.setItem('pdf_summarizer_settings', JSON.stringify(state.settings));
    showToast('Settings saved successfully!');

    // Close modal logic
    document.getElementById('view-settings').classList.add('hidden');
}

function saveAppearance() {
    localStorage.setItem('pdf_summarizer_appearance', JSON.stringify(state.appearance));
    applyAppearance();
}

function checkOfflineStatus() {
    if (!navigator.onLine) showToast("You are offline", "warn");
    window.addEventListener('online', () => showToast("Back online"));
    window.addEventListener('offline', () => showToast("Connection lost", "warn"));
}

// --- Event Listeners ---
function setupEventListeners() {
    // Nav
    document.getElementById('btn-settings-nav').addEventListener('click', () => {
        document.getElementById('view-settings').classList.remove('hidden');
    });

    document.getElementById('btn-back-settings').addEventListener('click', () => {
        document.getElementById('view-settings').classList.add('hidden');
    });

    // Toolbar Home Button
    document.getElementById('btn-back-home').addEventListener('click', () => {
        showConfirm('Return Home', 'Any unsaved summary will be lost. Continue?', () => {
            showView('home');
            resetState();
        });
    });

    // Appearance Menu
    const menu = document.getElementById('appearance-menu');
    document.getElementById('btn-toggle-options').addEventListener('click', (e) => {
        e.stopPropagation();
        menu.classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
        if (!menu.contains(e.target) && !e.target.closest('#btn-toggle-options')) {
            menu.classList.add('hidden');
        }
    });

    // Typography Controls
    document.getElementById('btn-font-increase').addEventListener('click', () => {
        state.appearance.fontSize = Math.min(32, state.appearance.fontSize + 2);
        saveAppearance();
    });
    document.getElementById('btn-font-decrease').addEventListener('click', () => {
        state.appearance.fontSize = Math.max(12, state.appearance.fontSize - 2);
        saveAppearance();
    });

    // Theme Buttons
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            state.appearance.theme = e.target.dataset.theme;
            saveAppearance();
        });
    });

    // Spacing
    document.querySelectorAll('.spacing-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            state.appearance.spacing = e.target.dataset.spacing;
            saveAppearance();
        });
    });

    // Color Picker
    document.getElementById('heading-color-picker').addEventListener('input', (e) => {
        state.appearance.headingColor = e.target.value;
        saveAppearance();
    });


    // File UI
    document.getElementById('file-input').addEventListener('change', handleFileSelect);
    document.getElementById('btn-remove-file').addEventListener('click', resetState);

    // Process Actions
    document.getElementById('btn-start-process').addEventListener('click', startProcessing);
    document.getElementById('btn-cancel-process').addEventListener('click', cancelProcessing);

    // Export / Copy
    document.getElementById('btn-copy').addEventListener('click', () => {
        navigator.clipboard.writeText(state.finalSummary).then(() => showToast('Summary copied to clipboard!'));
    });
    document.getElementById('btn-download-txt').addEventListener('click', downloadTxt);

    // Settings Inputs
    document.getElementById('chunk-slider').addEventListener('input', (e) => {
        document.getElementById('chunk-display').textContent = parseInt(e.target.value).toLocaleString();
    });
    document.getElementById('btn-save-settings').addEventListener('click', saveSettings);

    document.querySelectorAll('.setting-len-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            state.settings.summaryLength = e.target.dataset.val;
            updateLengthButtons(state.settings.summaryLength);
        });
    });
}

function setupDropZone() {
    const zone = document.getElementById('drop-zone');
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        zone.addEventListener(eventName, e => { e.preventDefault(); e.stopPropagation(); }, false);
    });
    ['dragenter', 'dragover'].forEach(eventName => {
        zone.addEventListener(eventName, () => zone.classList.add('border-primary'), false);
    });
    ['dragleave', 'drop'].forEach(eventName => {
        zone.addEventListener(eventName, () => zone.classList.remove('border-primary'), false);
    });
    zone.addEventListener('drop', handleDrop, false);
}

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length) {
        document.getElementById('file-input').files = files;
        handleFileSelect({ target: { files: files } });
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
        showToast('Only PDF files are supported.', 'error');
        return;
    }

    state.currentFile = file;
    document.getElementById('file-name').textContent = file.name;
    document.getElementById('file-size').textContent = formatBytes(file.size);
    document.getElementById('drop-zone').classList.add('hidden');
    document.getElementById('file-info-card').classList.remove('hidden');
}

function resetState() {
    state.currentFile = null;
    state.fileText = '';
    state.chunks = [];
    state.summaries = [];
    state.finalSummary = '';

    document.getElementById('file-input').value = '';
    document.getElementById('drop-zone').classList.remove('hidden');
    document.getElementById('file-info-card').classList.add('hidden');
    document.getElementById('file-pages').textContent = '...';
}

function formatBytes(bytes, decimals = 1) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// --- Core Logic ---

async function startProcessing() {
    if (!state.currentFile) return;
    if (!state.settings.apiKey) {
        showToast('Please set your API Key in Settings first.', 'warn');
        document.getElementById('view-settings').classList.remove('hidden');
        return;
    }

    showView('processing');
    updateProgress(0, 'Initializing...');
    state.isProcessing = true;

    try {
        updateProgress(10, 'Reading PDF content...');
        const text = await extractTextFromPDF(state.currentFile);
        state.fileText = text;

        if (!state.isProcessing) return;
        updateProgress(30, 'Segmenting text...');
        const chunks = chunkText(text, state.settings.chunkSize);
        state.chunks = chunks;
        updateProgress(45, `Analyzing ${chunks.length} segments...`);

        if (!state.isProcessing) return;
        const chunkSummaries = [];
        for (let i = 0; i < chunks.length; i++) {
            if (!state.isProcessing) return;
            const prog = 45 + Math.floor(((i) / chunks.length) * 40);
            updateProgress(prog, `Processing part ${i + 1} of ${chunks.length}...`);
            const summary = await callAI(chunks[i], 'chunk');
            chunkSummaries.push(summary);
        }
        state.summaries = chunkSummaries;

        if (!state.isProcessing) return;
        updateProgress(90, 'Finalizing summary...');
        let finalSummary = '';
        if (chunkSummaries.length === 1) {
            finalSummary = chunkSummaries[0];
        } else {
            const combinedText = chunkSummaries.join('\n\n');
            finalSummary = await callAI(combinedText, 'final');
        }

        state.finalSummary = finalSummary;
        updateProgress(100, 'Complete!');
        renderSummary(finalSummary);
        showView('summary');

    } catch (error) {
        console.error(error);
        showToast(error.message || 'Error processing file', 'error');
        showView('home');
    } finally {
        state.isProcessing = false;
    }
}

function cancelProcessing() {
    state.isProcessing = false;
    showView('home');
    showToast('Processing cancelled');
}

function updateProgress(percent, status) {
    document.getElementById('process-bar').style.width = `${percent}%`;
    document.getElementById('process-status-text').textContent = status;
}

function extractTextFromPDF(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async function () {
            try {
                const typedarray = new Uint8Array(this.result);
                const pdf = await pdfjsLib.getDocument(typedarray).promise;

                // Try to get metadata
                try {
                    const meta = await pdf.getMetadata();
                    if (meta && meta.info && meta.info.Title) {
                        const title = meta.info.Title.trim();
                        if (title) document.getElementById('file-name').textContent = title;
                    }
                } catch (metaErr) {
                    console.log('Metadata extraction failed', metaErr);
                }

                let fullText = '';
                for (let i = 1; i <= pdf.numPages; i++) {
                    if (!state.isProcessing) break;
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map(item => item.str).join(' ');
                    fullText += pageText + '\n\n';
                }
                document.getElementById('file-pages').textContent = `${pdf.numPages} Pages`;
                resolve(fullText);
            } catch (e) { reject(e); }
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

function chunkText(text, maxTokens) {
    const maxChars = maxTokens * 4;
    const chunks = [];
    let paragraphs = text.split(/\n\s*\n/);
    let currentChunk = '';
    for (let para of paragraphs) {
        if ((currentChunk.length + para.length) < maxChars) {
            currentChunk += para + '\n\n';
        } else {
            if (currentChunk.trim()) chunks.push(currentChunk.trim());
            if (para.length > maxChars) {
                let tempPara = para;
                while (tempPara.length > 0) {
                    chunks.push(tempPara.slice(0, maxChars));
                    tempPara = tempPara.slice(maxChars);
                }
                currentChunk = '';
            } else {
                currentChunk = para + '\n\n';
            }
        }
    }
    if (currentChunk.trim()) chunks.push(currentChunk.trim());
    return chunks;
}

async function callAI(text, type) {
    const messages = [
        { role: "system", content: "You are an expert summarizer. Output formatted Markdown with bolding, lists, and headers." },
        {
            role: "user",
            content: type === 'chunk'
                ? `Summarize into bullet points:\n\n${text}`
                : `Create a comprehensive summary with Main Topic, Key Points, and Conclusions. Use formatting.\n\n${text}`
        }
    ];

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${state.settings.apiKey}`
        },
        body: JSON.stringify({
            model: state.settings.model || "llama-3.3-70b-versatile",
            messages: messages,
            stream: false
        })
    });

    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    const data = await response.json();
    return data.choices[0].message.content;
}

function renderSummary(markdown) {
    document.getElementById('summary-content').innerHTML = marked.parse(markdown);
    document.getElementById('summary-filename').textContent = state.currentFile ? state.currentFile.name : 'Document';
}

function downloadTxt() {
    const blob = new Blob([state.finalSummary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Summary - ${state.currentFile ? state.currentFile.name : 'Doc'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}
