export interface BankCatalogItem {
  id: string;
  name: string;
  shortName: string;
  logoUrl: string;
  countries: string[]; // ISO-2 codes, or ['GLOBAL']
}

export const BANK_CATALOG: BankCatalogItem[] = [
  // --- India ---
  {
    id: 'sbi',
    name: 'State Bank of India',
    shortName: 'SBI',
    logoUrl: '/banks/sbi.svg',
    countries: ['IN'],
  },
  {
    id: 'hdfc',
    name: 'HDFC Bank',
    shortName: 'HDFC Bank',
    logoUrl: '/banks/hdfc.svg',
    countries: ['IN'],
  },
  {
    id: 'icici',
    name: 'ICICI Bank',
    shortName: 'ICICI Bank',
    logoUrl: '/banks/icici.svg',
    countries: ['IN'],
  },
  {
    id: 'axis',
    name: 'Axis Bank',
    shortName: 'Axis Bank',
    logoUrl: '/banks/axis.svg',
    countries: ['IN'],
  },
  {
    id: 'kotak',
    name: 'Kotak Mahindra Bank',
    shortName: 'Kotak Bank',
    logoUrl: '/banks/kotak.svg',
    countries: ['IN'],
  },
  {
    id: 'pnb',
    name: 'Punjab National Bank',
    shortName: 'PNB',
    logoUrl: '/banks/pnb.svg',
    countries: ['IN'],
  },
  {
    id: 'bob',
    name: 'Bank of Baroda',
    shortName: 'Bank of Baroda',
    logoUrl: '/banks/bob.svg',
    countries: ['IN'],
  },
  {
    id: 'canara',
    name: 'Canara Bank',
    shortName: 'Canara Bank',
    logoUrl: '/banks/canara.svg',
    countries: ['IN'],
  },
  {
    id: 'union',
    name: 'Union Bank of India',
    shortName: 'Union Bank',
    logoUrl: '/banks/union.svg',
    countries: ['IN'],
  },
  {
    id: 'indusind',
    name: 'IndusInd Bank',
    shortName: 'IndusInd',
    logoUrl: '/banks/indusind.svg',
    countries: ['IN'],
  },
  {
    id: 'idfc',
    name: 'IDFC FIRST Bank',
    shortName: 'IDFC FIRST',
    logoUrl: '/banks/idfc.jpg',
    countries: ['IN'],
  },
  {
    id: 'federal',
    name: 'Federal Bank',
    shortName: 'Federal Bank',
    logoUrl: '/banks/federal.svg',
    countries: ['IN'],
  },
  {
    id: 'yesbank',
    name: 'YES Bank',
    shortName: 'YES Bank',
    logoUrl: '/banks/yesbank.svg',
    countries: ['IN'],
  },
  {
    id: 'sib',
    name: 'South Indian Bank',
    shortName: 'South Indian',
    logoUrl: '/banks/sib.svg',
    countries: ['IN'],
  },
  {
    id: 'boi',
    name: 'Bank of India',
    shortName: 'Bank of India',
    logoUrl: '/banks/boi.png',
    countries: ['IN'],
  },
  {
    id: 'indianbank',
    name: 'Indian Bank',
    shortName: 'Indian Bank',
    logoUrl: '/banks/indianbank.png',
    countries: ['IN'],
  },

  // --- United States ---
  {
    id: 'chase',
    name: 'Chase Bank',
    shortName: 'Chase',
    logoUrl: '/banks/chase.svg',
    countries: ['US'],
  },
  {
    id: 'bofa',
    name: 'Bank of America',
    shortName: 'Bank of America',
    logoUrl: '/banks/bofa.svg',
    countries: ['US'],
  },
  {
    id: 'wellsfargo',
    name: 'Wells Fargo',
    shortName: 'Wells Fargo',
    logoUrl: '/banks/wellsfargo.svg',
    countries: ['US'],
  },
  {
    id: 'citi',
    name: 'Citibank',
    shortName: 'Citibank',
    logoUrl: '/banks/citi.svg',
    countries: ['US', 'IN', 'SG', 'AE', 'GB', 'GLOBAL'],
  },

  // --- United Kingdom ---
  {
    id: 'barclays',
    name: 'Barclays',
    shortName: 'Barclays',
    logoUrl: '/banks/barclays.svg',
    countries: ['GB', 'GLOBAL'],
  },
  {
    id: 'lloyds',
    name: 'Lloyds Bank',
    shortName: 'Lloyds',
    logoUrl: '/banks/lloyds.svg',
    countries: ['GB'],
  },
  {
    id: 'natwest',
    name: 'NatWest',
    shortName: 'NatWest',
    logoUrl: '/banks/natwest.svg',
    countries: ['GB'],
  },

  // --- Middle East / Asia / Global ---
  {
    id: 'hsbc',
    name: 'HSBC',
    shortName: 'HSBC',
    logoUrl: '/banks/hsbc.svg',
    countries: ['GB', 'AE', 'SG', 'IN', 'GLOBAL'],
  },
  {
    id: 'scb',
    name: 'Standard Chartered',
    shortName: 'Standard Chart.',
    logoUrl: '/banks/scb.svg',
    countries: ['SG', 'IN', 'AE', 'GB', 'GLOBAL'],
  },
  {
    id: 'enbd',
    name: 'Emirates NBD',
    shortName: 'Emirates NBD',
    logoUrl: '/banks/enbd.png',
    countries: ['AE', 'SA'],
  },
  {
    id: 'adcb',
    name: 'ADCB',
    shortName: 'ADCB',
    logoUrl: '/banks/adcb.svg',
    countries: ['AE'],
  },
  {
    id: 'dbs',
    name: 'DBS Bank',
    shortName: 'DBS Bank',
    logoUrl: '/banks/dbs.svg',
    countries: ['SG', 'IN', 'GLOBAL'],
  },
  {
    id: 'santander',
    name: 'Santander',
    shortName: 'Santander',
    logoUrl: '/banks/santander.svg',
    countries: ['ES', 'GB', 'US', 'GLOBAL'],
  },
  {
    id: 'deutsche',
    name: 'Deutsche Bank',
    shortName: 'Deutsche Bank',
    logoUrl: '/banks/deutsche.svg',
    countries: ['DE', 'GLOBAL'],
  },
  {
    id: 'revolut',
    name: 'Revolut',
    shortName: 'Revolut',
    logoUrl: '/banks/revolut.svg',
    countries: ['GB', 'US', 'DE', 'FR', 'ES', 'AU', 'SG', 'GLOBAL'],
  },
  {
    id: 'wise',
    name: 'Wise',
    shortName: 'Wise',
    logoUrl: '/banks/wise.svg',
    countries: ['GLOBAL'],
  },
];

export function getBanksForCountry(countryCode: string): {
  primary: BankCatalogItem[];
  others: BankCatalogItem[];
} {
  const code = countryCode.toUpperCase();
  const primary: BankCatalogItem[] = [];
  const others: BankCatalogItem[] = [];

  for (const bank of BANK_CATALOG) {
    if (bank.countries.includes(code)) {
      primary.push(bank);
    } else {
      others.push(bank);
    }
  }

  return { primary, others };
}

export function findBankMeta(
  bankId?: string,
  bankName?: string,
): BankCatalogItem | null {
  if (bankId) {
    const byId = BANK_CATALOG.find((b) => b.id === bankId);
    if (byId) return byId;
  }
  if (bankName) {
    const lower = bankName.trim().toLowerCase();
    const exact = BANK_CATALOG.find(
      (b) => b.name.toLowerCase() === lower || b.shortName.toLowerCase() === lower,
    );
    if (exact) return exact;
    const partial = BANK_CATALOG.find(
      (b) => lower.includes(b.shortName.toLowerCase()) || lower.includes(b.id),
    );
    if (partial) return partial;
  }
  return null;
}
