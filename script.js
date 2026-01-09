// configuration
const LATEST_YEAR = 2026;

// Taiwan Holiday Data (2025-2026)
// Defines NON-WORKING days that are Mon-Fri, and Working days that are Sat/Sun.
const holidays = {
    // 2025
    "2026-01-01": "New Year",
    "2026-01-15": "CNY Holiday",
    "2026-01-17": "CNY Holiday",
    "2026-01-18": "CNY Holiday",
    "2026-01-19": "CNY Holiday",
    "2026-01-20": "CNY Holiday",
    "2026-01-22": "CNY Holiday",
    "2026-02-27": "228 Peace Memorial",
    "2026-02-28": "228 Peace Memorial",
    "2026-04-03": "Children's Day (obs)",
    "2026-04-06": "Tomb Sweeping (obs)",
    "2026-05-01": "Labor Day", // Included as per common business practice
    "2026-06-19": "Dragon Boat Bridge",
    "2026-09-25": "Mid-Autumn Bridge",
    "2026-09-28": "Teachers Day",
    "2026-10-09": "National Day",
    "2026-10-26": "Liberation Day",
    "2026-12-25": "Christmas Day",
    // 2027 (Preliminary based on rules)
    "2027-01-01": "New Year",
    "2027-02-04": "CNY",
    "2027-02-05": "CNY",
    "2027-02-07": "CNY",
    "2027-02-08": "CNY",
    "2027-02-09": "CNY",
    "2027-02-10": "CNY",
    "2027-03-01": "228 Bridge",
    "2027-04-05": "Children's Day",
    "2027-04-06": "Tomb Sweeping (obs)",
    "2027-04-30": "Labor Day",
    "2027-06-09": "Dragon Boat",
    "2027-09-15": "Mid-Autumn (Bridge/Obs)", // Calendar varies, using approximation of confirmed bridge
    "2027-09-28": "Teachers Day",
    "2027-10-11": "National Day",
    "2027-12-25": "Christmas Day",
};

// Make-up Work Days (Sat/Sun that ARE working days)
const makeUpDays = [
    "2025-02-08", // Make up for Jan 27
    // Add 2026 make up days if known/confirmed.
    // Usually published by DGPA in the previous year. 
    // For now we will assume standard weekends unless specified.
];

// Elements
const ledgerCountryInput = document.getElementById('ledgerCountry');
const paymentMonthInput = document.getElementById('paymentMonth');
const amount30Input = document.getElementById('amount30');
const amount60Input = document.getElementById('amount60');
// const isSpecialPaymentInput = document.getElementById('isSpecialPayment'); // Removed
const specialCountryGroup = document.getElementById('specialCountryGroup');
const specialCountryInput = document.getElementById('specialCountry');
const generateBtn = document.getElementById('generateBtn');
const resultCard = document.getElementById('resultCard');
const resultText = document.getElementById('resultText');
const copyBtn = document.getElementById('copyBtn');
const date30Value = document.getElementById('date30Value');
const date60Value = document.getElementById('date60Value');
const totalValue = document.getElementById('totalValue');

// Event Listeners
if (ledgerCountryInput) {
    ledgerCountryInput.addEventListener('change', () => {
        if (ledgerCountryInput.value === 'HK') {
            specialCountryGroup.style.display = 'block';
        } else {
            specialCountryGroup.style.display = 'none';
            if (specialCountryInput) specialCountryInput.value = ""; // Reset selection
        }
    });
}

if (generateBtn) {
    generateBtn.addEventListener('click', generateResult);
}

if (copyBtn) {
    copyBtn.addEventListener('click', () => {
        const text = resultText.textContent;
        navigator.clipboard.writeText(text).then(() => {
            const originalText = copyBtn.textContent;
            copyBtn.textContent = '已複製！';
            setTimeout(() => copyBtn.textContent = originalText, 2000);
        });
    });
}

// Initialize State
if (ledgerCountryInput && ledgerCountryInput.value === 'HK') {
    specialCountryGroup.style.display = 'block';
}

// Logic
function generateResult() {
    // Validation
    if (!ledgerCountryInput.value || !paymentMonthInput.value) {
        alert('請填寫所有必填欄位 (Ledger Country, Payment Month)');
        return;
    }

    // Parse Inputs
    const ledgerCountry = ledgerCountryInput.value.trim();
    const paymentMonthStr = paymentMonthInput.value; // YYYY-MM
    const amt30 = parseFloat(amount30Input.value) || 0; // Default to 0 if empty
    const amt60 = parseFloat(amount60Input.value) || 0; // Default to 0 if empty
    // const isSpecial = isSpecialPaymentInput.checked; // Removed
    const isSpecial = (ledgerCountry === 'HK');

    // For HK, specialCountry is required
    let specialCountry = "";
    if (isSpecial) {
        if (!specialCountryInput.value) {
            alert('Ledger Country 為 HK 時，請選擇特殊付款國');
            return;
        }
        specialCountry = specialCountryInput.value.trim();
    }

    // Amount Validation
    if (amt30 === 0 && amt60 === 0) {
        alert('請至少輸入一個金額 (30天或60天)');
        return;
    }

    if (amt30 < 0 || amt60 < 0) {
        alert('金額不能為負數');
        return;
    }

    // Calculate Dates
    // Payment Month is input "2025-01".
    // 30 Days Term = End of Next Month (Feb)
    // 60 Days Term = End of Next Next Month (Mar)

    const [year, month] = paymentMonthStr.split('-').map(Number);

    // Next Month (for 30 days)
    // Note: month is 1-indexed (1=Jan).
    // Javascript Date month is 0-indexed.

    // 30 Day Due Date: End of (Month + 1)
    const date30 = getEndWorkingDay(year, month + 1);

    // 60 Day Due Date: End of (Month + 2)
    const date60 = getEndWorkingDay(year, month + 2);

    // Format Dates (YYYY-MM-DD)
    const date30Str = formatDate(date30);
    const date60Str = formatDate(date60);

    // Format Amounts (Currency)
    const amt30Str = formatCurrency(amt30);
    const amt60Str = formatCurrency(amt60);

    // Generate Text
    // Logic:
    // Case A: Both > 0
    // Case B: Only 30 (60=0)
    // Case C: Only 60 (30=0)

    // Header Part
    let text = "";

    // Format Month for display (e.g., 2025/01)
    const monthDisplay = paymentMonthStr.replace('-', '/');

    const prefix = isSpecial
        ? `${ledgerCountry} 特殊付款 - ${specialCountry} AWS ${monthDisplay} 貨款`
        : `${ledgerCountry} AWS ${monthDisplay} 貨款`;

    if (amt30 > 0 && amt60 > 0) {
        text = `E${prefix}，分為Payment Term 30天和 60天付款。 Payment Term 30天 $${amt30Str}，due date ${date30Str}。 Payment Term 60天 $${amt60Str}，due date ${date60Str}。`;
    } else if (amt30 > 0 && amt60 === 0) {
        text = `E${prefix}，僅有30天付款。 Payment Term 30天 $${amt30Str}，due date ${date30Str}。`;
    } else if (amt60 > 0 && amt30 === 0) {
        // User template: "僅有60天付款"
        text = `E${prefix}，僅有60天付款。 Payment Term 60天 $${amt60Str}，due date ${date60Str}。`;
    } else {
        // Both 0?
        text = "金額為 0，無需付款。";
    }

    // Display
    resultText.textContent = text;
    date30Value.textContent = date30Str;
    date60Value.textContent = date60Str;

    // Total Value
    const totalAmount = amt30 + amt60;
    totalValue.textContent = formatCurrency(totalAmount);
    resultCard.classList.remove('hidden');
}

/**
 * Calculates the last working day of the target month.
 * targetMonth is 1-indexed (e.g. 13 = Jan next year).
 */
function getEndWorkingDay(year, month) {
    // Handle overflow (month > 12)
    let y = year;
    let m = month;
    while (m > 12) {
        m -= 12;
        y++;
    }

    // Start from the last day of the month
    // Date(y, m, 0) gives the last day of previous month index m-1 (which is month m).
    // Javascript Month is 0-indexed: 0=Jan, 1=Feb.
    // So new Date(y, m, 0) uses "m" as the Next Month index, and 0 day goes back 1 day.
    // Example: getEndWorkingDay(2025, 2) -> We want End of Feb.
    // new Date(2025, 2, 0) -> March 0 -> Feb 28/29. Correct.
    let d = new Date(y, m, 0);

    // Loop backwards until working day found
    while (true) {
        if (isWorkingDay(d)) {
            return d;
        }
        d.setDate(d.getDate() - 1);
    }
}

function isWorkingDay(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    const dayOfWeek = date.getDay(); // 0=Sun, 6=Sat

    // Check Make-up Day (It IS a working day even if Sat/Sun)
    if (makeUpDays.includes(dateStr)) {
        return true;
    }

    // Check Holiday (It is NOT a working day)
    if (dateStr in holidays) {
        return false;
    }

    // Check Weekend (Sat/Sun)
    if (dayOfWeek === 0 || dayOfWeek === 6) {
        return false;
    }

    // Otherwise, it's a working day
    return true;
}

function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatCurrency(num) {
    // Use US locale to get commas, but remove currency symbol if default adds one?
    // standard number format with 1,000 separator and optional decimals
    // Use minimumFractionDigits if needed. User input step=0.01.
    // If it's an integer, user typically wants integer, but "amounts" usually have cents?
    // User sample: "$[30天金額]".
    return num.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
}
