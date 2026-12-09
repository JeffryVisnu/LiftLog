// Format angka dan tanggal Indonesia (DESIGN.md > Isi dan bahasa).

/** 37.5 -> "37,5"; 6420 -> "6.420" */
export function fmtNum(n: number, maxDecimals = 1): string {
  if (!isFinite(n)) return "0";
  const rounded = Number(n.toFixed(maxDecimals));
  const [int, dec] = String(rounded).split(".");
  const withDots = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return dec ? `${withDots},${dec}` : withDots;
}

export const fmtKg = (n: number, maxDecimals = 1) => `${fmtNum(n, maxDecimals)} kg`;

/** 28910 -> "28,9k" (label grafik) */
export function fmtK(n: number): string {
  return `${fmtNum(n / 1000, 1)}k`;
}

/** Input pengguna: menerima titik dan koma. Kembali NaN bila bukan angka. */
export function parseNum(text: string): number {
  const t = text.trim().replace(",", ".");
  if (t === "" || t === ".") return NaN;
  const n = Number(t);
  return isFinite(n) && n >= 0 ? n : NaN;
}

export const DAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"] as const; // index = Date.getDay()
export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"] as const;
export const MONTHS_LONG = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"] as const;

export const fmtDate = (d: Date) => `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
export const fmtDow = (d: Date) => DAYS_SHORT[d.getDay()];
export const fmtMonthYear = (d: Date) => `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
export const fmtClock = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

/** "62 mnt" */
export const fmtMinutes = (seconds: number) => `${Math.round(seconds / 60)} mnt`;

/** j:mm:ss (Recap) */
export function fmtHMS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

/** mm:ss (timer sesi berjalan, timer istirahat) */
export function fmtMS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
