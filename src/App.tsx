import { useEffect, useMemo, useState } from 'react';
import { Fingerprint } from 'lucide-react';
import type {
  AccountProfileType,
  AppView,
  BankAccount,
  BudgetCategoryKey,
  BudgetLimit,
  NewBankAccountInput,
  NewTransactionInput,
  SavingsGoal,
  Transaction,
  UpdateTransactionInput,
  UserSession,
} from './types';
import { computeMonthlyAnalytics, getCurrentMonthKey } from './lib/analytics';
import { getBiometricForUser, hydrateBiometricRecords } from './lib/biometrics';
import { BIOMETRIC_COPY } from './lib/biometricCopy';
import { DEFAULT_COUNTRY_CODE, getCountryConfig } from './lib/countries';
import { GUIDE_TRANSLATIONS } from './lib/guideI18n';
import { INSIGHTS_COPY } from './lib/insightsCopy';
import {
  getLanguageMeta,
  getStoredLanguage,
  saveLanguage,
  TRANSLATIONS,
  type LanguageCode,
} from './lib/i18n';
import {
  getTimeGreeting,
  GREETING_COPY,
  pickLoginQuote,
  type LoginQuote,
} from './lib/loginQuotes';
import { SECTION_COPY } from './lib/sectionCopy';
import {
  addSavingsGoal,
  addTransaction,
  addTransactionsBulk,
  computeSummary,
  contributeToGoal,
  deleteBudgetLimit,
  deleteSavingsGoal,
  deleteTransaction,
  getCurrentSession,
  getUserBankAccounts,
  getUserBudgets,
  getUserGoals,
  getUserTransactions,
  hasCompletedOnboarding,
  hydrateDurableStore,
  linkBankAccount,
  logoutUser,
  markBankImported,
  markOnboardingCompleted,
  unlinkBankAccount,
  updateTransaction,
  updateUserAccountType,
  upsertBudgetLimit,
} from './lib/storage';
import { AuthView } from './components/AuthView';
import { BiometricsModal } from './components/BiometricsModal';
import { EditTransactionModal } from './components/EditTransactionModal';
import { Header } from './components/Header';
import { InsightsOverviewCard } from './components/InsightsOverviewCard';
import { InsightsView } from './components/InsightsView';
import { MobileNav } from './components/MobileNav';
import { SectionSwitcher } from './components/SectionSwitcher';
import { BankAccountsPanel } from './components/BankAccountsPanel';
import { SummaryCards } from './components/SummaryCards';
import { TransactionForm } from './components/TransactionForm';
import { SmartMoneyTip } from './components/SmartMoneyTip';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { TransactionList } from './components/TransactionList';
import { BeginnerGuide } from './components/BeginnerGuide';
import { FirstTimeTour } from './components/FirstTimeTour';
import { LoginGreetingModal } from './components/LoginGreetingModal';
import { LanguageSelector } from './components/LanguageSelector';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineBanner } from './components/OfflineBanner';

function getTransactionSection(tx: Transaction): AccountProfileType {
  if (tx.section === 'student' || tx.section === 'salaried') {
    return tx.section;
  }
  return tx.category === 'Salary' || Boolean(tx.bankAccountId) ? 'salaried' : 'student';
}

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => getCurrentSession());
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>(() => {
    const initial = getCurrentSession();
    return initial?.countryCode ?? DEFAULT_COUNTRY_CODE;
  });
  const [language, setLanguage] = useState<LanguageCode>(() => getStoredLanguage());
  const [allTransactions, setAllTransactions] = useState<Transaction[]>(() => {
    const initial = getCurrentSession();
    return initial ? getUserTransactions(initial.id) : [];
  });
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>(() => {
    const initial = getCurrentSession();
    return initial ? getUserBankAccounts(initial.id) : [];
  });
  const [budgets, setBudgets] = useState<BudgetLimit[]>(() => {
    const initial = getCurrentSession();
    return initial ? getUserBudgets(initial.id) : [];
  });
  const [goals, setGoals] = useState<SavingsGoal[]>(() => {
    const initial = getCurrentSession();
    return initial ? getUserGoals(initial.id) : [];
  });
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthKey());
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [showTour, setShowTour] = useState<boolean>(() => {
    const initial = getCurrentSession();
    return Boolean(initial && !hasCompletedOnboarding(initial.id));
  });
  const [loginQuote, setLoginQuote] = useState<LoginQuote | null>(null);
  const [showBiometricsModal, setShowBiometricsModal] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState<boolean>(() => {
    const initial = getCurrentSession();
    return Boolean(initial && getBiometricForUser(initial.id));
  });

  const t = TRANSLATIONS[language];
  const guideCopy = GUIDE_TRANSLATIONS[language];
  const insightsCopy = INSIGHTS_COPY[language];
  const sectionCopy = SECTION_COPY[language];
  const greetingCopy = GREETING_COPY[language];
  const biometricCopy = BIOMETRIC_COPY[language];
  const activeSection: AccountProfileType = session?.accountType ?? 'student';
  const activeCountry = useMemo(
    () => getCountryConfig(session?.countryCode ?? selectedCountryCode),
    [session?.countryCode, selectedCountryCode],
  );

  useEffect(() => {
    const meta = getLanguageMeta(language);
    document.documentElement.lang = language;
    document.documentElement.dir = meta.dir;
  }, [language]);

  useEffect(() => {
    let active = true;
    void Promise.all([hydrateDurableStore(), hydrateBiometricRecords()]).then(() => {
      if (!active) return;
      const current = getCurrentSession();
      if (current) {
        setSession(current);
        setAllTransactions(getUserTransactions(current.id));
        setBankAccounts(getUserBankAccounts(current.id));
        setBudgets(getUserBudgets(current.id));
        setGoals(getUserGoals(current.id));
        setShowTour(!hasCompletedOnboarding(current.id));
        setBiometricEnabled(Boolean(getBiometricForUser(current.id)));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const studentTransactions = useMemo(
    () => allTransactions.filter((tx) => getTransactionSection(tx) === 'student'),
    [allTransactions],
  );
  const salariedTransactions = useMemo(
    () => allTransactions.filter((tx) => getTransactionSection(tx) === 'salaried'),
    [allTransactions],
  );
  const transactions =
    activeSection === 'salaried' ? salariedTransactions : studentTransactions;

  const existingFingerprints = useMemo(() => {
    const set = new Set<string>();
    for (const tx of allTransactions) {
      if (tx.importFingerprint) set.add(tx.importFingerprint);
    }
    return set;
  }, [allTransactions]);

  const summary = useMemo(() => computeSummary(transactions), [transactions]);
  const sectionGoals = useMemo(
    () => goals.filter((g) => g.section === activeSection),
    [goals, activeSection],
  );
  const monthlyAnalytics = useMemo(
    () =>
      computeMonthlyAnalytics(
        transactions,
        budgets,
        activeSection,
        selectedMonth,
        activeCountry.locale,
      ),
    [transactions, budgets, activeSection, selectedMonth, activeCountry.locale],
  );

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    saveLanguage(nextLang);
  };

  const handleCountryChange = (nextCountryCode: string) => {
    setSelectedCountryCode(nextCountryCode);
  };

  const handleSectionChange = (nextSection: AccountProfileType) => {
    if (!session || nextSection === activeSection) return;
    const updated = updateUserAccountType(session.id, nextSection);
    if (updated) {
      setSession(updated);
    }
  };

  const handleAuthenticated = (nextSession: UserSession) => {
    setSession(nextSession);
    setSelectedCountryCode(nextSession.countryCode);
    setAllTransactions(getUserTransactions(nextSession.id));
    setBankAccounts(getUserBankAccounts(nextSession.id));
    setBudgets(getUserBudgets(nextSession.id));
    setGoals(getUserGoals(nextSession.id));
    setSelectedMonth(getCurrentMonthKey());
    setEditingTx(null);
    setActiveView('overview');
    setShowTour(!hasCompletedOnboarding(nextSession.id));
    setBiometricEnabled(Boolean(getBiometricForUser(nextSession.id)));
    setLoginQuote(pickLoginQuote(nextSession.id));
  };

  const handleCompleteTour = () => {
    if (session) {
      markOnboardingCompleted(session.id);
    }
    setShowTour(false);
  };

  const handleLogout = () => {
    const lastCountry = session?.countryCode ?? selectedCountryCode;
    logoutUser();
    setSession(null);
    setSelectedCountryCode(lastCountry);
    setAllTransactions([]);
    setBankAccounts([]);
    setBudgets([]);
    setGoals([]);
    setEditingTx(null);
    setShowTour(false);
    setLoginQuote(null);
    setShowBiometricsModal(false);
    setBiometricEnabled(false);
    setActiveView('overview');
  };

  const handleAddTransaction = (
    input: NewTransactionInput,
  ): { ok: true } | { ok: false; code: 'name' | 'amount' | 'category' } => {
    if (!session) return { ok: false, code: 'name' };
    const result = addTransaction(session.id, {
      ...input,
      section: input.section ?? activeSection,
    });
    if (!result.ok) {
      return result;
    }
    setAllTransactions(getUserTransactions(session.id));
    return { ok: true };
  };

  const handleDeleteTransaction = (transactionId: string) => {
    if (!session) return;
    deleteTransaction(session.id, transactionId);
    setAllTransactions(getUserTransactions(session.id));
  };

  const handleUpdateTransaction = (
    transactionId: string,
    input: UpdateTransactionInput,
  ): { ok: true } | { ok: false; code: 'name' | 'amount' | 'category' } => {
    if (!session) return { ok: false, code: 'name' };
    const result = updateTransaction(session.id, transactionId, input);
    if (!result.ok) {
      return result;
    }
    setAllTransactions(getUserTransactions(session.id));
    return { ok: true };
  };

  const handleSaveBudget = (
    category: BudgetCategoryKey,
    monthlyLimit: number,
  ): { ok: true } | { ok: false } => {
    if (!session) return { ok: false };
    const result = upsertBudgetLimit(session.id, activeSection, category, monthlyLimit);
    if (!result.ok) return { ok: false };
    setBudgets(getUserBudgets(session.id));
    return { ok: true };
  };

  const handleDeleteBudget = (budgetId: string) => {
    if (!session) return;
    deleteBudgetLimit(session.id, budgetId);
    setBudgets(getUserBudgets(session.id));
  };

  const handleAddGoal = (input: {
    title: string;
    targetAmount: number;
    savedAmount?: number;
    targetDate?: string;
  }): { ok: true } | { ok: false; code: 'title' | 'target' } => {
    if (!session) return { ok: false, code: 'title' };
    const result = addSavingsGoal(session.id, activeSection, input);
    if (!result.ok) return result;
    setGoals(getUserGoals(session.id));
    return { ok: true };
  };

  const handleContributeGoal = (
    goalId: string,
    amount: number,
  ): { ok: true } | { ok: false } => {
    if (!session) return { ok: false };
    const result = contributeToGoal(session.id, goalId, amount);
    if (!result.ok) return { ok: false };
    setGoals(getUserGoals(session.id));
    return { ok: true };
  };

  const handleDeleteGoal = (goalId: string) => {
    if (!session) return;
    deleteSavingsGoal(session.id, goalId);
    setGoals(getUserGoals(session.id));
  };

  const handleLinkBankAccount = (input: NewBankAccountInput) => {
    if (!session) return { ok: false as const, code: 'bank_name' as const };
    const result = linkBankAccount(session.id, input);
    if (result.ok) {
      setBankAccounts(getUserBankAccounts(session.id));
    }
    return result;
  };

  const handleUnlinkBankAccount = (accountId: string) => {
    if (!session) return;
    unlinkBankAccount(session.id, accountId);
    setBankAccounts(getUserBankAccounts(session.id));
  };

  const handleImportTransactions = (
    bankAccountId: string,
    entries: NewTransactionInput[],
  ) => {
    if (!session || entries.length === 0) return;
    addTransactionsBulk(session.id, entries);
    markBankImported(session.id, bankAccountId);
    setAllTransactions(getUserTransactions(session.id));
    setBankAccounts(getUserBankAccounts(session.id));
  };

  if (!session) {
    return (
      <>
        <AuthView
          language={language}
          onLanguageChange={handleLanguageChange}
          t={t}
          sectionCopy={sectionCopy}
          biometricCopy={biometricCopy}
          selectedCountryCode={selectedCountryCode}
          onCountryChange={handleCountryChange}
          onAuthenticated={handleAuthenticated}
        />
        <OfflineBanner message={t.offlineBanner} />
      </>
    );
  }

  return (
    <div className="min-h-dvh bg-cream-100 text-navy-900">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        onLogout={handleLogout}
        t={t}
        insightsNavLabel={insightsCopy.navInsights}
        guideNavLabel={guideCopy.navGuide}
      />

      <main className="mx-auto max-w-6xl px-4 pt-7 pb-24 sm:px-6 md:pb-12 lg:px-8 lg:pt-9">
        {/* Page Heading Row with Language & Install Controls */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm text-ink-muted">
              {getTimeGreeting(session.name, greetingCopy)}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              {activeView === 'overview'
                ? t.overviewTitle
                : activeView === 'insights'
                  ? insightsCopy.pageTitle
                  : activeView === 'transactions'
                    ? t.allTransactionsTitle
                    : activeView === 'add'
                      ? t.addEntryTitle
                      : guideCopy.guideTitle}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {activeView === 'overview'
                ? activeSection === 'salaried'
                  ? sectionCopy.salariedSectionDesc
                  : sectionCopy.studentSectionDesc
                : activeView === 'insights'
                  ? insightsCopy.pageSubtitle(
                      activeSection === 'salaried'
                        ? insightsCopy.sectionScopeSalaried
                        : insightsCopy.sectionScopeStudent,
                    )
                  : activeView === 'transactions'
                    ? t.allTransactionsSubtitle
                    : activeView === 'add'
                      ? t.addEntrySubtitle(
                          `${activeCountry.currencyCode} (${activeCountry.currencySymbol})`,
                        )
                      : guideCopy.guideSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowBiometricsModal(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cream-300 bg-cream-50 px-3 py-1.5 text-sm font-medium text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
            >
              <Fingerprint
                className={`h-4 w-4 shrink-0 ${biometricEnabled ? 'text-income' : 'text-navy-900'}`}
                aria-hidden="true"
              />
              <span>
                {biometricEnabled ? biometricCopy.enabledBadge : biometricCopy.buttonLabel}
              </span>
            </button>
            <LanguageSelector
              value={language}
              onChange={handleLanguageChange}
              ariaLabel={t.languageLabel}
              tone="cream"
            />
            <PWAInstallButton variant="navy" t={t} />
          </div>
        </div>

        {/* Two Distinct Sections: Student (No Bank) vs. Earning / Salaried (Bank Linked) */}
        {activeView !== 'guide' && (
          <div className="mt-6">
            <SectionSwitcher
              value={activeSection}
              onChange={handleSectionChange}
              copy={sectionCopy}
              studentCount={studentTransactions.length}
              salariedCount={salariedTransactions.length}
            />
          </div>
        )}

        {/* View Content */}
        {activeView === 'overview' && (
          <div className="mt-6 space-y-6">
            <div data-tour="summary">
              <SummaryCards
                summary={summary}
                transactionCount={transactions.length}
                country={activeCountry}
                t={t}
              />
            </div>

            {activeSection === 'salaried' && (
              <BankAccountsPanel
                accounts={bankAccounts}
                existingFingerprints={existingFingerprints}
                country={activeCountry}
                t={t}
                copy={sectionCopy}
                onLinkAccount={handleLinkBankAccount}
                onUnlinkAccount={handleUnlinkBankAccount}
                onImportTransactions={handleImportTransactions}
              />
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-5" data-tour="add-form">
                <TransactionForm
                  onAdd={handleAddTransaction}
                  country={activeCountry}
                  t={t}
                  activeSection={activeSection}
                  bankAccounts={bankAccounts}
                  sectionCopy={sectionCopy}
                />
              </div>

              <div className="space-y-6 lg:col-span-7">
                <div data-tour="smart-tip">
                  <SmartMoneyTip
                    summary={summary}
                    transactions={transactions}
                    country={activeCountry}
                    t={t}
                  />
                </div>
                <div data-tour="breakdown">
                  <CategoryBreakdown
                    transactions={transactions}
                    country={activeCountry}
                    t={t}
                  />
                </div>
              </div>
            </div>

            <InsightsOverviewCard
              analytics={monthlyAnalytics}
              section={activeSection}
              goals={sectionGoals}
              country={activeCountry}
              t={t}
              copy={insightsCopy}
              onOpenInsights={() => setActiveView('insights')}
            />

            <div data-tour="transactions">
              <TransactionList
                transactions={transactions}
                userName={session.name}
                country={activeCountry}
                t={t}
                onDelete={handleDeleteTransaction}
                onEdit={setEditingTx}
                allMonthsLabel={insightsCopy.allMonths}
                monthAriaLabel={insightsCopy.monthLabel}
                editAriaLabel={insightsCopy.editActionLabel}
                title={t.recentTransactions}
                maxItems={6}
                onViewAll={
                  transactions.length > 6 ? () => setActiveView('transactions') : undefined
                }
                onAddFirst={() => {
                  const input = document.getElementById('tx-title');
                  input?.focus();
                }}
              />
            </div>
          </div>
        )}

        {activeView === 'insights' && (
          <div className="mt-6">
            <InsightsView
              analytics={monthlyAnalytics}
              section={activeSection}
              goals={sectionGoals}
              country={activeCountry}
              t={t}
              copy={insightsCopy}
              onMonthChange={setSelectedMonth}
              onSaveBudget={handleSaveBudget}
              onDeleteBudget={handleDeleteBudget}
              onAddGoal={handleAddGoal}
              onContributeGoal={handleContributeGoal}
              onDeleteGoal={handleDeleteGoal}
            />
          </div>
        )}

        {activeView === 'transactions' && (
          <div className="mt-6 space-y-6">
            <SummaryCards
              summary={summary}
              transactionCount={transactions.length}
              country={activeCountry}
              t={t}
            />
            <TransactionList
              transactions={transactions}
              userName={session.name}
              country={activeCountry}
              t={t}
              onDelete={handleDeleteTransaction}
              onEdit={setEditingTx}
              allMonthsLabel={insightsCopy.allMonths}
              monthAriaLabel={insightsCopy.monthLabel}
              editAriaLabel={insightsCopy.editActionLabel}
              title={t.transactionLedger}
              showControls
              onAddFirst={() => setActiveView('add')}
            />
          </div>
        )}

        {activeView === 'add' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              <TransactionForm
                onAdd={handleAddTransaction}
                country={activeCountry}
                t={t}
                heading={t.newEntry}
                activeSection={activeSection}
                bankAccounts={bankAccounts}
                sectionCopy={sectionCopy}
              />
            </div>
            <div className="space-y-6 lg:col-span-5">
              <SmartMoneyTip
                summary={summary}
                transactions={transactions}
                country={activeCountry}
                t={t}
              />
              <CategoryBreakdown
                transactions={transactions}
                country={activeCountry}
                t={t}
              />
            </div>
          </div>
        )}

        {activeView === 'guide' && (
          <div className="mt-6">
            <BeginnerGuide
              userId={session.id}
              summary={summary}
              country={activeCountry}
              copy={guideCopy}
            />
          </div>
        )}
      </main>

      <MobileNav
        activeView={activeView}
        onNavigate={setActiveView}
        t={t}
        insightsNavLabel={insightsCopy.navInsightsMobile}
        guideNavLabel={guideCopy.navGuideMobile}
      />
      <OfflineBanner message={t.offlineBanner} />

      {editingTx && (
        <EditTransactionModal
          transaction={editingTx}
          country={activeCountry}
          t={t}
          copy={insightsCopy}
          onSave={handleUpdateTransaction}
          onClose={() => setEditingTx(null)}
        />
      )}

      {showBiometricsModal && (
        <BiometricsModal
          session={session}
          copy={biometricCopy}
          onStatusChange={setBiometricEnabled}
          onClose={() => setShowBiometricsModal(false)}
        />
      )}

      {loginQuote && (
        <LoginGreetingModal
          userName={session.name}
          quote={loginQuote}
          copy={greetingCopy}
          onDismiss={() => setLoginQuote(null)}
        />
      )}

      {!loginQuote && showTour && activeView === 'overview' && (
        <FirstTimeTour copy={guideCopy} onComplete={handleCompleteTour} />
      )}
    </div>
  );
}
