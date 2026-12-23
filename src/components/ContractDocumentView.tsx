import { useState } from 'react';
import type { ContractData, EscrowCalculation, VatRegime } from '../types/contract';
import { buildContractArticles } from '../data/contractContent';
import {
  formatEUR,
  TRANSACTION_CATEGORY_LABELS,
} from '../data/defaultContract';
import {
  Copy,
  Download,
  RotateCcw,
  SlidersHorizontal,
  BookOpen,
  Pencil,
  Trash2,
} from 'lucide-react';

interface ContractDocumentViewProps {
  data: ContractData;
  calc: EscrowCalculation;
  onChange: (next: ContractData) => void;
  onReset: () => void;
  onCopyText: () => void;
  onDownloadDoc: () => void;
  onDownloadHtml?: () => void;
}

type EditorTab = 'strany' | 'cena' | 'ochrana' | 'notar';

export function ContractDocumentView({
  data,
  calc,
  onChange,
  onReset,
  onCopyText,
  onDownloadDoc,
  onDownloadHtml,
}: ContractDocumentViewProps) {
  const [showEditor, setShowEditor] = useState(true);
  const [showNotes, setShowNotes] = useState(true);
  const [editTextMode, setEditTextMode] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>('ochrana');

  const articles = buildContractArticles(data, calc);

  const manualChangesCount =
    Object.keys(data.clauseOverrides ?? {}).length +
    Object.keys(data.subitemOverrides ?? {}).length +
    (data.deletedClauses ?? []).length;

  const updateClauseText = (key: string, text: string) => {
    onChange({
      ...data,
      clauseOverrides: { ...(data.clauseOverrides ?? {}), [key]: text },
    });
  };

  const restoreClause = (key: string) => {
    const nextOverrides = { ...(data.clauseOverrides ?? {}) };
    delete nextOverrides[key];
    onChange({ ...data, clauseOverrides: nextOverrides });
  };

  const deleteClause = (key: string) => {
    const nextDeleted = new Set(data.deletedClauses ?? []);
    nextDeleted.add(key);
    onChange({ ...data, deletedClauses: Array.from(nextDeleted) });
  };

  const updateSubitemText = (subKey: string, text: string) => {
    onChange({
      ...data,
      subitemOverrides: { ...(data.subitemOverrides ?? {}), [subKey]: text },
    });
  };

  const deleteSubitem = (subKey: string) => {
    onChange({
      ...data,
      subitemOverrides: { ...(data.subitemOverrides ?? {}), [subKey]: '' },
    });
  };

  const restoreAllManualText = () => {
    onChange({
      ...data,
      clauseOverrides: {},
      subitemOverrides: {},
      deletedClauses: [],
    });
  };

  const updateField = <K extends keyof ContractData>(
    key: K,
    value: ContractData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateClient = (key: keyof ContractData['client'], value: string) => {
    onChange({ ...data, client: { ...data.client, [key]: value } });
  };

  const updateProvider = (key: keyof ContractData['provider'], value: string) => {
    onChange({ ...data, provider: { ...data.provider, [key]: value } });
  };

  const inputClass =
    'w-full rounded-md border border-[#D4CCC0] bg-white px-3 py-2 text-[13px] text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1E3A5F] focus:outline-none focus:ring-1 focus:ring-[#1E3A5F]';
  const labelClass = 'mb-1 block text-[12px] font-medium text-[#57534E]';

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-8 lg:py-8 print-only-full">
      {/* Workspace Toolbar (hidden on print) */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#DFD9CE] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowEditor((s) => !s)}
            className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-[13px] font-medium transition-colors ${
              showEditor
                ? 'border-[#1E3A5F] bg-[#1E3A5F]/8 text-[#1E3A5F]'
                : 'border-[#D4CCC0] bg-white text-[#44403C] hover:bg-[#F2EEE7]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>{showEditor ? 'Skryť parametre' : 'Upraviť parametre'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNotes((s) => !s)}
            className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-[13px] font-medium transition-colors ${
              showNotes
                ? 'border-[#78350F]/40 bg-[#78350F]/8 text-[#78350F]'
                : 'border-[#D4CCC0] bg-white text-[#44403C] hover:bg-[#F2EEE7]'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{showNotes ? 'Právne poznámky: Zap.' : 'Právne poznámky: Vyp.'}</span>
          </button>

          <button
            type="button"
            onClick={() => setEditTextMode((s) => !s)}
            className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 text-[13px] font-medium transition-colors ${
              editTextMode
                ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                : 'border-[#D4CCC0] bg-white text-[#1C1917] hover:bg-[#F2EEE7]'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{editTextMode ? 'Hotovo (ukončiť úpravy)' : 'Upraviť text priamo'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCopyText}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#D4CCC0] bg-white px-3.5 py-2 text-[13px] font-medium text-[#1C1917] transition-colors hover:bg-[#F2EEE7]"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kopírovať text</span>
          </button>
          <button
            type="button"
            onClick={onDownloadDoc}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#1E3A5F] bg-white px-3.5 py-2 text-[13px] font-medium text-[#1E3A5F] transition-colors hover:bg-[#1E3A5F]/6"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stiahnuť Word (.docx)</span>
          </button>
          {onDownloadHtml && (
            <button
              type="button"
              onClick={onDownloadHtml}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#78350F]/40 bg-white px-3.5 py-2 text-[13px] font-medium text-[#78350F] transition-colors hover:bg-[#78350F]/6"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stiahnuť HTML</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            title="Obnoviť východiskový vzor"
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-[#D4CCC0] bg-white px-3 py-2 text-[13px] font-medium text-[#57534E] transition-colors hover:bg-[#F2EEE7] hover:text-[#1C1917]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Obnoviť</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div
        className={`grid grid-cols-1 gap-8 items-start ${
          showEditor ? 'lg:grid-cols-[360px_minmax(0,1fr)]' : 'lg:grid-cols-1'
        } print-only-full`}
      >
        {/* Left Sidebar Editor */}
        {showEditor && (
          <aside className="no-print rounded-lg border border-[#DFD9CE] bg-[#F2EEE7]/70 p-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
            <div className="mb-3 flex items-center gap-1 rounded-md bg-[#E7E1D6] p-1">
              {(
                [
                  { id: 'strany', label: 'Strany' },
                  { id: 'cena', label: 'Cena/DPH' },
                  { id: 'ochrana', label: 'Ochrana' },
                  { id: 'notar', label: 'Notár' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id)}
                  className={`flex-1 cursor-pointer whitespace-nowrap rounded px-2 py-1.5 text-[12px] font-medium transition-colors ${
                    editorTab === t.id
                      ? 'bg-white text-[#1E3A5F] shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {editorTab === 'strany' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Číslo zmluvy</label>
                    <input
                      type="text"
                      value={data.contractNumber}
                      onChange={(e) => updateField('contractNumber', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Dátum podpisu</label>
                    <input
                      type="text"
                      value={data.dateOfSigning}
                      onChange={(e) => updateField('dateOfSigning', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Miesto podpisu</label>
                  <input
                    type="text"
                    value={data.placeOfSigning}
                    onChange={(e) => updateField('placeOfSigning', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="border-t border-[#DFD9CE] pt-3">
                  <div className="mb-2 text-[12px] font-semibold text-[#1C1917]">
                    1. Objednávateľ (Predávajúci)
                  </div>
                  <div className="space-y-2.5">
                    <div>
                      <label className={labelClass}>Obchodné meno / Meno</label>
                      <input
                        type="text"
                        value={data.client.name}
                        onChange={(e) => updateClient('name', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelClass}>IČO</label>
                        <input
                          type="text"
                          value={data.client.ico}
                          onChange={(e) => updateClient('ico', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>DIČ</label>
                        <input
                          type="text"
                          value={data.client.dic}
                          onChange={(e) => updateClient('dic', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Sídlo</label>
                      <input
                        type="text"
                        value={data.client.seat}
                        onChange={(e) => updateClient('seat', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Štatutárny zástupca</label>
                      <input
                        type="text"
                        value={data.client.representative}
                        onChange={(e) => updateClient('representative', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>IBAN Objednávateľa</label>
                      <input
                        type="text"
                        value={data.client.iban}
                        onChange={(e) => updateClient('iban', e.target.value)}
                        className={`${inputClass} font-legal-mono text-[12px]`}
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#DFD9CE] pt-3">
                  <div className="mb-2 text-[12px] font-semibold text-[#1E3A5F]">
                    2. Poskytovateľ (Akvizičný manažér)
                  </div>
                  <div className="space-y-2.5">
                    <div>
                      <label className={labelClass}>Obchodné meno / Meno</label>
                      <input
                        type="text"
                        value={data.provider.name}
                        onChange={(e) => updateProvider('name', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={labelClass}>IČO</label>
                        <input
                          type="text"
                          value={data.provider.ico}
                          onChange={(e) => updateProvider('ico', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>IČ DPH</label>
                        <input
                          type="text"
                          value={data.provider.icdph}
                          onChange={(e) => updateProvider('icdph', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Sídlo</label>
                      <input
                        type="text"
                        value={data.provider.seat}
                        onChange={(e) => updateProvider('seat', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Zastúpený</label>
                      <input
                        type="text"
                        value={data.provider.representative}
                        onChange={(e) => updateProvider('representative', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>IBAN Poskytovateľa</label>
                      <input
                        type="text"
                        value={data.provider.iban}
                        onChange={(e) => updateProvider('iban', e.target.value)}
                        className={`${inputClass} font-legal-mono text-[12px]`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {editorTab === 'cena' && (
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Kategória transakcie</label>
                  <select
                    value={data.transactionCategory}
                    onChange={(e) =>
                      updateField(
                        'transactionCategory',
                        e.target.value as ContractData['transactionCategory']
                      )
                    }
                    className={inputClass}
                  >
                    {Object.entries(TRANSACTION_CATEGORY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Predmet prevodu (Čl. II a Príloha 1)</label>
                  <textarea
                    rows={4}
                    value={data.transactionSubject}
                    onChange={(e) => updateField('transactionSubject', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-[#DFD9CE] pt-3">
                  <div>
                    <label className={labelClass}>Určenie konečnej Kúpnej ceny</label>
                    <select
                      value={data.pricingMode}
                      onChange={(e) =>
                        updateField(
                          'pricingMode',
                          e.target.value as ContractData['pricingMode']
                        )
                      }
                      className={inputClass}
                    >
                      <option value="deferred_recommendation">
                        Odporučí Poskytovateľ až pred Kúpnou zmluvou
                      </option>
                      <option value="fixed_known">
                        Predbežne známa už pri podpise Zmluvy
                      </option>
                    </select>
                    {data.pricingMode === 'deferred_recommendation' && (
                      <p className="mt-1.5 text-[11.5px] leading-[1.45] text-[#57534E]">
                        Pri podpise ešte nie je konečná cena známa. Zmluva ju určuje cez
                        vzorec <strong className="text-[#1C1917]">Odmena = Kúpna cena − Cena Objednávateľa</strong>.
                      </p>
                    )}
                  </div>

                  {data.pricingMode === 'deferred_recommendation' && (
                    <div>
                      <label className={labelClass}>
                        Lehota Cenového odporúčania pred podpisom (dni)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={data.priceRecommendationNoticeDays}
                        onChange={(e) =>
                          updateField(
                            'priceRecommendationNoticeDays',
                            Number(e.target.value) || 5
                          )
                        }
                        className={`${inputClass} font-legal-mono`}
                      />
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>Cena Objednávateľa (pevná, EUR)</label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={data.clientBasePrice}
                      onChange={(e) =>
                        updateField('clientBasePrice', Number(e.target.value) || 0)
                      }
                      className={`${inputClass} font-legal-mono`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      {data.pricingMode === 'deferred_recommendation'
                        ? 'Modelová Kúpna cena pre ilustráciu (EUR)'
                        : 'Ponúkaná Kúpna cena (EUR)'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={data.offeredPurchasePrice}
                      onChange={(e) =>
                        updateField('offeredPurchasePrice', Number(e.target.value) || 0)
                      }
                      className={`${inputClass} font-legal-mono`}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Režim DPH na Odmene</label>
                  <select
                    value={data.vatRegime}
                    onChange={(e) =>
                      updateField('vatRegime', e.target.value as VatRegime)
                    }
                    className={inputClass}
                  >
                    <option value="gross_included">Platiteľ DPH — rozdiel je brutto (vrátane DPH)</option>
                    <option value="net_plus_vat">Platiteľ DPH — rozdiel je netto (+ DPH naviac)</option>
                    <option value="non_payer">Neplatiteľ DPH</option>
                  </select>
                </div>

                {data.vatRegime !== 'non_payer' && (
                  <div>
                    <label className={labelClass}>Sadzba DPH (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={data.vatRate}
                      onChange={(e) =>
                        updateField('vatRate', Number(e.target.value) || 23)
                      }
                      className={`${inputClass} font-legal-mono`}
                    />
                  </div>
                )}

                <div className="rounded-md border border-[#DFD9CE] bg-white p-3 text-[12.5px]">
                  <div className="flex justify-between py-1">
                    <span className="text-[#57534E]">Rozdiel (Odmena):</span>
                    <span className="font-legal-mono font-semibold text-[#1E3A5F]">
                      {formatEUR(Math.max(0, calc.grossSpread))}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#57534E]">Čistá Odmena bez DPH:</span>
                    <span className="font-legal-mono text-[#1C1917]">
                      {formatEUR(calc.providerNetRevenue)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#EBE6DF] pt-1.5 mt-1">
                    <span className="text-[#57534E]">Faktúra z úschovy:</span>
                    <span className="font-legal-mono font-semibold text-[#1C1917]">
                      {formatEUR(calc.providerTotalInvoice)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {editorTab === 'ochrana' && (
              <div className="space-y-4">
                <div className="text-[12px] leading-[1.45] text-[#57534E]">
                  Nastavenie prísnej konkurenčnej doložky (Čl. VI) a 3-úrovňovej zmluvnej
                  pokuty za priame obídenie Poskytovateľa (Čl. VII).
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 rounded-md border border-[#DFD9CE] bg-white p-3">
                  <input
                    type="checkbox"
                    checked={data.includeStrictNonCompete}
                    onChange={(e) =>
                      updateField('includeStrictNonCompete', e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 accent-[#1E3A5F]"
                  />
                  <span className="text-[12.5px] leading-[1.4] text-[#1C1917]">
                    <strong>Prísna konkurenčná doložka</strong>
                    <span className="block text-[#57534E]">
                      Zákaz konkurenčných sprostredkovateľov a priameho ponúkania zníženej
                      ceny registrovaným kupujúcim.
                    </span>
                  </span>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Ochrana (mesiace)</label>
                    <input
                      type="number"
                      min={6}
                      max={60}
                      value={data.protectionMonths}
                      onChange={(e) =>
                        updateField('protectionMonths', Number(e.target.value) || 36)
                      }
                      className={`${inputClass} font-legal-mono`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Konk. doložka (mes.)</label>
                    <input
                      type="number"
                      min={6}
                      max={60}
                      value={data.nonCompeteMonths}
                      onChange={(e) =>
                        updateField('nonCompeteMonths', Number(e.target.value) || 24)
                      }
                      className={`${inputClass} font-legal-mono`}
                    />
                  </div>
                </div>

                <div className="border-t border-[#DFD9CE] pt-3">
                  <div className="mb-2 text-[12px] font-semibold text-[#78350F]">
                    Pokuta za priame obídenie Poskytovateľa
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Percento z ceny (%)</label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={data.penaltyPercent}
                        onChange={(e) =>
                          updateField('penaltyPercent', Number(e.target.value) || 15)
                        }
                        className={`${inputClass} font-legal-mono`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Násobok Odmeny (×)</label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        step={0.5}
                        value={data.circumventionFeeMultiplier}
                        onChange={(e) =>
                          updateField(
                            'circumventionFeeMultiplier',
                            Number(e.target.value) || 2
                          )
                        }
                        className={`${inputClass} font-legal-mono`}
                      />
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Min. pokuta (EUR)</label>
                      <input
                        type="number"
                        min={0}
                        step={5000}
                        value={data.penaltyMinEUR}
                        onChange={(e) =>
                          updateField('penaltyMinEUR', Number(e.target.value) || 0)
                        }
                        className={`${inputClass} font-legal-mono`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Pokuta konk. (EUR)</label>
                      <input
                        type="number"
                        min={0}
                        step={5000}
                        value={data.nonCompetePenaltyEUR}
                        onChange={(e) =>
                          updateField('nonCompetePenaltyEUR', Number(e.target.value) || 0)
                        }
                        className={`${inputClass} font-legal-mono`}
                      />
                    </div>
                  </div>
                  <div className="mt-3 rounded-md border border-[#78350F]/25 bg-white p-2.5 text-[12px]">
                    <div className="flex justify-between">
                      <span className="text-[#57534E]">Rozhodná pokuta (najvyššia):</span>
                      <span className="font-legal-mono font-semibold text-[#78350F]">
                        {formatEUR(calc.penaltyAmount, false)}
                      </span>
                    </div>
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={data.includePriceFloorProtection}
                    onChange={(e) =>
                      updateField('includePriceFloorProtection', e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 accent-[#1E3A5F]"
                  />
                  <span className="text-[12.5px] text-[#1C1917]">
                    Ochrana Odmeny pri znížení ceny bez môjho súhlasu (Čl. 3.4)
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={data.includeExekucnyTitulNote}
                    onChange={(e) =>
                      updateField('includeExekucnyTitulNote', e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 accent-[#1E3A5F]"
                  />
                  <span className="text-[12.5px] text-[#1C1917]">
                    Opcia notárskej zápisnice ako exekučného titulu (Čl. 7.6)
                  </span>
                </label>

                <div>
                  <label className={labelClass}>Lehota na dôkaz predošlého kontaktu (prac. dni)</label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={data.priorContactProofDays}
                    onChange={(e) =>
                      updateField('priorContactProofDays', Number(e.target.value) || 3)
                    }
                    className={`${inputClass} font-legal-mono`}
                  />
                </div>
              </div>
            )}

            {editorTab === 'notar' && (
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Meno notára</label>
                  <input
                    type="text"
                    value={data.notaryName}
                    onChange={(e) => updateField('notaryName', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Adresa notárskeho úradu</label>
                  <input
                    type="text"
                    value={data.notaryOfficeAddress}
                    onChange={(e) => updateField('notaryOfficeAddress', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Kto hradí poplatok notárovi</label>
                  <select
                    value={data.notaryFeePaidBy}
                    onChange={(e) =>
                      updateField(
                        'notaryFeePaidBy',
                        e.target.value as ContractData['notaryFeePaidBy']
                      )
                    }
                    className={inputClass}
                  >
                    <option value="buyer">Kupujúci</option>
                    <option value="client">Objednávateľ</option>
                    <option value="shared">Objednávateľ a Poskytovateľ (50/50)</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Výplata do (prac. dní)</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={data.escrowReleaseDays}
                      onChange={(e) =>
                        updateField('escrowReleaseDays', Number(e.target.value) || 5)
                      }
                      className={`${inputClass} font-legal-mono`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Trvanie zmluvy (mes.)</label>
                    <input
                      type="number"
                      min={3}
                      max={60}
                      value={data.contractTermMonths}
                      onChange={(e) =>
                        updateField('contractTermMonths', Number(e.target.value) || 12)
                      }
                      className={`${inputClass} font-legal-mono`}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>E-mail Objednávateľa pre hlásenie</label>
                  <input
                    type="email"
                    value={data.notificationEmailClient}
                    onChange={(e) =>
                      updateField('notificationEmailClient', e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>E-mail Poskytovateľa</label>
                  <input
                    type="email"
                    value={data.notificationEmailProvider}
                    onChange={(e) =>
                      updateField('notificationEmailProvider', e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
                <div className="border-t border-[#DFD9CE] pt-3 space-y-3">
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-md border border-[#DFD9CE] bg-white p-3">
                    <input
                      type="checkbox"
                      checked={data.includeCoProviderOption}
                      onChange={(e) =>
                        updateField('includeCoProviderOption', e.target.checked)
                      }
                      className="mt-0.5 h-4 w-4 accent-[#1E3A5F]"
                    />
                    <span className="text-[12.5px] leading-[1.4] text-[#1C1917]">
                      <strong>Možnosť ďalšej s.r.o. v 2. zápisnici</strong>
                      <span className="block text-[#57534E]">
                        Rozdelenie Odmeny medzi viacerých Poskytovateľov (Čl. V ods. 5.3).
                      </span>
                    </span>
                  </label>

                  {data.includeCoProviderOption && (
                    <div className="space-y-2.5 rounded-md border border-[#DFD9CE] bg-white/70 p-3">
                      <div>
                        <label className={labelClass}>Obchodné meno ďalšej s.r.o.</label>
                        <input
                          type="text"
                          value={data.coProviderName}
                          onChange={(e) => updateField('coProviderName', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className={labelClass}>IČO</label>
                          <input
                            type="text"
                            value={data.coProviderIco}
                            onChange={(e) => updateField('coProviderIco', e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Podiel (%)</label>
                          <input
                            type="number"
                            min={1}
                            max={95}
                            value={data.coProviderSharePercent}
                            onChange={(e) =>
                              updateField(
                                'coProviderSharePercent',
                                Math.min(95, Math.max(0, Number(e.target.value) || 0))
                              )
                            }
                            className={`${inputClass} font-legal-mono`}
                          />
                        </div>
                      </div>
                      <div>
                        <label className={labelClass}>IBAN ďalšej s.r.o.</label>
                        <input
                          type="text"
                          value={data.coProviderIban}
                          onChange={(e) => updateField('coProviderIban', e.target.value)}
                          className={`${inputClass} font-legal-mono text-[12px]`}
                        />
                      </div>
                      <div className="border-t border-[#EBE6DF] pt-2 text-[11.5px] space-y-1">
                        <div className="flex justify-between">
                          <span className="text-[#57534E]">
                            Hlavný ({calc.primaryProviderSharePercent} %):
                          </span>
                          <span className="font-legal-mono font-medium text-[#1E3A5F]">
                            {formatEUR(calc.primaryProviderShareAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#57534E]">
                            Ďalšia s.r.o. ({data.coProviderSharePercent} %):
                          </span>
                          <span className="font-legal-mono font-medium text-[#1C1917]">
                            {formatEUR(calc.coProviderShareAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Riešenie sporov</label>
                  <select
                    value={data.disputeForum}
                    onChange={(e) =>
                      updateField(
                        'disputeForum',
                        e.target.value as ContractData['disputeForum']
                      )
                    }
                    className={inputClass}
                  >
                    <option value="courts">Všeobecné súdy SR</option>
                    <option value="arbitration">Rozhodcovský súd</option>
                  </select>
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Right Paper Document Canvas */}
        <article className="legal-sheet rounded-lg border border-[#DFD9CE] px-6 py-10 sm:px-12 sm:py-14 print-only-full">
          {/* Document Header */}
          <header className="border-b border-[#1C1917] pb-6 text-center">
            <div className="text-[11px] font-medium tracking-[0.14em] text-[#57534E]">
              Návrh zmluvy · Evidenčné číslo {data.contractNumber}
            </div>
            <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl">
              Zmluva o obchodnej a akvizičnej spolupráci
            </h1>
            <p className="mt-2 text-[13.5px] italic text-[#57534E]">
              uzatvorená ako nepomenovaná zmluva podľa § 269 ods. 2 zákona č. 513/1991 Zb.
              Obchodný zákonník v znení neskorších predpisov
            </p>
          </header>

          {/* Parties Identification Grid */}
          <section className="mt-8 grid grid-cols-1 gap-6 border-b border-[#DFD9CE] pb-8 md:grid-cols-2 print-avoid-break">
            <div className="rounded border border-[#DFD9CE] bg-[#FBF9F5]/60 p-4 text-[13px] leading-[1.55]">
              <div className="mb-2 text-[11px] font-semibold tracking-wide text-[#57534E]">
                1. Objednávateľ
              </div>
              <div className="font-semibold text-[#1C1917]">{data.client.name}</div>
              <div className="mt-1 text-[#44403C]">Sídlo: {data.client.seat}</div>
              <div className="text-[#44403C] tabular-nums">
                IČO: {data.client.ico} · DIČ: {data.client.dic}
              </div>
              <div className="text-[#44403C]">IČ DPH: {data.client.icdph}</div>
              <div className="text-[#44403C]">{data.client.register}</div>
              <div className="text-[#44403C]">Zastúpený: {data.client.representative}</div>
              <div className="mt-1 text-[#44403C] font-legal-mono text-[11.5px]">
                IBAN: {data.client.iban}
              </div>
              <div className="text-[#57534E] text-[12px] italic mt-1">
                (ďalej len „Objednávateľ“)
              </div>
            </div>

            <div className="rounded border border-[#DFD9CE] bg-[#FBF9F5]/60 p-4 text-[13px] leading-[1.55]">
              <div className="mb-2 text-[11px] font-semibold tracking-wide text-[#1E3A5F]">
                2. Poskytovateľ (akvizičný manažér)
              </div>
              <div className="font-semibold text-[#1C1917]">{data.provider.name}</div>
              <div className="mt-1 text-[#44403C]">Sídlo: {data.provider.seat}</div>
              <div className="text-[#44403C] tabular-nums">
                IČO: {data.provider.ico} · DIČ: {data.provider.dic}
              </div>
              <div className="text-[#44403C]">IČ DPH: {data.provider.icdph}</div>
              <div className="text-[#44403C]">{data.provider.register}</div>
              <div className="text-[#44403C]">Zastúpený: {data.provider.representative}</div>
              <div className="mt-1 text-[#44403C] font-legal-mono text-[11.5px]">
                IBAN: {data.provider.iban}
              </div>
              <div className="text-[#57534E] text-[12px] italic mt-1">
                (ďalej len „Poskytovateľ“; Objednávateľ a Poskytovateľ spolu ďalej len
                „Zmluvné strany“)
              </div>
            </div>
          </section>

          {/* Inline edit info bar */}
          {(editTextMode || manualChangesCount > 0) && (
            <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#DFD9CE] bg-[#FBF9F5] px-4 py-3 text-[12.5px] text-[#44403C]">
              <span>
                {editTextMode
                  ? 'Priame úpravy textu sú zapnuté. Každá zmena alebo vymazanie sa ukladá automaticky a prejaví sa aj v tlači, PDF a Word (.docx).'
                  : `V zmluve máte uložené ručné úpravy alebo vymazané body (${manualChangesCount}). Zostanú zachované aj v exporte (.docx) a po obnovení stránky.`}
              </span>
              {manualChangesCount > 0 && (
                <button
                  type="button"
                  onClick={restoreAllManualText}
                  className="cursor-pointer whitespace-nowrap font-medium text-[#78350F] underline-offset-2 hover:underline"
                >
                  Obnoviť pôvodné znenie ({manualChangesCount})
                </button>
              )}
            </div>
          )}

          {/* Articles */}
          <div className="mt-8 space-y-9">
            {articles.map((article) => (
              <section
                key={article.number}
                className={`grid grid-cols-1 gap-6 ${
                  showNotes ? 'xl:grid-cols-[minmax(0,1fr)_250px]' : ''
                } print-avoid-break`}
              >
                <div>
                  <h2 className="font-display border-b border-[#DFD9CE] pb-1.5 text-xl font-semibold text-[#1C1917]">
                    {article.number} — {article.title}
                  </h2>

                  <div className="mt-3.5 space-y-3 text-[14px] leading-[1.68] text-[#292524]">
                    {article.clauses.map((clause) => (
                      <div key={clause.key}>
                        {editTextMode ? (
                          <div className="rounded-md border border-[#DFD9CE] bg-[#FBF9F5]/60 p-3">
                            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                              <span className="font-semibold text-[#1C1917]">
                                Bod {clause.code}
                                {clause.isOverridden && (
                                  <span className="ml-2 font-normal text-[#1E3A5F]">
                                    (upravené ručne)
                                  </span>
                                )}
                              </span>
                              <div className="flex items-center gap-3">
                                {clause.isOverridden && (
                                  <button
                                    type="button"
                                    onClick={() => restoreClause(clause.key)}
                                    className="cursor-pointer text-[#1E3A5F] hover:underline"
                                  >
                                    Obnoviť pôvodné
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => deleteClause(clause.key)}
                                  className="inline-flex cursor-pointer items-center gap-1 text-[#78350F] hover:underline"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Zmazať bod</span>
                                </button>
                              </div>
                            </div>
                            <textarea
                              value={clause.text}
                              onChange={(e) =>
                                updateClauseText(clause.key, e.target.value)
                              }
                              rows={Math.max(2, Math.ceil(clause.text.length / 95))}
                              className="w-full rounded border border-[#D4CCC0] bg-white px-3 py-2 text-[13.5px] leading-[1.6] text-[#1C1917] focus:border-[#1E3A5F] focus:outline-none focus:ring-1 focus:ring-[#1E3A5F]"
                            />
                            {clause.subitemEntries && clause.subitemEntries.length > 0 && (
                              <div className="mt-2.5 ml-4 space-y-2">
                                {clause.subitemEntries.map((entry) => (
                                  <div
                                    key={entry.key}
                                    className="flex items-start gap-2"
                                  >
                                    <textarea
                                      value={entry.text}
                                      onChange={(e) =>
                                        updateSubitemText(entry.key, e.target.value)
                                      }
                                      rows={Math.max(1, Math.ceil(entry.text.length / 88))}
                                      className="flex-1 rounded border border-[#D4CCC0] bg-white px-2.5 py-1.5 text-[13px] leading-[1.5] text-[#44403C] focus:border-[#1E3A5F] focus:outline-none focus:ring-1 focus:ring-[#1E3A5F]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => deleteSubitem(entry.key)}
                                      title="Odstrániť podbod"
                                      className="mt-1 cursor-pointer rounded p-1.5 text-[#78350F] hover:bg-[#78350F]/10"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <>
                            <p className="text-justify">
                              <span className="font-semibold text-[#1C1917] mr-1.5">
                                {clause.code}
                              </span>
                              {clause.text}
                            </p>
                            {clause.subitems && clause.subitems.length > 0 && (
                              <ul className="mt-2 ml-5 space-y-1.5 text-[13.5px] leading-[1.6] text-[#44403C]">
                                {clause.subitems.map((sub, idx) => (
                                  <li key={idx} className="text-justify">
                                    {sub}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Editorial Margin Advisory Note (hidden in print) */}
                {showNotes && (
                  <aside className="no-print self-start rounded-md border border-[#DFD9CE] bg-[#FBF9F5] p-3.5 text-[12px] leading-[1.55] xl:mt-9">
                    <div
                      className={`mb-1 text-[11px] font-semibold tracking-wide ${
                        article.lawyerNote.riskLevel === 'critical'
                          ? 'text-[#78350F]'
                          : article.lawyerNote.riskLevel === 'tax'
                            ? 'text-[#1E3A5F]'
                            : 'text-[#14532D]'
                      }`}
                    >
                      {article.lawyerNote.riskLevel === 'critical'
                        ? 'Kľúčové riziko'
                        : article.lawyerNote.riskLevel === 'tax'
                          ? 'Daňová a GDPR poznámka'
                          : 'Ochrana Poskytovateľa'}
                    </div>
                    <div className="font-semibold text-[#1C1917]">
                      {article.lawyerNote.heading}
                    </div>
                    <p className="mt-1 text-[#57534E]">{article.lawyerNote.body}</p>
                  </aside>
                )}
              </section>
            ))}
          </div>

          {/* Signature Block */}
          <footer className="mt-14 border-t border-[#1C1917] pt-8 print-avoid-break">
            <p className="text-[14px] text-[#292524]">
              V <strong>{data.placeOfSigning}</strong>, dňa{' '}
              <strong>{data.dateOfSigning}</strong>
            </p>

            <div className="mt-16 grid grid-cols-1 gap-12 sm:grid-cols-2">
              <div className="text-center">
                <div className="mx-auto mb-2 w-64 border-b border-[#1C1917]" />
                <div className="text-[13px] font-semibold text-[#1C1917]">
                  Objednávateľ
                </div>
                <div className="mt-0.5 text-[12px] text-[#57534E]">
                  {data.client.representative}
                </div>
              </div>
              <div className="text-center">
                <div className="mx-auto mb-2 w-64 border-b border-[#1C1917]" />
                <div className="text-[13px] font-semibold text-[#1C1917]">
                  Poskytovateľ (akvizičný manažér)
                </div>
                <div className="mt-0.5 text-[12px] text-[#57534E]">
                  {data.provider.representative}
                </div>
              </div>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}
