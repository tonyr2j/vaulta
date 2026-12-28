import type { LanguageCode } from './i18n';

export interface SectionCopy {
  accountTypeLabel: string;
  studentTab: string;
  studentSubtitle: string;
  studentSectionDesc: string;
  salariedTab: string;
  salariedSubtitle: string;
  salariedSectionDesc: string;

  bankSectionTitle: string;
  bankSectionSubtitle: string;
  bankPrivacyNote: string;
  liveSyncNote: string;
  linkBankButton: string;
  bankNameLabel: string;
  bankNamePlaceholder: string;
  nicknameLabel: string;
  nicknamePlaceholder: string;
  lastFourLabel: string;
  lastFourPlaceholder: string;
  accountKindLabel: string;
  kindSalary: string;
  kindSavings: string;
  kindCurrent: string;
  saveBankButton: string;
  cancelButton: string;
  removeBankButton: string;
  noBanksLinked: string;
  noBanksDesc: string;
  importStatementButton: string;
  lastImportedLabel: string;
  neverImported: string;
  linkedAccountOptional: string;
  noAccountOption: string;
  statementSourceLabel: string;

  // CSV import preview
  importModalTitle: (bankLabel: string) => string;
  importChooseFile: string;
  importHint: string;
  importSummary: (selected: number, total: number, dupes: number) => string;
  importSelectedButton: (count: number) => string;
  importDuplicateTag: string;
  importSuccess: (count: number) => string;
  errBankName: string;
  errLastFour: string;

  // Visual bank logo picker
  chooseBankTitle: string;
  searchBanksPlaceholder: string;
  popularBanksLabel: string;
  otherBanksLabel: string;
  changeBankButton: string;
  noMatchingBanks: string;
  errSelectBank: string;
}

const en: SectionCopy = {
  accountTypeLabel: 'Account section',
  studentTab: 'Student · No Bank',
  studentSubtitle: 'Allowance, cash, & daily spending without linking a bank account.',
  studentSectionDesc: 'Simple cash & allowance tracking for students with no bank account.',
  salariedTab: 'Salaried · Bank Linked',
  salariedSubtitle: 'Salary, linked bank accounts, & CSV statement import.',
  salariedSectionDesc: 'Manage salary, expenses, and imported bank statements in one place.',

  bankSectionTitle: 'Linked Bank Accounts',
  bankSectionSubtitle:
    'Add your bank profile and import downloaded CSV bank statements so every salary credit and expense is recorded automatically.',
  bankPrivacyNote:
    'Vaulta never asks for your bank password, ATM PIN, OTP, or full account number — only the last 4 digits for labeling.',
  liveSyncNote:
    'Tip: Live real-time bank sync requires a licensed aggregator API (such as RBI Account Aggregator or Plaid). Until then, CSV statement import works immediately and safely offline.',
  linkBankButton: 'Link Bank Account',
  bankNameLabel: 'Bank name',
  bankNamePlaceholder: 'e.g. HDFC Bank, SBI, ICICI, Chase',
  nicknameLabel: 'Account label',
  nicknamePlaceholder: 'e.g. Primary Salary Account',
  lastFourLabel: 'Last 4 digits',
  lastFourPlaceholder: '4821',
  accountKindLabel: 'Account type',
  kindSalary: 'Salary',
  kindSavings: 'Savings',
  kindCurrent: 'Current',
  saveBankButton: 'Link Account',
  cancelButton: 'Cancel',
  removeBankButton: 'Unlink',
  noBanksLinked: 'No bank account linked yet.',
  noBanksDesc: 'Link your salary or savings account label below to import bank statements.',
  importStatementButton: 'Import CSV Statement',
  lastImportedLabel: 'Last import',
  neverImported: 'Not imported yet',
  linkedAccountOptional: 'Bank account (optional)',
  noAccountOption: 'Not assigned',
  statementSourceLabel: 'Statement',

  importModalTitle: (bankLabel) => `Import Statement — ${bankLabel}`,
  importChooseFile: 'Choose Bank Statement (.csv)',
  importHint:
    'Download your statement as CSV from your bank app or net banking. Vaulta detects Date, Description, Debit, Credit, and Amount columns automatically.',
  importSummary: (selected, total, dupes) =>
    `${selected} of ${total} selected${dupes > 0 ? ` · ${dupes} duplicate skipped` : ''}`,
  importSelectedButton: (count) => `Import ${count} ${count === 1 ? 'Entry' : 'Entries'}`,
  importDuplicateTag: 'Already imported',
  importSuccess: (count) => `Imported ${count} ${count === 1 ? 'transaction' : 'transactions'} from statement.`,
  errBankName: 'Please select your bank.',
  errLastFour: 'Please enter exactly the last 4 digits of the account.',

  chooseBankTitle: 'Select your bank',
  searchBanksPlaceholder: 'Search banks (e.g. HDFC, SBI, Chase...)',
  popularBanksLabel: 'Popular banks in your country',
  otherBanksLabel: 'International banks',
  changeBankButton: 'Change bank',
  noMatchingBanks: 'No banks match your search.',
  errSelectBank: 'Please tap a bank logo above to continue.',
};

const hi: SectionCopy = {
  ...en,
  accountTypeLabel: 'खाता अनुभाग',
  studentTab: 'छात्र · बिना बैंक',
  studentSubtitle: 'जेब खर्च, नकद और रोज़मर्रा के खर्चों का सरल हिसाब।',
  studentSectionDesc: 'बिना बैंक खाते वाले छात्रों के लिए सरल नकद व भत्ता ट्रैकर।',
  salariedTab: 'वेतनभोगी · बैंक लिंक',
  salariedSubtitle: 'वेतन, लिंक किए गए बैंक खाते और CSV स्टेटमेंट आयात।',
  salariedSectionDesc: 'वेतन, खर्च और बैंक स्टेटमेंट एक साथ प्रबंधित करें।',
  bankSectionTitle: 'लिंक किए गए बैंक खाते',
  bankSectionSubtitle:
    'अपना बैंक खाता जोड़ें और डाउनलोड किया गया CSV स्टेटमेंट अपलोड करें ताकि आय और खर्च अपने आप दर्ज हों।',
  bankPrivacyNote:
    'Vaulta कभी भी बैंक पासवर्ड, PIN, OTP या पूरा खाता नंबर नहीं मांगता — केवल पहचान के लिए अंतिम 4 अंक।',
  linkBankButton: 'बैंक खाता लिंक करें',
  bankNameLabel: 'बैंक का नाम',
  nicknameLabel: 'खाते का नाम',
  lastFourLabel: 'अंतिम 4 अंक',
  accountKindLabel: 'खाते का प्रकार',
  kindSalary: 'वेतन',
  kindSavings: 'बचत',
  kindCurrent: 'चालू',
  saveBankButton: 'खाता जोड़ें',
  cancelButton: 'रद्द करें',
  removeBankButton: 'हटाएं',
  noBanksLinked: 'अभी कोई बैंक खाता लिंक नहीं है।',
  importStatementButton: 'CSV स्टेटमेंट आयात करें',
  statementSourceLabel: 'स्टेटमेंट',
  importSuccess: (count) => `स्टेटमेंट से ${count} लेन-देन जोड़े गए।`,
  chooseBankTitle: 'अपना बैंक चुनें',
  searchBanksPlaceholder: 'बैंक खोजें (जैसे HDFC, SBI, ICICI...)',
  popularBanksLabel: 'आपके देश के प्रमुख बैंक',
  otherBanksLabel: 'अंतरराष्ट्रीय बैंक',
  changeBankButton: 'बैंक बदलें',
  noMatchingBanks: 'कोई बैंक नहीं मिला।',
  errSelectBank: 'कृपया आगे बढ़ने के लिए किसी बैंक का लोगो चुनें।',
};

const es: SectionCopy = {
  ...en,
  accountTypeLabel: 'Sección de cuenta',
  studentTab: 'Estudiante · Sin banco',
  studentSubtitle: 'Efectivo, mesada y gastos diarios sin cuenta bancaria.',
  studentSectionDesc: 'Seguimiento sencillo para estudiantes sin cuenta bancaria.',
  salariedTab: 'Asalariado · Con banco',
  salariedSubtitle: 'Salario, cuentas bancarias vinculadas e importación CSV.',
  salariedSectionDesc: 'Controla salario, gastos y extractos bancarios en un solo lugar.',
  bankSectionTitle: 'Cuentas Bancarias Vinculadas',
  bankPrivacyNote:
    'Vaulta nunca pide tu contraseña bancaria, PIN ni el número completo de cuenta — solo los últimos 4 dígitos.',
  linkBankButton: 'Vincular cuenta',
  bankNameLabel: 'Nombre del banco',
  nicknameLabel: 'Etiqueta de cuenta',
  lastFourLabel: 'Últimos 4 dígitos',
  accountKindLabel: 'Tipo de cuenta',
  kindSalary: 'Nómina',
  kindSavings: 'Ahorro',
  kindCurrent: 'Corriente',
  saveBankButton: 'Vincular',
  cancelButton: 'Cancelar',
  removeBankButton: 'Desvincular',
  noBanksLinked: 'Aún no hay cuentas vinculadas.',
  importStatementButton: 'Importar extracto CSV',
  statementSourceLabel: 'Extracto',
  chooseBankTitle: 'Selecciona tu banco',
  searchBanksPlaceholder: 'Buscar bancos (ej. Santander, Chase...)',
  popularBanksLabel: 'Bancos populares en tu país',
  otherBanksLabel: 'Bancos internacionales',
  changeBankButton: 'Cambiar banco',
  noMatchingBanks: 'No se encontraron bancos.',
  errSelectBank: 'Selecciona el logo de un banco para continuar.',
};

export const SECTION_COPY: Record<LanguageCode, SectionCopy> = {
  en,
  hi,
  ta: en,
  ml: en,
  te: en,
  es,
  fr: en,
  ar: en,
};
