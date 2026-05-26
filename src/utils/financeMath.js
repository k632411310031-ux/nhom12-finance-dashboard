export const formatCurrency = (value) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
};

export const calculateMonthlyRate = (annualRatePercentage) => {
  const annualRate = annualRatePercentage / 100;
  return Math.pow(1 + annualRate, 1 / 12) - 1;
};

export const calculateFutureValue = (monthlyInvestment, monthlyRate, months) => {
  if (monthlyRate === 0) return monthlyInvestment * months;
  return monthlyInvestment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
};

// Convert ISO 'yyyy-mm-dd' to display 'dd/mm/yyyy'
export const isoToDisplay = (isoDate) => {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
};

// Parse display 'dd/mm/yyyy' (or 'd/m/yyyy') to ISO 'yyyy-mm-dd'. Returns null if invalid.
export const displayToIso = (displayDate) => {
  if (!displayDate) return null;
  const parts = displayDate.split('/');
  if (parts.length !== 3) return null;
  let [day, month, year] = parts.map(p => p.trim());
  if (!/^[0-9]{1,2}$/.test(day) || !/^[0-9]{1,2}$/.test(month) || !/^[0-9]{4}$/.test(year)) return null;
  const d = parseInt(day, 10);
  const m = parseInt(month, 10);
  const y = parseInt(year, 10);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return `${y}-${mm}-${dd}`;
};