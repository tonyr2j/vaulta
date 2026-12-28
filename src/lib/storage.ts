import type {
  AccountProfileType,
  BankAccount,
  BudgetCategoryKey,
  BudgetLimit,
  FinancialSummary,
  NewBankAccountInput,
  NewTransactionInput,
  SavingsGoal,
  Transaction,
  UpdateTransactionInput,
  UserSession,
} from '../types';
import { DEFAULT_COUNTRY_CODE, getCountryConfig } from './countries';
import { getTodayIsoDate } from './currency';

import { idbGet, idbSet, requestPersistentStorage } from './durableStore';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  countryCode?: string;
  accountType?: AccountProfileType;
  salt: string;
  passwordHash: string;
  createdAt: number;
}

const USERS_KEY = 'vaulta_users_v1';
const SESSION_KEY = 'vaulta_session_v1';
const TRANSACTIONS_KEY = 'vaulta_transactions_v1';
const BANK_ACCOUNTS_KEY = 'vaulta_bank_accounts_v1';
const BUDGETS_KEY = 'vaulta_budgets_v1';
const GOALS_KEY = 'vaulta_goals_v1';

const LEGACY_KEY_MAP: Record<string, string> = {
  [USERS_KEY]: 'finwise_users_v1',
  [SESSION_KEY]: 'finwise_session_v1',
  [TRANSACTIONS_KEY]: 'finwise_transactions_v1',
};

function mergeUsersLists(primary: StoredUser[], secondary: StoredUser[]): StoredUser[] {
  const byEmail = new Map<string, StoredUser>();
  for (const user of [...secondary, ...primary]) {
    if (!user || !user.email || !user.id) continue;
    const normalizedEmail = user.email.trim().toLowerCase();
    const existing = byEmail.get(normalizedEmail);
    if (!existing) {
      byEmail.set(normalizedEmail, { ...user, email: normalizedEmail });
    }
  }
  return Array.from(byEmail.values());
}

function mergeTransactionsLists(primary: Transaction[], secondary: Transaction[]): Transaction[] {
  const byId = new Map<string, Transaction>();
  for (const tx of [...secondary, ...primary]) {
    if (!tx || !tx.id) continue;
    if (!byId.has(tx.id)) {
      byId.set(tx.id, tx);
    }
  }
  return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
}

function migrateLegacyKey(key: string): void {
  const legacyKey = LEGACY_KEY_MAP[key];
  if (!legacyKey) return;
  try {
    const legacyRaw = window.localStorage.getItem(legacyKey);
    if (legacyRaw === null) return;
    const currentRaw = window.localStorage.getItem(key);
    if (currentRaw === null) {
      window.localStorage.setItem(key, legacyRaw);
      return;
    }
    if (key === USERS_KEY) {
      const currentUsers = JSON.parse(currentRaw) as StoredUser[];
      const legacyUsers = JSON.parse(legacyRaw) as StoredUser[];
      const merged = mergeUsersLists(currentUsers, legacyUsers);
      if (merged.length !== currentUsers.length) {
        window.localStorage.setItem(key, JSON.stringify(merged));
      }
    } else if (key === TRANSACTIONS_KEY) {
      const currentTx = JSON.parse(currentRaw) as Transaction[];
      const legacyTx = JSON.parse(legacyRaw) as Transaction[];
      const merged = mergeTransactionsLists(currentTx, legacyTx);
      if (merged.length !== currentTx.length) {
        window.localStorage.setItem(key, JSON.stringify(merged));
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    migrateLegacyKey(key);
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  const serialized = JSON.stringify(value);
  window.localStorage.setItem(key, serialized);
  if (
    key === USERS_KEY ||
    key === TRANSACTIONS_KEY ||
    key === BANK_ACCOUNTS_KEY ||
    key === BUDGETS_KEY ||
    key === GOALS_KEY ||
    key === ONBOARDING_KEY ||
    key === CHECKLIST_KEY
  ) {
    void idbSet(key, serialized);
  }
}

function parseJsonSafe<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

let hydratePromise: Promise<void> | null = null;

/**
 * Restores and merges any account/transaction data mirrored in IndexedDB
 * so accounts stay usable even after long gaps or partial localStorage clearing.
 */
export function hydrateDurableStore(): Promise<void> {
  if (hydratePromise) return hydratePromise;
  hydratePromise = (async () => {
    void requestPersistentStorage();

    // Restore/merge users
    const localUsers = safeReadJson<StoredUser[]>(USERS_KEY, []);
    const backupUsers = parseJsonSafe<StoredUser[]>(await idbGet(USERS_KEY), []);
    const mergedUsers = mergeUsersLists(localUsers, backupUsers);
    if (mergedUsers.length > 0) {
      const serialized = JSON.stringify(mergedUsers);
      try {
        window.localStorage.setItem(USERS_KEY, serialized);
      } catch {
        // Ignore quota errors
      }
      await idbSet(USERS_KEY, serialized);
    }

    // Restore/merge transactions
    const localTx = safeReadJson<Transaction[]>(TRANSACTIONS_KEY, []);
    const backupTx = parseJsonSafe<Transaction[]>(await idbGet(TRANSACTIONS_KEY), []);
    const mergedTx = mergeTransactionsLists(localTx, backupTx);
    if (mergedTx.length > 0) {
      const serialized = JSON.stringify(mergedTx);
      try {
        window.localStorage.setItem(TRANSACTIONS_KEY, serialized);
      } catch {
        // Ignore quota errors
      }
      await idbSet(TRANSACTIONS_KEY, serialized);
    }

    // Restore/merge linked bank accounts
    const localBanks = safeReadJson<BankAccount[]>(BANK_ACCOUNTS_KEY, []);
    const backupBanks = parseJsonSafe<BankAccount[]>(await idbGet(BANK_ACCOUNTS_KEY), []);
    const bankById = new Map<string, BankAccount>();
    for (const acc of [...backupBanks, ...localBanks]) {
      if (acc && acc.id && !bankById.has(acc.id)) {
        bankById.set(acc.id, acc);
      }
    }
    const mergedBanks = Array.from(bankById.values());
    if (mergedBanks.length > 0) {
      const serialized = JSON.stringify(mergedBanks);
      try {
        window.localStorage.setItem(BANK_ACCOUNTS_KEY, serialized);
      } catch {
        // Ignore quota errors
      }
      await idbSet(BANK_ACCOUNTS_KEY, serialized);
    }

    // Restore onboarding completion flags (union so tour never replays)
    const localOnboarding = safeReadJson<Record<string, boolean>>(ONBOARDING_KEY, {});
    const backupOnboarding = parseJsonSafe<Record<string, boolean>>(await idbGet(ONBOARDING_KEY), {});
    const mergedOnboarding = { ...backupOnboarding, ...localOnboarding };
    if (Object.keys(mergedOnboarding).length > 0) {
      const serialized = JSON.stringify(mergedOnboarding);
      try {
        window.localStorage.setItem(ONBOARDING_KEY, serialized);
      } catch {
        // Ignore quota errors
      }
      await idbSet(ONBOARDING_KEY, serialized);
    }

    // Restore checklist progress
    const localChecklist = safeReadJson<Record<string, string[]>>(CHECKLIST_KEY, {});
    const backupChecklist = parseJsonSafe<Record<string, string[]>>(await idbGet(CHECKLIST_KEY), {});
    const mergedChecklist: Record<string, string[]> = { ...backupChecklist };
    for (const [uid, items] of Object.entries(localChecklist)) {
      const existing = Array.isArray(mergedChecklist[uid]) ? mergedChecklist[uid] : [];
      mergedChecklist[uid] = Array.from(new Set([...existing, ...(Array.isArray(items) ? items : [])]));
    }
    if (Object.keys(mergedChecklist).length > 0) {
      const serialized = JSON.stringify(mergedChecklist);
      try {
        window.localStorage.setItem(CHECKLIST_KEY, serialized);
      } catch {
        // Ignore quota errors
      }
      await idbSet(CHECKLIST_KEY, serialized);
    }

    // Restore/merge section-scoped budgets
    const localBudgets = safeReadJson<BudgetLimit[]>(BUDGETS_KEY, []);
    const backupBudgets = parseJsonSafe<BudgetLimit[]>(await idbGet(BUDGETS_KEY), []);
    const budgetById = new Map<string, BudgetLimit>();
    for (const item of [...backupBudgets, ...localBudgets]) {
      if (!item || !item.id) continue;
      const existing = budgetById.get(item.id);
      if (!existing || item.updatedAt > existing.updatedAt) {
        budgetById.set(item.id, item);
      }
    }
    const mergedBudgets = Array.from(budgetById.values());
    if (mergedBudgets.length > 0) {
      const serialized = JSON.stringify(mergedBudgets);
      try {
        window.localStorage.setItem(BUDGETS_KEY, serialized);
      } catch {
        // Ignore quota errors
      }
      await idbSet(BUDGETS_KEY, serialized);
    }

    // Restore/merge section-scoped savings goals
    const localGoals = safeReadJson<SavingsGoal[]>(GOALS_KEY, []);
    const backupGoals = parseJsonSafe<SavingsGoal[]>(await idbGet(GOALS_KEY), []);
    const goalById = new Map<string, SavingsGoal>();
    for (const item of [...backupGoals, ...localGoals]) {
      if (item && item.id && !goalById.has(item.id)) {
        goalById.set(item.id, item);
      }
    }
    const mergedGoals = Array.from(goalById.values());
    if (mergedGoals.length > 0) {
      const serialized = JSON.stringify(mergedGoals);
      try {
        window.localStorage.setItem(GOALS_KEY, serialized);
      } catch {
        // Ignore quota errors
      }
      await idbSet(GOALS_KEY, serialized);
    }
  })();
  return hydratePromise;
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function legacyFallbackHash(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return `fb-${(hash >>> 0).toString(16)}`;
}

/**
 * Pure-JS SHA-256 fallback so password hashing is 100% deterministic
 * even in non-HTTPS contexts or older WebViews without crypto.subtle.
 */
function sha256Fallback(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const W = new Uint32Array(64);
  for (let i = 0; i < paddedLen; i += 64) {
    for (let t = 0; t < 16; t += 1) W[t] = view.getUint32(i + t * 4, false);
    for (let t = 16; t < 64; t += 1) {
      const s0 = rotr(7, W[t - 15]) ^ rotr(18, W[t - 15]) ^ (W[t - 15] >>> 3);
      const s1 = rotr(17, W[t - 2]) ^ rotr(19, W[t - 2]) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let t = 0; t < 64; t += 1) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + W[t]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((x) => x.toString(16).padStart(8, '0'))
    .join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const encoded = new TextEncoder().encode(input);
      const buffer = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(buffer), (b) =>
        b.toString(16).padStart(2, '0'),
      ).join('');
    } catch {
      return sha256Fallback(input);
    }
  }
  return sha256Fallback(input);
}

function normalizeAccountType(value?: string): AccountProfileType {
  return value === 'salaried' ? 'salaried' : 'student';
}

export function getCurrentSession(): UserSession | null {
  const raw = safeReadJson<Partial<UserSession> | null>(SESSION_KEY, null);
  if (!raw || !raw.id || !raw.name || !raw.email) return null;
  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    countryCode: getCountryConfig(raw.countryCode).code,
    accountType: normalizeAccountType(raw.accountType),
  };
}

export function logoutUser(): void {
  window.localStorage.removeItem(SESSION_KEY);
  window.localStorage.removeItem('finwise_session_v1');
}

export type AuthErrorCode =
  | 'name_required'
  | 'email_invalid'
  | 'password_short'
  | 'email_exists'
  | 'login_required'
  | 'invalid_creds';

export async function registerUser(
  name: string,
  email: string,
  password: string,
  countryCode: string = DEFAULT_COUNTRY_CODE,
  accountType: AccountProfileType = 'student',
): Promise<{ ok: true; session: UserSession } | { ok: false; code: AuthErrorCode }> {
  await hydrateDurableStore();

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  const normalizedCountry = getCountryConfig(countryCode).code;
  const normalizedType = normalizeAccountType(accountType);

  if (cleanName.length < 2) {
    return { ok: false, code: 'name_required' };
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, code: 'email_invalid' };
  }
  if (password.length < 4) {
    return { ok: false, code: 'password_short' };
  }

  const users = safeReadJson<StoredUser[]>(USERS_KEY, []);
  if (users.some((u) => u.email.trim().toLowerCase() === cleanEmail)) {
    return { ok: false, code: 'email_exists' };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const newUser: StoredUser = {
    id: createId(),
    name: cleanName,
    email: cleanEmail,
    countryCode: normalizedCountry,
    accountType: normalizedType,
    salt,
    passwordHash,
    createdAt: Date.now(),
  };

  safeWriteJson(USERS_KEY, [...users, newUser]);

  const session: UserSession = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    countryCode: normalizedCountry,
    accountType: normalizedType,
  };
  safeWriteJson(SESSION_KEY, session);
  return { ok: true, session };
}

export async function verifyLoginCredentials(
  email: string,
  password: string,
  countryCode?: string,
): Promise<{ ok: true; session: UserSession } | { ok: false; code: AuthErrorCode }> {
  await hydrateDurableStore();

  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, code: 'login_required' };
  }

  const users = safeReadJson<StoredUser[]>(USERS_KEY, []);
  const matchIndex = users.findIndex((u) => u.email.trim().toLowerCase() === cleanEmail);
  if (matchIndex === -1) {
    return { ok: false, code: 'invalid_creds' };
  }

  const matched = users[matchIndex];
  const candidateHash = await hashPassword(password, matched.salt);
  const isLegacyMatch =
    matched.passwordHash.startsWith('fb-') &&
    legacyFallbackHash(`${matched.salt}:${password}`) === matched.passwordHash;

  if (candidateHash !== matched.passwordHash && !isLegacyMatch) {
    return { ok: false, code: 'invalid_creds' };
  }

  const nextCountryCode = countryCode
    ? getCountryConfig(countryCode).code
    : getCountryConfig(matched.countryCode).code;

  if (matched.countryCode !== nextCountryCode || isLegacyMatch) {
    const updatedUsers = [...users];
    updatedUsers[matchIndex] = {
      ...matched,
      countryCode: nextCountryCode,
      passwordHash: isLegacyMatch ? candidateHash : matched.passwordHash,
    };
    safeWriteJson(USERS_KEY, updatedUsers);
  }

  const resolvedType = normalizeAccountType(matched.accountType);
  const session: UserSession = {
    id: matched.id,
    name: matched.name,
    email: matched.email,
    countryCode: nextCountryCode,
    accountType: resolvedType,
  };
  return { ok: true, session };
}

export function commitUserSession(session: UserSession): void {
  safeWriteJson(SESSION_KEY, session);
}

export async function loginUser(
  email: string,
  password: string,
  countryCode?: string,
): Promise<{ ok: true; session: UserSession } | { ok: false; code: AuthErrorCode }> {
  const result = await verifyLoginCredentials(email, password, countryCode);
  if (!result.ok) {
    return result;
  }
  commitUserSession(result.session);
  return result;
}

export async function loginUserByBiometricId(
  userId: string,
  countryCode?: string,
): Promise<{ ok: true; session: UserSession } | { ok: false; code: AuthErrorCode }> {
  await hydrateDurableStore();

  const users = safeReadJson<StoredUser[]>(USERS_KEY, []);
  const matchIndex = users.findIndex((u) => u.id === userId);
  if (matchIndex === -1) {
    return { ok: false, code: 'invalid_creds' };
  }

  const matched = users[matchIndex];
  const nextCountryCode = countryCode
    ? getCountryConfig(countryCode).code
    : getCountryConfig(matched.countryCode).code;

  if (matched.countryCode !== nextCountryCode) {
    const updatedUsers = [...users];
    updatedUsers[matchIndex] = { ...matched, countryCode: nextCountryCode };
    safeWriteJson(USERS_KEY, updatedUsers);
  }

  const session: UserSession = {
    id: matched.id,
    name: matched.name,
    email: matched.email,
    countryCode: nextCountryCode,
    accountType: normalizeAccountType(matched.accountType),
  };
  safeWriteJson(SESSION_KEY, session);
  return { ok: true, session };
}

export function updateUserAccountType(
  userId: string,
  accountType: AccountProfileType,
): UserSession | null {
  const normalizedType = normalizeAccountType(accountType);
  const users = safeReadJson<StoredUser[]>(USERS_KEY, []);
  const updatedUsers = users.map((u) =>
    u.id === userId ? { ...u, accountType: normalizedType } : u,
  );
  safeWriteJson(USERS_KEY, updatedUsers);

  const session = getCurrentSession();
  if (session && session.id === userId) {
    const updatedSession: UserSession = { ...session, accountType: normalizedType };
    safeWriteJson(SESSION_KEY, updatedSession);
    return updatedSession;
  }
  return session;
}

export function updateUserCountry(userId: string, countryCode: string): UserSession | null {
  const normalizedCountry = getCountryConfig(countryCode).code;
  const users = safeReadJson<StoredUser[]>(USERS_KEY, []);
  const updatedUsers = users.map((u) =>
    u.id === userId ? { ...u, countryCode: normalizedCountry } : u,
  );
  safeWriteJson(USERS_KEY, updatedUsers);

  const session = getCurrentSession();
  if (session && session.id === userId) {
    const updatedSession: UserSession = { ...session, countryCode: normalizedCountry };
    safeWriteJson(SESSION_KEY, updatedSession);
    return updatedSession;
  }
  return session;
}

export function getUserTransactions(userId: string): Transaction[] {
  const all = safeReadJson<Transaction[]>(TRANSACTIONS_KEY, []);
  return all
    .filter((tx) => tx.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function addTransaction(
  userId: string,
  input: NewTransactionInput,
): { ok: true; transaction: Transaction } | { ok: false; code: 'name' | 'amount' | 'category' } {
  const title = input.title.trim();
  const amount = Number(input.amount);

  if (!title) {
    return { ok: false, code: 'name' };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, code: 'amount' };
  }
  if (!input.category) {
    return { ok: false, code: 'category' };
  }

  const transaction: Transaction = {
    id: createId(),
    userId,
    title,
    amount: Math.round(amount * 100) / 100,
    category: input.category,
    type: input.type,
    date: input.date || getTodayIsoDate(),
    createdAt: Date.now(),
    section: input.section,
    bankAccountId: input.bankAccountId,
    bankLabel: input.bankLabel,
    source: input.source ?? 'manual',
    importFingerprint: input.importFingerprint,
  };

  const all = safeReadJson<Transaction[]>(TRANSACTIONS_KEY, []);
  safeWriteJson(TRANSACTIONS_KEY, [transaction, ...all]);
  return { ok: true, transaction };
}

export function addTransactionsBulk(
  userId: string,
  inputs: NewTransactionInput[],
): Transaction[] {
  if (inputs.length === 0) return [];
  const baseTime = Date.now();
  const created: Transaction[] = inputs.map((input, idx) => ({
    id: createId(),
    userId,
    title: input.title.trim() || 'Bank transaction',
    amount: Math.round(Math.abs(Number(input.amount)) * 100) / 100,
    category: input.category,
    type: input.type,
    date: input.date || getTodayIsoDate(),
    createdAt: baseTime + (inputs.length - idx),
    section: input.section ?? 'salaried',
    bankAccountId: input.bankAccountId,
    bankLabel: input.bankLabel,
    source: input.source ?? 'statement',
    importFingerprint: input.importFingerprint,
  }));

  const all = safeReadJson<Transaction[]>(TRANSACTIONS_KEY, []);
  safeWriteJson(TRANSACTIONS_KEY, [...created, ...all]);
  return created;
}

export function updateTransaction(
  userId: string,
  transactionId: string,
  input: UpdateTransactionInput,
): { ok: true; transaction: Transaction } | { ok: false; code: 'name' | 'amount' | 'category' } {
  const title = input.title.trim();
  const amount = Number(input.amount);

  if (!title) {
    return { ok: false, code: 'name' };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, code: 'amount' };
  }
  if (!input.category) {
    return { ok: false, code: 'category' };
  }

  const all = safeReadJson<Transaction[]>(TRANSACTIONS_KEY, []);
  let updated: Transaction | null = null;
  const next = all.map((tx) => {
    if (tx.userId === userId && tx.id === transactionId) {
      updated = {
        ...tx,
        title,
        amount: Math.round(amount * 100) / 100,
        category: input.category,
        type: input.type,
        date: input.date || tx.date,
      };
      return updated;
    }
    return tx;
  });

  if (!updated) {
    return { ok: false, code: 'name' };
  }
  safeWriteJson(TRANSACTIONS_KEY, next);
  return { ok: true, transaction: updated };
}

export function deleteTransaction(userId: string, transactionId: string): void {
  const all = safeReadJson<Transaction[]>(TRANSACTIONS_KEY, []);
  const next = all.filter((tx) => !(tx.userId === userId && tx.id === transactionId));
  safeWriteJson(TRANSACTIONS_KEY, next);
}

export function getUserBankAccounts(userId: string): BankAccount[] {
  const all = safeReadJson<BankAccount[]>(BANK_ACCOUNTS_KEY, []);
  return all
    .filter((acc) => acc.userId === userId)
    .sort((a, b) => b.linkedAt - a.linkedAt);
}

export function linkBankAccount(
  userId: string,
  input: NewBankAccountInput,
): { ok: true; account: BankAccount } | { ok: false; code: 'bank_name' | 'last_four' } {
  const bankName = input.bankName.trim();
  const nickname = input.nickname.trim() || bankName;
  const lastFour = input.lastFour.replace(/\D/g, '');

  if (bankName.length < 2) {
    return { ok: false, code: 'bank_name' };
  }
  if (lastFour.length !== 4) {
    return { ok: false, code: 'last_four' };
  }

  const account: BankAccount = {
    id: createId(),
    userId,
    bankId: input.bankId,
    bankName,
    nickname,
    lastFour,
    accountKind: input.accountKind,
    linkedAt: Date.now(),
  };

  const all = safeReadJson<BankAccount[]>(BANK_ACCOUNTS_KEY, []);
  safeWriteJson(BANK_ACCOUNTS_KEY, [account, ...all]);
  return { ok: true, account };
}

export function unlinkBankAccount(userId: string, bankAccountId: string): void {
  const all = safeReadJson<BankAccount[]>(BANK_ACCOUNTS_KEY, []);
  const next = all.filter((acc) => !(acc.userId === userId && acc.id === bankAccountId));
  safeWriteJson(BANK_ACCOUNTS_KEY, next);
}

export function markBankImported(userId: string, bankAccountId: string): void {
  const all = safeReadJson<BankAccount[]>(BANK_ACCOUNTS_KEY, []);
  const next = all.map((acc) =>
    acc.userId === userId && acc.id === bankAccountId
      ? { ...acc, lastImportedAt: Date.now() }
      : acc,
  );
  safeWriteJson(BANK_ACCOUNTS_KEY, next);
}

export function computeSummary(transactions: Transaction[]): FinancialSummary {
  let income = 0;
  let expenses = 0;
  for (const tx of transactions) {
    if (tx.type === 'income') {
      income += tx.amount;
    } else {
      expenses += tx.amount;
    }
  }
  const roundedIncome = Math.round(income * 100) / 100;
  const roundedExpenses = Math.round(expenses * 100) / 100;
  return {
    income: roundedIncome,
    expenses: roundedExpenses,
    balance: Math.round((roundedIncome - roundedExpenses) * 100) / 100,
  };
}

function escapeCsvCell(value: string): string {
  const trimmed = value.trimStart();
  const neutralized =
    trimmed.length > 0 && ['=', '+', '-', '@', '\t', '\r'].includes(trimmed[0])
      ? `'${value}`
      : value;
  if (/[",\n\r]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function exportTransactionsCsv(
  transactions: Transaction[],
  userName: string,
  currencyCode: string = 'INR',
  fractionDigits: number = 2,
): void {
  const headers = ['Date', 'Name', 'Category', 'Type', `Amount (${currencyCode})`];
  const rows = transactions.map((tx) => [
    escapeCsvCell(tx.date),
    escapeCsvCell(tx.title),
    escapeCsvCell(tx.category),
    escapeCsvCell(tx.type),
    tx.amount.toFixed(fractionDigits),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = userName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ledger';
  link.href = url;
  link.download = `vaulta-${safeName}-${getTodayIsoDate()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const ONBOARDING_KEY = 'vaulta_onboarding_done_v1';
const CHECKLIST_KEY = 'vaulta_beginner_checklist_v1';

export function hasCompletedOnboarding(userId: string): boolean {
  const doneMap = safeReadJson<Record<string, boolean>>(ONBOARDING_KEY, {});
  return Boolean(doneMap[userId]);
}

export function markOnboardingCompleted(userId: string): void {
  const doneMap = safeReadJson<Record<string, boolean>>(ONBOARDING_KEY, {});
  if (doneMap[userId]) return;
  safeWriteJson(ONBOARDING_KEY, { ...doneMap, [userId]: true });
}

export function getChecklistProgress(userId: string): string[] {
  const map = safeReadJson<Record<string, string[]>>(CHECKLIST_KEY, {});
  return Array.isArray(map[userId]) ? map[userId] : [];
}

export function saveChecklistProgress(userId: string, completedIds: string[]): void {
  const map = safeReadJson<Record<string, string[]>>(CHECKLIST_KEY, {});
  safeWriteJson(CHECKLIST_KEY, { ...map, [userId]: completedIds });
}

export function getUserBudgets(userId: string): BudgetLimit[] {
  const all = safeReadJson<BudgetLimit[]>(BUDGETS_KEY, []);
  return all.filter((b) => b.userId === userId);
}

export function upsertBudgetLimit(
  userId: string,
  section: AccountProfileType,
  category: BudgetCategoryKey,
  monthlyLimit: number,
): { ok: true; budget: BudgetLimit } | { ok: false; code: 'limit' } {
  const amount = Number(monthlyLimit);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, code: 'limit' };
  }
  const rounded = Math.round(amount * 100) / 100;
  const all = safeReadJson<BudgetLimit[]>(BUDGETS_KEY, []);
  const existingIndex = all.findIndex(
    (b) => b.userId === userId && b.section === section && b.category === category,
  );

  if (existingIndex >= 0) {
    const updated: BudgetLimit = {
      ...all[existingIndex],
      monthlyLimit: rounded,
      updatedAt: Date.now(),
    };
    const next = [...all];
    next[existingIndex] = updated;
    safeWriteJson(BUDGETS_KEY, next);
    return { ok: true, budget: updated };
  }

  const created: BudgetLimit = {
    id: createId(),
    userId,
    section,
    category,
    monthlyLimit: rounded,
    updatedAt: Date.now(),
  };
  safeWriteJson(BUDGETS_KEY, [created, ...all]);
  return { ok: true, budget: created };
}

export function deleteBudgetLimit(userId: string, budgetId: string): void {
  const all = safeReadJson<BudgetLimit[]>(BUDGETS_KEY, []);
  const next = all.filter((b) => !(b.userId === userId && b.id === budgetId));
  safeWriteJson(BUDGETS_KEY, next);
}

export function getUserGoals(userId: string): SavingsGoal[] {
  const all = safeReadJson<SavingsGoal[]>(GOALS_KEY, []);
  return all
    .filter((g) => g.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function addSavingsGoal(
  userId: string,
  section: AccountProfileType,
  input: { title: string; targetAmount: number; savedAmount?: number; targetDate?: string },
): { ok: true; goal: SavingsGoal } | { ok: false; code: 'title' | 'target' } {
  const title = input.title.trim();
  const targetAmount = Number(input.targetAmount);
  const savedRaw = Number(input.savedAmount ?? 0);

  if (!title) {
    return { ok: false, code: 'title' };
  }
  if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
    return { ok: false, code: 'target' };
  }
  const savedAmount =
    Number.isFinite(savedRaw) && savedRaw > 0 ? Math.round(savedRaw * 100) / 100 : 0;

  const goal: SavingsGoal = {
    id: createId(),
    userId,
    section,
    title,
    targetAmount: Math.round(targetAmount * 100) / 100,
    savedAmount,
    targetDate: input.targetDate?.trim() || undefined,
    createdAt: Date.now(),
  };

  const all = safeReadJson<SavingsGoal[]>(GOALS_KEY, []);
  safeWriteJson(GOALS_KEY, [goal, ...all]);
  return { ok: true, goal };
}

export function contributeToGoal(
  userId: string,
  goalId: string,
  deltaAmount: number,
): { ok: true; goal: SavingsGoal } | { ok: false; code: 'amount' } {
  const delta = Number(deltaAmount);
  if (!Number.isFinite(delta) || delta <= 0) {
    return { ok: false, code: 'amount' };
  }
  const all = safeReadJson<SavingsGoal[]>(GOALS_KEY, []);
  let updated: SavingsGoal | null = null;
  const next = all.map((g) => {
    if (g.userId === userId && g.id === goalId) {
      updated = {
        ...g,
        savedAmount: Math.round((g.savedAmount + delta) * 100) / 100,
      };
      return updated;
    }
    return g;
  });
  if (!updated) {
    return { ok: false, code: 'amount' };
  }
  safeWriteJson(GOALS_KEY, next);
  return { ok: true, goal: updated };
}

export function deleteSavingsGoal(userId: string, goalId: string): void {
  const all = safeReadJson<SavingsGoal[]>(GOALS_KEY, []);
  const next = all.filter((g) => !(g.userId === userId && g.id === goalId));
  safeWriteJson(GOALS_KEY, next);
}
