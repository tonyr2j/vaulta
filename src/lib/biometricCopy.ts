import type { LanguageCode } from './i18n';

export interface BiometricCopy {
  buttonLabel: string;
  enabledBadge: string;
  modalTitle: string;
  modalSubtitle: string;
  closeLabel: string;
  statusOnTitle: string;
  statusOnDesc: (email: string) => string;
  statusOffTitle: string;
  statusOffDesc: string;
  enableButton: string;
  enabling: string;
  disableButton: string;
  enabledSuccess: string;
  disabledSuccess: string;
  signInWithBiometrics: string;
  verifying: string;
  stepTwoKicker: string;
  stepTwoTitle: string;
  stepTwoSubtitle: (name: string) => string;
  verifyButton: string;
  backToLogin: string;
  privacyNote: string;
  errUnsupported: string;
  errIframeBlocked: string;
  errCancelled: string;
  errNotRegistered: string;
  errFailed: string;
}

const en: BiometricCopy = {
  buttonLabel: 'Biometrics',
  enabledBadge: 'Biometrics On',
  modalTitle: 'Biometric Sign-In',
  modalSubtitle: 'Use your fingerprint, Face ID, Touch ID, or Windows Hello to sign in quickly.',
  closeLabel: 'Close',
  statusOnTitle: 'Biometrics enabled',
  statusOnDesc: (email) => `Fingerprint or face unlock is active for ${email} on this device.`,
  statusOffTitle: 'Biometrics not set up yet',
  statusOffDesc: 'Turn on biometric sign-in so you can open Vaulta with one tap instead of typing your password.',
  enableButton: 'Enable Biometrics',
  enabling: 'Waiting for sensor...',
  disableButton: 'Remove Biometrics',
  enabledSuccess: 'Biometrics enabled for this device.',
  disabledSuccess: 'Biometrics removed from this device.',
  signInWithBiometrics: 'Sign in with Biometrics',
  verifying: 'Verifying...',
  stepTwoKicker: 'Step 2 of 2 · Password verified',
  stepTwoTitle: 'Confirm with Biometrics',
  stepTwoSubtitle: (name) => `Hi ${name}, verify your fingerprint, Face ID, or Windows Hello to finish signing in.`,
  verifyButton: 'Verify with Biometrics',
  backToLogin: 'Back to Login',
  privacyNote:
    'Vaulta uses your device’s built-in biometric prompt (WebAuthn). Your fingerprint or face data never leaves your phone or laptop.',
  errUnsupported:
    'This device or browser does not have a supported biometric sensor (fingerprint / Face ID / Windows Hello).',
  errIframeBlocked:
    'Browser preview frames can block biometric sensors. Open Vaulta directly in its own browser tab or install it as an app to use fingerprint or Face ID.',
  errCancelled: 'Biometric prompt was cancelled. Try again when ready.',
  errNotRegistered: 'No biometric sign-in is set up for that account on this device yet.',
  errFailed: 'Could not verify biometrics on this device. Please sign in with your password.',
};

const hi: BiometricCopy = {
  ...en,
  buttonLabel: 'बायोमेट्रिक्स',
  enabledBadge: 'बायोमेट्रिक्स चालू',
  modalTitle: 'बायोमेट्रिक साइन-इन',
  modalSubtitle: 'जल्दी लॉगिन करने के लिए फिंगरप्रिंट, Face ID या Windows Hello का उपयोग करें।',
  closeLabel: 'बंद करें',
  statusOnTitle: 'बायोमेट्रिक्स चालू है',
  statusOffTitle: 'बायोमेट्रिक्स अभी सेट नहीं है',
  enableButton: 'बायोमेट्रिक्स चालू करें',
  disableButton: 'बायोमेट्रिक्स हटाएं',
  signInWithBiometrics: 'बायोमेट्रिक्स से साइन इन करें',
  verifying: 'जांच हो रही है...',
  stepTwoKicker: 'चरण 2 / 2 · पासवर्ड सही है',
  stepTwoTitle: 'बायोमेट्रिक्स से पुष्टि करें',
  stepTwoSubtitle: (name) => `नमस्ते ${name}, लॉगिन पूरा करने के लिए फिंगरप्रिंट या Face ID सत्यापित करें।`,
  verifyButton: 'बायोमेट्रिक्स सत्यापित करें',
  backToLogin: 'लॉगिन पर वापस जाएं',
  enabledSuccess: 'इस डिवाइस पर बायोमेट्रिक्स चालू हो गया।',
  disabledSuccess: 'इस डिवाइस से बायोमेट्रिक्स हटा दिया गया।',
};

const es: BiometricCopy = {
  ...en,
  buttonLabel: 'Biometría',
  enabledBadge: 'Biometría activa',
  modalTitle: 'Inicio biométrico',
  modalSubtitle: 'Usa tu huella, Face ID, Touch ID o Windows Hello para entrar rápidamente.',
  closeLabel: 'Cerrar',
  statusOnTitle: 'Biometría activada',
  statusOffTitle: 'Biometría no configurada',
  enableButton: 'Activar biometría',
  disableButton: 'Quitar biometría',
  signInWithBiometrics: 'Entrar con biometría',
  verifying: 'Verificando...',
  stepTwoKicker: 'Paso 2 de 2 · Contraseña correcta',
  stepTwoTitle: 'Confirmar con biometría',
  stepTwoSubtitle: (name) => `Hola ${name}, confirma tu huella o Face ID para completar el inicio de sesión.`,
  verifyButton: 'Verificar con biometría',
  backToLogin: 'Volver al inicio',
  enabledSuccess: 'Biometría activada en este dispositivo.',
  disabledSuccess: 'Biometría eliminada de este dispositivo.',
};

export const BIOMETRIC_COPY: Record<LanguageCode, BiometricCopy> = {
  en,
  hi,
  ta: en,
  ml: en,
  te: en,
  es,
  fr: en,
  ar: en,
};
