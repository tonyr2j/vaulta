import type { TransactionCategory } from '../types';

export type LanguageCode = 'en' | 'hi' | 'ta' | 'ml' | 'te' | 'es' | 'fr' | 'ar';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishLabel: string;
  dir: 'ltr' | 'rtl';
}

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export const LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', dir: 'ltr' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi', dir: 'ltr' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishLabel: 'Tamil', dir: 'ltr' },
  { code: 'ml', nativeLabel: 'മലയാളം', englishLabel: 'Malayalam', dir: 'ltr' },
  { code: 'te', nativeLabel: 'తెలుగు', englishLabel: 'Telugu', dir: 'ltr' },
  { code: 'es', nativeLabel: 'Español', englishLabel: 'Spanish', dir: 'ltr' },
  { code: 'fr', nativeLabel: 'Français', englishLabel: 'French', dir: 'ltr' },
  { code: 'ar', nativeLabel: 'العربية', englishLabel: 'Arabic', dir: 'rtl' },
] as const;

const LANGUAGE_KEY = 'vaulta_language_v1';

export function getStoredLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_KEY) as LanguageCode | null;
    if (saved && LANGUAGES.some((l) => l.code === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_LANGUAGE;
}

export function saveLanguage(code: LanguageCode): void {
  try {
    window.localStorage.setItem(LANGUAGE_KEY, code);
  } catch {
    // Ignore storage access errors
  }
}

export function getLanguageMeta(code: LanguageCode): LanguageOption {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

export interface Translations {
  // Brand & common
  languageLabel: string;
  countryLabel: string;
  currencyLabel: string;
  numberingLabel: string;
  storageLabel: string;
  onDevice: string;
  install: string;
  installApp: string;
  installTitle: string;
  installSubtitle: string;
  gotIt: string;
  offlineBanner: string;
  iosStep1: string;
  iosStep2: string;
  iosStep3: string;
  androidTitle: string;
  androidDesc: string;
  desktopTitle: string;
  desktopDesc: string;
  closeLabel: string;

  // Auth
  ledgerKicker: string;
  tagline: string;
  authDescription: string;
  passwordSecurityNote: string;
  welcomeBack: string;
  createAccount: string;
  loginSubtitle: string;
  registerSubtitle: string;
  loginTab: string;
  registerTab: string;
  yourName: string;
  namePlaceholder: string;
  emailAddress: string;
  emailPlaceholder: string;
  passwordLabel: string;
  createPasswordLabel: string;
  passwordPlaceholder: string;
  createPasswordPlaceholder: string;
  showPassword: string;
  hidePassword: string;
  countryHint: string;
  signingIn: string;
  creatingAccount: string;
  loginButton: string;
  registerButton: string;
  newToVaulta: string;
  alreadyHaveAccount: string;
  createAnAccount: string;
  signInInstead: string;
  localPrivacyNote: string;
  genericError: string;
  errNameRequired: string;
  errEmailInvalid: string;
  errPasswordShort: string;
  errEmailExists: string;
  errLoginRequired: string;
  errInvalidCreds: string;

  // Navigation & headers
  navOverview: string;
  navTransactions: string;
  navAddEntry: string;
  navHistoryMobile: string;
  navAddMobile: string;
  logout: string;
  welcomeUser: (name: string) => string;
  overviewTitle: string;
  overviewSubtitle: string;
  allTransactionsTitle: string;
  allTransactionsSubtitle: string;
  addEntryTitle: string;
  addEntrySubtitle: (currencyName: string) => string;

  // Summary cards
  availableBalance: string;
  totalIncome: string;
  totalExpenses: string;
  netSavings: (pct: number) => string;
  netDeficit: (pct: number) => string;
  entriesRecorded: (count: number) => string;
  allInflows: (symbol: string) => string;
  allOutflows: (symbol: string) => string;
  pctOfIncome: (pct: number) => string;

  // Transaction form
  addTransaction: string;
  newEntry: string;
  formSubtitle: (currencyCode: string, symbol: string) => string;
  typeLabel: string;
  expense: string;
  income: string;
  transactionName: string;
  txNamePlaceholder: string;
  amountLabel: (symbol: string) => string;
  categoryLabel: string;
  chooseCategory: string;
  dateLabel: string;
  transactionAdded: string;
  errTxName: string;
  errTxAmount: (formattedZero: string) => string;
  errTxCategory: string;

  // Categories
  categories: Record<TransactionCategory, string>;

  // Smart money tip
  smartMoneyTip: string;
  tipAlertHeadline: string;
  tipAlertMessage: string;
  tipAlertTopCategory: (cat: string, amount: string) => string;
  tipAlertDeficit: (amount: string) => string;
  tipCautionHeadline: string;
  tipCautionMessage: string;
  tipCautionDetail: (pct: number, cat: string, amount: string) => string;
  tipCautionSimple: (pct: number) => string;
  tipHealthyHeadline: string;
  tipHealthyMessage: string;
  tipHealthyDetail: (pct: number, amount: string) => string;
  tipNeutralHeadline: string;
  tipNeutralMessage: string;

  // Category breakdown
  spendingByCategory: string;
  breakdownEmpty: string;

  // Transaction list
  recentTransactions: string;
  transactionLedger: string;
  noEntriesYet: string;
  showingEntries: (visible: number, total: number) => string;
  exportCsv: string;
  viewAll: string;
  searchPlaceholder: string;
  allCategories: string;
  filterAll: string;
  noTransactionsYet: string;
  addFirstDesc: (currencyCode: string) => string;
  addFirstButton: string;
  noMatchingFound: string;
  clearFilters: string;
  colName: string;
  colCategory: string;
  colDate: string;
  colType: string;
  colAmount: string;
  colActions: string;
  deleteEntry: (title: string) => string;
}

const en: Translations = {
  languageLabel: 'Language',
  countryLabel: 'Country',
  currencyLabel: 'Currency',
  numberingLabel: 'Format',
  storageLabel: 'Storage',
  onDevice: 'On device',
  install: 'Install',
  installApp: 'Install App',
  installTitle: 'Install Vaulta on your phone',
  installSubtitle: 'Works offline like a native app',
  gotIt: 'Got it',
  offlineBanner: 'Offline mode — your entries remain available locally.',
  iosStep1: "Tap the Share button in Safari's toolbar.",
  iosStep2: 'Scroll down and tap Add to Home Screen.',
  iosStep3: 'Tap Add in the top-right corner to launch Vaulta from your home screen.',
  androidTitle: 'On Android (Chrome)',
  androidDesc: 'Tap the menu (⋮) in the browser toolbar and choose Install app or Add to Home screen.',
  desktopTitle: 'On Desktop (Chrome / Edge)',
  desktopDesc: 'Click the install icon in the right side of the address bar to keep Vaulta as a standalone window.',
  closeLabel: 'Close',

  ledgerKicker: 'Personal Finance Ledger',
  tagline: 'Your money. Your future. Your control.',
  authDescription:
    'Choose your country to track income and expenses in your local currency, view your spending breakdown, and get clear money tips.',
  passwordSecurityNote: 'Passwords are hashed with SHA-256 and a random salt before saving locally.',
  welcomeBack: 'Welcome Back',
  createAccount: 'Create Account',
  loginSubtitle: 'Sign in to view your ledger and recent activity.',
  registerSubtitle: 'Set up your personal Vaulta account on this device.',
  loginTab: 'Login',
  registerTab: 'Register',
  yourName: 'Your name',
  namePlaceholder: 'e.g. Remy Tony',
  emailAddress: 'Email address',
  emailPlaceholder: 'you@example.com',
  passwordLabel: 'Password',
  createPasswordLabel: 'Create password',
  passwordPlaceholder: 'Enter your password',
  createPasswordPlaceholder: 'At least 4 characters',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  countryHint: 'Currency updates automatically based on your country.',
  signingIn: 'Signing in…',
  creatingAccount: 'Creating account…',
  loginButton: 'Login',
  registerButton: 'Register',
  newToVaulta: 'New to Vaulta?',
  alreadyHaveAccount: 'Already have an account?',
  createAnAccount: 'Create an account',
  signInInstead: 'Sign in instead',
  localPrivacyNote: "Accounts and transactions stay private in this browser's local storage.",
  genericError: 'Something went wrong. Please try again.',
  errNameRequired: 'Please enter your name.',
  errEmailInvalid: 'Please enter a valid email address.',
  errPasswordShort: 'Password must be at least 4 characters.',
  errEmailExists: 'Email already registered.',
  errLoginRequired: 'Please enter your email and password.',
  errInvalidCreds: 'Invalid email or password.',

  navOverview: 'Overview',
  navTransactions: 'Transactions',
  navAddEntry: 'Add Entry',
  navHistoryMobile: 'History',
  navAddMobile: 'Add',
  logout: 'Logout',
  welcomeUser: (name) => `Welcome, ${name}`,
  overviewTitle: 'Financial Overview',
  overviewSubtitle: 'Track your money and make smarter decisions.',
  allTransactionsTitle: 'All Transactions',
  allTransactionsSubtitle: 'Search, filter, export, or manage your recorded entries.',
  addEntryTitle: 'Add Transaction',
  addEntrySubtitle: (code) => `Record a new income or expense entry in ${code}.`,

  availableBalance: 'Available Balance',
  totalIncome: 'Total Income',
  totalExpenses: 'Total Expenses',
  netSavings: (pct) => `Net savings: ${pct}% of income`,
  netDeficit: (pct) => `Net deficit: ${pct}% of income`,
  entriesRecorded: (count) => `${count} ${count === 1 ? 'entry' : 'entries'} recorded`,
  allInflows: (sym) => `All recorded inflows in ${sym}`,
  allOutflows: (sym) => `All recorded outflows in ${sym}`,
  pctOfIncome: (pct) => `${pct}% of total income`,

  addTransaction: 'Add Transaction',
  newEntry: 'New Entry',
  formSubtitle: (code, sym) => `Log an income or expense in ${code} (${sym}).`,
  typeLabel: 'Type',
  expense: 'Expense',
  income: 'Income',
  transactionName: 'Transaction name',
  txNamePlaceholder: 'e.g. Monthly salary, Groceries, Transit pass',
  amountLabel: (sym) => `Amount (${sym})`,
  categoryLabel: 'Category',
  chooseCategory: 'Choose category',
  dateLabel: 'Date',
  transactionAdded: 'Transaction added.',
  errTxName: 'Please enter a transaction name.',
  errTxAmount: (z) => `Please enter an amount greater than ${z}.`,
  errTxCategory: 'Please choose a category.',

  categories: {
    Food: 'Food',
    Shopping: 'Shopping',
    Travel: 'Travel',
    Education: 'Education',
    Salary: 'Salary',
    Other: 'Other',
  },

  smartMoneyTip: 'Smart Money Tip',
  tipAlertHeadline: 'Spending alert',
  tipAlertMessage: 'Your expenses are higher than your income. Review your spending.',
  tipAlertTopCategory: (cat, amt) => `Largest expense category: ${cat} (${amt}).`,
  tipAlertDeficit: (amt) => `Current deficit: ${amt}.`,
  tipCautionHeadline: 'Budget check',
  tipCautionMessage: 'A large part of your income is being spent. Consider setting a budget.',
  tipCautionDetail: (pct, cat, amt) =>
    `You have spent ${pct}% of your income. Top category: ${cat} (${amt}).`,
  tipCautionSimple: (pct) => `You have spent ${pct}% of your recorded income.`,
  tipHealthyHeadline: 'On track',
  tipHealthyMessage: 'Good work! Keep tracking your income and expenses.',
  tipHealthyDetail: (pct, amt) => `You are retaining ${pct}% of your income (${amt} available).`,
  tipNeutralHeadline: 'Get started',
  tipNeutralMessage: 'Add your first income or expense to start tracking your finances.',

  spendingByCategory: 'Spending by Category',
  breakdownEmpty: 'Once you log an expense, your category breakdown will appear here.',

  recentTransactions: 'Recent Transactions',
  transactionLedger: 'Transaction Ledger',
  noEntriesYet: 'No entries recorded yet',
  showingEntries: (v, t) => `Showing ${v} of ${t} ${t === 1 ? 'entry' : 'entries'}`,
  exportCsv: 'Export CSV',
  viewAll: 'View all',
  searchPlaceholder: 'Search name or category…',
  allCategories: 'All categories',
  filterAll: 'All',
  noTransactionsYet: 'No transactions yet.',
  addFirstDesc: (code) => `Add your first income or expense in ${code} to populate your ledger.`,
  addFirstButton: 'Add First Transaction',
  noMatchingFound: 'No matching transactions found.',
  clearFilters: 'Clear filters',
  colName: 'Name',
  colCategory: 'Category',
  colDate: 'Date',
  colType: 'Type',
  colAmount: 'Amount',
  colActions: 'Actions',
  deleteEntry: (title) => `Delete ${title}`,
};

const hi: Translations = {
  ...en,
  languageLabel: 'भाषा',
  countryLabel: 'देश',
  currencyLabel: 'मुद्रा',
  numberingLabel: 'प्रारूप',
  storageLabel: 'स्टोरेज',
  onDevice: 'डिवाइस पर',
  install: 'इंस्टॉल',
  installApp: 'ऐप इंस्टॉल करें',
  installTitle: 'अपने फ़ोन पर Vaulta इंस्टॉल करें',
  installSubtitle: 'ऑफ़लाइन भी नेटिव ऐप की तरह चलता है',
  gotIt: 'समझ गया',
  offlineBanner: 'ऑफ़लाइन मोड — आपके लेन-देन डिवाइस पर उपलब्ध हैं।',
  iosStep1: 'Safari के टूलबार में शेयर बटन दबाएं।',
  iosStep2: 'नीचे स्क्रॉल करें और Add to Home Screen चुनें।',
  iosStep3: 'Vaulta जोड़ने के लिए ऊपर दाईं ओर Add दबाएं।',
  androidTitle: 'Android (Chrome) पर',
  androidDesc: 'ब्राउज़र मेनू (⋮) दबाएं और Install app या Add to Home screen चुनें।',
  desktopTitle: 'डेस्कटॉप (Chrome / Edge) पर',
  desktopDesc: 'एड्रेस बार के दाईं ओर इंस्टॉल आइकन पर क्लिक करें।',
  closeLabel: 'बंद करें',

  ledgerKicker: 'व्यक्तिगत वित्त खाता',
  tagline: 'आपका पैसा। आपका भविष्य। आपका नियंत्रण।',
  authDescription:
    'अपना देश चुनें और अपनी स्थानीय मुद्रा में आय-व्यय ट्रैक करें, श्रेणी के अनुसार खर्च देखें और उपयोगी वित्तीय सुझाव पाएं।',
  passwordSecurityNote: 'पासवर्ड सुरक्षित रूप से SHA-256 और रैंडम सॉल्ट के साथ सेव किए जाते हैं।',
  welcomeBack: 'वापसी पर स्वागत है',
  createAccount: 'खाता बनाएं',
  loginSubtitle: 'अपना खाता और हालिया लेन-देन देखने के लिए साइन इन करें।',
  registerSubtitle: 'इस डिवाइस पर अपना Vaulta खाता बनाएं।',
  loginTab: 'लॉगिन',
  registerTab: 'रजिस्टर',
  yourName: 'आपका नाम',
  namePlaceholder: 'जैसे रेमी टोनी',
  emailAddress: 'ईमेल पता',
  passwordLabel: 'पासवर्ड',
  createPasswordLabel: 'पासवर्ड बनाएं',
  passwordPlaceholder: 'अपना पासवर्ड दर्ज करें',
  createPasswordPlaceholder: 'कम से कम 4 अक्षर',
  showPassword: 'पासवर्ड दिखाएं',
  hidePassword: 'पासवर्ड छुपाएं',
  countryHint: 'आपके देश के अनुसार मुद्रा अपने आप बदल जाएगी।',
  signingIn: 'साइन इन हो रहा है…',
  creatingAccount: 'खाता बन रहा है…',
  loginButton: 'लॉगिन',
  registerButton: 'रजिस्टर',
  newToVaulta: 'Vaulta पर नए हैं?',
  alreadyHaveAccount: 'पहले से खाता है?',
  createAnAccount: 'नया खाता बनाएं',
  signInInstead: 'साइन इन करें',
  localPrivacyNote: 'खाते और लेन-देन केवल इस ब्राउज़र में निजी रूप से रहते हैं।',
  genericError: 'कुछ गलत हो गया। कृपया पुनः प्रयास करें।',
  errNameRequired: 'कृपया अपना नाम दर्ज करें।',
  errEmailInvalid: 'कृपया सही ईमेल पता दर्ज करें।',
  errPasswordShort: 'पासवर्ड कम से कम 4 अक्षरों का होना चाहिए।',
  errEmailExists: 'यह ईमेल पहले से पंजीकृत है।',
  errLoginRequired: 'कृपया ईमेल और पासवर्ड दर्ज करें।',
  errInvalidCreds: 'गलत ईमेल या पासवर्ड।',

  navOverview: 'सारांश',
  navTransactions: 'लेन-देन',
  navAddEntry: 'नई एंट्री',
  navHistoryMobile: 'इतिहास',
  navAddMobile: 'जोड़ें',
  logout: 'लॉगआउट',
  welcomeUser: (name) => `स्वागत है, ${name}`,
  overviewTitle: 'वित्तीय सारांश',
  overviewSubtitle: 'अपने पैसे को ट्रैक करें और बेहतर निर्णय लें।',
  allTransactionsTitle: 'सभी लेन-देन',
  allTransactionsSubtitle: 'खोजें, फ़िल्टर करें, एक्सपोर्ट करें या अपने लेन-देन प्रबंधित करें।',
  addEntryTitle: 'लेन-देन जोड़ें',
  addEntrySubtitle: (code) => `${code} में नई आय या खर्च दर्ज करें।`,

  availableBalance: 'उपलब्ध शेष',
  totalIncome: 'कुल आय',
  totalExpenses: 'कुल खर्च',
  netSavings: (pct) => `शुद्ध बचत: आय का ${pct}%`,
  netDeficit: (pct) => `घाटा: आय का ${pct}%`,
  entriesRecorded: (count) => `${count} प्रविष्टियाँ दर्ज`,
  allInflows: (sym) => `सभी आय (${sym})`,
  allOutflows: (sym) => `सभी खर्च (${sym})`,
  pctOfIncome: (pct) => `कुल आय का ${pct}%`,

  addTransaction: 'लेन-देन जोड़ें',
  newEntry: 'नई प्रविष्टि',
  formSubtitle: (code, sym) => `${code} (${sym}) में आय या खर्च दर्ज करें।`,
  typeLabel: 'प्रकार',
  expense: 'खर्च',
  income: 'आय',
  transactionName: 'लेन-देन का नाम',
  txNamePlaceholder: 'जैसे वेतन, राशन, मेट्रो कार्ड',
  amountLabel: (sym) => `राशि (${sym})`,
  categoryLabel: 'श्रेणी',
  chooseCategory: 'श्रेणी चुनें',
  dateLabel: 'तारीख',
  transactionAdded: 'लेन-देन जुड़ गया।',
  errTxName: 'कृपया लेन-देन का नाम लिखें।',
  errTxAmount: (z) => `कृपया ${z} से अधिक राशि दर्ज करें।`,
  errTxCategory: 'कृपया एक श्रेणी चुनें।',

  categories: {
    Food: 'भोजन',
    Shopping: 'खरीदारी',
    Travel: 'यात्रा',
    Education: 'शिक्षा',
    Salary: 'वेतन',
    Other: 'अन्य',
  },

  smartMoneyTip: 'स्मार्ट मनी टिप',
  tipAlertHeadline: 'खर्च चेतावनी',
  tipAlertMessage: 'आपका खर्च आपकी आय से अधिक है। अपने खर्च की समीक्षा करें।',
  tipAlertTopCategory: (cat, amt) => `सबसे बड़ा खर्च: ${cat} (${amt})।`,
  tipAlertDeficit: (amt) => `वर्तमान कमी: ${amt}।`,
  tipCautionHeadline: 'बजट जांच',
  tipCautionMessage: 'आपकी आय का बड़ा हिस्सा खर्च हो रहा है। बजट तय करने पर विचार करें।',
  tipCautionDetail: (pct, cat, amt) =>
    `आपने अपनी आय का ${pct}% खर्च किया है। प्रमुख श्रेणी: ${cat} (${amt})।`,
  tipCautionSimple: (pct) => `आपने अपनी दर्ज आय का ${pct}% खर्च किया है।`,
  tipHealthyHeadline: 'अच्छा चल रहा है',
  tipHealthyMessage: 'बहुत बढ़िया! अपनी आय और खर्च को ट्रैक करते रहें।',
  tipHealthyDetail: (pct, amt) => `आप आय का ${pct}% बचा रहे हैं (${amt} उपलब्ध)।`,
  tipNeutralHeadline: 'शुरुआत करें',
  tipNeutralMessage: 'अपने वित्त को ट्रैक करने के लिए पहली आय या खर्च जोड़ें।',

  spendingByCategory: 'श्रेणी अनुसार खर्च',
  breakdownEmpty: 'खर्च दर्ज करने पर श्रेणी अनुसार विवरण यहां दिखेगा।',

  recentTransactions: 'हालिया लेन-देन',
  transactionLedger: 'लेन-देन खाता',
  noEntriesYet: 'अभी कोई प्रविष्टि नहीं है',
  showingEntries: (v, t) => `${t} में से ${v} प्रविष्टियाँ दिख रही हैं`,
  exportCsv: 'CSV एक्सपोर्ट',
  viewAll: 'सभी देखें',
  searchPlaceholder: 'नाम या श्रेणी खोजें…',
  allCategories: 'सभी श्रेणियाँ',
  filterAll: 'सभी',
  noTransactionsYet: 'अभी कोई लेन-देन नहीं है।',
  addFirstDesc: (code) => `शुरू करने के लिए ${code} में अपनी पहली आय या खर्च जोड़ें।`,
  addFirstButton: 'पहला लेन-देन जोड़ें',
  noMatchingFound: 'कोई मिलता-जुलता लेन-देन नहीं मिला।',
  clearFilters: 'फ़िल्टर हटाएं',
  colName: 'नाम',
  colCategory: 'श्रेणी',
  colDate: 'तारीख',
  colType: 'प्रकार',
  colAmount: 'राशि',
  colActions: 'कार्य',
  deleteEntry: (title) => `${title} हटाएं`,
};

const ta: Translations = {
  ...en,
  languageLabel: 'மொழி',
  countryLabel: 'நாடு',
  currencyLabel: 'நாணயம்',
  numberingLabel: 'வடிவம்',
  storageLabel: 'சேமிப்பு',
  onDevice: 'சாதனத்தில்',
  install: 'நிறுவு',
  installApp: 'செயலியை நிறுவு',
  installTitle: 'உங்கள் தொலைபேசியில் Vaulta-ஐ நிறுவவும்',
  installSubtitle: 'ஆஃப்லைனிலும் செயலி போல் இயங்கும்',
  gotIt: 'சரி',
  offlineBanner: 'ஆஃப்லைன் பயன்முறை — உங்கள் பதிவுகள் சாதனத்தில் உள்ளன.',
  closeLabel: 'மூடு',

  ledgerKicker: 'தனிப்பட்ட நிதிப் பதிவேடு',
  tagline: 'உங்கள் பணம். உங்கள் எதிர்காலம். உங்கள் கட்டுப்பாடு.',
  authDescription:
    'உங்கள் நாட்டைத் தேர்ந்தெடுத்து உங்கள் நாணயத்தில் வருமானம் மற்றும் செலவுகளைக் கண்காணிக்கவும்.',
  welcomeBack: 'மீண்டும் வருக',
  createAccount: 'கணக்கை உருவாக்கு',
  loginSubtitle: 'உங்கள் கணக்கை அணுக உள்நுழையவும்.',
  registerSubtitle: 'இந்தச் சாதனத்தில் Vaulta கணக்கைத் தொடங்கவும்.',
  loginTab: 'உள்நுழை',
  registerTab: 'பதிவு செய்',
  yourName: 'உங்கள் பெயர்',
  emailAddress: 'மின்னஞ்சல் முகவரி',
  passwordLabel: 'கடவுச்சொல்',
  createPasswordLabel: 'கடவுச்சொல்லை உருவாக்கு',
  countryHint: 'உங்கள் நாட்டிற்கு ஏற்ப நாணயம் தானாக மாறும்.',
  loginButton: 'உள்நுழை',
  registerButton: 'பதிவு செய்',
  newToVaulta: 'Vaulta-க்கு புதியவரா?',
  alreadyHaveAccount: 'ஏற்கனவே கணக்கு உள்ளதா?',
  createAnAccount: 'கணக்கை உருவாக்கவும்',
  signInInstead: 'உள்நுழையவும்',
  errNameRequired: 'உங்கள் பெயரை உள்ளிடவும்.',
  errEmailInvalid: 'சரியான மின்னஞ்சலை உள்ளிடவும்.',
  errPasswordShort: 'கடவுச்சொல் குறைந்தது 4 எழுத்துகள் இருக்க வேண்டும்.',
  errEmailExists: 'இந்த மின்னஞ்சல் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது.',
  errLoginRequired: 'மின்னஞ்சல் மற்றும் கடவுச்சொல்லை உள்ளிடவும்.',
  errInvalidCreds: 'தவறான மின்னஞ்சல் அல்லது கடவுச்சொல்.',

  navOverview: 'சுருக்கம்',
  navTransactions: 'பரிவர்த்தனைகள்',
  navAddEntry: 'புதிய பதிவு',
  navHistoryMobile: 'வரலாறு',
  navAddMobile: 'சேர்',
  logout: 'வெளியேறு',
  welcomeUser: (name) => `வரவேற்கிறோம், ${name}`,
  overviewTitle: 'நிதிச் சுருக்கம்',
  overviewSubtitle: 'உங்கள் பணத்தைக் கண்காணித்து சிறந்த முடிவுகளை எடுங்கள்.',
  allTransactionsTitle: 'அனைத்துப் பரிவர்த்தனைகள்',
  allTransactionsSubtitle: 'தேடி, வடிகட்டி, ஏற்றுமதி செய்யலாம்.',
  addEntryTitle: 'பரிவர்த்தனை சேர்',
  addEntrySubtitle: (code) => `${code} இல் புதிய வருமானம் அல்லது செலவைப் பதிவு செய்க.`,

  availableBalance: 'கிடைக்கும் இருப்பு',
  totalIncome: 'மொத்த வருமானம்',
  totalExpenses: 'மொத்த செலவு',
  netSavings: (pct) => `சேமிப்பு: வருமானத்தில் ${pct}%`,
  netDeficit: (pct) => `பற்றாக்குறை: வருமானத்தில் ${pct}%`,
  entriesRecorded: (count) => `${count} பதிவுகள் உள்ளன`,
  allInflows: (sym) => `மொத்த வரவு (${sym})`,
  allOutflows: (sym) => `மொத்த செலவு (${sym})`,
  pctOfIncome: (pct) => `வருமானத்தில் ${pct}%`,

  addTransaction: 'பரிவர்த்தனை சேர்',
  newEntry: 'புதிய பதிவு',
  formSubtitle: (code, sym) => `${code} (${sym}) இல் வருமானம் அல்லது செலவைச் சேர்க்கவும்.`,
  typeLabel: 'வகை',
  expense: 'செலவு',
  income: 'வருமானம்',
  transactionName: 'பரிவர்த்தனை பெயர்',
  amountLabel: (sym) => `தொகை (${sym})`,
  categoryLabel: 'பிரிவு',
  chooseCategory: 'பிரிவைத் தேர்ந்தெடு',
  dateLabel: 'தேதி',
  transactionAdded: 'பரிவர்த்தனை சேர்க்கப்பட்டது.',
  errTxName: 'பரிவர்த்தனை பெயரை உள்ளிடவும்.',
  errTxAmount: (z) => `${z} விட அதிகமான தொகையை உள்ளிடவும்.`,
  errTxCategory: 'ஒரு பிரிவைத் தேர்ந்தெடுக்கவும்.',

  categories: {
    Food: 'உணவு',
    Shopping: 'ஷாப்பிங்',
    Travel: 'பயணம்',
    Education: 'கல்வி',
    Salary: 'சம்பளம்',
    Other: 'மற்றவை',
  },

  smartMoneyTip: 'சிறந்த நிதி ஆலோசனை',
  tipAlertHeadline: 'செலவு எச்சரிக்கை',
  tipAlertMessage: 'உங்கள் செலவுகள் வருமானத்தை விட அதிகம். செலவுகளைச் சரிபார்க்கவும்.',
  tipAlertTopCategory: (cat, amt) => `அதிக செலவுப் பிரிவு: ${cat} (${amt}).`,
  tipAlertDeficit: (amt) => `தற்போதைய பற்றாக்குறை: ${amt}.`,
  tipCautionHeadline: 'பட்ஜெட் சரிபார்ப்பு',
  tipCautionMessage: 'உங்கள் வருமானத்தின் பெரும்பகுதி செலவாகிறது. பட்ஜெட் அமைக்கவும்.',
  tipCautionDetail: (pct, cat, amt) =>
    `வருமானத்தில் ${pct}% செலவு செய்யப்பட்டுள்ளது. முக்கியப் பிரிவு: ${cat} (${amt}).`,
  tipCautionSimple: (pct) => `வருமானத்தில் ${pct}% செலவு செய்யப்பட்டுள்ளது.`,
  tipHealthyHeadline: 'சரியான பாதையில்',
  tipHealthyMessage: 'நல்லது! உங்கள் வருமானம் மற்றும் செலவுகளைத் தொடர்ந்து கண்காணிக்கவும்.',
  tipHealthyDetail: (pct, amt) => `வருமானத்தில் ${pct}% சேமிக்கிறீர்கள் (${amt} உள்ளது).`,
  tipNeutralHeadline: 'தொடங்குங்கள்',
  tipNeutralMessage: 'உங்கள் நிதியைக் கண்காணிக்க முதல் வருமானம் அல்லது செலவைச் சேர்க்கவும்.',

  spendingByCategory: 'பிரிவு வாரியான செலவு',
  breakdownEmpty: 'செலவு சேர்த்த பிறகு பிரிவு வாரியான விவரம் தோன்றும்.',

  recentTransactions: 'சமீபத்திய பரிவர்த்தனைகள்',
  transactionLedger: 'பரிவர்த்தனை பட்டியல்',
  noEntriesYet: 'இன்னும் பதிவுகள் இல்லை',
  showingEntries: (v, t) => `${t} இல் ${v} பதிவுகள் காட்டப்படுகின்றன`,
  exportCsv: 'CSV ஏற்றுமதி',
  viewAll: 'அனைத்தையும் பார்',
  searchPlaceholder: 'பெயர் அல்லது பிரிவைத் தேடு…',
  allCategories: 'அனைத்துப் பிரிவுகள்',
  filterAll: 'அனைத்தும்',
  noTransactionsYet: 'இன்னும் பரிவர்த்தனைகள் இல்லை.',
  addFirstDesc: (code) => `தொடங்க ${code} இல் முதல் பதிவைச் சேர்க்கவும்.`,
  addFirstButton: 'முதல் பரிவர்த்தனையைச் சேர்',
  noMatchingFound: 'பொருத்தமான பதிவுகள் இல்லை.',
  clearFilters: 'வடிகட்டியை நீக்கு',
  colName: 'பெயர்',
  colCategory: 'பிரிவு',
  colDate: 'தேதி',
  colType: 'வகை',
  colAmount: 'தொகை',
  colActions: 'செயல்',
  deleteEntry: (title) => `${title}-ஐ நீக்கு`,
};

const ml: Translations = {
  ...en,
  languageLabel: 'ഭാഷ',
  countryLabel: 'രാജ്യം',
  currencyLabel: 'കറൻസി',
  numberingLabel: 'ഫോർമാറ്റ്',
  storageLabel: 'സ്റ്റോറേജ്',
  onDevice: 'ഉപകരണത്തിൽ',
  install: 'ഇൻസ്റ്റാൾ',
  installApp: 'ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക',
  installTitle: 'നിങ്ങളുടെ ഫോണിൽ Vaulta ഇൻസ്റ്റാൾ ചെയ്യുക',
  installSubtitle: 'ഓഫ്‌ലൈനായും ആപ്പ് പോലെ പ്രവർത്തിക്കും',
  gotIt: 'ശരി',
  offlineBanner: 'ഓഫ്‌ലൈൻ മോഡ് — നിങ്ങളുടെ വിവരങ്ങൾ ഉപകരണത്തിൽ സുരക്ഷിതമാണ്.',
  closeLabel: 'അടയ്ക്കുക',

  ledgerKicker: 'വ്യക്തിഗത ധനകാര്യ രേഖ',
  tagline: 'നിങ്ങളുടെ പണം. നിങ്ങളുടെ ഭാവി. നിങ്ങളുടെ നിയന്ത്രണം.',
  authDescription:
    'നിങ്ങളുടെ രാജ്യം തിരഞ്ഞെടുക്കുക, പ്രാദേശിക കറൻസിയിൽ വരുമാനവും ചെലവും ട്രാക്ക് ചെയ്യുക.',
  welcomeBack: 'വീണ്ടും സ്വാഗതം',
  createAccount: 'അക്കൗണ്ട് ഉണ്ടാക്കുക',
  loginSubtitle: 'നിങ്ങളുടെ കണക്കുകൾ കാണാൻ സൈൻ ഇൻ ചെയ്യുക.',
  registerSubtitle: 'ഈ ഉപകരണത്തിൽ നിങ്ങളുടെ Vaulta അക്കൗണ്ട് ഉണ്ടാക്കുക.',
  loginTab: 'ലോഗിൻ',
  registerTab: 'രജിസ്റ്റർ',
  yourName: 'നിങ്ങളുടെ പേര്',
  emailAddress: 'ഇമെയിൽ വിലാസം',
  passwordLabel: 'പാസ്‌വേഡ്',
  createPasswordLabel: 'പാസ്‌വേഡ് ഉണ്ടാക്കുക',
  countryHint: 'രാജ്യത്തിനനുസരിച്ച് കറൻസി സ്വയം മാറും.',
  loginButton: 'ലോഗിൻ',
  registerButton: 'രജിസ്റ്റർ',
  newToVaulta: 'Vaulta-യിൽ പുതിയതാണോ?',
  alreadyHaveAccount: 'ഇതിനകം അക്കൗണ്ടുണ്ടോ?',
  createAnAccount: 'അക്കൗണ്ട് ഉണ്ടാക്കുക',
  signInInstead: 'സൈൻ ഇൻ ചെയ്യുക',

  navOverview: 'സംഗ്രഹം',
  navTransactions: 'ഇടപാടുകൾ',
  navAddEntry: 'പുതിയത് ചേർക്കുക',
  navHistoryMobile: 'ചരിത്രം',
  navAddMobile: 'ചേർക്കുക',
  logout: 'ലോഗൗട്ട്',
  welcomeUser: (name) => `സ്വാഗതം, ${name}`,
  overviewTitle: 'സാമ്പത്തിക സംഗ്രഹം',
  overviewSubtitle: 'പണം ട്രാക്ക് ചെയ്ത് മികച്ച തീരുമാനങ്ങൾ എടുക്കൂ.',
  allTransactionsTitle: 'എല്ലാ ഇടപാടുകളും',
  allTransactionsSubtitle: 'തിരയുക, ഫിൽട്ടർ ചെയ്യുക, CSV ആയി എക്സ്പോർട്ട് ചെയ്യുക.',
  addEntryTitle: 'ഇടപാട് ചേർക്കുക',
  addEntrySubtitle: (code) => `${code}-ൽ പുതിയ വരുമാനമോ ചെലവോ ചേർക്കുക.`,

  availableBalance: 'ലഭ്യമായ ബാലൻസ്',
  totalIncome: 'ആകെ വരുമാനം',
  totalExpenses: 'ആകെ ചെലവ്',
  netSavings: (pct) => `സമ്പാദ്യം: വരുമാനത്തിന്റെ ${pct}%`,
  netDeficit: (pct) => `കുറവ്: വരുമാനത്തിന്റെ ${pct}%`,
  entriesRecorded: (count) => `${count} ഇടപാടുകൾ`,
  allInflows: (sym) => `ആകെ വരവ് (${sym})`,
  allOutflows: (sym) => `ആകെ ചെലവ് (${sym})`,
  pctOfIncome: (pct) => `വരുമാനത്തിന്റെ ${pct}%`,

  addTransaction: 'ഇടപാട് ചേർക്കുക',
  newEntry: 'പുതിയ എൻട്രി',
  formSubtitle: (code, sym) => `${code} (${sym})-ൽ വരുമാനമോ ചെലവോ രേഖപ്പെടുത്തുക.`,
  typeLabel: 'തരം',
  expense: 'ചെലവ്',
  income: 'വരുമാനം',
  transactionName: 'ഇടപാടിന്റെ പേര്',
  amountLabel: (sym) => `തുക (${sym})`,
  categoryLabel: 'വിഭാഗം',
  chooseCategory: 'വിഭാഗം തിരഞ്ഞെടുക്കുക',
  dateLabel: 'തീയതി',
  transactionAdded: 'ഇടപാട് ചേർത്തു.',
  errTxName: 'ഇടപാടിന്റെ പേര് നൽകുക.',
  errTxAmount: (z) => `${z}-നെക്കാൾ വലിയ തുക നൽകുക.`,
  errTxCategory: 'ഒരു വിഭാഗം തിരഞ്ഞെടുക്കുക.',

  categories: {
    Food: 'ഭക്ഷണം',
    Shopping: 'ഷോപ്പിംഗ്',
    Travel: 'യാത്ര',
    Education: 'വിദ്യാഭ്യാസം',
    Salary: 'ശമ്പളം',
    Other: 'മറ്റുള്ളവ',
  },

  smartMoneyTip: 'സ്മാർട്ട് മണി ടിപ്പ്',
  tipAlertHeadline: 'ചെലവ് മുന്നറിയിപ്പ്',
  tipAlertMessage: 'നിങ്ങളുടെ ചെലവ് വരുമാനത്തേക്കാൾ കൂടുതലാണ്. ചെലവുകൾ പരിശോധിക്കുക.',
  tipAlertTopCategory: (cat, amt) => `ഏറ്റവും വലിയ ചെലവ്: ${cat} (${amt}).`,
  tipAlertDeficit: (amt) => `നിലവിലെ കുറവ്: ${amt}.`,
  tipCautionHeadline: 'ബജറ്റ് ശ്രദ്ധിക്കുക',
  tipCautionMessage: 'വരുമാനത്തിന്റെ വലിയൊരു ഭാഗം ചെലവാകുന്നു. ഒരു ബജറ്റ് നിശ്ചയിക്കുക.',
  tipCautionDetail: (pct, cat, amt) =>
    `വരുമാനത്തിന്റെ ${pct}% ചെലവായി. പ്രധാന വിഭാഗം: ${cat} (${amt}).`,
  tipCautionSimple: (pct) => `വരുമാനത്തിന്റെ ${pct}% ചെലവായി.`,
  tipHealthyHeadline: 'നല്ല നിലയിൽ',
  tipHealthyMessage: 'മികച്ചത്! വരുമാനവും ചെലവും തുടർന്നും രേഖപ്പെടുത്തുക.',
  tipHealthyDetail: (pct, amt) => `വരുമാനത്തിന്റെ ${pct}% നിങ്ങൾ ലാഭിക്കുന്നു (${amt} ബാക്കി).`,
  tipNeutralHeadline: 'ആരംഭിക്കുക',
  tipNeutralMessage: 'ട്രാക്കിംഗ് തുടങ്ങാൻ ആദ്യ വരുമാനമോ ചെലവോ ചേർക്കുക.',

  spendingByCategory: 'വിഭാഗം തിരിച്ചുള്ള ചെലവ്',
  breakdownEmpty: 'ചെലവ് ചേർത്താൽ ഇവിടെ വിഭാഗം തിരിച്ചുള്ള വിവരം കാണാം.',

  recentTransactions: 'സമീപകാല ഇടപാടുകൾ',
  transactionLedger: 'ഇടപാട് പട്ടിക',
  noEntriesYet: 'ഇതുവരെ ഇടപാടുകൾ ഒന്നുമില്ല',
  showingEntries: (v, t) => `${t}-ൽ ${v} ഇടപാടുകൾ കാണിക്കുന്നു`,
  exportCsv: 'CSV എക്സ്പോർട്ട്',
  viewAll: 'എല്ലാം കാണുക',
  searchPlaceholder: 'പേര് അല്ലെങ്കിൽ വിഭാഗം തിരയുക…',
  allCategories: 'എല്ലാ വിഭാഗങ്ങളും',
  filterAll: 'എല്ലാം',
  noTransactionsYet: 'ഇതുവരെ ഇടപാടുകൾ ഒന്നുമില്ല.',
  addFirstDesc: (code) => `തുടങ്ങാൻ ${code}-ൽ ആദ്യ ഇടപാട് ചേർക്കുക.`,
  addFirstButton: 'ആദ്യ ഇടപാട് ചേർക്കുക',
  noMatchingFound: 'പൊരുത്തപ്പെടുന്ന ഇടപാടുകൾ കണ്ടില്ല.',
  clearFilters: 'ഫിൽട്ടറുകൾ മായ്ക്കുക',
  colName: 'പേര്',
  colCategory: 'വിഭാഗം',
  colDate: 'തീയതി',
  colType: 'തരം',
  colAmount: 'തുക',
  colActions: 'നടപടി',
  deleteEntry: (title) => `${title} നീക്കം ചെയ്യുക`,
};

const te: Translations = {
  ...en,
  languageLabel: 'భాష',
  countryLabel: 'దేశం',
  currencyLabel: 'కరెన్సీ',
  numberingLabel: 'ఫార్మాట్',
  storageLabel: 'స్టోరేజ్',
  onDevice: 'పరికరంలో',
  install: 'ఇన్‌స్టాల్',
  installApp: 'యాప్ ఇన్‌స్టాల్ చేయండి',
  installTitle: 'మీ ఫోన్‌లో Vaulta ఇన్‌స్టాల్ చేయండి',
  gotIt: 'సరే',
  offlineBanner: 'ఆఫ్‌లైన్ మోడ్ — మీ వివరాలు పరికరంలో అందుబాటులో ఉన్నాయి.',
  closeLabel: 'మూసివేయండి',

  ledgerKicker: 'వ్యక్తిగత ఆర్థిక ఖాతా',
  tagline: 'మీ డబ్బు. మీ భవిష్యత్తు. మీ నియంత్రణ.',
  authDescription: 'మీ దేశాన్ని ఎంచుకుని మీ కరెన్సీలో ఆదాయం మరియు ఖర్చులను ట్రాక్ చేయండి.',
  welcomeBack: 'మళ్లీ స్వాగతం',
  createAccount: 'ఖాతా సృష్టించండి',
  loginTab: 'లాగిన్',
  registerTab: 'రిజిస్టర్',
  yourName: 'మీ పేరు',
  emailAddress: 'ఇమెయిల్ చిరునామా',
  passwordLabel: 'పాస్‌వర్డ్',
  createPasswordLabel: 'పాస్‌వర్డ్ సృష్టించండి',
  countryHint: 'మీ దేశం ఆధారంగా కరెన్సీ ఆటోమేటిక్‌గా మారుతుంది.',
  loginButton: 'లాగిన్',
  registerButton: 'రిజిస్టర్',
  newToVaulta: 'Vaulta కి కొత్తా?',
  alreadyHaveAccount: 'ఇప్పటికే ఖాతా ఉందా?',
  createAnAccount: 'ఖాతా సృష్టించండి',
  signInInstead: 'సైన్ ఇన్ చేయండి',

  navOverview: 'సారాంశం',
  navTransactions: 'లావాదేవీలు',
  navAddEntry: 'కొత్త ఎంట్రీ',
  navHistoryMobile: 'చరిత్ర',
  navAddMobile: 'జోడించు',
  logout: 'లాగౌట్',
  welcomeUser: (name) => `స్వాగతం, ${name}`,
  overviewTitle: 'ఆర్థిక సారాంశం',
  overviewSubtitle: 'మీ డబ్బును ట్రాక్ చేసి మెరుగైన నిర్ణయాలు తీసుకోండి.',
  allTransactionsTitle: 'అన్ని లావాదేవీలు',
  addEntryTitle: 'లావాదేవీ జోడించండి',

  availableBalance: 'అందుబాటులో ఉన్న బ్యాలెన్స్',
  totalIncome: 'మొత్తం ఆదాయం',
  totalExpenses: 'మొత్తం ఖర్చులు',
  addTransaction: 'లావాదేవీ జోడించండి',
  newEntry: 'కొత్త ఎంట్రీ',
  typeLabel: 'రకం',
  expense: 'ఖర్చు',
  income: 'ఆదాయం',
  transactionName: 'లావాదేవీ పేరు',
  amountLabel: (sym) => `మొత్తం (${sym})`,
  categoryLabel: 'వర్గం',
  chooseCategory: 'వర్గాన్ని ఎంచుకోండి',
  dateLabel: 'తేదీ',
  transactionAdded: 'లావాదేవీ జోడించబడింది.',
  errTxName: 'లావాదేవీ పేరును నమోదు చేయండి.',
  errTxAmount: (z) => `${z} కంటే ఎక్కువ మొత్తాన్ని నమోదు చేయండి.`,
  errTxCategory: 'వర్గాన్ని ఎంచుకోండి.',

  categories: {
    Food: 'ఆహారం',
    Shopping: 'షాపింగ్',
    Travel: 'ప్రయాణం',
    Education: 'విద్య',
    Salary: 'జీతం',
    Other: 'ఇతర',
  },

  smartMoneyTip: 'స్మార్ట్ మనీ చిట్కా',
  tipAlertHeadline: 'ఖర్చు హెచ్చరిక',
  tipAlertMessage: 'మీ ఖర్చులు ఆదాయం కంటే ఎక్కువగా ఉన్నాయి. సమీక్షించండి.',
  tipCautionHeadline: 'బడ్జెట్ తనిఖీ',
  tipCautionMessage: 'ఆదాయంలో ఎక్కువ భాగం ఖర్చవుతోంది. బడ్జెట్ పెట్టుకోండి.',
  tipHealthyHeadline: 'మంచి స్థితి',
  tipHealthyMessage: 'బాగుంది! మీ ఆదాయం మరియు ఖర్చులను ట్రాక్ చేస్తూ ఉండండి.',
  tipNeutralHeadline: 'ప్రారంభించండి',
  tipNeutralMessage: 'ట్రాకింగ్ కోసం మొదటి ఆదాయం లేదా ఖర్చును జోడించండి.',

  spendingByCategory: 'వర్గం వారీగా ఖర్చులు',
  recentTransactions: 'ఇటీవలి లావాదేవీలు',
  transactionLedger: 'లావాదేవీల పట్టిక',
  exportCsv: 'CSV ఎక్స్‌పోర్ట్',
  viewAll: 'అన్నీ చూడండి',
  allCategories: 'అన్ని వర్గాలు',
  filterAll: 'అన్నీ',
  noTransactionsYet: 'ఇంకా లావాదేవీలు లేవు.',
  addFirstButton: 'మొదటి లావాదేవీ జోడించండి',
  clearFilters: 'ఫిల్టర్లు తొలగించు',
  colName: 'పేరు',
  colCategory: 'వర్గం',
  colDate: 'తేదీ',
  colType: 'రకం',
  colAmount: 'మొత్తం',
};

const es: Translations = {
  ...en,
  languageLabel: 'Idioma',
  countryLabel: 'País',
  currencyLabel: 'Moneda',
  numberingLabel: 'Formato',
  storageLabel: 'Almacenamiento',
  onDevice: 'En dispositivo',
  install: 'Instalar',
  installApp: 'Instalar app',
  installTitle: 'Instala Vaulta en tu teléfono',
  installSubtitle: 'Funciona sin conexión como una app nativa',
  gotIt: 'Entendido',
  offlineBanner: 'Modo sin conexión — tus registros siguen disponibles localmente.',
  iosStep1: 'Toca el botón Compartir en Safari.',
  iosStep2: 'Baja y toca Añadir a pantalla de inicio.',
  iosStep3: 'Toca Añadir arriba a la derecha para abrir Vaulta.',
  androidTitle: 'En Android (Chrome)',
  androidDesc: 'Toca el menú (⋮) y elige Instalar aplicación o Añadir a pantalla de inicio.',
  desktopTitle: 'En ordenador (Chrome / Edge)',
  desktopDesc: 'Haz clic en el icono de instalar en la barra de direcciones.',
  closeLabel: 'Cerrar',

  ledgerKicker: 'Libro de finanzas personales',
  tagline: 'Tu dinero. Tu futuro. Tu control.',
  authDescription:
    'Elige tu país para registrar ingresos y gastos en tu moneda local, ver tus categorías y recibir consejos claros.',
  passwordSecurityNote: 'Las contraseñas se cifran con SHA-256 y sal aleatoria antes de guardarse.',
  welcomeBack: 'Bienvenido de nuevo',
  createAccount: 'Crear cuenta',
  loginSubtitle: 'Inicia sesión para ver tus finanzas y movimientos recientes.',
  registerSubtitle: 'Configura tu cuenta personal de Vaulta en este dispositivo.',
  loginTab: 'Iniciar sesión',
  registerTab: 'Registrarse',
  yourName: 'Tu nombre',
  namePlaceholder: 'ej. Lucía Gómez',
  emailAddress: 'Correo electrónico',
  passwordLabel: 'Contraseña',
  createPasswordLabel: 'Crear contraseña',
  passwordPlaceholder: 'Ingresa tu contraseña',
  createPasswordPlaceholder: 'Mínimo 4 caracteres',
  showPassword: 'Mostrar contraseña',
  hidePassword: 'Ocultar contraseña',
  countryHint: 'La moneda se ajusta automáticamente según tu país.',
  signingIn: 'Ingresando…',
  creatingAccount: 'Creando cuenta…',
  loginButton: 'Entrar',
  registerButton: 'Registrarse',
  newToVaulta: '¿Nuevo en Vaulta?',
  alreadyHaveAccount: '¿Ya tienes una cuenta?',
  createAnAccount: 'Crear una cuenta',
  signInInstead: 'Inicia sesión',
  localPrivacyNote: 'Las cuentas y datos permanecen privados en este navegador.',
  genericError: 'Algo salió mal. Inténtalo de nuevo.',
  errNameRequired: 'Por favor ingresa tu nombre.',
  errEmailInvalid: 'Por favor ingresa un correo válido.',
  errPasswordShort: 'La contraseña debe tener al menos 4 caracteres.',
  errEmailExists: 'Este correo ya está registrado.',
  errLoginRequired: 'Por favor ingresa tu correo y contraseña.',
  errInvalidCreds: 'Correo o contraseña incorrectos.',

  navOverview: 'Resumen',
  navTransactions: 'Movimientos',
  navAddEntry: 'Añadir',
  navHistoryMobile: 'Historial',
  navAddMobile: 'Añadir',
  logout: 'Salir',
  welcomeUser: (name) => `Hola, ${name}`,
  overviewTitle: 'Resumen Financiero',
  overviewSubtitle: 'Controla tu dinero y toma mejores decisiones.',
  allTransactionsTitle: 'Todos los Movimientos',
  allTransactionsSubtitle: 'Busca, filtra, exporta o administra tus registros.',
  addEntryTitle: 'Añadir Movimiento',
  addEntrySubtitle: (code) => `Registra un nuevo ingreso o gasto en ${code}.`,

  availableBalance: 'Saldo Disponible',
  totalIncome: 'Ingresos Totales',
  totalExpenses: 'Gastos Totales',
  netSavings: (pct) => `Ahorro neto: ${pct}% de los ingresos`,
  netDeficit: (pct) => `Déficit neto: ${pct}% de los ingresos`,
  entriesRecorded: (count) => `${count} ${count === 1 ? 'registro' : 'registros'}`,
  allInflows: (sym) => `Total de entradas en ${sym}`,
  allOutflows: (sym) => `Total de salidas en ${sym}`,
  pctOfIncome: (pct) => `${pct}% del ingreso total`,

  addTransaction: 'Añadir Movimiento',
  newEntry: 'Nuevo Registro',
  formSubtitle: (code, sym) => `Registra un ingreso o gasto en ${code} (${sym}).`,
  typeLabel: 'Tipo',
  expense: 'Gasto',
  income: 'Ingreso',
  transactionName: 'Nombre del movimiento',
  txNamePlaceholder: 'ej. Salario mensual, Supermercado, Transporte',
  amountLabel: (sym) => `Importe (${sym})`,
  categoryLabel: 'Categoría',
  chooseCategory: 'Elegir categoría',
  dateLabel: 'Fecha',
  transactionAdded: 'Movimiento añadido.',
  errTxName: 'Ingresa un nombre para el movimiento.',
  errTxAmount: (z) => `Ingresa un importe mayor que ${z}.`,
  errTxCategory: 'Elige una categoría.',

  categories: {
    Food: 'Comida',
    Shopping: 'Compras',
    Travel: 'Viajes',
    Education: 'Educación',
    Salary: 'Salario',
    Other: 'Otro',
  },

  smartMoneyTip: 'Consejo Inteligente',
  tipAlertHeadline: 'Alerta de gasto',
  tipAlertMessage: 'Tus gastos superan tus ingresos. Revisa tus consumos.',
  tipAlertTopCategory: (cat, amt) => `Mayor categoría de gasto: ${cat} (${amt}).`,
  tipAlertDeficit: (amt) => `Déficit actual: ${amt}.`,
  tipCautionHeadline: 'Revisión de presupuesto',
  tipCautionMessage: 'Estás gastando gran parte de tus ingresos. Considera fijar un presupuesto.',
  tipCautionDetail: (pct, cat, amt) =>
    `Has gastado el ${pct}% de tus ingresos. Principal categoría: ${cat} (${amt}).`,
  tipCautionSimple: (pct) => `Has gastado el ${pct}% de tus ingresos.`,
  tipHealthyHeadline: 'Buen ritmo',
  tipHealthyMessage: '¡Buen trabajo! Sigue registrando tus ingresos y gastos.',
  tipHealthyDetail: (pct, amt) => `Conservas el ${pct}% de tus ingresos (${amt} disponibles).`,
  tipNeutralHeadline: 'Comienza',
  tipNeutralMessage: 'Añade tu primer ingreso o gasto para empezar.',

  spendingByCategory: 'Gastos por Categoría',
  breakdownEmpty: 'Al registrar un gasto verás el desglose por categoría.',

  recentTransactions: 'Movimientos Recientes',
  transactionLedger: 'Libro de Movimientos',
  noEntriesYet: 'Sin registros aún',
  showingEntries: (v, t) => `Mostrando ${v} de ${t} registros`,
  exportCsv: 'Exportar CSV',
  viewAll: 'Ver todo',
  searchPlaceholder: 'Buscar nombre o categoría…',
  allCategories: 'Todas las categorías',
  filterAll: 'Todo',
  noTransactionsYet: 'Aún no hay movimientos.',
  addFirstDesc: (code) => `Añade tu primer ingreso o gasto en ${code}.`,
  addFirstButton: 'Añadir primer movimiento',
  noMatchingFound: 'No se encontraron coincidencias.',
  clearFilters: 'Limpiar filtros',
  colName: 'Nombre',
  colCategory: 'Categoría',
  colDate: 'Fecha',
  colType: 'Tipo',
  colAmount: 'Importe',
  colActions: 'Acciones',
  deleteEntry: (title) => `Eliminar ${title}`,
};

const fr: Translations = {
  ...en,
  languageLabel: 'Langue',
  countryLabel: 'Pays',
  currencyLabel: 'Devise',
  numberingLabel: 'Format',
  storageLabel: 'Stockage',
  onDevice: 'Local',
  install: 'Installer',
  installApp: "Installer l'app",
  installTitle: 'Installer Vaulta sur votre téléphone',
  installSubtitle: "Fonctionne hors ligne comme une app native",
  gotIt: 'Compris',
  offlineBanner: 'Mode hors ligne — vos données restent accessibles localement.',
  iosStep1: 'Appuyez sur Partager dans Safari.',
  iosStep2: "Faites défiler et choisissez Sur l'écran d'accueil.",
  iosStep3: "Appuyez sur Ajouter pour lancer Vaulta.",
  androidTitle: 'Sur Android (Chrome)',
  androidDesc: "Ouvrez le menu (⋮) puis choisissez Installer l'application.",
  desktopTitle: 'Sur ordinateur (Chrome / Edge)',
  desktopDesc: "Cliquez sur l'icône d'installation dans la barre d'adresse.",
  closeLabel: 'Fermer',

  ledgerKicker: 'Gestion de finances personnelles',
  tagline: 'Votre argent. Votre avenir. Votre contrôle.',
  authDescription:
    'Choisissez votre pays pour suivre vos revenus et dépenses dans votre devise locale.',
  welcomeBack: 'Bon retour',
  createAccount: 'Créer un compte',
  loginSubtitle: 'Connectez-vous pour consulter vos comptes.',
  registerSubtitle: 'Créez votre compte personnel Vaulta sur cet appareil.',
  loginTab: 'Connexion',
  registerTab: 'Inscription',
  yourName: 'Votre nom',
  emailAddress: 'Adresse e-mail',
  passwordLabel: 'Mot de passe',
  createPasswordLabel: 'Créer un mot de passe',
  countryHint: 'La devise change automatiquement selon votre pays.',
  loginButton: 'Se connecter',
  registerButton: "S'inscrire",
  newToVaulta: 'Nouveau sur Vaulta ?',
  alreadyHaveAccount: 'Déjà un compte ?',
  createAnAccount: 'Créer un compte',
  signInInstead: 'Se connecter',

  navOverview: 'Aperçu',
  navTransactions: 'Transactions',
  navAddEntry: 'Ajouter',
  navHistoryMobile: 'Historique',
  navAddMobile: 'Ajouter',
  logout: 'Déconnexion',
  welcomeUser: (name) => `Bienvenue, ${name}`,
  overviewTitle: 'Aperçu Financier',
  overviewSubtitle: 'Suivez votre argent et prenez de meilleures décisions.',
  allTransactionsTitle: 'Toutes les Transactions',
  allTransactionsSubtitle: 'Recherchez, filtrez ou exportez vos opérations.',
  addEntryTitle: 'Ajouter une Transaction',
  addEntrySubtitle: (code) => `Enregistrez un revenu ou une dépense en ${code}.`,

  availableBalance: 'Solde Disponible',
  totalIncome: 'Revenus Totaux',
  totalExpenses: 'Dépenses Totales',
  netSavings: (pct) => `Épargne nette : ${pct}% des revenus`,
  netDeficit: (pct) => `Déficit net : ${pct}% des revenus`,
  entriesRecorded: (count) => `${count} ${count === 1 ? 'entrée' : 'entrées'}`,
  allInflows: (sym) => `Total des entrées en ${sym}`,
  allOutflows: (sym) => `Total des sorties en ${sym}`,
  pctOfIncome: (pct) => `${pct}% du revenu total`,

  addTransaction: 'Ajouter',
  newEntry: 'Nouvelle Entrée',
  formSubtitle: (code, sym) => `Saisir un revenu ou une dépense en ${code} (${sym}).`,
  typeLabel: 'Type',
  expense: 'Dépense',
  income: 'Revenu',
  transactionName: 'Libellé',
  amountLabel: (sym) => `Montant (${sym})`,
  categoryLabel: 'Catégorie',
  chooseCategory: 'Choisir une catégorie',
  dateLabel: 'Date',
  transactionAdded: 'Transaction ajoutée.',
  errTxName: 'Veuillez saisir un libellé.',
  errTxAmount: (z) => `Veuillez saisir un montant supérieur à ${z}.`,
  errTxCategory: 'Veuillez choisir une catégorie.',

  categories: {
    Food: 'Alimentation',
    Shopping: 'Achats',
    Travel: 'Voyage',
    Education: 'Éducation',
    Salary: 'Salaire',
    Other: 'Autre',
  },

  smartMoneyTip: 'Conseil Budget',
  tipAlertHeadline: 'Alerte dépenses',
  tipAlertMessage: 'Vos dépenses dépassent vos revenus. Vérifiez vos achats.',
  tipAlertTopCategory: (cat, amt) => `Principale dépense : ${cat} (${amt}).`,
  tipAlertDeficit: (amt) => `Déficit actuel : ${amt}.`,
  tipCautionHeadline: 'Contrôle budget',
  tipCautionMessage: 'Une grande part de vos revenus est dépensée. Fixez un budget.',
  tipCautionDetail: (pct, cat, amt) =>
    `Vous avez dépensé ${pct}% de vos revenus. Top : ${cat} (${amt}).`,
  tipCautionSimple: (pct) => `Vous avez dépensé ${pct}% de vos revenus.`,
  tipHealthyHeadline: 'Sur la bonne voie',
  tipHealthyMessage: 'Bravo ! Continuez à suivre vos revenus et dépenses.',
  tipHealthyDetail: (pct, amt) => `Vous conservez ${pct}% de vos revenus (${amt} disponibles).`,
  tipNeutralHeadline: 'Commencer',
  tipNeutralMessage: 'Ajoutez votre première opération pour démarrer.',

  spendingByCategory: 'Dépenses par Catégorie',
  breakdownEmpty: 'Ajoutez une dépense pour voir la répartition.',

  recentTransactions: 'Transactions Récentes',
  transactionLedger: 'Journal des Transactions',
  noEntriesYet: 'Aucune entrée pour le moment',
  showingEntries: (v, t) => `Affichage de ${v} sur ${t}`,
  exportCsv: 'Exporter CSV',
  viewAll: 'Tout voir',
  searchPlaceholder: 'Rechercher…',
  allCategories: 'Toutes les catégories',
  filterAll: 'Tout',
  noTransactionsYet: 'Aucune transaction pour le moment.',
  addFirstDesc: (code) => `Ajoutez votre première entrée en ${code}.`,
  addFirstButton: 'Ajouter une transaction',
  noMatchingFound: 'Aucun résultat correspondant.',
  clearFilters: 'Réinitialiser',
  colName: 'Libellé',
  colCategory: 'Catégorie',
  colDate: 'Date',
  colType: 'Type',
  colAmount: 'Montant',
  colActions: 'Actions',
  deleteEntry: (title) => `Supprimer ${title}`,
};

const ar: Translations = {
  ...en,
  languageLabel: 'اللغة',
  countryLabel: 'البلد',
  currencyLabel: 'العملة',
  numberingLabel: 'التنسيق',
  storageLabel: 'التخزين',
  onDevice: 'على الجهاز',
  install: 'تثبيت',
  installApp: 'تثبيت التطبيق',
  installTitle: 'تثبيت Vaulta على هاتفك',
  installSubtitle: 'يعمل دون إنترنت كتطبيق أصلي',
  gotIt: 'حسناً',
  offlineBanner: 'وضع عدم الاتصال — بياناتك محفوظة محلياً.',
  iosStep1: 'اضغط على زر المشاركة في Safari.',
  iosStep2: 'اختر إضافة إلى الشاشة الرئيسية.',
  iosStep3: 'اضغط على إضافة لفتح Vaulta من الشاشة الرئيسية.',
  androidTitle: 'على أندرويد (Chrome)',
  androidDesc: 'افتح القائمة (⋮) واختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.',
  desktopTitle: 'على الكمبيوتر (Chrome / Edge)',
  desktopDesc: 'انقر على أيقونة التثبيت في شريط العنوان.',
  closeLabel: 'إغلاق',

  ledgerKicker: 'دفتر المالية الشخصية',
  tagline: 'أموالك. مستقبلك. تحكمك.',
  authDescription: 'اختر بلدك لتتبع الدخل والمصاريف بعملتك المحلية مع نصائح مالية واضحة.',
  welcomeBack: 'مرحباً بعودتك',
  createAccount: 'إنشاء حساب',
  loginSubtitle: 'سجل الدخول لعرض سجلك المالي وآخر المعاملات.',
  registerSubtitle: 'أنشئ حساب Vaulta الشخصي على هذا الجهاز.',
  loginTab: 'تسجيل الدخول',
  registerTab: 'إنشاء حساب',
  yourName: 'اسمك',
  namePlaceholder: 'مثال: أحمد علي',
  emailAddress: 'البريد الإلكتروني',
  passwordLabel: 'كلمة المرور',
  createPasswordLabel: 'إنشاء كلمة مرور',
  passwordPlaceholder: 'أدخل كلمة المرور',
  createPasswordPlaceholder: '4 أحرف على الأقل',
  countryHint: 'تتغير العملة تلقائياً حسب بلدك.',
  loginButton: 'دخول',
  registerButton: 'تسجيل',
  newToVaulta: 'جديد في Vaulta؟',
  alreadyHaveAccount: 'لديك حساب بالفعل؟',
  createAnAccount: 'إنشاء حساب',
  signInInstead: 'تسجيل الدخول',
  localPrivacyNote: 'تبقى الحسابات والمعاملات خاصة داخل هذا المتصفح.',

  navOverview: 'نظرة عامة',
  navTransactions: 'المعاملات',
  navAddEntry: 'إضافة',
  navHistoryMobile: 'السجل',
  navAddMobile: 'إضافة',
  logout: 'خروج',
  welcomeUser: (name) => `مرحباً، ${name}`,
  overviewTitle: 'الملخص المالي',
  overviewSubtitle: 'تتبع أموالك واتخذ قرارات أذكى.',
  allTransactionsTitle: 'جميع المعاملات',
  allTransactionsSubtitle: 'ابحث أو صفِّ أو صدِّر معاملاتك.',
  addEntryTitle: 'إضافة معاملة',
  addEntrySubtitle: (code) => `سجّل دخلاً أو مصروفاً جديداً بعملة ${code}.`,

  availableBalance: 'الرصيد المتاح',
  totalIncome: 'إجمالي الدخل',
  totalExpenses: 'إجمالي المصاريف',
  netSavings: (pct) => `صافي التوفير: ${pct}% من الدخل`,
  netDeficit: (pct) => `العجز: ${pct}% من الدخل`,
  entriesRecorded: (count) => `${count} معاملات مسجلة`,
  allInflows: (sym) => `إجمالي الواردات (${sym})`,
  allOutflows: (sym) => `إجمالي المصروفات (${sym})`,
  pctOfIncome: (pct) => `${pct}% من إجمالي الدخل`,

  addTransaction: 'إضافة معاملة',
  newEntry: 'إدخال جديد',
  formSubtitle: (code, sym) => `أضف دخلاً أو مصروفاً بعملة ${code} (${sym}).`,
  typeLabel: 'النوع',
  expense: 'مصروف',
  income: 'دخل',
  transactionName: 'اسم المعاملة',
  amountLabel: (sym) => `المبلغ (${sym})`,
  categoryLabel: 'الفئة',
  chooseCategory: 'اختر الفئة',
  dateLabel: 'التاريخ',
  transactionAdded: 'تمت إضافة المعاملة.',
  errTxName: 'يرجى إدخال اسم المعاملة.',
  errTxAmount: (z) => `يرجى إدخال مبلغ أكبر من ${z}.`,
  errTxCategory: 'يرجى اختيار الفئة.',

  categories: {
    Food: 'طعام',
    Shopping: 'تسوق',
    Travel: 'سفر',
    Education: 'تعليم',
    Salary: 'راتب',
    Other: 'أخرى',
  },

  smartMoneyTip: 'نصيحة مالية ذكية',
  tipAlertHeadline: 'تنبيه الإنفاق',
  tipAlertMessage: 'مصاريفك أعلى من دخلك. يرجى مراجعة إنفاقك.',
  tipAlertTopCategory: (cat, amt) => `أكبر فئة إنفاق: ${cat} (${amt}).`,
  tipAlertDeficit: (amt) => `العجز الحالي: ${amt}.`,
  tipCautionHeadline: 'مراجعة الميزانية',
  tipCautionMessage: 'يتم إنفاق جزء كبير من دخلك. فكّر في وضع ميزانية.',
  tipCautionDetail: (pct, cat, amt) =>
    `لقد أنفقت ${pct}% من دخلك. الفئة الأعلى: ${cat} (${amt}).`,
  tipCautionSimple: (pct) => `لقد أنفقت ${pct}% من دخلك المسجل.`,
  tipHealthyHeadline: 'على المسار الصحيح',
  tipHealthyMessage: 'عمل رائع! استمر في تتبع دخلك ومصاريفك.',
  tipHealthyDetail: (pct, amt) => `تحتفظ بـ ${pct}% من دخلك (${amt} متاح).`,
  tipNeutralHeadline: 'ابدأ الآن',
  tipNeutralMessage: 'أضف أول دخل أو مصروف لبدء تتبع أموالك.',

  spendingByCategory: 'الإنفاق حسب الفئة',
  breakdownEmpty: 'سيظهر توزيع الفئات هنا بعد تسجيل أول مصروف.',

  recentTransactions: 'أحدث المعاملات',
  transactionLedger: 'سجل المعاملات',
  noEntriesYet: 'لا توجد معاملات بعد',
  showingEntries: (v, t) => `عرض ${v} من ${t}`,
  exportCsv: 'تصدير CSV',
  viewAll: 'عرض الكل',
  searchPlaceholder: 'ابحث بالاسم أو الفئة…',
  allCategories: 'كل الفئات',
  filterAll: 'الكل',
  noTransactionsYet: 'لا توجد معاملات بعد.',
  addFirstDesc: (code) => `أضف أول دخل أو مصروف بعملة ${code}.`,
  addFirstButton: 'إضافة أول معاملة',
  noMatchingFound: 'لا توجد نتائج مطابقة.',
  clearFilters: 'مسح التصفية',
  colName: 'الاسم',
  colCategory: 'الفئة',
  colDate: 'التاريخ',
  colType: 'النوع',
  colAmount: 'المبلغ',
  colActions: 'إجراء',
  deleteEntry: (title) => `حذف ${title}`,
};

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en,
  hi,
  ta,
  ml,
  te,
  es,
  fr,
  ar,
};
