export const fmtInt = (n) => (n ?? 0).toLocaleString();
export const fmtMoney = (n) => `₹ ${Math.round(n ?? 0).toLocaleString()}`;
