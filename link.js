const resultEl = document.getElementById('result');
const exprEl   = document.getElementById('expression');
const clearBtn  = document.getElementById('clearBtn');

let current      = '0';
let stored       = null;
let operator     = null;
let justEvaled   = false;

const OP_SYMBOLS = { add: '+', subtract: '−', multiply: '×', divide: '÷' };

function updateDisplay() {
  resultEl.textContent = formatDisplay(current);
  const len = current.replace(/[^0-9]/g, '').length;
  resultEl.className = 'result' + (len > 12 ? ' xsmall' : len > 9 ? ' small' : '');
  clearBtn.textContent = current === '0' ? 'AC' : 'C';
}

function formatDisplay(val) {
  if (val === 'Error') return 'Error';
  if (val.endsWith('.')) return val;
  const negative = val.startsWith('-');
  const abs = negative ? val.slice(1) : val;
  const [intPart, decPart] = abs.split('.');
  const formatted = parseInt(intPart, 10).toLocaleString('en-US');
  const result = decPart !== undefined ? formatted + '.' + decPart : formatted;
  return negative ? '−' + result : result;
}

function appendDigit(d) {
  if (current === 'Error') return;
  if (justEvaled) {
    current = d;
    justEvaled = false;
  } else {
    current = current === '0' ? d : current + d;
  }
  if (current.replace(/[^0-9]/g, '').length > 12) {
    current = current.slice(0, -1);
  }
  updateDisplay();
}

function appendDecimal() {
  if (current === 'Error') return;
  if (justEvaled) { current = '0.'; justEvaled = false; }
  else if (!current.includes('.')) { current += '.'; }
  updateDisplay();
}

function setOperator(op) {
  if (current === 'Error') return;
  const num = parseFloat(current);
  if (operator !== null && !justEvaled) {
    const result = compute(stored, num, operator);
    current = numToStr(result);
    stored = result;
  } else {
    stored = num;
  }
  operator = op;
  justEvaled = true;
  exprEl.textContent = formatDisplay(numToStr(stored)) + ' ' + OP_SYMBOLS[op];
  highlightOp(op);
  updateDisplay();
}

function calculate() {
  if (operator === null || stored === null) return;
  const b = parseFloat(current);
  const result = compute(stored, b, operator);
  exprEl.textContent = '';
  current = numToStr(result);
  stored = null;
  operator = null;
  justEvaled = true;
  highlightOp(null);
  updateDisplay();
}

function compute(a, b, op) {
  switch (op) {
    case 'add':      return a + b;
    case 'subtract': return a - b;
    case 'multiply': return a * b;
    case 'divide':   return b !== 0 ? a / b : NaN;
    default:         return b;
  }
}

function numToStr(n) {
  if (!isFinite(n)) return 'Error';
  return parseFloat(n.toPrecision(10)).toString();
}

function clearCalc() {
  if (current !== '0') {
    current = '0';
  } else {
    stored = null;
    operator = null;
    justEvaled = false;
    exprEl.textContent = '';
    highlightOp(null);
  }
  updateDisplay();
}

function toggleSign() {
  if (current === '0' || current === 'Error') return;
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
  updateDisplay();
}

function percentage() {
  if (current === 'Error') return;
  current = numToStr(parseFloat(current) / 100);
  updateDisplay();
}

function backspace() {
  if (justEvaled || current === 'Error') { current = '0'; }
  else { current = current.length > 1 ? current.slice(0, -1) : '0'; }
  updateDisplay();
}

function highlightOp(activeOp) {
  document.querySelectorAll('.btn-op').forEach(b => {
    b.classList.toggle('active', b.dataset.action === activeOp);
  });
}

// Button handler
document.querySelector('.buttons').addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  if (btn.dataset.digit !== undefined) {
    appendDigit(btn.dataset.digit);
    highlightOp(null);
    return;
  }

  switch (btn.dataset.action) {
    case 'clear':    clearCalc(); break;
    case 'sign':     toggleSign(); break;
    case 'percent':  percentage(); break;
    case 'decimal':  appendDecimal(); break;
    case 'equals':   calculate(); break;
    case 'add':
    case 'subtract':
    case 'multiply':
    case 'divide':   setOperator(btn.dataset.action); break;
  }
});

// Keyboard support
document.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9') { appendDigit(e.key); highlightOp(null); }
  else if (e.key === '.')           appendDecimal();
  else if (e.key === '+')           setOperator('add');
  else if (e.key === '-')           setOperator('subtract');
  else if (e.key === '*')           setOperator('multiply');
  else if (e.key === '/') { e.preventDefault(); setOperator('divide'); }
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Escape')      clearCalc();
  else if (e.key === 'Backspace')   backspace();
  else if (e.key === '%')           percentage();
});

updateDisplay();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
