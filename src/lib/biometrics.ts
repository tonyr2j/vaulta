import { idbGet, idbSet } from './durableStore';

const BIOMETRICS_KEY = 'vaulta_biometrics_v1';

export interface BiometricCredentialRecord {
  userId: string;
  email: string;
  name: string;
  credentialId: string; // base64url encoded
  createdAt: number;
}

function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBuffer(base64url: string): ArrayBuffer {
  const padLen = (4 - (base64url.length % 4)) % 4;
  const base64 = `${base64url.replace(/-/g, '+').replace(/_/g, '/')}${'='.repeat(padLen)}`;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function randomChallenge(byteLength: number = 32): ArrayBuffer {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return bytes.buffer;
}

function readRecordsSync(): BiometricCredentialRecord[] {
  try {
    const raw = window.localStorage.getItem(BIOMETRICS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BiometricCredentialRecord[]) : [];
  } catch {
    return [];
  }
}

function writeRecords(records: BiometricCredentialRecord[]): void {
  const serialized = JSON.stringify(records);
  try {
    window.localStorage.setItem(BIOMETRICS_KEY, serialized);
  } catch {
    // Ignore quota errors
  }
  void idbSet(BIOMETRICS_KEY, serialized);
}

export async function hydrateBiometricRecords(): Promise<BiometricCredentialRecord[]> {
  const local = readRecordsSync();
  try {
    const rawIdb = await idbGet(BIOMETRICS_KEY);
    if (rawIdb) {
      const backup = JSON.parse(rawIdb) as BiometricCredentialRecord[];
      if (Array.isArray(backup)) {
        const byUser = new Map<string, BiometricCredentialRecord>();
        for (const item of [...backup, ...local]) {
          if (item && item.userId && item.credentialId) {
            byUser.set(item.userId, item);
          }
        }
        const merged = Array.from(byUser.values());
        writeRecords(merged);
        return merged;
      }
    }
  } catch {
    // Ignore backup errors
  }
  return local;
}

export function getBiometricRecords(): BiometricCredentialRecord[] {
  return readRecordsSync().sort((a, b) => b.createdAt - a.createdAt);
}

export function getBiometricForUser(userId: string): BiometricCredentialRecord | null {
  return readRecordsSync().find((r) => r.userId === userId) ?? null;
}

export function removeBiometricForUser(userId: string): void {
  const next = readRecordsSync().filter((r) => r.userId !== userId);
  writeRecords(next);
}

export async function isBiometricSupported(): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    !window.isSecureContext ||
    typeof window.PublicKeyCredential === 'undefined' ||
    typeof navigator === 'undefined' ||
    !navigator.credentials
  ) {
    return false;
  }
  try {
    if (typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
    return true;
  } catch {
    return false;
  }
}

export type BiometricErrorCode =
  | 'unsupported'
  | 'iframe_blocked'
  | 'cancelled'
  | 'not_registered'
  | 'failed';

function mapWebAuthnError(err: unknown): BiometricErrorCode {
  if (err instanceof DOMException) {
    if (err.name === 'NotAllowedError') {
      // Cross-origin iframes and user cancellations both surface NotAllowedError
      if (window.self !== window.top) {
        return 'iframe_blocked';
      }
      return 'cancelled';
    }
    if (err.name === 'SecurityError') {
      return 'iframe_blocked';
    }
    if (err.name === 'NotSupportedError' || err.name === 'ConstraintError') {
      return 'unsupported';
    }
  }
  return 'failed';
}

/**
 * Registers a real platform biometric credential (Fingerprint, Face ID, Touch ID, Windows Hello)
 * via WebAuthn. Only the public credential ID is saved — no biometric data ever touches the app.
 */
export async function registerBiometric(user: {
  id: string;
  email: string;
  name: string;
}): Promise<{ ok: true; record: BiometricCredentialRecord } | { ok: false; code: BiometricErrorCode }> {
  const supported = await isBiometricSupported();
  if (!supported) {
    return { ok: false, code: 'unsupported' };
  }

  try {
    const userIdBytes = new TextEncoder().encode(user.id);
    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge: randomChallenge(32),
        rp: {
          name: 'Vaulta',
          id: window.location.hostname,
        },
        user: {
          id: userIdBytes,
          name: user.email,
          displayName: user.name,
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' },   // ES256
          { alg: -257, type: 'public-key' }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60_000,
        attestation: 'none',
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      return { ok: false, code: 'cancelled' };
    }

    const record: BiometricCredentialRecord = {
      userId: user.id,
      email: user.email,
      name: user.name,
      credentialId: bufferToBase64Url(credential.rawId),
      createdAt: Date.now(),
    };

    const existing = readRecordsSync().filter((r) => r.userId !== user.id);
    writeRecords([record, ...existing]);
    return { ok: true, record };
  } catch (err) {
    return { ok: false, code: mapWebAuthnError(err) };
  }
}

/**
 * Prompts the device's real biometric sensor (Fingerprint / Face ID / Windows Hello)
 * to verify and sign in a previously enrolled Vaulta user.
 */
export async function authenticateWithBiometric(
  emailHint?: string,
): Promise<{ ok: true; userId: string } | { ok: false; code: BiometricErrorCode }> {
  const supported = await isBiometricSupported();
  if (!supported) {
    return { ok: false, code: 'unsupported' };
  }

  const all = await hydrateBiometricRecords();
  const normalizedHint = emailHint?.trim().toLowerCase();
  const candidates = normalizedHint
    ? all.filter((r) => r.email.trim().toLowerCase() === normalizedHint)
    : all;

  if (candidates.length === 0) {
    return { ok: false, code: 'not_registered' };
  }

  try {
    const assertion = (await navigator.credentials.get({
      publicKey: {
        challenge: randomChallenge(32),
        rpId: window.location.hostname,
        allowCredentials: candidates.map((rec) => ({
          id: base64UrlToBuffer(rec.credentialId),
          type: 'public-key' as const,
          transports: ['internal' as AuthenticatorTransport],
        })),
        userVerification: 'required',
        timeout: 60_000,
      },
    })) as PublicKeyCredential | null;

    if (!assertion) {
      return { ok: false, code: 'cancelled' };
    }

    const matchedId = bufferToBase64Url(assertion.rawId);
    const matchedRecord = candidates.find((rec) => rec.credentialId === matchedId);
    if (!matchedRecord) {
      return { ok: false, code: 'not_registered' };
    }

    return { ok: true, userId: matchedRecord.userId };
  } catch (err) {
    return { ok: false, code: mapWebAuthnError(err) };
  }
}

/**
 * Verifies the device biometric sensor specifically for a user whose email and password
 * were already confirmed valid (2-step login verification).
 */
export async function verifyBiometricForUser(
  userId: string,
): Promise<{ ok: true } | { ok: false; code: BiometricErrorCode }> {
  const supported = await isBiometricSupported();
  if (!supported) {
    return { ok: false, code: 'unsupported' };
  }

  const all = await hydrateBiometricRecords();
  const record = all.find((r) => r.userId === userId);
  if (!record) {
    return { ok: false, code: 'not_registered' };
  }

  try {
    const assertion = (await navigator.credentials.get({
      publicKey: {
        challenge: randomChallenge(32),
        rpId: window.location.hostname,
        allowCredentials: [
          {
            id: base64UrlToBuffer(record.credentialId),
            type: 'public-key' as const,
            transports: ['internal' as AuthenticatorTransport],
          },
        ],
        userVerification: 'required',
        timeout: 60_000,
      },
    })) as PublicKeyCredential | null;

    if (!assertion) {
      return { ok: false, code: 'cancelled' };
    }

    const matchedId = bufferToBase64Url(assertion.rawId);
    if (matchedId !== record.credentialId) {
      return { ok: false, code: 'failed' };
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, code: mapWebAuthnError(err) };
  }
}
