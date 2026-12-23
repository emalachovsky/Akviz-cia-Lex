import type { ContractData, EscrowCalculation } from '../types/contract';

export const DEFAULT_CONTRACT_DATA: ContractData = {
  contractNumber: 'OS-2026/014',
  placeOfSigning: 'Bratislava',
  dateOfSigning: '22. 12. 2026',
  client: {
    name: '[Obchodné meno / Meno a priezvisko Objednávateľa]',
    seat: '[Ulica a číslo, PSČ Obec, Slovenská republika]',
    ico: '[IČO Objednávateľa]',
    dic: '[DIČ]',
    icdph: '[IČ DPH, ak je pridelené]',
    register: '[Okresný súd / Obchodný register, odd.: Sro, vl. č.: XXXX]',
    representative: '[Meno a priezvisko, konateľ / štatutárny orgán]',
    email: 'objednavatel@domena.sk',
    phone: '+421 9XX XXX XXX',
    iban: 'SK00 0000 0000 0000 0000 0000',
    bank: '[Názov banky Objednávateľa]',
  },
  provider: {
    name: '[Obchodné meno Poskytovateľa — Akvizičný manažér]',
    seat: '[Ulica a číslo, PSČ Obec, Slovenská republika]',
    ico: '[IČO Poskytovateľa]',
    dic: '[DIČ]',
    icdph: '[IČ DPH / neplatiteľ DPH]',
    register: '[Obchodný register / Živnostenský register SR, č. ž. r.: XXXX]',
    representative: '[Meno a priezvisko, konateľ / podnikateľ]',
    email: 'akvizicia@poskytovatel.sk',
    phone: '+421 9XX XXX XXX',
    iban: 'SK00 0000 0000 0000 0000 0000',
    bank: '[Názov banky Poskytovateľa]',
  },
  transactionSubject:
    '[Presná identifikácia predmetu predaja — napr. 100 % obchodný podiel v spoločnosti XY, s.r.o., IČO: …, resp. súbor priemyselných nehnuteľností / obchodného majetku zapísaného na LV č. …, k. ú. …]',
  transactionCategory: 'obchodny_podiel',
  pricingMode: 'deferred_recommendation',
  priceRecommendationNoticeDays: 5,
  clientBasePrice: 300000,
  offeredPurchasePrice: 345000,
  vatRegime: 'gross_included',
  vatRate: 23,
  currency: 'EUR',
  protectionMonths: 36,
  nonCompeteMonths: 24,
  priorContactProofDays: 3,
  penaltyPercent: 15,
  penaltyMinEUR: 50000,
  circumventionFeeMultiplier: 2,
  nonCompetePenaltyEUR: 30000,
  escrowReleaseDays: 5,
  notaryName: '[JUDr. Meno a priezvisko, notár]',
  notaryOfficeAddress: '[Ulica a číslo, PSČ Mesto — Notársky úrad]',
  notaryFeePaidBy: 'buyer',
  notificationEmailClient: 'objednavatel@domena.sk',
  notificationEmailProvider: 'akvizicia@poskytovatel.sk',
  contractTermMonths: 12,
  disputeForum: 'courts',
  arbitrationCourtName: 'Rozhodcovský súd Slovenskej advokátskej komory',
  includePriceFloorProtection: true,
  includeNonSolicitation: true,
  includeStrictNonCompete: true,
  includeExekucnyTitulNote: true,
  includeCoProviderOption: true,
  coProviderName: '[Obchodné meno ďalšej s.r.o. — 2. Poskytovateľ]',
  coProviderIco: '[IČO ďalšej s.r.o.]',
  coProviderIban: 'SK00 0000 0000 0000 0000 0000',
  coProviderSharePercent: 30,
  sampleBuyerName: '[Obchodné meno / Meno potenciálneho kupujúceho]',
  sampleBuyerIco: '[IČO / dátum narodenia]',
  sampleBuyerContactPerson: '[Meno kontaktnej osoby / konateľa]',
  sampleBuyerEmail: 'kupujuci@spolocnost.sk',
  sampleBuyerPhone: '+421 9XX XXX XXX',
  sampleBuyerOfferPrice: 345000,
  sampleRegistrationDate: '22. 12. 2026',
  sampleRegistrationId: 'REG-2026-001',
  clauseOverrides: {},
  subitemOverrides: {},
  deletedClauses: [],
};

export const TRANSACTION_CATEGORY_LABELS: Record<
  ContractData['transactionCategory'],
  string
> = {
  obchodny_podiel: 'Obchodný podiel / akcie (M&A transakcia)',
  nehnutelnost: 'Nehnuteľnosť / investičný objekt',
  podnik: 'Podnik alebo časť podniku',
  ine_aktivo: 'Iné obchodné aktívum / technológia',
};

export function formatEUR(value: number, showDecimals = true): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('sk-SK', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
}

/**
 * Estimates Slovak statutory notary fee for cash custody (notárska úschova)
 * based on Vyhláška MS SR č. 31/1993 Z. z. o odmenách a náhradách notárov
 * (orientačný výpočet podľa tarifnej hodnoty úschovy).
 */
export function estimateNotaryCustodyFee(amount: number): number {
  const a = Math.max(0, amount);
  if (a <= 0) return 0;
  if (a <= 3319.39) return 23.24;
  if (a <= 16596.96) return 49.79;
  if (a <= 33193.92) return 82.98;
  if (a <= 99581.76) return 165.97;
  if (a <= 331939.19) return 331.94;
  return Math.min(331.94 + Math.ceil((a - 331939.19) / 100000) * 66.39, 1327.76);
}

export function calculateEscrow(data: ContractData): EscrowCalculation {
  const clientBasePrice = Math.max(0, Number(data.clientBasePrice) || 0);
  const offeredPurchasePrice = Math.max(0, Number(data.offeredPurchasePrice) || 0);
  const grossSpread = offeredPurchasePrice - clientBasePrice;
  const isValidSpread = grossSpread > 0;
  const vatRate = Math.max(0, Number(data.vatRate) || 23);

  let providerNetRevenue = 0;
  let providerVatAmount = 0;
  let providerTotalInvoice = 0;
  let buyerTotalPayment = offeredPurchasePrice;
  let clientNetReceipt = clientBasePrice;

  if (grossSpread > 0) {
    if (data.vatRegime === 'non_payer') {
      providerNetRevenue = grossSpread;
      providerVatAmount = 0;
      providerTotalInvoice = grossSpread;
      buyerTotalPayment = offeredPurchasePrice;
    } else if (data.vatRegime === 'gross_included') {
      providerTotalInvoice = grossSpread;
      providerNetRevenue = grossSpread / (1 + vatRate / 100);
      providerVatAmount = providerTotalInvoice - providerNetRevenue;
      buyerTotalPayment = offeredPurchasePrice;
    } else {
      // net_plus_vat: spread is netto, VAT added on top
      providerNetRevenue = grossSpread;
      providerVatAmount = grossSpread * (vatRate / 100);
      providerTotalInvoice = grossSpread + providerVatAmount;
      buyerTotalPayment = clientBasePrice + providerTotalInvoice;
    }
  }

  const marginPercentOfBase =
    clientBasePrice > 0 ? (Math.max(0, grossSpread) / clientBasePrice) * 100 : 0;
  const marginPercentOfPurchase =
    offeredPurchasePrice > 0
      ? (Math.max(0, grossSpread) / offeredPurchasePrice) * 100
      : 0;

  const penaltyByPercent =
    (offeredPurchasePrice * (Number(data.penaltyPercent) || 0)) / 100;
  const penaltyByMultiplier =
    Math.max(0, grossSpread) * (Number(data.circumventionFeeMultiplier) || 0);
  const penaltyAmount = Math.max(
    penaltyByPercent,
    penaltyByMultiplier,
    Number(data.penaltyMinEUR) || 0
  );

  const coProviderSharePercent = data.includeCoProviderOption
    ? Math.min(95, Math.max(0, Number(data.coProviderSharePercent) || 0))
    : 0;
  const primaryProviderSharePercent = 100 - coProviderSharePercent;
  const coProviderShareAmount = (providerTotalInvoice * coProviderSharePercent) / 100;
  const primaryProviderShareAmount = providerTotalInvoice - coProviderShareAmount;

  const estimatedNotaryCustodyFee = estimateNotaryCustodyFee(buyerTotalPayment);
  const estimatedNotaryCustodyFeeWithVat =
    estimatedNotaryCustodyFee * (1 + vatRate / 100);

  return {
    clientBasePrice,
    offeredPurchasePrice,
    grossSpread,
    isValidSpread,
    vatRate,
    vatRegime: data.vatRegime,
    providerNetRevenue,
    providerVatAmount,
    providerTotalInvoice,
    buyerTotalPayment,
    clientNetReceipt,
    marginPercentOfBase,
    marginPercentOfPurchase,
    penaltyAmount,
    penaltyByPercent,
    penaltyByMultiplier,
    primaryProviderSharePercent,
    primaryProviderShareAmount,
    coProviderShareAmount,
    estimatedNotaryCustodyFee,
    estimatedNotaryCustodyFeeWithVat,
  };
}

export function getPricingModeLabel(mode: ContractData['pricingMode']): string {
  switch (mode) {
    case 'deferred_recommendation':
      return 'Kúpnu cenu odporučí Poskytovateľ až pred uzatvorením Kúpnej zmluvy';
    case 'fixed_known':
      return 'Predbežná Kúpna cena známa už pri podpise Zmluvy';
  }
}

export function getVatRegimeLabel(regime: ContractData['vatRegime'], vatRate = 23): string {
  switch (regime) {
    case 'non_payer':
      return 'Neplatiteľ DPH (konečná suma bez DPH)';
    case 'gross_included':
      return `Platiteľ DPH — rozdiel je brutto (vrátane ${vatRate} % DPH)`;
    case 'net_plus_vat':
      return `Platiteľ DPH — rozdiel je netto (+ ${vatRate} % DPH naviac)`;
  }
}

export function getNotaryFeePayerLabel(payer: ContractData['notaryFeePaidBy']): string {
  switch (payer) {
    case 'buyer':
      return 'Kupujúci';
    case 'client':
      return 'Objednávateľ';
    case 'shared':
      return 'Objednávateľ a Poskytovateľ rovným dielom (50 / 50), ak sa s Kupujúcim nedohodnú inak';
  }
}
