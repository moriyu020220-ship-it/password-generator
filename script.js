document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const lengthInput = document.getElementById('pwd-length');
    const btnLenMinus = document.getElementById('btn-len-minus');
    const btnLenPlus = document.getElementById('btn-len-plus');

    const countInput = document.getElementById('pwd-count');
    const btnCountMinus = document.getElementById('btn-count-minus');
    const btnCountPlus = document.getElementById('btn-count-plus');

    const chkUpper = document.getElementById('inc-upper');
    const chkLower = document.getElementById('inc-lower');
    const chkNumbers = document.getElementById('inc-numbers');
    const chkSymbols = document.getElementById('inc-symbols');

    const btnGenerate = document.getElementById('btn-generate');
    const btnCopyAll = document.getElementById('btn-copy-all');

    const resultsContainer = document.getElementById('results-container');
    const resultCount = document.getElementById('result-count');
    const toast = document.getElementById('toast');

    // Charsets
    const CHARS = {
        upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        lower: 'abcdefghijklmnopqrstuvwxyz',
        numbers: '0123456789',
        symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-='
    };

    let generatedPasswords = [];

    // Helper function for number inputs
    function setupNumberInput(inputEl, minusBtn, plusBtn, min, max) {
        minusBtn.addEventListener('click', () => {
            let val = parseInt(inputEl.value) || min;
            if (val > min) inputEl.value = val - 1;
        });

        plusBtn.addEventListener('click', () => {
            let val = parseInt(inputEl.value) || min;
            if (val < max) inputEl.value = val + 1;
        });

        // Ensure value stays within bounds
        inputEl.addEventListener('change', () => {
            let val = parseInt(inputEl.value);
            if (isNaN(val) || val < min) inputEl.value = min;
            else if (val > max) inputEl.value = max;
        });
    }

    // Setup Number inputs
    setupNumberInput(lengthInput, btnLenMinus, btnLenPlus, 8, 128);
    setupNumberInput(countInput, btnCountMinus, btnCountPlus, 1, 100);

    // Generate Button
    btnGenerate.addEventListener('click', () => {
        const length = parseInt(lengthInput.value);
        const count = parseInt(countInput.value);

        let charset = '';
        if (chkUpper.checked) charset += CHARS.upper;
        if (chkLower.checked) charset += CHARS.lower;
        if (chkNumbers.checked) charset += CHARS.numbers;
        if (chkSymbols.checked) charset += CHARS.symbols;

        if (charset === '') {
            showToast('少なくと1つの条件を選択してください', true);
            return;
        }

        generatePasswords(count, length, charset);
        renderPasswords();
    });

    // Copy All Button
    btnCopyAll.addEventListener('click', () => {
        if (generatedPasswords.length === 0) return;
        const allText = generatedPasswords.join('\n');
        copyToClipboard(allText, `${generatedPasswords.length}個のパスワードをコピーしました`);
    });

    // Core Generation Logic (Cryptographically Secure)
    function generatePasswords(count, length, charset) {
        generatedPasswords = [];
        const charsetLength = charset.length;

        // Use Web Crypto API for better randomness
        const randomValues = new Uint32Array(length);

        for (let i = 0; i < count; i++) {
            let pwd = '';
            // Refresh random values per password block
            window.crypto.getRandomValues(randomValues);

            for (let j = 0; j < length; j++) {
                // Map the 32-bit random integer safely to the charset index
                const randomIndex = randomValues[j] % charsetLength;
                pwd += charset[randomIndex];
            }
            generatedPasswords.push(pwd);
        }
    }

    // Render Results in DOM
    function renderPasswords() {
        resultsContainer.innerHTML = '';
        resultCount.textContent = generatedPasswords.length;

        if (generatedPasswords.length > 0) {
            btnCopyAll.disabled = false;
        }

        generatedPasswords.forEach((pwd, index) => {
            const item = document.createElement('div');
            item.className = 'pwd-item';

            // Avoid XSS by setting textContent for pwd, but innerHTML for SVG icon
            const span = document.createElement('span');
            span.className = 'pwd-text';
            span.textContent = pwd;

            const copyBtn = document.createElement('button');
            copyBtn.className = 'pwd-copy-btn';
            copyBtn.title = 'コピー';
            copyBtn.innerHTML = `
                <svg viewBox="0 0 24 24">
                    <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm4 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h12v14z"/>
                </svg>
            `;

            copyBtn.addEventListener('click', () => {
                copyToClipboard(pwd, 'コピーしました');
            });

            item.appendChild(span);
            item.appendChild(copyBtn);
            resultsContainer.appendChild(item);
        });

        // Add subtle animation stagger
        Array.from(resultsContainer.children).forEach((child, i) => {
            child.style.opacity = '0';
            child.style.transform = 'translateY(10px)';
            setTimeout(() => {
                child.style.transition = 'all 0.3s ease';
                child.style.opacity = '1';
                child.style.transform = 'translateY(0)';
            }, i * 30); // 30ms stagger
        });
    }

    // Clipboard API
    async function copyToClipboard(text, successMessage) {
        try {
            await navigator.clipboard.writeText(text);
            showToast(successMessage);
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            showToast(successMessage);
        }
    }

    // Toast Notification logic
    let toastTimeout;
    function showToast(message, isError = false) {
        toast.textContent = message;
        toast.style.background = isError ? 'var(--danger)' : 'var(--success)';

        toast.classList.add('show');

        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
});
