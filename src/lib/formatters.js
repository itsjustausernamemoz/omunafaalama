export function fmtNum(value) {
  if (value == null || isNaN(value)) return '0';
  return new Intl.NumberFormat('en-NA', {
    maximumFractionDigits: 0
  }).format(value);
}

export function fmt(value) {
  if (value == null || isNaN(value)) return 'N$ 0';
  const isNegative = value < 0;
  const absVal = Math.abs(value);
  const formatted = `N$ ${fmtNum(absVal)}`;
  return isNegative ? `(${formatted})` : formatted;
}

export function fmtShort(value) {
  if (value == null || isNaN(value)) return 'N$ 0';
  const isNegative = value < 0;
  const absVal = Math.abs(value);
  let formatted = '';
  
  if (absVal >= 1000000) {
    formatted = `N$ ${(absVal / 1000000).toFixed(1)}M`;
  } else if (absVal >= 1000) {
    formatted = `N$ ${(absVal / 1000).toFixed(0)}K`;
  } else {
    formatted = `N$ ${fmtNum(absVal)}`;
  }
  
  return isNegative ? `(${formatted})` : formatted;
}

export function pct(value) {
  if (value == null || isNaN(value)) return '0%';
  return `${(value * 100).toFixed(0)}%`;
}

export const ENTERPRISE_COLORS = {
  sheep: 'var(--sheep)',
  goat: 'var(--goat)',
  cattle: 'var(--cattle)',
};

export const ENTERPRISE_EMOJIS = {
  sheep: '🐑',
  goat: '🐐',
  cattle: '🐄',
};
