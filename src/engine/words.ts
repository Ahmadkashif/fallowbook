/** Dollars with a real minus sign and thousands commas. The hidden character keeps the sign and the number on one line. */
export const usd = (n: number, cents = false) => { const v = cents ? Math.abs(n).toFixed(2) : String(Math.round(Math.abs(n))), [a, b] = v.split("."), t = a!.replace(/\B(?=(\d{3})+$)/g, ","); return `${n < 0 && Number(v) ? "\u2212\u2060" : ""}$${t}${b ? `.${b}` : ""}`; };
export const num = (n: number, places = 0) => String(+n.toFixed(places)).replace(/\B(?=(\d{3})+(?!\d))/g, (m, _g, at: number, s: string) => (s.slice(0, at).includes(".") ? m : ","));
const ahead = (gap: number) => (Math.abs(gap) < 0.5 ? "They pay the same" : gap > 0 ? `Planting again is ${usd(gap)} ahead` : `Resting is ${usd(-gap)} ahead`);
export const gapWords = (again: number, rest: number) => ahead(again - rest);
