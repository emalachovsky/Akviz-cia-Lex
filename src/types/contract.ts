export type ActiveView = 'koncept' | 'zmluva' | 'prilohy' | 'kalkulacka';

export type PricingMode = 'fixed_known' | 'deferred_recommendation';

export type VatRegime = 'non_payer' | 'gross_included' | 'net_plus_vat';

export type DisputeForum = 'courts' | 'arbitration';

export interface PartyInfo {
  name: string;
  seat: string;
  ico: string;
  dic: string;
  icdph: string;
  register: string;
  representative: string;
  email: string;
  phone: string;
  iban: string;
  bank: string;
}

export interface ContractData {
  contractNumber: string;
  placeOfSigning: string;
  dateOfSigning: string;
  client: PartyInfo;
  provider: PartyInfo;
  transactionSubject: string;
  transactionCategory: 'obchodny_podiel' | 'nehnutelnost' | 'podnik' | 'ine_aktivo';
  pricingMode: PricingMode;
  priceRecommendationNoticeDays: number;
  clientBasePrice: number;
  offeredPurchasePrice: number;
  vatRegime: VatRegime;
  vatRate: number;
  currency: 'EUR';
  protectionMonths: number;
  nonCompeteMonths: number;
  priorContactProofDays: number;
  penaltyPercent: number;
  penaltyMinEUR: number;
  circumventionFeeMultiplier: number;
  nonCompetePenaltyEUR: number;
  escrowReleaseDays: number;
  notaryName: string;
  notaryOfficeAddress: string;
  notaryFeePaidBy: 'buyer' | 'client' | 'shared';
  notificationEmailClient: string;
  notificationEmailProvider: string;
  contractTermMonths: number;
  disputeForum: DisputeForum;
  arbitrationCourtName: string;
  includePriceFloorProtection: boolean;
  includeNonSolicitation: boolean;
  includeStrictNonCompete: boolean;
  includeExekucnyTitulNote: boolean;
  includeCoProviderOption: boolean;
  coProviderName: string;
  coProviderIco: string;
  coProviderIban: string;
  coProviderSharePercent: number;
  // Buyer registration Annex 2 fields
  sampleBuyerName: string;
  sampleBuyerIco: string;
  sampleBuyerContactPerson: string;
  sampleBuyerEmail: string;
  sampleBuyerPhone: string;
  sampleBuyerOfferPrice: number;
  sampleRegistrationDate: string;
  sampleRegistrationId: string;
  clauseOverrides: Record<string, string>;
  subitemOverrides: Record<string, string>;
  deletedClauses: string[];
}

export interface EscrowCalculation {
  clientBasePrice: number;
  offeredPurchasePrice: number;
  grossSpread: number;
  isValidSpread: boolean;
  vatRate: number;
  vatRegime: VatRegime;
  providerNetRevenue: number;
  providerVatAmount: number;
  providerTotalInvoice: number;
  buyerTotalPayment: number;
  clientNetReceipt: number;
  marginPercentOfBase: number;
  marginPercentOfPurchase: number;
  penaltyAmount: number;
  penaltyByPercent: number;
  penaltyByMultiplier: number;
  primaryProviderSharePercent: number;
  primaryProviderShareAmount: number;
  coProviderShareAmount: number;
  estimatedNotaryCustodyFee: number;
  estimatedNotaryCustodyFeeWithVat: number;
}
