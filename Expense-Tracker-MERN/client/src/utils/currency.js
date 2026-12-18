export const CURRENCY_OPTIONS = [
  { value: 'LKR', label: 'LKR — Sri Lankan Rupee' },
  { value: 'USD', label: 'USD — US Dollar' },
  { value: 'EUR', label: 'EUR — Euro' },
  { value: 'GBP', label: 'GBP — British Pound' },
  { value: 'AUD', label: 'AUD — Australian Dollar' },
  { value: 'INR', label: 'INR — Indian Rupee' },
  { value: 'SGD', label: 'SGD — Singapore Dollar' },
];

const CURRENCY_PREFIX_MAP = {
  LKR: 'LKR',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AUD: 'A$',
  INR: '₹',
  SGD: 'S$',
};

export function getCurrencySymbol(currency = 'LKR') {
  const code = String(currency || 'LKR').toUpperCase();
  return CURRENCY_PREFIX_MAP[code] || code;
}

export function formatCurrency(amount, currency = 'LKR', options = {}) {
  const numeric = Number(amount);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const code = String(currency || 'LKR').toUpperCase();
  const prefix = getCurrencySymbol(code);

  const {
    minimumFractionDigits = 0,
    maximumFractionDigits = options.minimumFractionDigits ?? 0,
  } = options;

  const formatted = Math.abs(safe).toLocaleString(undefined, {
    minimumFractionDigits,
    maximumFractionDigits,
  });

  const sign = safe < 0 ? '-' : '';
  const spacer = prefix.length > 2 ? ' ' : '';
  return `${sign}${prefix}${spacer}${formatted}`;
}

export function formatCompactCurrency(value, currency = 'LKR') {
  const numeric = Number(value);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const prefix = getCurrencySymbol(currency);
  const spacer = prefix.length > 2 ? ' ' : '';

  if (Math.abs(safe) >= 1000000) {
    return `${prefix}${spacer}${(safe / 1000000).toFixed(1)}M`;
  }
  if (Math.abs(safe) >= 1000) {
    return `${prefix}${spacer}${(safe / 1000).toFixed(0)}k`;
  }
  return `${prefix}${spacer}${safe}`;
}
