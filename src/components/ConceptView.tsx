import { useState } from 'react';
import type { ActiveView, ContractData, EscrowCalculation } from '../types/contract';
import { formatEUR } from '../data/defaultContract';
import { ArrowRight, Check, Download, Scale, ShieldAlert, FileText } from 'lucide-react';

interface ConceptViewProps {
  data: ContractData;
  calc: EscrowCalculation;
  onNavigate: (view: ActiveView) => void;
  onDownloadHtml?: () => void;
}

const CHECKLIST_ITEMS = [
  {
    id: 'zivnosti',
    title: 'Overiť predmety podnikania Poskytovateľa (voľné živnosti)',
    detail:
      'Mať zapísané najmä: poradenská činnosť v oblasti podnikania a riadenia, prieskum trhu a verejnej mienky, reklamné a marketingové služby. Nevykonávať viazanú realitnú činnosť.',
  },
  {
    id: 'no-reservation',
    title: 'Nepodpisovať rezervačné zmluvy ani nepreberať zálohy',
    detail:
      'Všetky zálohy a Kúpna cena idú výlučne priamo do notárskej úschovy. Tým sa predíde rekvalifikácii zmluvy na realitné sprostredkovanie.',
  },
  {
    id: 'dph-regime',
    title: 'Písomne potvrdiť režim DPH na Odmene (brutto vs. netto)',
    detail:
      'Pri sadzbe 23 % DPH predstavuje nejasná formulácia stratu takmer štvrtiny marže Poskytovateľa. Zvoliť jasný variant v Článku III ods. 3.3.',
  },
  {
    id: 'email-proof',
    title: 'Oznamovať kupujúcich výhradne na určený e-mail s prílohou',
    detail:
      'Použiť Prílohu č. 2 (Evidenčný list) a archivovať odoslaný e-mail vrátane hlavičiek pre nespochybniteľnú časovú pečiatku.',
  },
  {
    id: 'notary-sync',
    title: 'Zosúladiť znenie oboch zápisníc priamo s vybraným notárom',
    detail:
      'Prvá zápisnica (Kupujúci ↔ Objednávateľ) musí obsahovať priamy krížový odkaz na výplatu časti ceny podľa Druhej zápisnice (Poskytovateľ ↔ Objednávateľ).',
  },
  {
    id: 'exekucny-titul',
    title: 'Zvážiť notársku zápisnicu o priamej vykonateľnosti pri veľkých obchodoch',
    detail:
      'Pri transakciách nad 150 000 € môže dodatočný súhlas s priamou vykonateľnosťou podľa § 45 Exekučného poriadku radikálne urýchliť vymoženie zmluvnej pokuty pri obídení.',
  },
];

export function ConceptView({
  data,
  calc,
  onNavigate,
  onDownloadHtml,
}: ConceptViewProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggleCheck = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10 lg:px-10 lg:py-14">
      {/* Editorial Hero */}
      <section className="border-b border-[#DFD9CE] pb-10">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[12px] font-medium tracking-wide text-[#57534E]">
          <span>Právny a daňový koncept</span>
          <span aria-hidden="true">·</span>
          <span>§ 269 ods. 2 Obchodného zákonníka</span>
          <span aria-hidden="true">·</span>
          <span>Dvojitá notárska úschova</span>
        </div>

        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#1C1917] sm:text-5xl">
              Koncept obchodnej spolupráce pre akvizičného manažéra
            </h1>
            <p className="mt-5 max-w-2xl text-[16px] leading-[1.65] text-[#44403C]">
              Tento návrh koncipuje vzťah medzi vami (Poskytovateľ) a Objednávateľom ako
              čisto obchodnoprávnu nepomenovanú zmluvu mimo režimu sprostredkovania a realitnej
              činnosti. Vaša odmena ako rozdiel medzi Kúpnou cenou a pevnou cenou
              Objednávateľa je chránená prísnou konkurenčnou doložkou, 3-úrovňovou zmluvnou
              pokutou a synchronizovanou výplatou cez dve notárske zápisnice.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <button
              type="button"
              onClick={() => onNavigate('zmluva')}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#1E3A5F] px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#152B48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
            >
              <span>Otvoriť návrh zmluvy</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('kalkulacka')}
              className="inline-flex cursor-pointer items-center whitespace-nowrap rounded-md border border-[#C9C1B3] bg-white px-5 py-2.5 text-[14px] font-medium text-[#1C1917] transition-colors hover:bg-[#F2EEE7]"
            >
              Kalkulačka rozdelenia
            </button>
            {onDownloadHtml && (
              <button
                type="button"
                onClick={onDownloadHtml}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border border-[#1E3A5F]/40 bg-[#F2EEE7]/60 px-4 py-2 text-[13px] font-medium text-[#1E3A5F] transition-colors hover:bg-[#1E3A5F]/10"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Stiahnuť offline HTML</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Key Figures Strip synced live from contract state */}
      <section
        aria-label="Aktuálne kľúčové parametre transakcie"
        className="grid grid-cols-1 divide-y divide-[#DFD9CE] border-b border-[#DFD9CE] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        <div className="py-6 sm:pr-6">
          <div className="text-[12px] font-medium text-[#57534E]">
            Cena Objednávateľa (pevná)
          </div>
          <div className="font-legal-mono mt-1.5 text-2xl font-semibold text-[#1C1917]">
            {formatEUR(calc.clientBasePrice, false)}
          </div>
          <div className="mt-1 text-[12px] text-[#78716C]">
            Vyplatená z úschovy predávajúcemu
          </div>
        </div>

        <div className="py-6 sm:pl-6 lg:px-6">
          <div className="text-[12px] font-medium text-[#57534E]">
            {data.pricingMode === 'deferred_recommendation'
              ? 'Kúpna cena (modelová / určí sa neskôr)'
              : 'Kúpna cena (pre Kupujúceho)'}
          </div>
          <div className="font-legal-mono mt-1.5 text-2xl font-semibold text-[#1C1917]">
            {formatEUR(calc.buyerTotalPayment, false)}
          </div>
          <div className="mt-1 text-[12px] text-[#78716C]">
            {data.pricingMode === 'deferred_recommendation'
              ? `Odporučí Poskytovateľ min. ${data.priceRecommendationNoticeDays} dní pred podpisom`
              : 'Celková suma v 1. notárskej zápisnici'}
          </div>
        </div>

        <div className="py-6 sm:pr-6 lg:px-6">
          <div className="text-[12px] font-medium text-[#57534E]">
            Odmena Poskytovateľa
          </div>
          <div className="font-legal-mono mt-1.5 text-2xl font-semibold text-[#1E3A5F]">
            {formatEUR(calc.providerTotalInvoice, false)}
          </div>
          <div className="mt-1 text-[12px] text-[#78716C] tabular-nums">
            Bez DPH: {formatEUR(calc.providerNetRevenue, false)} · Marža {calc.marginPercentOfBase.toFixed(1)} %
          </div>
        </div>

        <div className="py-6 sm:pl-6">
          <div className="text-[12px] font-medium text-[#78350F]">
            Pokuta pri obídení
          </div>
          <div className="font-legal-mono mt-1.5 text-2xl font-semibold text-[#78350F]">
            {formatEUR(calc.penaltyAmount, false)}
          </div>
          <div className="mt-1 text-[12px] text-[#78716C] tabular-nums">
            {data.penaltyPercent} % ceny / {data.circumventionFeeMultiplier}× Odmena / min. {formatEUR(data.penaltyMinEUR, false)}
          </div>
        </div>
      </section>

      {/* Dual Notary Escrow Architecture Diagram */}
      <section className="py-12 border-b border-[#DFD9CE]">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="text-[12px] font-medium text-[#57534E]">
              01. Mechanizmus realizácie obchodu
            </div>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#1C1917]">
              Architektúra dvoch synchronizovaných notárskych zápisníc
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('prilohy')}
            className="inline-flex cursor-pointer items-center gap-1.5 self-start text-[13px] font-medium text-[#1E3A5F] underline-offset-4 hover:underline sm:self-auto"
          >
            <span>Pozrieť vzor zápisníc (Príloha č. 3)</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-lg border border-[#DFD9CE] bg-white p-6 lg:p-8">
          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 960 270"
              className="w-full min-w-[680px] h-auto"
              role="img"
              aria-label="Schéma finančného toku cez dve notárske zápisnice"
            >
              {/* Connecting lines */}
              <path
                d="M 215 135 L 335 135"
                stroke="#1E3A5F"
                strokeWidth="2"
                fill="none"
              />
              <polygon points="335,135 325,129 325,141" fill="#1E3A5F" />

              <path
                d="M 595 100 L 705 70"
                stroke="#1C1917"
                strokeWidth="1.75"
                fill="none"
              />
              <polygon points="705,70 694,68 697,79" fill="#1C1917" />

              <path
                d="M 595 170 L 705 200"
                stroke="#1E3A5F"
                strokeWidth="2"
                fill="none"
              />
              <polygon points="705,200 697,191 694,202" fill="#1E3A5F" />

              {/* Synchronization dashed link */}
              <line
                x1="465"
                y1="108"
                x2="465"
                y2="162"
                stroke="#78350F"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Box 1: Buyer */}
              <rect
                x="15"
                y="75"
                width="200"
                height="120"
                rx="6"
                fill="#FBF9F5"
                stroke="#DFD9CE"
                strokeWidth="1.5"
              />
              <text
                x="115"
                y="108"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#57534E"
                fontFamily="Public Sans, sans-serif"
              >
                KUPUJÚCI
              </text>
              <text
                x="115"
                y="136"
                textAnchor="middle"
                fontSize="18"
                fontWeight="600"
                fill="#1C1917"
                fontFamily="IBM Plex Mono, monospace"
              >
                {formatEUR(calc.buyerTotalPayment, false)}
              </text>
              <text
                x="115"
                y="162"
                textAnchor="middle"
                fontSize="11"
                fill="#57534E"
                fontFamily="Public Sans, sans-serif"
              >
                Zloží celú Kúpnu cenu
              </text>
              <text
                x="115"
                y="178"
                textAnchor="middle"
                fontSize="10.5"
                fill="#78716C"
                fontFamily="Public Sans, sans-serif"
              >
                do notárskej úschovy
              </text>

              {/* Center Box: Notary with 2 Deeds */}
              <rect
                x="338"
                y="20"
                width="254"
                height="230"
                rx="8"
                fill="#F2EEE7"
                stroke="#1E3A5F"
                strokeWidth="1.5"
              />
              <text
                x="465"
                y="45"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#1E3A5F"
                fontFamily="Public Sans, sans-serif"
              >
                NOTÁRSKY ÚRAD (§ 70 Not. por.)
              </text>

              {/* Deed 1 */}
              <rect
                x="358"
                y="60"
                width="214"
                height="56"
                rx="4"
                fill="#FFFFFF"
                stroke="#DFD9CE"
              />
              <text
                x="465"
                y="82"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#1C1917"
                fontFamily="Public Sans, sans-serif"
              >
                1. Notárska zápisnica
              </text>
              <text
                x="465"
                y="101"
                textAnchor="middle"
                fontSize="10.5"
                fill="#57534E"
                fontFamily="Public Sans, sans-serif"
              >
                Kupujúci ↔ Objednávateľ (zloženie ceny)
              </text>

              {/* Cross-reference label */}
              <text
                x="465"
                y="139"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill="#78350F"
                fontFamily="Public Sans, sans-serif"
              >
                krížový odkaz a súčasné uvoľnenie
              </text>

              {/* Deed 2 */}
              <rect
                x="358"
                y="156"
                width="214"
                height="72"
                rx="4"
                fill="#FFFFFF"
                stroke="#1E3A5F"
                strokeWidth="1.2"
              />
              <text
                x="465"
                y="179"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#1E3A5F"
                fontFamily="Public Sans, sans-serif"
              >
                2. Notárska zápisnica
              </text>
              <text
                x="465"
                y="197"
                textAnchor="middle"
                fontSize="10.5"
                fill="#57534E"
                fontFamily="Public Sans, sans-serif"
              >
                Poskytovateľ ↔ Objednávateľ
              </text>
              <text
                x="465"
                y="214"
                textAnchor="middle"
                fontSize="10"
                fill="#78716C"
                fontFamily="Public Sans, sans-serif"
              >
                neodvolateľný príkaz na rozdelenie
              </text>

              {/* Output 1: Client */}
              <rect
                x="708"
                y="22"
                width="235"
                height="96"
                rx="6"
                fill="#FBF9F5"
                stroke="#DFD9CE"
                strokeWidth="1.5"
              />
              <text
                x="825"
                y="50"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#57534E"
                fontFamily="Public Sans, sans-serif"
              >
                OBJEDNÁVATEĽ (Predávajúci)
              </text>
              <text
                x="825"
                y="78"
                textAnchor="middle"
                fontSize="18"
                fontWeight="600"
                fill="#1C1917"
                fontFamily="IBM Plex Mono, monospace"
              >
                {formatEUR(calc.clientNetReceipt, false)}
              </text>
              <text
                x="825"
                y="100"
                textAnchor="middle"
                fontSize="11"
                fill="#57534E"
                fontFamily="Public Sans, sans-serif"
              >
                Dohodnutá pevná cena
              </text>

              {/* Output 2: Provider */}
              <rect
                x="708"
                y="152"
                width="235"
                height="96"
                rx="6"
                fill="#1E3A5F"
              />
              <text
                x="825"
                y="180"
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#DBEAFE"
                fontFamily="Public Sans, sans-serif"
              >
                POSKYTOVATEĽ (Vy)
              </text>
              <text
                x="825"
                y="208"
                textAnchor="middle"
                fontSize="18"
                fontWeight="600"
                fill="#FFFFFF"
                fontFamily="IBM Plex Mono, monospace"
              >
                {formatEUR(calc.providerTotalInvoice, false)}
              </text>
              <text
                x="825"
                y="230"
                textAnchor="middle"
                fontSize="11"
                fill="#DBEAFE"
                fontFamily="Public Sans, sans-serif"
              >
                Odmena (rozdiel cien) priamo na účet
              </text>
            </svg>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#EBE6DF] pt-6 md:grid-cols-2">
            <div>
              <h3 className="text-[14px] font-semibold text-[#1C1917]">
                Kritická právna podmienka pre dve zápisnice
              </h3>
              <p className="mt-1.5 text-[14px] leading-[1.6] text-[#44403C]">
                Podľa § 70 až § 74 Notárskeho poriadku môže notár vyplatiť zložené peniaze
                len osobe, ktorá je ako oprávnený príjemca výslovne uvedená v zápisnici o
                prijatí úschovy. Preto musí 1. zápisnica priamo odkazovať na rozdelenie
                peňazí podľa 2. zápisnice. Tým zaručíte, že Objednávateľ nemôže výplatu
                vašej Odmeny jednostranne zablokovať.
              </p>
            </div>
            <div>
              <h3 className="text-[14px] font-semibold text-[#78350F]">
                Čomu sa striktne vyhnúť (riziko rekvalifikácie)
              </h3>
              <p className="mt-1.5 text-[14px] leading-[1.6] text-[#44403C]">
                Na Slovensku rozhoduje obsah, nie nadpis zmluvy. Ak by ste si nechali
                posielať rezervačné zálohy na vlastný účet alebo podpisovali s kupujúcim
                rezervačnú zmluvu na byt/dom, živnostenský úrad by to posúdil ako
                neoprávnenú realitnú činnosť. Vďaka notárskej úschove a absencii plnej moci
                je tento risk minimalizovaný.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Legal Classification Comparison Table */}
      <section className="py-12 border-b border-[#DFD9CE]">
        <div className="mb-7">
          <div className="text-[12px] font-medium text-[#57534E]">
            02. Právna kvalifikácia zmluvného typu
          </div>
          <h2 className="font-display mt-1 text-3xl font-semibold text-[#1C1917]">
            Porovnanie: Nepomenovaná zmluva vs. Sprostredkovanie vs. Realitná činnosť
          </h2>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#DFD9CE] bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#DFD9CE] bg-[#F2EEE7]">
                <th className="px-5 py-3.5 font-semibold text-[#1C1917]">Kritérium</th>
                <th className="px-5 py-3.5 font-semibold text-[#1E3A5F]">
                  Náš návrh (§ 269 ods. 2 OBZ)
                </th>
                <th className="px-5 py-3.5 font-semibold text-[#57534E]">
                  Sprostredkovanie (§ 642 OBZ)
                </th>
                <th className="px-5 py-3.5 font-semibold text-[#57534E]">
                  Realitná činnosť (viazaná živnosť)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE6DF] text-[#44403C]">
              <tr>
                <td className="px-5 py-3.5 font-medium text-[#1C1917]">Živnostenské oprávnenie</td>
                <td className="px-5 py-3.5 text-[#14532D] font-medium">
                  Voľné živnosti (poradenstvo, prieskum trhu, marketing)
                </td>
                <td className="px-5 py-3.5">Voľná živnosť (sprostredkovanie obchodu)</td>
                <td className="px-5 py-3.5">Viazaná živnosť (vyžaduje prax a vzdelanie)</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-medium text-[#1C1917]">Stanovenie odmeny</td>
                <td className="px-5 py-3.5">
                  Flexibilný rozdiel: Kúpna cena − Cena Objednávateľa
                </td>
                <td className="px-5 py-3.5">Typicky % provízia podľa zmluvy</td>
                <td className="px-5 py-3.5">Spravidla % provízia, prísne spotrebiteľské limity</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-medium text-[#1C1917]">Vznik nároku na odmenu</td>
                <td className="px-5 py-3.5">
                  Splnením podmienok kúpnej zmluvy a výplatou cez notára
                </td>
                <td className="px-5 py-3.5">Uzatvorením zmluvy (alebo poskytnutím príležitosti)</td>
                <td className="px-5 py-3.5">Často už pri podpise rezervačnej dohody</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-medium text-[#1C1917]">Konkurenčná doložka a pokuta</td>
                <td className="px-5 py-3.5">
                  Plná zmluvná voľnosť v rámci B2B (§§ 300–302 OBZ)
                </td>
                <td className="px-5 py-3.5">Obmedzená štandardnou dispozitívnou úpravou</td>
                <td className="px-5 py-3.5">Silné obmedzenia pri spotrebiteľoch (§ 53 OZ)</td>
              </tr>
              <tr>
                <td className="px-5 py-3.5 font-medium text-[#1C1917]">Manipulácia s peniazmi</td>
                <td className="px-5 py-3.5">
                  Nikdy cez účet Poskytovateľa — vždy 2 notárske zápisnice
                </td>
                <td className="px-5 py-3.5">Riešené individuálne</td>
                <td className="px-5 py-3.5">Bežne cez úschovný účet kancelárie</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Strict Non-Compete & Tax Advisory Split */}
      <section className="grid grid-cols-1 gap-10 border-b border-[#DFD9CE] py-12 lg:grid-cols-2">
        {/* Column 1: Non-Compete & Contractual Penalty */}
        <div>
          <div className="mb-3 flex items-center gap-2 text-[12px] font-medium text-[#78350F]">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <span>03. Prísna ochrana pred obídením</span>
          </div>
          <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
            Konkurenčná doložka a 3-úrovňová zmluvná pokuta
          </h2>
          <p className="mt-3 text-[14.5px] leading-[1.65] text-[#44403C]">
            Do Článkov VI a VII zmluvy sme zapracovali prísny mechanizmus proti situácii, že
            Objednávateľ vezme kontakt na vášho Kupujúceho a uzavrie obchod bokom:
          </p>

          <dl className="mt-6 divide-y divide-[#DFD9CE] border-y border-[#DFD9CE] text-[14px]">
            <div className="py-3.5">
              <dt className="font-semibold text-[#1C1917]">
                Ochrana pred obídením cez SPV a rodinu ({data.protectionMonths} mes.)
              </dt>
              <dd className="mt-1 text-[#57534E]">
                Vzťahuje sa aj na ovládané spoločnosti (§ 66a OBZ), blízke osoby (§§ 116–117
                OZ), konateľov a účelové firmy s rovnakým konečným užívateľom výhod podľa
                AML zákona č. 297/2008 Z. z.
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="font-semibold text-[#1C1917]">
                Prísna konkurenčná doložka ({data.nonCompeteMonths} mes.)
              </dt>
              <dd className="mt-1 text-[#57534E]">
                Zákaz poveriť konkurenčných poradcov/sprostredkovateľov na vami registrovaných
                záujemcov, zákaz vyzradenia vašej cenovej štruktúry a zákaz ponúkania nižšej
                ceny bez vašej Odmeny. Presné vymedzenie chráni doložku pred neplatnosťou
                podľa zákona č. 187/2021 Z. z. o ochrane hospodárskej súťaže.
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="font-semibold text-[#78350F]">
                Kombinovaná pokuta za priamy obchod ({formatEUR(calc.penaltyAmount, false)})
              </dt>
              <dd className="mt-1 text-[#57534E]">
                Objednávateľ platí najvyššiu zo súm: <strong>{data.penaltyPercent} %</strong>{' '}
                z kúpnej ceny, <strong>{data.circumventionFeeMultiplier}×</strong> pôvodná
                Odmena, alebo minimum <strong>{formatEUR(data.penaltyMinEUR, false)}</strong>.
                Súčasne nezaniká nárok na pôvodnú Odmenu ani na náhradu škody!
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="font-semibold text-[#1C1917]">
                Doložka o informačnej povinnosti a exekučnom titule
              </dt>
              <dd className="mt-1 text-[#57534E]">
                Pri podozrení musí Objednávateľ do 10 dní čestne vyhlásiť, komu Predmet
                prevodu predal. Voliteľne možno pridať notársku zápisnicu s priamou
                vykonateľnosťou (§ 45 Exekučného poriadku).
              </dd>
            </div>
          </dl>
        </div>

        {/* Column 2: Tax Advisory */}
        <div>
          <div className="mb-3 flex items-center gap-2 text-[12px] font-medium text-[#1E3A5F]">
            <Scale className="h-4 w-4" aria-hidden="true" />
            <span>04. Stanovisko daňového poradcu (SR 2025/2026)</span>
          </div>
          <h2 className="font-display text-3xl font-semibold text-[#1C1917]">
            DPH, účtovanie a daňové dôsledky rozdielovej Odmeny
          </h2>
          <p className="mt-3 text-[14.5px] leading-[1.65] text-[#44403C]">
            Ekonomický model „pevná cena predávajúceho + rozdiel = moja Odmena“ má v
            slovenskom daňovom práve jednoznačné, no citlivé pravidlá:
          </p>

          <dl className="mt-6 divide-y divide-[#DFD9CE] border-y border-[#DFD9CE] text-[14px]">
            <div className="py-3.5">
              <dt className="font-semibold text-[#1C1917]">
                Základná sadzba DPH {data.vatRate} % a režim brutto vs. netto
              </dt>
              <dd className="mt-1 text-[#57534E]">
                Ak ste platiteľom DPH, vaša Odmena je dodaním služby v základnej sadzbe{' '}
                {data.vatRate} % (platná v SR od 1. 1. 2025). Musíte výslovne rozlíšiť, či je
                rozdiel {formatEUR(Math.max(0, calc.grossSpread), false)} vrátane DPH (čistý
                výnos {formatEUR(calc.providerNetRevenue, false)}), alebo + DPH na vrch.
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="font-semibold text-[#1C1917]">
                Účtovný dopad u Objednávateľa (daň z príjmov)
              </dt>
              <dd className="mt-1 text-[#57534E]">
                Objednávateľ neúčtuje len „svoju cenu“. Pre neho je celá Kúpna cena (
                {formatEUR(calc.buyerTotalPayment, false)}) zdaniteľným výnosom z predaja
                aktíva a vaša Odmena ({formatEUR(calc.providerNetRevenue, false)} bez DPH) je
                jeho daňovo uznateľným nákladom na základe vašej faktúry.
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="font-semibold text-[#1C1917]">
                Odložené určenie Kúpnej ceny (zmluva je plne platná)
              </dt>
              <dd className="mt-1 text-[#57534E]">
                Pri podpise ešte nemusíte poznať konečnú cenu. Zmluva podľa § 269 ods. 2 OBZ
                je platná vďaka jasnému vzorcu (Odmena = Konečná Kúpna cena − Cena
                Objednávateľa). Kúpnu cenu písomne odporučíte až pred uzatvorením Kúpnej
                zmluvy; dovtedy nevzniká žiadny daňový základ ani povinnosť vystaviť
                zálohovú faktúru.
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="font-semibold text-[#1C1917]">
                Okamih vzniku daňovej povinnosti (§ 19 zákona o DPH)
              </dt>
              <dd className="mt-1 text-[#57534E]">
                Dňom dodania akvizičnej služby je deň splnenia odkladacích podmienok v Kúpnej
                zmluve a uvoľnenia notárskej úschovy. Faktúru vystavujete najneskôr do 15 dní
                od tohto dňa.
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="font-semibold text-[#1C1917]">
                Zákaz hotovostných platieb (zákon č. 394/2012 Z. z.)
              </dt>
              <dd className="mt-1 text-[#57534E]">
                Celý tok cez notársku úschovu prebieha výhradne bezhotovostným bankovým
                prevodom na účty uvedené v záhlaví zmluvy, čo zaručuje plný súlad so zákonom
                o obmedzení platieb v hotovosti aj AML predpismi.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Pre-signing Checklist */}
      <section className="py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[12px] font-medium text-[#57534E]">
              05. Praktická príprava pred podpisom
            </div>
            <h2 className="font-display mt-1 text-3xl font-semibold text-[#1C1917]">
              Kontrolný zoznam pred podpisom zmluvy
            </h2>
          </div>
          <div className="text-[13px] font-medium text-[#57534E] tabular-nums">
            Splnené: {completedCount} / {CHECKLIST_ITEMS.length}
          </div>
        </div>

        <div className="divide-y divide-[#DFD9CE] rounded-lg border border-[#DFD9CE] bg-white">
          {CHECKLIST_ITEMS.map((item) => {
            const isDone = Boolean(checked[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleCheck(item.id)}
                className="flex w-full cursor-pointer items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FBF9F5] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1E3A5F]"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                    isDone
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                      : 'border-[#B8AFA0] bg-white'
                  }`}
                >
                  {isDone && <Check className="h-3.5 w-3.5" />}
                </span>
                <div>
                  <div
                    className={`text-[14.5px] font-semibold ${
                      isDone ? 'text-[#57534E] line-through' : 'text-[#1C1917]'
                    }`}
                  >
                    {item.title}
                  </div>
                  <p className="mt-1 text-[13.5px] leading-[1.55] text-[#57534E]">
                    {item.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#DFD9CE] pt-6">
          <div className="flex items-start gap-2.5 text-[12.5px] text-[#57534E] max-w-2xl">
            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#78716C]" aria-hidden="true" />
            <span>
              Upozornenie: Tento koncept a návrh zmluvy slúži ako profesionálny pracovný
              podklad. Pred podpisom ostrej transakcie odporúčame individuálnu finálnu revíziu
              slovenským advokátom a zosúladenie presnej formulácie úschovných podmienok s
              vybraným notárom.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('zmluva')}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#1E3A5F] px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#152B48]"
          >
            <span>Prejsť na plné znenie zmluvy</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
