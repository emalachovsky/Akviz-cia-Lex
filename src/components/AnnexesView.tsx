import { useState } from 'react';
import type { ContractData, EscrowCalculation } from '../types/contract';
import {
  formatEUR,
  getNotaryFeePayerLabel,
  getPricingModeLabel,
  getVatRegimeLabel,
  TRANSACTION_CATEGORY_LABELS,
} from '../data/defaultContract';
import { Copy, Check } from 'lucide-react';

interface AnnexesViewProps {
  data: ContractData;
  calc: EscrowCalculation;
  onChange: (next: ContractData) => void;
  onNotify: (message: string) => void;
}

type AnnexTab = 'priloha1' | 'priloha2' | 'priloha3' | 'email';

export function AnnexesView({ data, calc, onChange, onNotify }: AnnexesViewProps) {
  const [activeTab, setActiveTab] = useState<AnnexTab>('priloha1');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const updateField = <K extends keyof ContractData>(
    key: K,
    value: ContractData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const isDeferred = data.pricingMode === 'deferred_recommendation';

  const emailSubject = `Oznámenie a registrácia potenciálneho Kupujúceho — ${data.sampleRegistrationId} (k Zmluve č. ${data.contractNumber})`;
  const emailBody = `Vážený Objednávateľ,

v súlade s Článkom IV ods. 4.1 Zmluvy o obchodnej a akvizičnej spolupráci č. ${data.contractNumber} zo dňa ${data.dateOfSigning} Vám týmto riadne oznamujem a registrujem identifikačné údaje potenciálneho Kupujúceho pre Predmet prevodu špecifikovaný v Prílohe č. 1 Zmluvy:

• Evidenčné číslo registrácie: ${data.sampleRegistrationId}
• Dátum oznámenia (Okamih registrácie): ${data.sampleRegistrationDate}
• Obchodné meno / Meno Kupujúceho: ${data.sampleBuyerName}
• IČO / identifikátor: ${data.sampleBuyerIco}
• Kontaktná osoba: ${data.sampleBuyerContactPerson}
• E-mail: ${data.sampleBuyerEmail}
• Telefón: ${data.sampleBuyerPhone}
• Kúpna cena: ${isDeferred ? 'bude odporúčaná Poskytovateľom v Cenovom odporúčaní pred uzatvorením Kúpnej zmluvy (Článok III ods. 3.2)' : formatEUR(data.sampleBuyerOfferPrice)}

V prílohe tohto e-mailu Vám prikladám vyplnený Evidenčný list Kupujúceho (Príloha č. 2 Zmluvy).

Zároveň pripomínam, že v zmysle Článku IV ods. 4.3 Zmluvy, pokiaľ máte za to, že ste s uvedeným Kupujúcim viedli preukázateľné aktívne obchodné rokovania ohľadne toho istého Predmetu prevodu ešte pred odoslaním tohto e-mailu, ste oprávnený uplatniť písomnú námietku podloženú dôkazmi do ${data.priorContactProofDays} pracovných dní od doručenia tohto oznámenia.

Na uvedeného Kupujúceho a jeho prepojené osoby (§ 66a OBZ, §§ 116–117 OZ, rovnaký KÚV) sa v plnom rozsahu vzťahuje prísna konkurenčná doložka, zákaz obchádzania (Článok VI) a zmluvná pokuta pre prípad priameho uzatvorenia obchodu mimo notárskej úschovy (Článok VII Zmluvy).

S pozdravom

${data.provider.representative}
${data.provider.name}
E-mail: ${data.notificationEmailProvider}
Tel.: ${data.provider.phone}`;

  const priceRecSubject = `Cenové odporúčanie konečnej Kúpnej ceny — ${data.sampleRegistrationId} (k Zmluve č. ${data.contractNumber})`;
  const priceRecBody = `Vážený Objednávateľ,

v nadväznosti na registráciu Kupujúceho (${data.sampleBuyerName}, ev. č. ${data.sampleRegistrationId}) a podľa Článku III ods. 3.2 Zmluvy o obchodnej a akvizičnej spolupráci č. ${data.contractNumber} Vám týmto pred uzatvorením Kúpnej zmluvy a notárskych zápisníc zasielam finálne Cenové odporúčanie:

• Pevná Cena Objednávateľa (Príloha č. 1): ${formatEUR(calc.clientNetReceipt)}
• Odporúčaná konečná Kúpna cena (pre Kupujúceho do 1. zápisnice): ${formatEUR(calc.buyerTotalPayment)}
• Výsledná Odmena Poskytovateľa (rozdiel cien do 2. zápisnice): ${formatEUR(calc.providerTotalInvoice)}
  (základ dane bez DPH: ${formatEUR(calc.providerNetRevenue)}, DPH ${data.vatRate} %: ${formatEUR(calc.providerVatAmount)})${
    data.includeCoProviderOption
      ? `\n\nV zmysle Článku V ods. 5.3 Zmluvy bude Odmena v Druhej notárskej zápisnici rozdelená nasledovne:\n• Pôvodný Poskytovateľ (${data.provider.name}, ${calc.primaryProviderSharePercent} %): ${formatEUR(calc.primaryProviderShareAmount)} — IBAN: ${data.provider.iban}\n• Ďalší Poskytovateľ (${data.coProviderName}, IČO: ${data.coProviderIco}, ${data.coProviderSharePercent} %): ${formatEUR(calc.coProviderShareAmount)} — IBAN: ${data.coProviderIban}\nKaždý Poskytovateľ vystaví samostatnú faktúru na svoj podiel podľa platných predpisov o DPH.`
      : ''
  }

Prosím o písomné potvrdenie súhlasu s odporúčanou konečnou Kúpnou cenou, aby sme mohli odoslať finálne podklady notárovi (${data.notaryName}) na vyhotovenie oboch synchronizovaných notárskych zápisníc.

S pozdravom

${data.provider.representative}
${data.provider.name}
E-mail: ${data.notificationEmailProvider}
Tel.: ${data.provider.phone}`;

  const copyText = async (id: string, text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(msg);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      onNotify('Nepodarilo sa kopírovať text do schránky.');
    }
  };

  const inputClass =
    'w-full rounded-md border border-[#D4CCC0] bg-white px-3 py-2 text-[13px] text-[#1C1917] focus:border-[#1E3A5F] focus:outline-none focus:ring-1 focus:ring-[#1E3A5F]';

  return (
    <div className="mx-auto max-w-[1160px] px-6 py-10 lg:px-10 print-only-full">
      <div className="no-print mb-8 border-b border-[#DFD9CE] pb-6">
        <div className="text-[12px] font-medium text-[#57534E]">
          Neoddeliteľné súčasti a prevádzková dokumentácia
        </div>
        <h1 className="font-display mt-1 text-4xl font-semibold text-[#1C1917]">
          Prílohy k zmluve a registračný e-mail
        </h1>
        <p className="mt-2 max-w-2xl text-[14.5px] leading-[1.6] text-[#57534E]">
          Vyplňte údaje o konkrétnom predmete alebo záujemcovi a rovno vytlačte, uložte do
          PDF alebo skopírujte registračný e-mail s právne čistým odkazom na Články IV, VI a
          VII zmluvy.
        </p>

        {/* Interactive segmented control */}
        <div className="mt-6 inline-flex flex-wrap gap-1 rounded-md bg-[#EAE4DA] p-1">
          {(
            [
              { id: 'priloha1', label: 'Príloha č. 1 — Cenový list' },
              { id: 'priloha2', label: 'Príloha č. 2 — Evidencia Kupujúceho' },
              { id: 'priloha3', label: 'Príloha č. 3 — 2 notárske zápisnice' },
              { id: 'email', label: 'Vzor e-mailu' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer whitespace-nowrap rounded px-3.5 py-2 text-[13px] font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-[#1E3A5F] shadow-sm'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Priloha 1 */}
      {activeTab === 'priloha1' && (
        <article className="legal-sheet rounded-lg border border-[#DFD9CE] px-7 py-10 sm:px-12 print-only-full">
          <header className="border-b border-[#1C1917] pb-5">
            <div className="text-[11px] font-medium tracking-[0.12em] text-[#57534E]">
              Príloha č. 1 k Zmluve č. {data.contractNumber}
            </div>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#1C1917]">
              Špecifikácia Predmetu prevodu a cenový list
            </h2>
          </header>

          <dl className="mt-6 divide-y divide-[#DFD9CE] border-b border-[#DFD9CE] text-[14px]">
            <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-3">
              <dt className="font-medium text-[#57534E]">Kategória transakcie</dt>
              <dd className="sm:col-span-2 text-[#1C1917]">
                {TRANSACTION_CATEGORY_LABELS[data.transactionCategory]}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-3">
              <dt className="font-medium text-[#57534E]">Presný opis Predmetu prevodu</dt>
              <dd className="sm:col-span-2 leading-[1.6] text-[#1C1917]">
                {data.transactionSubject}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-3">
              <dt className="font-medium text-[#57534E]">
                Spôsob určenia Kúpnej ceny
              </dt>
              <dd className="sm:col-span-2 text-[#1C1917]">
                {getPricingModeLabel(data.pricingMode)}
                {isDeferred && (
                  <span className="block mt-1 text-[12.5px] text-[#57534E]">
                    Odporúčanie bude zaslané najmenej {data.priceRecommendationNoticeDays} dní
                    pred podpisom Hlavnej zmluvy a notárskych zápisníc (Článok III ods. 3.2).
                  </span>
                )}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-3">
              <dt className="font-medium text-[#57534E]">
                Pevná Cena Objednávateľa
              </dt>
              <dd className="sm:col-span-2 font-legal-mono font-semibold text-[#1C1917]">
                {formatEUR(calc.clientBasePrice)}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-3">
              <dt className="font-medium text-[#57534E]">
                {isDeferred
                  ? 'Modelová Kúpna cena (ilustratívna)'
                  : 'Ponúkaná Kúpna cena (Kupujúci)'}
              </dt>
              <dd className="sm:col-span-2 font-legal-mono font-semibold text-[#1C1917]">
                {formatEUR(calc.buyerTotalPayment)}
                {isDeferred && (
                  <span className="ml-2 font-sans text-[12px] font-normal text-[#57534E]">
                    (konečná sa určí až pred Kúpnou zmluvou)
                  </span>
                )}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-3">
              <dt className="font-medium text-[#57534E]">Režim DPH na Odmene</dt>
              <dd className="sm:col-span-2 text-[#1C1917]">
                {getVatRegimeLabel(data.vatRegime, data.vatRate)}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-3">
              <dt className="font-medium text-[#57534E]">
                {isDeferred
                  ? 'Modelová Odmena (podľa vzorca)'
                  : 'Odmena Poskytovateľa (výpočet)'}
              </dt>
              <dd className="sm:col-span-2 space-y-1">
                <div className="font-legal-mono text-[15px] font-semibold text-[#1E3A5F]">
                  {formatEUR(calc.providerTotalInvoice)} (na výplatu z notárskej úschovy)
                </div>
                <div className="text-[12.5px] text-[#57534E] font-legal-mono">
                  Základ dane (netto): {formatEUR(calc.providerNetRevenue)} · DPH ({data.vatRate} %):{' '}
                  {formatEUR(calc.providerVatAmount)}
                </div>
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-3">
              <dt className="font-medium text-[#57534E]">Dohodnutý Notársky úrad</dt>
              <dd className="sm:col-span-2 text-[#1C1917]">
                {data.notaryName}, {data.notaryOfficeAddress}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-3">
              <dt className="font-medium text-[#57534E]">Úhrada poplatkov notára</dt>
              <dd className="sm:col-span-2 text-[#1C1917]">
                {getNotaryFeePayerLabel(data.notaryFeePaidBy)}
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-2 py-3.5 sm:grid-cols-3">
              <dt className="font-medium text-[#78350F]">
                Ochrana a zmluvná pokuta pri obídení
              </dt>
              <dd className="sm:col-span-2 text-[#1C1917]">
                Ochranné obdobie: <strong>{data.protectionMonths} mes.</strong> ·
                Konkurenčná doložka: <strong>{data.nonCompeteMonths} mes.</strong> ·
                Rozhodná pokuta za priame obídenie:{' '}
                <strong className="font-legal-mono text-[#78350F]">
                  {formatEUR(calc.penaltyAmount)}
                </strong>
              </dd>
            </div>
          </dl>

          <div className="mt-14 grid grid-cols-1 gap-10 sm:grid-cols-2 print-avoid-break">
            <div className="text-center">
              <div className="mx-auto mb-2 w-56 border-b border-[#1C1917]" />
              <div className="text-[13px] font-semibold text-[#1C1917]">Objednávateľ</div>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-2 w-56 border-b border-[#1C1917]" />
              <div className="text-[13px] font-semibold text-[#1C1917]">Poskytovateľ</div>
            </div>
          </div>
        </article>
      )}

      {/* Priloha 2 — Editable Buyer Registration Sheet */}
      {activeTab === 'priloha2' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[320px_minmax(0,1fr)] items-start print-only-full">
          <aside className="no-print rounded-lg border border-[#DFD9CE] bg-[#F2EEE7]/70 p-4 space-y-3">
            <div className="text-[13px] font-semibold text-[#1C1917]">
              Údaje oznámeného Kupujúceho
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#57534E]">Evidenčné číslo</label>
              <input
                type="text"
                value={data.sampleRegistrationId}
                onChange={(e) => updateField('sampleRegistrationId', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#57534E]">Dátum registrácie</label>
              <input
                type="text"
                value={data.sampleRegistrationDate}
                onChange={(e) => updateField('sampleRegistrationDate', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#57534E]">Obchodné meno / Meno</label>
              <input
                type="text"
                value={data.sampleBuyerName}
                onChange={(e) => updateField('sampleBuyerName', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#57534E]">IČO / dátum narodenia</label>
              <input
                type="text"
                value={data.sampleBuyerIco}
                onChange={(e) => updateField('sampleBuyerIco', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#57534E]">Kontaktná osoba</label>
              <input
                type="text"
                value={data.sampleBuyerContactPerson}
                onChange={(e) => updateField('sampleBuyerContactPerson', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#57534E]">E-mail Kupujúceho</label>
              <input
                type="email"
                value={data.sampleBuyerEmail}
                onChange={(e) => updateField('sampleBuyerEmail', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#57534E]">Telefón</label>
              <input
                type="text"
                value={data.sampleBuyerPhone}
                onChange={(e) => updateField('sampleBuyerPhone', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] text-[#57534E]">Ponúkaná Kúpna cena (EUR)</label>
              <input
                type="number"
                value={data.sampleBuyerOfferPrice}
                onChange={(e) =>
                  updateField('sampleBuyerOfferPrice', Number(e.target.value) || 0)
                }
                className={`${inputClass} font-legal-mono`}
              />
            </div>
          </aside>

          <article className="legal-sheet rounded-lg border border-[#DFD9CE] px-7 py-10 sm:px-12 print-only-full">
            <header className="border-b border-[#1C1917] pb-5">
              <div className="text-[11px] font-medium tracking-[0.12em] text-[#57534E]">
                Príloha č. 2 k Zmluve č. {data.contractNumber} · Evidenčné číslo {data.sampleRegistrationId}
              </div>
              <h2 className="font-display mt-2 text-3xl font-semibold text-[#1C1917]">
                Evidenčný a registračný list oznámeného Kupujúceho
              </h2>
            </header>

            <p className="mt-5 text-[13.5px] leading-[1.6] text-[#44403C]">
              V súlade s Článkom IV Zmluvy o obchodnej a akvizičnej spolupráci č.{' '}
              <strong>{data.contractNumber}</strong> Poskytovateľ týmto písomne oznamuje a
              registruje nižšie uvedeného potenciálneho Kupujúceho. Dňom odoslania tohto
              listu na určenú e-mailovú adresu Objednávateľa (
              <strong>{data.notificationEmailClient}</strong>) začína plynúť{' '}
              {data.priorContactProofDays}-dňová lehota na prípadné preukázanie skoršieho
              aktívneho kontaktu a ochranné obdobie v trvaní {data.protectionMonths} mesiacov.
            </p>

            <dl className="mt-6 divide-y divide-[#DFD9CE] border-y border-[#DFD9CE] text-[14px]">
              <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-3">
                <dt className="font-medium text-[#57534E]">Dátum oznámenia</dt>
                <dd className="sm:col-span-2 font-legal-mono text-[#1C1917]">
                  {data.sampleRegistrationDate}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-3">
                <dt className="font-medium text-[#57534E]">Identifikácia Kupujúceho</dt>
                <dd className="sm:col-span-2 font-semibold text-[#1C1917]">
                  {data.sampleBuyerName}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-3">
                <dt className="font-medium text-[#57534E]">IČO / dátum narodenia</dt>
                <dd className="sm:col-span-2 font-legal-mono text-[#1C1917]">
                  {data.sampleBuyerIco}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-3">
                <dt className="font-medium text-[#57534E]">Kontaktná osoba</dt>
                <dd className="sm:col-span-2 text-[#1C1917]">
                  {data.sampleBuyerContactPerson}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-3">
                <dt className="font-medium text-[#57534E]">E-mail / Telefón</dt>
                <dd className="sm:col-span-2 text-[#1C1917]">
                  {data.sampleBuyerEmail} · {data.sampleBuyerPhone}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-3">
                <dt className="font-medium text-[#57534E]">
                  {isDeferred ? 'Konečná Kúpna cena' : 'Komunikovaná Kúpna cena'}
                </dt>
                <dd className="sm:col-span-2 font-legal-mono font-semibold text-[#1E3A5F]">
                  {isDeferred ? (
                    <span className="font-sans text-[13.5px] font-medium text-[#1C1917]">
                      Bude odporúčaná Poskytovateľom pred uzatvorením Kúpnej zmluvy (Čl. III ods. 3.2)
                    </span>
                  ) : (
                    formatEUR(data.sampleBuyerOfferPrice)
                  )}
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-3">
                <dt className="font-medium text-[#57534E]">Predmet prevodu</dt>
                <dd className="sm:col-span-2 text-[#44403C] text-[13.5px]">
                  {data.transactionSubject}
                </dd>
              </div>
            </dl>

            <div className="mt-8 rounded border border-[#78350F]/30 bg-[#FBF9F5] p-4 text-[13px] leading-[1.55] text-[#44403C]">
              <strong className="text-[#78350F]">Upozornenie na ochranu kontaktu:</strong>{' '}
              Zmluvné strany výslovne berú na vedomie, že na uvedeného Kupujúceho a všetky
              jeho prepojené osoby (§ 66a OBZ, §§ 116–117 OZ, zhodný KÚV) sa vzťahuje prísna
              konkurenčná doložka a zákaz priameho obchodu podľa Článku VI Zmluvy. Pri
              obídení Poskytovateľa vzniká nárok na zmluvnú pokutu vo výške{' '}
              <strong className="font-legal-mono">{formatEUR(calc.penaltyAmount)}</strong>{' '}
              bez vplyvu na nárok na Odmenu a náhradu škody.
            </div>
          </article>
        </div>
      )}

      {/* Priloha 3 — Dual Notary Deeds Blueprint */}
      {activeTab === 'priloha3' && (
        <article className="legal-sheet rounded-lg border border-[#DFD9CE] px-7 py-10 sm:px-12 print-only-full">
          <header className="border-b border-[#1C1917] pb-5">
            <div className="text-[11px] font-medium tracking-[0.12em] text-[#57534E]">
              Príloha č. 3 k Zmluve č. {data.contractNumber}
            </div>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#1C1917]">
              Rámcové podmienky dvoch notárskych zápisníc
            </h2>
            <p className="mt-2 text-[13.5px] text-[#57534E]">
              Zadanie pre notársky úrad: {data.notaryName}, {data.notaryOfficeAddress} (podľa
              § 70 a nasl. zákona č. 323/1992 Zb. Notársky poriadok)
            </p>
          </header>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
            <section className="rounded-md border border-[#DFD9CE] bg-[#FBF9F5] p-6">
              <div className="text-[11px] font-semibold tracking-wide text-[#57534E]">
                Zápisnica č. 1 — Hlavný prevod
              </div>
              <h3 className="font-display mt-1 text-2xl font-semibold text-[#1C1917]">
                Kupujúci ↔ Objednávateľ
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13.5px] leading-[1.6] text-[#44403C]">
                <li>
                  <strong>Zložená suma:</strong> celá Kúpna cena{' '}
                  <span className="font-legal-mono font-semibold text-[#1C1917]">
                    {formatEUR(calc.buyerTotalPayment)}
                  </span>{' '}
                  zložená Kupujúcim na osobitný notársky účet.
                </li>
                <li>
                  <strong>Odkladacie podmienky uvoľnenia:</strong> predloženie právoplatného
                  rozhodnutia o povolení vkladu do katastra nehnuteľností (alebo zápisu
                  zmeny spoločníka v OR SR) bez ťarchy.
                </li>
                <li>
                  <strong>Povinný krížový odkaz (kľúčový bod):</strong> „Zložená Kúpna cena
                  bude Notárom rozdelená a vyplatená priamo dvom oprávneným príjemcom v
                  súlade s neodvolateľným príkazom Objednávateľa obsiahnutým v Notárskej
                  zápisnici č. 2 spísanej v ten istý deň pod sp. zn. N .../2026.“
                </li>
                <li>
                  <strong>Vrátenie peňazí:</strong> ak sa podmienka nesplní do dohodnutého
                  termínu bez viny Objednávateľa, celá suma sa vracia Kupujúcemu.
                </li>
              </ul>
            </section>

            <section className="rounded-md border border-[#1E3A5F]/40 bg-[#FBF9F5] p-6">
              <div className="text-[11px] font-semibold tracking-wide text-[#1E3A5F]">
                Zápisnica č. 2 — Rozdelenie ceny a Odmena
              </div>
              <h3 className="font-display mt-1 text-2xl font-semibold text-[#1C1917]">
                Poskytovateľ ↔ Objednávateľ
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13.5px] leading-[1.6] text-[#44403C]">
                <li>
                  <strong>Odkaz na Zápisnicu č. 1:</strong> priamo identifikuje zloženú
                  {isDeferred ? ' konečnú ' : ' '}Kúpnu cenu u toho istého Notára
                  {isDeferred
                    ? ` (potvrdenú v Cenovom odporúčaní podľa Čl. III ods. 3.2 Zmluvy)`
                    : ''}
                  .
                </li>
                <li>
                  <strong>Prvá výplata (Objednávateľ):</strong>{' '}
                  <span className="font-legal-mono font-semibold text-[#1C1917]">
                    {formatEUR(calc.clientNetReceipt)}
                  </span>{' '}
                  na účet{' '}
                  <span className="font-legal-mono text-[12px]">{data.client.iban}</span>.
                </li>
                <li>
                  <strong>
                    Druhá výplata (Poskytovateľ — {isDeferred ? 'zvyšný rozdiel cien' : 'Odmena'}):
                  </strong>{' '}
                  <span className="font-legal-mono font-semibold text-[#1E3A5F]">
                    {formatEUR(
                      data.includeCoProviderOption
                        ? calc.primaryProviderShareAmount
                        : calc.providerTotalInvoice
                    )}
                  </span>
                  {data.includeCoProviderOption
                    ? ` (${calc.primaryProviderSharePercent} % z celkovej Odmeny ${formatEUR(calc.providerTotalInvoice)})`
                    : isDeferred
                      ? ' (modelovo; definitívna suma = rozdiel konečnej ceny)'
                      : ''}{' '}
                  na účet{' '}
                  <span className="font-legal-mono text-[12px]">{data.provider.iban}</span>.
                </li>
                {data.includeCoProviderOption && (
                  <li>
                    <strong>
                      Tretia výplata (ďalší Poskytovateľ — {data.coProviderName}):
                    </strong>{' '}
                    <span className="font-legal-mono font-semibold text-[#1C1917]">
                      {formatEUR(calc.coProviderShareAmount)}
                    </span>{' '}
                    ({data.coProviderSharePercent} % z Odmeny) na účet{' '}
                    <span className="font-legal-mono text-[12px]">{data.coProviderIban}</span>.
                    Pristúpi k 2. zápisnici a vystaví samostatnú faktúru.
                  </li>
                )}
                <li>
                  <strong>Neodvolateľnosť:</strong> pokyn nemožno jednostranne zmeniť ani
                  odvolať bez úradne osvedčeného písomného súhlasu Poskytovateľa. Lehota na
                  výplatu: do {data.escrowReleaseDays} pracovných dní.
                </li>
                <li>
                  <strong>Odporúčané posilnenie (§ 45 Ex. poriadku):</strong> samostatný
                  odsek o súhlase s priamou vykonateľnosťou záväzku na úhradu zmluvnej
                  pokuty ({formatEUR(calc.penaltyAmount)}) v prípade obídenia Poskytovateľa.
                </li>
              </ul>
            </section>
          </div>
        </article>
      )}

      {/* Email Templates */}
      {activeTab === 'email' && (
        <div className="space-y-6">
          <section className="rounded-lg border border-[#DFD9CE] bg-white p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#EBE6DF] pb-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                  1. E-mail na registráciu Kupujúceho
                </h2>
                <p className="mt-1 text-[13px] text-[#57534E]">
                  Odošlite z adresy <strong>{data.notificationEmailProvider}</strong> na{' '}
                  <strong>{data.notificationEmailClient}</strong> spolu s prílohou (Príloha č. 2).
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    'email',
                    `Predmet: ${emailSubject}\n\n${emailBody}`,
                    'Registračný e-mail bol skopírovaný do schránky.'
                  )
                }
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#1E3A5F] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#152B48]"
              >
                {copiedId === 'email' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Skopírované</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Kopírovať registračný e-mail</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3 text-[13.5px]">
              <div className="rounded border border-[#DFD9CE] bg-[#FBF9F5] px-4 py-2.5">
                <span className="font-semibold text-[#57534E] mr-2">Predmet:</span>
                <span className="text-[#1C1917] font-medium">{emailSubject}</span>
              </div>
              <pre className="whitespace-pre-wrap rounded border border-[#DFD9CE] bg-[#FBF9F5] p-5 font-sans text-[13.5px] leading-[1.65] text-[#292524]">
                {emailBody}
              </pre>
            </div>
          </section>

          <section className="rounded-lg border border-[#DFD9CE] bg-white p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#EBE6DF] pb-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                  2. Cenové odporúčanie pred podpisom Kúpnej zmluvy
                </h2>
                <p className="mt-1 text-[13px] text-[#57534E]">
                  Odošlite najneskôr {data.priceRecommendationNoticeDays} dní pred uzatvorením
                  Hlavnej zmluvy, keď už máte vyrokovanú konečnú Kúpnu cenu (Čl. III ods. 3.2).
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    'priceRec',
                    `Predmet: ${priceRecSubject}\n\n${priceRecBody}`,
                    'E-mail s Cenovým odporúčaním bol skopírovaný do schránky.'
                  )
                }
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-[#1E3A5F] bg-white px-4 py-2 text-[13px] font-medium text-[#1E3A5F] transition-colors hover:bg-[#1E3A5F]/6"
              >
                {copiedId === 'priceRec' ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Skopírované</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Kopírovať Cenové odporúčanie</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3 text-[13.5px]">
              <div className="rounded border border-[#DFD9CE] bg-[#FBF9F5] px-4 py-2.5">
                <span className="font-semibold text-[#57534E] mr-2">Predmet:</span>
                <span className="text-[#1C1917] font-medium">{priceRecSubject}</span>
              </div>
              <pre className="whitespace-pre-wrap rounded border border-[#DFD9CE] bg-[#FBF9F5] p-5 font-sans text-[13.5px] leading-[1.65] text-[#292524]">
                {priceRecBody}
              </pre>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
