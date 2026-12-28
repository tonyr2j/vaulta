import type { LanguageCode } from './i18n';

export type TourTargetId =
  | 'welcome'
  | 'summary'
  | 'add-form'
  | 'smart-tip'
  | 'breakdown'
  | 'transactions';

export interface TourStepCopy {
  target: TourTargetId;
  title: string;
  body: string;
  example?: string;
}

export interface GlossaryItem {
  term: string;
  definition: string;
  example: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  detail: string;
}

export interface GuideTranslations {
  navGuide: string;
  navGuideMobile: string;
  guideTitle: string;
  guideSubtitle: string;

  // First-time tour
  tourStepCounter: (current: number, total: number) => string;
  tourSkip: string;
  tourBack: string;
  tourNext: string;
  tourFinish: string;
  tourFirstTimeNote: string;
  tourSteps: TourStepCopy[];

  // 50/30/20 planner
  plannerTitle: string;
  plannerSubtitle: string;
  monthlyIncomeLabel: (symbol: string) => string;
  useRecordedIncome: (amount: string) => string;
  needsTitle: string;
  needsDesc: string;
  wantsTitle: string;
  wantsDesc: string;
  savingsTitle: string;
  savingsDesc: string;
  yourCurrentSpending: (amount: string, pct: number) => string;
  plannerEmptyHint: string;

  // Glossary
  glossaryTitle: string;
  glossarySubtitle: string;
  glossaryItems: GlossaryItem[];

  // Checklist
  checklistTitle: string;
  checklistSubtitle: string;
  checklistProgress: (done: number, total: number) => string;
  checklistItems: ChecklistItem[];
}

const en: GuideTranslations = {
  navGuide: 'Beginner Guide',
  navGuideMobile: 'Guide',
  guideTitle: 'Beginner Money Guide',
  guideSubtitle: 'Plain-language tools to help you understand your money with confidence.',

  tourStepCounter: (current, total) => `Step ${current} of ${total}`,
  tourSkip: 'Skip tour',
  tourBack: 'Back',
  tourNext: 'Next',
  tourFinish: 'Start using Vaulta',
  tourFirstTimeNote: 'Shown once for your first visit only.',
  tourSteps: [
    {
      target: 'welcome',
      title: 'Welcome to Vaulta',
      body: 'New to tracking money? Vaulta keeps it simple: record what comes in, record what goes out, and always see what you have left.',
      example: 'This quick tour will walk you around the page once. After you finish or skip it, it will not appear again.',
    },
    {
      target: 'summary',
      title: 'Your 3 Key Numbers',
      body: 'Total Income is all money you received. Total Expenses is all money you spent. Available Balance is simply what remains.',
      example: 'Formula: Total Income − Total Expenses = Available Balance.',
    },
    {
      target: 'add-form',
      title: 'Log Your First Entry',
      body: 'Use this form whenever you earn or spend money. Choose Expense or Income, write a short name, enter the amount, pick a category, and tap Add Transaction.',
      example: 'Start small — try logging today’s coffee, groceries, or bus fare.',
    },
    {
      target: 'smart-tip',
      title: 'Smart Money Tip',
      body: 'Vaulta watches the balance between your income and spending, then gives plain-language advice here so you notice problems early.',
      example: 'If spending passes 70% of your income, you will see a friendly budget reminder.',
    },
    {
      target: 'breakdown',
      title: 'See Where Money Goes',
      body: 'This section groups your expenses by category (Food, Shopping, Travel, Education, and more) so you can quickly spot your biggest spending areas.',
    },
    {
      target: 'transactions',
      title: 'Your History & Beginner Guide',
      body: 'Every entry you add shows up here. You can search, filter, delete mistakes, or export a CSV file in Transactions. Whenever you want simple finance help, open Beginner Guide in the menu.',
    },
  ],

  plannerTitle: 'Simple 50 / 30 / 20 Budget Planner',
  plannerSubtitle:
    'A beginner-friendly rule for splitting your monthly income into three clear buckets.',
  monthlyIncomeLabel: (symbol) => `Monthly income (${symbol})`,
  useRecordedIncome: (amount) => `Use recorded income (${amount})`,
  needsTitle: '50% Needs',
  needsDesc: 'Essentials you must pay for: rent, groceries, bills, transport, and education.',
  wantsTitle: '30% Wants',
  wantsDesc: 'Nice-to-have spending: dining out, shopping, hobbies, and trips.',
  savingsTitle: '20% Savings',
  savingsDesc: 'Money set aside for emergencies, goals, or future plans.',
  yourCurrentSpending: (amount, pct) =>
    `So far in Vaulta, your recorded expenses total ${amount} (${pct}% of this monthly income).`,
  plannerEmptyHint: 'Enter your monthly income above to see suggested amounts in each bucket.',

  glossaryTitle: 'Money Terms in Plain English',
  glossarySubtitle: 'Quick definitions with zero banking jargon.',
  glossaryItems: [
    {
      term: 'Income',
      definition: 'Any money coming in to you, such as salary, allowance, freelance pay, or gifts.',
      example: 'Receiving your monthly pay or pocket money.',
    },
    {
      term: 'Expense',
      definition: 'Any money going out when you buy something or pay a bill.',
      example: 'Paying for food, mobile recharge, bus tickets, or rent.',
    },
    {
      term: 'Available Balance',
      definition: 'What you have left after subtracting all expenses from your income.',
      example: 'If you earned 10,000 and spent 6,500, your balance is 3,500.',
    },
    {
      term: 'Budget',
      definition: 'A simple plan you set before spending so you do not run out of money early.',
      example: 'Deciding to keep monthly food and outings under a fixed limit.',
    },
    {
      term: 'Needs vs. Wants',
      definition: 'Needs are essentials you cannot easily skip. Wants are comforts you can pause if money is tight.',
      example: 'Groceries are a need; ordering takeout twice a day is a want.',
    },
    {
      term: 'Emergency Fund',
      definition: 'Savings kept strictly for surprises like medical bills, repairs, or sudden gaps in income.',
      example: 'Starting with a goal of saving one month of basic expenses.',
    },
    {
      term: 'Savings Rate',
      definition: 'The percentage of your income you manage to keep instead of spending.',
      example: 'Saving 20% of what you earn is a healthy starting target.',
    },
  ],

  checklistTitle: 'Simple First-Week Checklist',
  checklistSubtitle: 'Small habits that make money feel calm and predictable.',
  checklistProgress: (done, total) => `${done} of ${total} completed`,
  checklistItems: [
    {
      id: 'log-income',
      title: 'Record one income source',
      detail: 'Add your salary, allowance, or latest payment so your balance starts accurately.',
    },
    {
      id: 'log-three-expenses',
      title: 'Track three everyday expenses',
      detail: 'Small daily purchases add up faster than people expect.',
    },
    {
      id: 'check-top-category',
      title: 'Spot your top spending category',
      detail: 'Open Overview and glance at Spending by Category to see where most money goes.',
    },
    {
      id: 'try-503020',
      title: 'Sketch your 50 / 30 / 20 split',
      detail: 'Use the calculator above to see comfortable targets for needs, wants, and savings.',
    },
    {
      id: 'save-something',
      title: 'Set aside a small emergency cushion',
      detail: 'Even a tiny amount moved into savings builds the habit.',
    },
  ],
};

const hi: GuideTranslations = {
  ...en,
  navGuide: 'शुरुआती गाइड',
  navGuideMobile: 'गाइड',
  guideTitle: 'शुरुआती वित्त गाइड',
  guideSubtitle: 'आसान भाषा में पैसे की समझ बढ़ाने के लिए उपयोगी टूल।',

  tourStepCounter: (current, total) => `चरण ${current} / ${total}`,
  tourSkip: 'टूर छोड़ें',
  tourBack: 'पीछे',
  tourNext: 'आगे',
  tourFinish: 'Vaulta शुरू करें',
  tourFirstTimeNote: 'यह केवल आपकी पहली विज़िट पर दिखाया जाता है।',
  tourSteps: [
    {
      target: 'welcome',
      title: 'Vaulta में आपका स्वागत है',
      body: 'पैसे का हिसाब रखना पहली बार कर रहे हैं? यह बहुत आसान है: जो आए उसे लिखें, जो खर्च हो उसे लिखें और बाकी बचा पैसा तुरंत देखें।',
      example: 'यह गाइड आपको केवल एक बार पूरे पेज के बारे में बताएगा। पूरा करने या छोड़ने पर दोबारा नहीं दिखेगा।',
    },
    {
      target: 'summary',
      title: 'आपके 3 मुख्य आंकड़े',
      body: 'कुल आय यानी आपके पास आया पैसा। कुल खर्च यानी आपने जो खर्च किया। उपलब्ध शेष यानी जो बचा है।',
      example: 'सूत्र: कुल आय − कुल खर्च = उपलब्ध शेष।',
    },
    {
      target: 'add-form',
      title: 'अपनी पहली एंट्री जोड़ें',
      body: 'जब भी पैसा मिले या खर्च हो, खर्च या आय चुनें, नाम लिखें, राशि दर्ज करें, श्रेणी चुनें और जोड़ें बटन दबाएं।',
    },
    {
      target: 'smart-tip',
      title: 'स्मार्ट मनी टिप',
      body: 'Vaulta आपकी आय और खर्च का अनुपात देखकर आसान भाषा में सलाह देता है ताकि खर्च बढ़ता हुआ समय पर पता चले।',
    },
    {
      target: 'breakdown',
      title: 'पैसा कहाँ खर्च हो रहा है',
      body: 'यहाँ खर्च श्रेणी (भोजन, खरीदारी, यात्रा, शिक्षा) के अनुसार दिखता है जिससे सबसे बड़ा खर्च तुरंत समझ आता है।',
    },
    {
      target: 'transactions',
      title: 'इतिहास और शुरुआती गाइड',
      body: 'सभी एंट्री यहाँ दिखती हैं। आप खोज सकते हैं, फ़िल्टर कर सकते हैं या CSV डाउनलोड कर सकते हैं। आसान वित्तीय जानकारी के लिए मेन्यू से शुरुआती गाइड खोलें।',
    },
  ],

  plannerTitle: 'आसान 50 / 30 / 20 बजट प्लानर',
  plannerSubtitle: 'अपनी मासिक आय को तीन आसान हिस्सों में बाँटने का सबसे सरल नियम।',
  monthlyIncomeLabel: (symbol) => `मासिक आय (${symbol})`,
  useRecordedIncome: (amount) => `दर्ज आय उपयोग करें (${amount})`,
  needsTitle: '50% ज़रूरतें',
  needsDesc: 'किराया, राशन, बिल, यात्रा और पढ़ाई जैसे ज़रूरी खर्च।',
  wantsTitle: '30% इच्छाएं',
  wantsDesc: 'बाहर खाना, खरीदारी, शौक और घूमना।',
  savingsTitle: '20% बचत',
  savingsDesc: 'आपात स्थिति और भविष्य के लक्ष्यों के लिए रखा गया पैसा।',
  yourCurrentSpending: (amount, pct) =>
    `अब तक Vaulta में आपका दर्ज खर्च ${amount} है (इस मासिक आय का ${pct}%)।`,
  plannerEmptyHint: 'ऊपर अपनी मासिक आय लिखें और तीनों हिस्सों की राशि देखें।',

  glossaryTitle: 'आसान शब्दों में वित्त शब्दावली',
  glossarySubtitle: 'बिना मुश्किल बैंकिंग शब्दों के सरल अर्थ।',
  checklistTitle: 'पहले सप्ताह की आसान चेकलिस्ट',
  checklistSubtitle: 'छोटी आदतें जो पैसों का हिसाब आसान बनाती हैं।',
  checklistProgress: (done, total) => `${total} में से ${done} पूरे हुए`,
};

const ta: GuideTranslations = {
  ...en,
  navGuide: 'வழிகாட்டி',
  navGuideMobile: 'வழிகாட்டி',
  guideTitle: 'ஆரம்ப நிதி வழிகாட்டி',
  guideSubtitle: 'பணத்தை எளிதாகப் புரிந்துகொள்ள உதவும் கருவிகள்.',
  tourStepCounter: (current, total) => `படி ${current} / ${total}`,
  tourSkip: 'தவிர்',
  tourBack: 'பின்',
  tourNext: 'அடுத்து',
  tourFinish: 'Vaulta-ஐ தொடங்கு',
  tourFirstTimeNote: 'உங்கள் முதல் வருகையில் மட்டுமே இது காட்டப்படும்.',
  plannerTitle: 'எளிய 50 / 30 / 20 பட்ஜெட் திட்டம்',
  plannerSubtitle: 'உங்கள் மாத வருமானத்தை மூன்று எளிய பகுதிகளாகப் பிரிக்கவும்.',
  needsTitle: '50% தேவைகள்',
  wantsTitle: '30% விருப்பங்கள்',
  savingsTitle: '20% சேமிப்பு',
  glossaryTitle: 'எளிய நிதி சொற்கள்',
  checklistTitle: 'முதல் வார சரிபார்ப்புப் பட்டியல்',
  checklistProgress: (done, total) => `${total} இல் ${done} முடிந்தது`,
};

const ml: GuideTranslations = {
  ...en,
  navGuide: 'തുടക്ക ഗൈഡ്',
  navGuideMobile: 'ഗൈഡ്',
  guideTitle: 'തുടക്കക്കാർക്കുള്ള ധനകാര്യ ഗൈഡ്',
  guideSubtitle: 'പണകാര്യങ്ങൾ ലളിതമായി മനസ്സിലാക്കാൻ സഹായിക്കുന്ന ടൂൾ.',
  tourStepCounter: (current, total) => `ഘട്ടം ${current} / ${total}`,
  tourSkip: 'ഒഴിവാക്കുക',
  tourBack: 'പിന്നിലേക്ക്',
  tourNext: 'അടുത്തത്',
  tourFinish: 'Vaulta ആരംഭിക്കുക',
  tourFirstTimeNote: 'ആദ്യ തവണ വരുമ്പോൾ മാത്രം കാണിക്കുന്നത്.',
  plannerTitle: 'ലളിതമായ 50 / 30 / 20 ബജറ്റ് പ്ലാനർ',
  needsTitle: '50% ആവശ്യങ്ങൾ',
  wantsTitle: '30% ആഗ്രഹങ്ങൾ',
  savingsTitle: '20% സമ്പാദ്യം',
  glossaryTitle: 'സാമ്പത്തിക പദങ്ങൾ ലളിതമായി',
  checklistTitle: 'ആദ്യ ആഴ്ച ചെക്ക്‌ലിസ്റ്റ്',
  checklistProgress: (done, total) => `${total}-ൽ ${done} പൂർത്തിയായി`,
};

const te: GuideTranslations = {
  ...en,
  navGuide: 'గైడ్',
  navGuideMobile: 'గైడ్',
  guideTitle: 'ప్రారంభ ఆర్థిక గైడ్',
  guideSubtitle: 'డబ్బును సులభంగా అర్థం చేసుకోవడానికి ఉపయోగపడే టూల్.',
  tourStepCounter: (current, total) => `దశ ${current} / ${total}`,
  tourSkip: 'దాటవేయి',
  tourBack: 'వెనుకకు',
  tourNext: 'తర్వాత',
  tourFinish: 'Vaulta ప్రారంభించండి',
  tourFirstTimeNote: 'మొదటిసారి వచ్చినప్పుడు మాత్రమే కనిపిస్తుంది.',
  plannerTitle: 'సులభమైన 50 / 30 / 20 బడ్జెట్ ప్లానర్',
  needsTitle: '50% అవసరాలు',
  wantsTitle: '30% కోరికలు',
  savingsTitle: '20% పొదుపు',
  glossaryTitle: 'సులభమైన ఆర్థిక పదాలు',
  checklistTitle: 'మొదటి వారం చెక్‌లిస్ట్',
  checklistProgress: (done, total) => `${total} లో ${done} పూర్తయ్యాయి`,
};

const es: GuideTranslations = {
  ...en,
  navGuide: 'Guía básica',
  navGuideMobile: 'Guía',
  guideTitle: 'Guía Financiera para Principiantes',
  guideSubtitle: 'Herramientas claras y sin tecnicismos para entender tu dinero.',
  tourStepCounter: (current, total) => `Paso ${current} de ${total}`,
  tourSkip: 'Omitir',
  tourBack: 'Atrás',
  tourNext: 'Siguiente',
  tourFinish: 'Empezar con Vaulta',
  tourFirstTimeNote: 'Solo se muestra la primera vez que entras.',
  tourSteps: [
    {
      target: 'welcome',
      title: 'Bienvenido a Vaulta',
      body: '¿Es tu primera vez controlando tus finanzas? Vaulta lo hace fácil: registra lo que entra, lo que sale y mira siempre cuánto te queda.',
      example: 'Este recorrido rápido aparece solo una vez. Al terminarlo u omitirlo, no volverá a salir.',
    },
    {
      target: 'summary',
      title: 'Tus 3 números clave',
      body: 'Ingresos Totales es el dinero que entra. Gastos Totales es lo que gastas. Saldo Disponible es lo que te queda.',
      example: 'Fórmula: Ingresos − Gastos = Saldo.',
    },
    {
      target: 'add-form',
      title: 'Registra tu primer movimiento',
      body: 'Elige Gasto o Ingreso, escribe un nombre corto, añade el importe, elige una categoría y pulsa Añadir.',
    },
    {
      target: 'smart-tip',
      title: 'Consejo Inteligente',
      body: 'Vaulta compara tus ingresos y gastos y te avisa con consejos simples si estás gastando demasiado.',
    },
    {
      target: 'breakdown',
      title: 'Descubre en qué se va tu dinero',
      body: 'Este gráfico agrupa tus gastos por categoría para que detectes fácilmente tus mayores gastos.',
    },
    {
      target: 'transactions',
      title: 'Tu historial y Guía básica',
      body: 'Aquí verás todos tus registros para buscar, filtrar o exportar CSV. Cuando necesites ayuda sencilla, abre Guía básica en el menú.',
    },
  ],
  plannerTitle: 'Planificador 50 / 30 / 20',
  plannerSubtitle: 'Una regla simple para dividir tus ingresos mensuales en tres partes.',
  monthlyIncomeLabel: (symbol) => `Ingreso mensual (${symbol})`,
  useRecordedIncome: (amount) => `Usar ingreso registrado (${amount})`,
  needsTitle: '50% Necesidades',
  wantsTitle: '30% Deseos',
  savingsTitle: '20% Ahorro',
  glossaryTitle: 'Términos financieros en lenguaje claro',
  checklistTitle: 'Lista de la primera semana',
  checklistProgress: (done, total) => `${done} de ${total} completados`,
};

const fr: GuideTranslations = {
  ...en,
  navGuide: 'Guide débutant',
  navGuideMobile: 'Guide',
  guideTitle: 'Guide Budget Débutant',
  guideSubtitle: 'Des outils simples pour comprendre votre argent sans jargon.',
  tourStepCounter: (current, total) => `Étape ${current} sur ${total}`,
  tourSkip: 'Passer',
  tourBack: 'Retour',
  tourNext: 'Suivant',
  tourFinish: 'Commencer avec Vaulta',
  tourFirstTimeNote: 'Affiché uniquement lors de votre première visite.',
  plannerTitle: 'Budget simple 50 / 30 / 20',
  plannerSubtitle: 'Une règle pratique pour répartir votre revenu mensuel.',
  monthlyIncomeLabel: (symbol) => `Revenu mensuel (${symbol})`,
  useRecordedIncome: (amount) => `Utiliser le revenu enregistré (${amount})`,
  needsTitle: '50% Besoins',
  wantsTitle: '30% Envies',
  savingsTitle: '20% Épargne',
  glossaryTitle: 'Termes financiers expliqués simplement',
  checklistTitle: 'Liste de la première semaine',
  checklistProgress: (done, total) => `${done} sur ${total} complétés`,
};

const ar: GuideTranslations = {
  ...en,
  navGuide: 'دليل المبتدئين',
  navGuideMobile: 'الدليل',
  guideTitle: 'دليل المبتدئين لإدارة المال',
  guideSubtitle: 'أدوات واضحة وبسيطة لمساعدتك على فهم أموالك بسهولة.',
  tourStepCounter: (current, total) => `الخطوة ${current} من ${total}`,
  tourSkip: 'تخطي',
  tourBack: 'رجوع',
  tourNext: 'التالي',
  tourFinish: 'ابدأ استخدام Vaulta',
  tourFirstTimeNote: 'يظهر في زيارتك الأولى فقط.',
  plannerTitle: 'مخطط الميزانية 50 / 30 / 20',
  plannerSubtitle: 'قاعدة بسيطة لتقسيم دخلك الشهري إلى ثلاثة أقسام واضحة.',
  monthlyIncomeLabel: (symbol) => `الدخل الشهري (${symbol})`,
  useRecordedIncome: (amount) => `استخدم الدخل المسجل (${amount})`,
  needsTitle: '50% الاحتياجات',
  wantsTitle: '30% الرغبات',
  savingsTitle: '20% الادخار',
  glossaryTitle: 'مصطلحات مالية بلغة بسيطة',
  checklistTitle: 'قائمة الأسبوع الأول',
  checklistProgress: (done, total) => `تم إنجاز ${done} من ${total}`,
};

export const GUIDE_TRANSLATIONS: Record<LanguageCode, GuideTranslations> = {
  en,
  hi,
  ta,
  ml,
  te,
  es,
  fr,
  ar,
};
