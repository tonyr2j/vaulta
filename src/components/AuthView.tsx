import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Fingerprint } from 'lucide-react';
import type { AccountProfileType, UserSession } from '../types';
import {
  getBiometricForUser,
  hydrateBiometricRecords,
  verifyBiometricForUser,
  type BiometricErrorCode,
} from '../lib/biometrics';
import type { BiometricCopy } from '../lib/biometricCopy';
import { COUNTRIES, getCountryConfig } from '../lib/countries';
import type { LanguageCode, Translations } from '../lib/i18n';
import type { SectionCopy } from '../lib/sectionCopy';
import {
  type AuthErrorCode,
  commitUserSession,
  registerUser,
  verifyLoginCredentials,
} from '../lib/storage';
import { LanguageSelector } from './LanguageSelector';
import { PWAInstallButton } from './PWAInstallButton';

interface AuthViewProps {
  language: LanguageCode;
  onLanguageChange: (code: LanguageCode) => void;
  t: Translations;
  sectionCopy: SectionCopy;
  biometricCopy: BiometricCopy;
  selectedCountryCode: string;
  onCountryChange: (code: string) => void;
  onAuthenticated: (session: UserSession) => void;
}

type AuthMode = 'login' | 'register';

function mapBiometricError(code: BiometricErrorCode, copy: BiometricCopy): string {
  switch (code) {
    case 'unsupported':
      return copy.errUnsupported;
    case 'iframe_blocked':
      return copy.errIframeBlocked;
    case 'cancelled':
      return copy.errCancelled;
    case 'not_registered':
      return copy.errNotRegistered;
    case 'failed':
      return copy.errFailed;
  }
}

function mapAuthError(code: AuthErrorCode, t: Translations): string {
  switch (code) {
    case 'name_required':
      return t.errNameRequired;
    case 'email_invalid':
      return t.errEmailInvalid;
    case 'password_short':
      return t.errPasswordShort;
    case 'email_exists':
      return t.errEmailExists;
    case 'login_required':
      return t.errLoginRequired;
    case 'invalid_creds':
      return t.errInvalidCreds;
  }
}

export function AuthView({
  language,
  onLanguageChange,
  t,
  sectionCopy,
  biometricCopy,
  selectedCountryCode,
  onCountryChange,
  onAuthenticated,
}: AuthViewProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<AccountProfileType>('student');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Step 2: Biometric verification after email & password are confirmed valid
  const [pendingSession, setPendingSession] = useState<UserSession | null>(null);
  const [biometricBusy, setBiometricBusy] = useState(false);

  const country = getCountryConfig(selectedCountryCode);

  useEffect(() => {
    void hydrateBiometricRecords();
  }, []);

  const runBiometricStep = useCallback(
    async (sessionToVerify: UserSession) => {
      setError('');
      setBiometricBusy(true);
      try {
        const bio = await verifyBiometricForUser(sessionToVerify.id);
        if (!bio.ok) {
          setError(mapBiometricError(bio.code, biometricCopy));
          return;
        }
        commitUserSession(sessionToVerify);
        setPendingSession(null);
        onAuthenticated(sessionToVerify);
      } finally {
        setBiometricBusy(false);
      }
    },
    [biometricCopy, onAuthenticated],
  );

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setPendingSession(null);
    setError('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const result = await registerUser(name, email, password, selectedCountryCode, accountType);
        if (!result.ok) {
          setError(mapAuthError(result.code, t));
          return;
        }
        onAuthenticated(result.session);
        return;
      }

      // Step 1: Verify email & password first
      const result = await verifyLoginCredentials(email, password, selectedCountryCode);
      if (!result.ok) {
        setError(mapAuthError(result.code, t));
        return;
      }

      // Step 2: If biometrics are enabled for this account, require biometric verification next
      await hydrateBiometricRecords();
      if (getBiometricForUser(result.session.id)) {
        setPendingSession(result.session);
        setSubmitting(false);
        void runBiometricStep(result.session);
        return;
      }

      // Otherwise sign straight in
      commitUserSession(result.session);
      onAuthenticated(result.session);
    } catch {
      setError(t.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-cream-100 text-navy-900 lg:grid lg:grid-cols-12 items-stretch">
      {/* Editorial Navy Panel */}
      <aside className="bg-navy-900 text-cream-50 px-6 py-8 sm:px-10 lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:px-14 lg:py-14 xl:px-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-display text-2xl font-bold tracking-tight text-cream-50 whitespace-nowrap shrink-0">
            Vaulta<span className="text-brass-500">.</span>
          </span>
          <div className="flex items-center gap-2">
            <LanguageSelector
              value={language}
              onChange={onLanguageChange}
              ariaLabel={t.languageLabel}
              tone="navy"
            />
            <div className="lg:hidden">
              <PWAInstallButton variant="cream" compact t={t} />
            </div>
          </div>
        </div>

        <div className="mt-10 lg:mt-0 lg:my-auto max-w-lg">
          <p className="text-xs font-medium tracking-wide text-cream-300">
            {t.ledgerKicker}
          </p>
          <h1
            className="mt-3 font-display text-3xl font-bold tracking-tight text-cream-50 sm:text-4xl lg:text-5xl leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            {t.tagline}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-cream-200 max-w-md">
            {t.authDescription}
          </p>

          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-cream-50/15 pt-7">
            <div>
              <dt className="text-xs text-cream-300">{t.currencyLabel}</dt>
              <dd className="mt-1 font-mono text-lg font-semibold text-cream-50 tabular-nums whitespace-nowrap">
                {country.currencySymbol} {country.currencyCode}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-cream-300">{t.numberingLabel}</dt>
              <dd className="mt-1 font-mono text-lg font-semibold text-cream-50 tabular-nums whitespace-nowrap">
                {country.locale}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-cream-300">{t.storageLabel}</dt>
              <dd className="mt-1 text-lg font-semibold text-cream-50">{t.onDevice}</dd>
            </div>
          </dl>
        </div>

        <div className="hidden lg:flex items-center justify-between gap-4 border-t border-cream-50/15 pt-6">
          <p className="text-xs text-cream-300">{t.passwordSecurityNote}</p>
          <PWAInstallButton variant="cream" compact t={t} />
        </div>
      </aside>

      {/* Cream Auth Surface */}
      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8 lg:col-span-6 lg:px-12 lg:py-14">
        <div className="w-full max-w-md">
          <div className="rounded-2xl bg-cream-50 border border-cream-300 p-6 sm:p-8">
            {pendingSession ? (
              <div className="space-y-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-cream-50">
                  <Fingerprint className="h-6 w-6" aria-hidden="true" />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-income">
                    {biometricCopy.stepTwoKicker}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900">
                    {biometricCopy.stepTwoTitle}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {biometricCopy.stepTwoSubtitle(pendingSession.name)}
                  </p>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-expense/8 border border-expense/25 px-3.5 py-2.5 text-xs leading-relaxed text-expense"
                  >
                    {error}
                  </p>
                )}

                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={biometricBusy}
                    onClick={() => void runBiometricStep(pendingSession)}
                    className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50 hover:bg-navy-800 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Fingerprint className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {biometricBusy ? biometricCopy.verifying : biometricCopy.verifyButton}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPendingSession(null);
                      setError('');
                    }}
                    className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-lg border border-cream-300 bg-cream-50 px-4 py-2 text-sm font-medium text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                    <span>{biometricCopy.backToLogin}</span>
                  </button>
                </div>

                <p className="text-xs leading-relaxed text-ink-muted">
                  {biometricCopy.privacyNote}
                </p>
              </div>
            ) : (
              <>
                <h2 className="font-display text-2xl font-bold tracking-tight text-navy-900">
                  {mode === 'login' ? t.welcomeBack : t.createAccount}
                </h2>
                <p className="mt-1.5 text-sm text-ink-muted">
                  {mode === 'login' ? t.loginSubtitle : t.registerSubtitle}
                </p>

                {/* Interactive Mode Switcher */}
                <div
                  className="mt-6 grid grid-cols-2 gap-1 rounded-lg bg-cream-200 p-1"
                  role="tablist"
                  aria-label="Authentication mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    onClick={() => switchMode('login')}
                    className={`min-h-[40px] rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      mode === 'login'
                        ? 'bg-cream-50 text-navy-900 border border-cream-300'
                        : 'text-ink-muted hover:text-navy-900 border border-transparent'
                    }`}
                  >
                    {t.loginTab}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'register'}
                    onClick={() => switchMode('register')}
                    className={`min-h-[40px] rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      mode === 'register'
                        ? 'bg-cream-50 text-navy-900 border border-cream-300'
                        : 'text-ink-muted hover:text-navy-900 border border-transparent'
                    }`}
                  >
                    {t.registerTab}
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  {mode === 'register' && (
                    <>
                      <div>
                        <label
                          htmlFor="auth-name"
                          className="block text-sm font-medium text-navy-900 mb-1.5"
                        >
                          {t.yourName}
                        </label>
                        <input
                          id="auth-name"
                          type="text"
                          name="name"
                          autoComplete="name"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t.namePlaceholder}
                          className="w-full min-h-[46px] rounded-lg border border-cream-300 bg-cream-100 px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
                        />
                      </div>

                      <div>
                        <span className="block text-sm font-medium text-navy-900 mb-1.5">
                          {sectionCopy.accountTypeLabel}
                        </span>
                        <div
                          className="grid grid-cols-2 gap-1 rounded-lg bg-cream-200 p-1"
                          role="radiogroup"
                          aria-label={sectionCopy.accountTypeLabel}
                        >
                          <button
                            type="button"
                            role="radio"
                            aria-checked={accountType === 'student'}
                            onClick={() => setAccountType('student')}
                            className={`min-h-[40px] rounded-md px-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              accountType === 'student'
                                ? 'bg-cream-50 text-navy-900 border border-cream-300'
                                : 'text-ink-muted hover:text-navy-900 border border-transparent'
                            }`}
                          >
                            {sectionCopy.studentTab}
                          </button>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={accountType === 'salaried'}
                            onClick={() => setAccountType('salaried')}
                            className={`min-h-[40px] rounded-md px-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                              accountType === 'salaried'
                                ? 'bg-cream-50 text-navy-900 border border-cream-300'
                                : 'text-ink-muted hover:text-navy-900 border border-transparent'
                            }`}
                          >
                            {sectionCopy.salariedTab}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label
                      htmlFor="auth-country"
                      className="block text-sm font-medium text-navy-900 mb-1.5"
                    >
                      {t.countryLabel}
                    </label>
                    <select
                      id="auth-country"
                      name="country"
                      value={selectedCountryCode}
                      onChange={(e) => onCountryChange(e.target.value)}
                      className="w-full min-h-[46px] rounded-lg border border-cream-300 bg-cream-100 px-3 py-2.5 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
                    >
                      {COUNTRIES.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.name} — {item.currencyCode} ({item.currencySymbol})
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-xs text-ink-muted">{t.countryHint}</p>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-sm font-medium text-navy-900 mb-1.5"
                    >
                      {t.emailAddress}
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      className="w-full min-h-[46px] rounded-lg border border-cream-300 bg-cream-100 px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-sm font-medium text-navy-900 mb-1.5"
                    >
                      {mode === 'login' ? t.passwordLabel : t.createPasswordLabel}
                    </label>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          mode === 'login' ? t.passwordPlaceholder : t.createPasswordPlaceholder
                        }
                        className="w-full min-h-[46px] rounded-lg border border-cream-300 bg-cream-100 px-3.5 pe-11 py-2.5 text-sm text-navy-900 placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? t.hidePassword : t.showPassword}
                        className="absolute inset-y-0 end-0 flex w-11 items-center justify-center text-ink-muted hover:text-navy-900 cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-lg bg-expense/8 border border-expense/25 px-3.5 py-2.5 text-sm text-expense"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-cream-50 hover:bg-navy-800 disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
                  >
                    <span>
                      {submitting
                        ? mode === 'login'
                          ? t.signingIn
                          : t.creatingAccount
                        : mode === 'login'
                          ? t.loginButton
                          : t.registerButton}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </form>

                <p className="mt-5 text-center text-xs leading-relaxed text-ink-muted">
                  {mode === 'login' ? `${t.newToVaulta} ` : `${t.alreadyHaveAccount} `}
                  <button
                    type="button"
                    onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                    className="font-semibold text-navy-900 underline underline-offset-2 hover:text-navy-700 cursor-pointer"
                  >
                    {mode === 'login' ? t.createAnAccount : t.signInInstead}
                  </button>
                </p>
              </>
            )}
          </div>
          <p className="mt-5 text-center text-xs text-ink-muted">{t.localPrivacyNote}</p>
        </div>
      </main>
    </div>
  );
}
