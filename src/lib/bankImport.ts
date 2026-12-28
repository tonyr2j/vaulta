import type { TransactionCategory, TransactionType } from '../types';
import { getTodayIsoDate } from './currency';

export interface ParsedStatementRow {
  tempId: string;
  date: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  fingerprint: string;
  isDuplicate: boolean;
}

export interface StatementParseResult {
  ok: true;
  rows: ParsedStatementRow[];
  skippedRows: number;
}

export interface StatementParseError {
  ok: false;
  error: string;
}

function parseCsvLines(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    const next = normalized[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) {
    rows.push(row);
  }
  return rows;
}

function cleanAmount(raw: string | undefined): number {
  if (!raw) return NaN;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '-' || trimmed === '--') return NaN;
  const isParenNegative = /^\(.*\)$/.test(trimmed);
  const cleaned = trimmed
    .replace(/[₹$€£¥₩₱฿₦,\s()]/g, '')
    .replace(/^(INR|USD|GBP|EUR|AED|SAR|SGD|AUD|CAD|JPY|MYR|ZAR|Rs\.?)/i, '');
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return NaN;
  return isParenNegative ? -Math.abs(parsed) : parsed;
}

function normalizeDate(raw: string | undefined): string {
  if (!raw) return getTodayIsoDate();
  const s = raw.trim();

  // YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // DD/MM/YYYY or DD-MM-YYYY (common in India/UK/EU statements)
  const dmyMatch = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
  if (dmyMatch) {
    const [, p1, p2, rawYear] = dmyMatch;
    const year = rawYear.length === 2 ? `20${rawYear}` : rawYear;
    const n1 = Number(p1);
    const n2 = Number(p2);
    // If first part > 12 it's definitely DD/MM; if second > 12 it's MM/DD; default DD/MM
    const day = n2 > 12 && n1 <= 12 ? p2 : p1;
    const month = n2 > 12 && n1 <= 12 ? p1 : p2;
    if (Number(month) >= 1 && Number(month) <= 12 && Number(day) >= 1 && Number(day) <= 31) {
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
  }

  // Fallback JS Date parsing (e.g. "12 Dec 2026")
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  return getTodayIsoDate();
}

export function guessCategory(
  description: string,
  type: TransactionType,
): TransactionCategory {
  const lower = description.toLowerCase();

  if (
    type === 'income' &&
    /\b(salary|payroll|stipend|wage|neft.*sal|bonus|direct deposit|employer|paycheck)\b/.test(lower)
  ) {
    return 'Salary';
  }
  if (
    /\b(swiggy|zomato|uber eats|doordash|starbucks|cafe|coffee|restaurant|food|grocery|groceries|bigbasket|blinkit|zepto|dmart|supermarket|bakery|dining|pizza|burger)\b/.test(
      lower,
    )
  ) {
    return 'Food';
  }
  if (
    /\b(uber|ola|lyft|metro|bus|train|irctc|flight|airline|fuel|petrol|diesel|shell|indigo|makemytrip|parking|toll|taxi|cab|rapido)\b/.test(
      lower,
    )
  ) {
    return 'Travel';
  }
  if (
    /\b(amazon|flipkart|myntra|ajio|meesho|mall|store|shop|retail|ikea|zara|uniqlo|target|walmart|apple|electronics|clothing|apparel)\b/.test(
      lower,
    )
  ) {
    return 'Shopping';
  }
  if (
    /\b(tuition|school|college|university|course|udemy|coursera|books?|library|exam|education|fee|coaching)\b/.test(
      lower,
    )
  ) {
    return 'Education';
  }

  return type === 'income' ? 'Salary' : 'Other';
}

export function buildStatementFingerprint(
  bankAccountId: string,
  date: string,
  type: TransactionType,
  amount: number,
  title: string,
): string {
  const normalizedTitle = title.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${bankAccountId}|${date}|${type}|${amount.toFixed(2)}|${normalizedTitle}`;
}

export function parseBankStatementCsv(
  csvText: string,
  bankAccountId: string,
  existingFingerprints: Set<string>,
): StatementParseResult | StatementParseError {
  const allRows = parseCsvLines(csvText);
  if (allRows.length < 2) {
    return {
      ok: false,
      error: 'The CSV file needs a header row and at least one transaction row.',
    };
  }

  const findHeaderIndex = (header: string[], patterns: RegExp[]) =>
    header.findIndex((cell) => patterns.some((rx) => rx.test(cell.toLowerCase())));

  // Search the first 10 rows for the real column header (some banks prepend metadata lines)
  let headerRowIdx = -1;
  let dateIdx = -1;
  let descIdx = -1;
  let debitIdx = -1;
  let creditIdx = -1;
  let amountIdx = -1;
  let typeIdx = -1;

  for (let i = 0; i < Math.min(10, allRows.length); i += 1) {
    const candidate = allRows[i];
    const dIdx = findHeaderIndex(candidate, [/\bdate\b/, /value\s*dt/, /txn\s*dt/]);
    const nIdx = findHeaderIndex(candidate, [
      /description/,
      /narration/,
      /particulars/,
      /remarks/,
      /details/,
      /memo/,
      /merchant/,
      /\bname\b/,
    ]);
    const drIdx = findHeaderIndex(candidate, [/debit/, /withdrawal/, /paid\s*out/, /outflow/, /\bdr\b/]);
    const crIdx = findHeaderIndex(candidate, [/credit/, /deposit/, /paid\s*in/, /inflow/, /\bcr\b/]);
    const amtIdx = findHeaderIndex(candidate, [/\bamount\b/, /txn\s*amt/, /amount\s*\(/]);
    const tIdx = findHeaderIndex(candidate, [/\btype\b/, /dr\s*\/\s*cr/, /cr\s*\/\s*dr/]);

    if ((dIdx !== -1 || nIdx !== -1) && (drIdx !== -1 || crIdx !== -1 || amtIdx !== -1)) {
      headerRowIdx = i;
      dateIdx = dIdx;
      descIdx = nIdx;
      debitIdx = drIdx;
      creditIdx = crIdx;
      amountIdx = amtIdx;
      typeIdx = tIdx;
      break;
    }
  }

  if (headerRowIdx === -1) {
    return {
      ok: false,
      error:
        'Could not detect columns. Use a CSV with Date, Description, and Debit/Credit or Amount columns.',
    };
  }

  const parsedRows: ParsedStatementRow[] = [];
  let skippedRows = 0;
  const seenInFile = new Set<string>();

  for (let i = headerRowIdx + 1; i < allRows.length; i += 1) {
    const cols = allRows[i];
    const rawDesc = descIdx !== -1 ? (cols[descIdx] ?? '') : '';
    const title = rawDesc.replace(/\s+/g, ' ').trim() || 'Bank transaction';
    const date = normalizeDate(dateIdx !== -1 ? cols[dateIdx] : undefined);

    let type: TransactionType | null = null;
    let amount = NaN;

    if (debitIdx !== -1 || creditIdx !== -1) {
      const debit = debitIdx !== -1 ? cleanAmount(cols[debitIdx]) : NaN;
      const credit = creditIdx !== -1 ? cleanAmount(cols[creditIdx]) : NaN;

      if (Number.isFinite(credit) && credit > 0) {
        type = 'income';
        amount = credit;
      } else if (Number.isFinite(debit) && Math.abs(debit) > 0) {
        type = 'expense';
        amount = Math.abs(debit);
      }
    }

    if (type === null && amountIdx !== -1) {
      const rawAmt = cleanAmount(cols[amountIdx]);
      if (Number.isFinite(rawAmt) && rawAmt !== 0) {
        const typeCell = typeIdx !== -1 ? (cols[typeIdx] ?? '').toLowerCase() : '';
        if (/\b(cr|credit|income|deposit)\b/.test(typeCell)) {
          type = 'income';
        } else if (/\b(dr|debit|expense|withdrawal)\b/.test(typeCell)) {
          type = 'expense';
        } else {
          type = rawAmt < 0 ? 'expense' : 'income';
        }
        amount = Math.abs(rawAmt);
      }
    }

    if (type === null || !Number.isFinite(amount) || amount <= 0) {
      skippedRows += 1;
      continue;
    }

    const rounded = Math.round(amount * 100) / 100;
    const fingerprint = buildStatementFingerprint(bankAccountId, date, type, rounded, title);
    const isDuplicate = existingFingerprints.has(fingerprint) || seenInFile.has(fingerprint);
    seenInFile.add(fingerprint);

    parsedRows.push({
      tempId: `${i}-${fingerprint.slice(0, 12)}`,
      date,
      title,
      amount: rounded,
      type,
      category: guessCategory(title, type),
      fingerprint,
      isDuplicate,
    });
  }

  if (parsedRows.length === 0) {
    return {
      ok: false,
      error: 'No valid income or expense rows were found in that CSV file.',
    };
  }

  return { ok: true, rows: parsedRows, skippedRows };
}
