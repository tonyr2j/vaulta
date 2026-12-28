import type { LanguageCode } from './i18n';

export interface LoginQuote {
  text: string;
  author: string;
}

export const LOGIN_QUOTES: LoginQuote[] = [
  {
    text: 'Do not save what is left after spending, but spend what is left after saving.',
    author: 'Warren Buffett',
  },
  {
    text: 'Beware of little expenses; a small leak will sink a great ship.',
    author: 'Benjamin Franklin',
  },
  {
    text: 'Wealth consists not in having great possessions, but in having few wants.',
    author: 'Epictetus',
  },
  {
    text: 'A budget is telling your money where to go instead of wondering where it went.',
    author: 'Dave Ramsey',
  },
  {
    text: 'The goal isn’t more money. The goal is living life on your terms.',
    author: 'Chris Brogan',
  },
  {
    text: 'An investment in knowledge pays the best interest.',
    author: 'Benjamin Franklin',
  },
  {
    text: 'It is not the man who has too little, but the man who craves more, that is poor.',
    author: 'Seneca',
  },
  {
    text: 'Financial peace isn’t the acquisition of stuff. It’s learning to live on less than you make.',
    author: 'Dave Ramsey',
  },
  {
    text: 'Small daily improvements over time lead to stunning results.',
    author: 'Robin Sharma',
  },
  {
    text: 'Richness is not about what you earn, it is about what you keep.',
    author: 'Robert Kiyosaki',
  },
  {
    text: 'The future depends on what you do today.',
    author: 'Mahatma Gandhi',
  },
  {
    text: 'Money is a terrible master but an excellent servant.',
    author: 'P. T. Barnum',
  },
  {
    text: 'Spend money on experiences and peace of mind, not just impressions.',
    author: 'Morgan Housel',
  },
  {
    text: 'Good habits formed at youth make all the difference.',
    author: 'Aristotle',
  },
  {
    text: 'Control your money today so your money can support your dreams tomorrow.',
    author: 'Vaulta Wisdom',
  },
  {
    text: 'He who buys what he does not need, steals from himself.',
    author: 'Swedish Proverb',
  },
  {
    text: 'Discipline is choosing between what you want now and what you want most.',
    author: 'Abraham Lincoln',
  },
  {
    text: 'Happiness is not in the mere possession of money; it lies in the joy of achievement.',
    author: 'Franklin D. Roosevelt',
  },
  {
    text: 'Never spend your money before you have earned it.',
    author: 'Thomas Jefferson',
  },
  {
    text: 'The secret to getting ahead is getting started.',
    author: 'Mark Twain',
  },
  {
    text: 'A wise person should have money in their head, but not in their heart.',
    author: 'Jonathan Swift',
  },
  {
    text: 'Every rupee saved today is a quiet promise to your future self.',
    author: 'Vaulta Wisdom',
  },
  {
    text: 'Simplicity is about subtracting the obvious and adding the meaningful.',
    author: 'John Maeda',
  },
  {
    text: 'Patience and consistency turn modest savings into lasting security.',
    author: 'Vaulta Wisdom',
  },
];

const LAST_QUOTE_KEY = 'vaulta_last_quote_idx_v1';

/**
 * Picks a fresh quote for each login, rotating past the previous quote for this user
 * so consecutive logins always greet the user with a different quote.
 */
export function pickLoginQuote(userId: string): LoginQuote {
  let prevIdx = -1;
  let storedMap: Record<string, number> = {};
  try {
    const raw = window.localStorage.getItem(LAST_QUOTE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        storedMap = parsed as Record<string, number>;
        if (typeof storedMap[userId] === 'number') {
          prevIdx = storedMap[userId];
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }

  let nextIdx = Math.floor(Math.random() * LOGIN_QUOTES.length);
  if (LOGIN_QUOTES.length > 1 && nextIdx === prevIdx) {
    nextIdx = (nextIdx + 1 + Math.floor(Math.random() * (LOGIN_QUOTES.length - 1))) % LOGIN_QUOTES.length;
  }

  try {
    storedMap[userId] = nextIdx;
    window.localStorage.setItem(LAST_QUOTE_KEY, JSON.stringify(storedMap));
  } catch {
    // Ignore storage write errors
  }

  return LOGIN_QUOTES[nextIdx];
}

export interface GreetingCopy {
  morning: (name: string) => string;
  afternoon: (name: string) => string;
  evening: (name: string) => string;
  kicker: string;
  continueButton: string;
  closeLabel: string;
}

const en: GreetingCopy = {
  morning: (name) => `Good morning, ${name}`,
  afternoon: (name) => `Good afternoon, ${name}`,
  evening: (name) => `Good evening, ${name}`,
  kicker: 'Thought for this login',
  continueButton: 'Continue to Dashboard',
  closeLabel: 'Close greeting',
};

const hi: GreetingCopy = {
  morning: (name) => `सुप्रभात, ${name}`,
  afternoon: (name) => `नमस्ते, ${name}`,
  evening: (name) => `शुभ संध्या, ${name}`,
  kicker: 'आज का विचार',
  continueButton: 'डैशबोर्ड पर जाएं',
  closeLabel: 'बंद करें',
};

const es: GreetingCopy = {
  morning: (name) => `Buenos días, ${name}`,
  afternoon: (name) => `Buenas tardes, ${name}`,
  evening: (name) => `Buenas noches, ${name}`,
  kicker: 'Frase de bienvenida',
  continueButton: 'Ir al panel',
  closeLabel: 'Cerrar saludo',
};

export const GREETING_COPY: Record<LanguageCode, GreetingCopy> = {
  en,
  hi,
  ta: en,
  ml: en,
  te: en,
  es,
  fr: en,
  ar: en,
};

export function getTimeGreeting(name: string, copy: GreetingCopy): string {
  const hour = new Date().getHours();
  if (hour < 12) return copy.morning(name);
  if (hour < 17) return copy.afternoon(name);
  return copy.evening(name);
}
