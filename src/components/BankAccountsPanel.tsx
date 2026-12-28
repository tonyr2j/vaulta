import { type ChangeEvent, type FormEvent, useMemo, useRef, useState } from 'react';
import { Building2, Plus, Search, ShieldCheck, Trash2, Upload, X } from 'lucide-react';
import {
  type BankAccount,
  type BankAccountKind,
  type NewBankAccountInput,
  type NewTransactionInput,
  type TransactionCategory,
  TRANSACTION_CATEGORIES,
} from '../types';
import { getBanksForCountry, type BankCatalogItem } from '../lib/banks';
import type { CountryConfig } from '../lib/countries';
import { parseBankStatementCsv, type ParsedStatementRow } from '../lib/bankImport';
import { formatDisplayDate, formatSignedMoney } from '../lib/currency';
import type { Translations } from '../lib/i18n';
import type { SectionCopy } from '../lib/sectionCopy';
import { BankLogo } from './BankLogo';

interface BankAccountsPanelProps {
  accounts: BankAccount[];
  existingFingerprints: Set<string>;
  country: CountryConfig;
  t: Translations;
  copy: SectionCopy;
  onLinkAccount: (
    input: NewBankAccountInput,
  ) => { ok: true; account: BankAccount } | { ok: false; code: 'bank_name' | 'last_four' };
  onUnlinkAccount: (accountId: string) => void;
  onImportTransactions: (bankAccountId: string, entries: NewTransactionInput[]) => void;
}

export function BankAccountsPanel({
  accounts,
  existingFingerprints,
  country,
  t,
  copy,
  onLinkAccount,
  onUnlinkAccount,
  onImportTransactions,
}: BankAccountsPanelProps) {
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [selectedBank, setSelectedBank] = useState<BankCatalogItem | null>(null);
  const [bankQuery, setBankQuery] = useState('');
  const [nickname, setNickname] = useState('');
  const [lastFour, setLastFour] = useState('');
  const [accountKind, setAccountKind] = useState<BankAccountKind>('salary');
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // CSV statement import state
  const [importingAccount, setImportingAccount] = useState<BankAccount | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedStatementRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { primary: primaryBanks, others: otherBanks } = useMemo(
    () => getBanksForCountry(country.code),
    [country.code],
  );

  const normalizedQuery = bankQuery.trim().toLowerCase();
  const matchesBank = (bank: BankCatalogItem) =>
    !normalizedQuery ||
    bank.name.toLowerCase().includes(normalizedQuery) ||
    bank.shortName.toLowerCase().includes(normalizedQuery);

  const filteredPrimary = useMemo(
    () => primaryBanks.filter(matchesBank),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [primaryBanks, normalizedQuery],
  );
  const filteredOthers = useMemo(
    () => otherBanks.filter(matchesBank),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [otherBanks, normalizedQuery],
  );

  const kindLabel = (kind: BankAccountKind) =>
    kind === 'salary' ? copy.kindSalary : kind === 'savings' ? copy.kindSavings : copy.kindCurrent;

  const resetLinkFlow = () => {
    setSelectedBank(null);
    setBankQuery('');
    setNickname('');
    setLastFour('');
    setAccountKind('salary');
    setFormError('');
  };

  const handleLinkSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');
    setStatusMessage(null);

    if (!selectedBank) {
      setFormError(copy.errSelectBank);
      return;
    }

    const result = onLinkAccount({
      bankId: selectedBank.id,
      bankName: selectedBank.name,
      nickname,
      lastFour,
      accountKind,
    });
    if (!result.ok) {
      setFormError(result.code === 'bank_name' ? copy.errSelectBank : copy.errLastFour);
      return;
    }

    resetLinkFlow();
    setShowLinkForm(false);
  };

  const openImporter = (account: BankAccount) => {
    setImportingAccount(account);
    setParsedRows([]);
    setSelectedIds(new Set());
    setImportError('');
    setStatusMessage(null);
  };

  const closeImporter = () => {
    setImportingAccount(null);
    setParsedRows([]);
    setSelectedIds(new Set());
    setImportError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !importingAccount) return;
    setImportError('');

    try {
      const text = await file.text();
      const result = parseBankStatementCsv(text, importingAccount.id, existingFingerprints);
      if (!result.ok) {
        setParsedRows([]);
        setSelectedIds(new Set());
        setImportError(result.error);
        return;
      }

      setParsedRows(result.rows);
      setSelectedIds(new Set(result.rows.filter((r) => !r.isDuplicate).map((r) => r.tempId)));
    } catch {
      setImportError('Could not read that file. Please select a valid CSV bank statement.');
    }
  };

  const toggleRow = (tempId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(tempId)) next.delete(tempId);
      else next.add(tempId);
      return next;
    });
  };

  const updateRowCategory = (tempId: string, category: TransactionCategory) => {
    setParsedRows((prev) =>
      prev.map((row) => (row.tempId === tempId ? { ...row, category } : row)),
    );
  };

  const handleConfirmImport = () => {
    if (!importingAccount) return;
    const bankLabel = `${importingAccount.bankName} •••• ${importingAccount.lastFour}`;
    const toImport: NewTransactionInput[] = parsedRows
      .filter((row) => selectedIds.has(row.tempId))
      .map((row) => ({
        title: row.title,
        amount: row.amount,
        category: row.category,
        type: row.type,
        date: row.date,
        section: 'salaried',
        bankAccountId: importingAccount.id,
        bankLabel,
        source: 'statement',
        importFingerprint: row.fingerprint,
      }));

    if (toImport.length === 0) return;
    onImportTransactions(importingAccount.id, toImport);
    setStatusMessage(copy.importSuccess(toImport.length));
    closeImporter();
  };

  const duplicateCount = parsedRows.filter((r) => r.isDuplicate).length;

  const renderBankTile = (bank: BankCatalogItem) => (
    <button
      key={bank.id}
      type="button"
      onClick={() => {
        setSelectedBank(bank);
        setFormError('');
      }}
      className="group flex items-center gap-3 rounded-xl border border-cream-300 bg-cream-50 px-3 py-2.5 text-start transition-colors hover:border-navy-900 hover:bg-cream-200/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900 cursor-pointer"
    >
      <BankLogo bank={bank} size="md" />
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold text-navy-900">
          {bank.shortName}
        </span>
        <span className="block truncate text-[11px] text-ink-muted">
          {bank.name}
        </span>
      </span>
    </button>
  );

  return (
    <section
      aria-labelledby="bank-accounts-heading"
      className="rounded-xl bg-cream-50 border border-cream-300 p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-5 w-5 text-navy-900 shrink-0" aria-hidden="true" />
            <h2
              id="bank-accounts-heading"
              className="font-display text-lg font-semibold text-navy-900"
            >
              {copy.bankSectionTitle}
            </h2>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            {copy.bankSectionSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showLinkForm) {
              setShowLinkForm(false);
              resetLinkFlow();
            } else {
              setShowLinkForm(true);
              setFormError('');
            }
          }}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-cream-50 hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{copy.linkBankButton}</span>
        </button>
      </div>

      {/* Privacy & Live Sync transparency note */}
      <div className="mt-4 flex flex-col gap-2 rounded-lg bg-cream-200/70 border border-cream-300 px-4 py-3 text-xs leading-relaxed text-ink-body sm:flex-row sm:items-start sm:gap-3">
        <ShieldCheck className="h-4 w-4 text-income shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-medium text-navy-900">{copy.bankPrivacyNote}</p>
          <p className="text-ink-muted">{copy.liveSyncNote}</p>
        </div>
      </div>

      {statusMessage && (
        <p role="status" className="mt-4 text-sm font-medium text-income">
          {statusMessage}
        </p>
      )}

      {/* Visual Bank Logo Picker -> Link Details Flow */}
      {showLinkForm && (
        <div className="mt-5 rounded-xl border border-cream-300 bg-cream-100 p-5 space-y-5">
          {!selectedBank ? (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-display text-base font-semibold text-navy-900">
                  {copy.chooseBankTitle}
                </h3>
                <div className="relative w-full sm:w-72">
                  <Search
                    className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-ink-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={bankQuery}
                    onChange={(e) => setBankQuery(e.target.value)}
                    placeholder={copy.searchBanksPlaceholder}
                    aria-label={copy.searchBanksPlaceholder}
                    className="w-full min-h-[40px] rounded-lg border border-cream-300 bg-cream-50 ps-9 pe-3 py-1.5 text-sm text-navy-900 placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
                  />
                </div>
              </div>

              {filteredPrimary.length === 0 && filteredOthers.length === 0 ? (
                <p className="py-6 text-center text-sm text-ink-muted">
                  {copy.noMatchingBanks}
                </p>
              ) : (
                <div className="space-y-5 max-h-[380px] overflow-y-auto pe-1">
                  {filteredPrimary.length > 0 && (
                    <div>
                      <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        {copy.popularBanksLabel}
                      </p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredPrimary.map(renderBankTile)}
                      </div>
                    </div>
                  )}

                  {filteredOthers.length > 0 && (
                    <div>
                      <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        {copy.otherBanksLabel}
                      </p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredOthers.map(renderBankTile)}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end border-t border-cream-300 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowLinkForm(false);
                    resetLinkFlow();
                  }}
                  className="min-h-[40px] rounded-lg border border-cream-300 bg-cream-50 px-4 py-1.5 text-sm font-medium text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
                >
                  {copy.cancelButton}
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleLinkSubmit} className="space-y-4" noValidate>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cream-300 bg-cream-50 p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <BankLogo bank={selectedBank} size="lg" />
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-navy-900 truncate">
                      {selectedBank.name}
                    </p>
                    <p className="text-xs text-ink-muted">{selectedBank.shortName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBank(null);
                    setFormError('');
                  }}
                  className="text-xs font-semibold text-navy-900 underline underline-offset-2 hover:text-navy-700 whitespace-nowrap cursor-pointer"
                >
                  {copy.changeBankButton}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="bank-nickname"
                    className="block text-xs font-medium text-navy-900 mb-1.5"
                  >
                    {copy.nicknameLabel}
                  </label>
                  <input
                    id="bank-nickname"
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder={copy.nicknamePlaceholder}
                    className="w-full min-h-[42px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 text-sm text-navy-900 placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bank-last4"
                    className="block text-xs font-medium text-navy-900 mb-1.5"
                  >
                    {copy.lastFourLabel}
                  </label>
                  <input
                    id="bank-last4"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    autoFocus
                    value={lastFour}
                    onChange={(e) => setLastFour(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder={copy.lastFourPlaceholder}
                    className="w-full min-h-[42px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 font-mono text-sm text-navy-900 tabular-nums placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bank-kind"
                    className="block text-xs font-medium text-navy-900 mb-1.5"
                  >
                    {copy.accountKindLabel}
                  </label>
                  <select
                    id="bank-kind"
                    value={accountKind}
                    onChange={(e) => setAccountKind(e.target.value as BankAccountKind)}
                    className="w-full min-h-[42px] rounded-lg border border-cream-300 bg-cream-50 px-3 py-2 text-sm text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-navy-900"
                  >
                    <option value="salary">{copy.kindSalary}</option>
                    <option value="savings">{copy.kindSavings}</option>
                    <option value="current">{copy.kindCurrent}</option>
                  </select>
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-expense">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  className="min-h-[42px] rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-navy-800 transition-colors cursor-pointer"
                >
                  {copy.saveBankButton}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLinkForm(false);
                    resetLinkFlow();
                  }}
                  className="min-h-[42px] rounded-lg border border-cream-300 bg-cream-50 px-4 py-2 text-sm font-medium text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
                >
                  {copy.cancelButton}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Linked Accounts List */}
      {accounts.length === 0 ? (
        <div className="mt-5 border-t border-cream-200 pt-5 text-sm text-ink-muted">
          <p className="font-medium text-navy-900">{copy.noBanksLinked}</p>
          <p className="mt-0.5 text-xs">{copy.noBanksDesc}</p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-cream-200 border-t border-cream-200">
          {accounts.map((acc) => (
            <li
              key={acc.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <BankLogo bankId={acc.bankId} bankName={acc.bankName} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-navy-900 truncate">
                    {acc.nickname}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                    <span>{acc.bankName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">•••• {acc.lastFour}</span>
                    <span aria-hidden="true">·</span>
                    <span>{kindLabel(acc.accountKind)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {copy.lastImportedLabel}:{' '}
                      {acc.lastImportedAt
                        ? formatDisplayDate(
                            new Date(acc.lastImportedAt).toISOString().slice(0, 10),
                            country.locale,
                          )
                        : copy.neverImported}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openImporter(acc)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-navy-900 bg-cream-50 px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-navy-900 hover:text-cream-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{copy.importStatementButton}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUnlinkAccount(acc.id)}
                  aria-label={`${copy.removeBankButton} ${acc.nickname}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-cream-300 text-ink-muted hover:bg-expense/10 hover:text-expense transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* CSV Statement Import Modal */}
      {importingAccount && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/65 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-statement-title"
          onClick={closeImporter}
        >
          <div
            className="flex max-h-[90dvh] w-full max-w-3xl flex-col rounded-t-2xl border border-cream-300 bg-cream-50 text-navy-900 sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-cream-300 p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <BankLogo
                  bankId={importingAccount.bankId}
                  bankName={importingAccount.bankName}
                  size="md"
                />
                <div>
                  <h3
                    id="import-statement-title"
                    className="font-display text-lg font-bold text-navy-900"
                  >
                    {copy.importModalTitle(
                      `${importingAccount.bankName} •••• ${importingAccount.lastFour}`,
                    )}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {copy.importHint}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeImporter}
                aria-label={copy.cancelButton}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-cream-200 hover:text-navy-900 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="sr-only"
                  id="bank-csv-file"
                />
                <label
                  htmlFor="bank-csv-file"
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-cream-50 hover:bg-navy-800 transition-colors"
                >
                  <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{copy.importChooseFile}</span>
                </label>
              </div>

              {importError && (
                <p
                  role="alert"
                  className="rounded-lg border border-expense/25 bg-expense/8 px-3.5 py-2.5 text-sm text-expense"
                >
                  {importError}
                </p>
              )}

              {parsedRows.length > 0 && (
                <>
                  <p className="text-xs font-medium text-ink-muted tabular-nums">
                    {copy.importSummary(selectedIds.size, parsedRows.length, duplicateCount)}
                  </p>

                  <div className="overflow-x-auto rounded-lg border border-cream-300">
                    <table className="w-full border-collapse text-start text-sm">
                      <thead>
                        <tr className="border-b border-cream-300 bg-cream-100 text-xs font-semibold text-ink-muted">
                          <th className="py-2.5 ps-3 pe-2 w-10">
                            <span className="sr-only">Include</span>
                          </th>
                          <th className="py-2.5 px-2 text-start">{t.colDate}</th>
                          <th className="py-2.5 px-2 text-start">{t.colName}</th>
                          <th className="py-2.5 px-2 text-start">{t.colCategory}</th>
                          <th className="py-2.5 ps-2 pe-3 text-end">{t.colAmount}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cream-200 bg-cream-50">
                        {parsedRows.map((row) => {
                          const checked = selectedIds.has(row.tempId);
                          return (
                            <tr
                              key={row.tempId}
                              className={row.isDuplicate ? 'opacity-60' : ''}
                            >
                              <td className="py-2.5 ps-3 pe-2">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleRow(row.tempId)}
                                  aria-label={`Include ${row.title}`}
                                  className="h-4 w-4 rounded border-cream-400 text-navy-900 cursor-pointer"
                                />
                              </td>
                              <td className="py-2.5 px-2 font-mono text-xs text-ink-muted whitespace-nowrap tabular-nums">
                                {formatDisplayDate(row.date, country.locale)}
                              </td>
                              <td className="py-2.5 px-2 max-w-[220px]">
                                <p className="truncate font-medium text-navy-900">
                                  {row.title}
                                </p>
                                {row.isDuplicate && (
                                  <p className="text-[11px] text-brass-600">
                                    {copy.importDuplicateTag}
                                  </p>
                                )}
                              </td>
                              <td className="py-2.5 px-2">
                                <select
                                  value={row.category}
                                  onChange={(e) =>
                                    updateRowCategory(
                                      row.tempId,
                                      e.target.value as TransactionCategory,
                                    )
                                  }
                                  aria-label={`Category for ${row.title}`}
                                  className="min-h-[34px] rounded border border-cream-300 bg-cream-100 px-2 py-1 text-xs text-navy-900"
                                >
                                  {TRANSACTION_CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                      {t.categories[cat]}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td
                                dir="ltr"
                                className={`py-2.5 ps-2 pe-3 text-end font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                                  row.type === 'income' ? 'text-income' : 'text-expense'
                                }`}
                              >
                                {formatSignedMoney(row.amount, row.type, country)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-cream-300 p-4 sm:p-5">
              <button
                type="button"
                onClick={closeImporter}
                className="min-h-[42px] rounded-lg border border-cream-300 bg-cream-50 px-4 py-2 text-sm font-medium text-navy-900 hover:bg-cream-200 transition-colors cursor-pointer"
              >
                {copy.cancelButton}
              </button>
              <button
                type="button"
                disabled={selectedIds.size === 0}
                onClick={handleConfirmImport}
                className="min-h-[42px] rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-cream-50 hover:bg-navy-800 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {copy.importSelectedButton(selectedIds.size)}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
