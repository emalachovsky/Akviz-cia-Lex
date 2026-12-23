import { useEffect, useMemo, useState } from 'react';
import type { ActiveView, ContractData } from './types/contract';
import { calculateEscrow, DEFAULT_CONTRACT_DATA } from './data/defaultContract';
import { buildContractPlainText, downloadContractDocx } from './utils/exportContract';
import { TopBar } from './components/TopBar';
import { ConceptView } from './components/ConceptView';
import { ContractDocumentView } from './components/ContractDocumentView';
import { AnnexesView } from './components/AnnexesView';
import { NotaryCalculatorView } from './components/NotaryCalculatorView';

const STORAGE_KEY = 'akvizicialex_contract_v2';

function loadInitialData(): ContractData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONTRACT_DATA;
    const parsed = JSON.parse(raw) as Partial<ContractData>;
    return {
      ...DEFAULT_CONTRACT_DATA,
      ...parsed,
      client: { ...DEFAULT_CONTRACT_DATA.client, ...(parsed.client ?? {}) },
      provider: { ...DEFAULT_CONTRACT_DATA.provider, ...(parsed.provider ?? {}) },
      clauseOverrides: parsed.clauseOverrides ?? {},
      subitemOverrides: parsed.subitemOverrides ?? {},
      deletedClauses: Array.isArray(parsed.deletedClauses)
        ? parsed.deletedClauses
        : [],
    };
  } catch {
    return DEFAULT_CONTRACT_DATA;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('koncept');
  const [contractData, setContractData] = useState<ContractData>(loadInitialData);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(contractData));
    } catch {
      // Ignore storage quota errors
    }
  }, [contractData]);

  const calc = useMemo(() => calculateEscrow(contractData), [contractData]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2800);
  };

  const handlePrint = () => {
    if (activeView === 'koncept' || activeView === 'kalkulacka') {
      setActiveView('zmluva');
      window.setTimeout(() => window.print(), 120);
    } else {
      window.print();
    }
  };

  const handleReset = () => {
    setContractData(DEFAULT_CONTRACT_DATA);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast('Východiskový návrh zmluvy bol obnovený.');
  };

  const handleCopyContract = async () => {
    const text = buildContractPlainText(contractData, calc);
    try {
      await navigator.clipboard.writeText(text);
      showToast('Celý text zmluvy bol skopírovaný do schránky.');
    } catch {
      showToast('Kopírovanie sa nepodarilo. Použite export do Word (.docx).');
    }
  };

  const handleDownloadDocx = async () => {
    try {
      await downloadContractDocx(contractData, calc);
      showToast('Súbor Word (.docx) vrátane príloh bol vygenerovaný.');
    } catch {
      showToast('Nepodarilo sa vygenerovať súbor .docx.');
    }
  };

  const isOfflineFile =
    typeof window !== 'undefined' && window.location.protocol === 'file:';

  const handleDownloadHtml = async () => {
    try {
      const response = await fetch('/AkviziciaLex.html', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('HTTP error');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'AkviziciaLex.html';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Samostatný súbor AkviziciaLex.html bol stiahnutý.');
    } catch {
      const fallback = document.createElement('a');
      fallback.href = '/AkviziciaLex.html';
      fallback.download = 'AkviziciaLex.html';
      document.body.appendChild(fallback);
      fallback.click();
      document.body.removeChild(fallback);
      showToast('Otváram sťahovanie súboru AkviziciaLex.html.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onPrint={handlePrint}
      />

      <main className="flex-1">
        {activeView === 'koncept' && (
          <ConceptView
            data={contractData}
            calc={calc}
            onNavigate={setActiveView}
            onDownloadHtml={!isOfflineFile ? handleDownloadHtml : undefined}
          />
        )}

        {activeView === 'zmluva' && (
          <ContractDocumentView
            data={contractData}
            calc={calc}
            onChange={setContractData}
            onReset={handleReset}
            onCopyText={handleCopyContract}
            onDownloadDoc={handleDownloadDocx}
            onDownloadHtml={!isOfflineFile ? handleDownloadHtml : undefined}
          />
        )}

        {activeView === 'prilohy' && (
          <AnnexesView
            data={contractData}
            calc={calc}
            onChange={setContractData}
            onNotify={showToast}
          />
        )}

        {activeView === 'kalkulacka' && (
          <NotaryCalculatorView
            data={contractData}
            calc={calc}
            onChange={setContractData}
            onNavigate={setActiveView}
          />
        )}
      </main>

      <footer className="no-print border-t border-[#DFD9CE] bg-[#F2EEE7]/60">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-2 px-6 py-5 text-[12.5px] text-[#57534E] sm:flex-row sm:items-center lg:px-10">
          <span>
            AkvizíciaLex · Návrh nepomenovanej zmluvy podľa § 269 ods. 2 Obchodného zákonníka SR
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <span>Údaje sa priebežne ukladajú iba vo vašom prehliadači</span>
            {!isOfflineFile && (
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="cursor-pointer font-medium text-[#1E3A5F] underline-offset-2 hover:underline whitespace-nowrap"
              >
                Stiahnuť offline HTML
              </button>
            )}
          </div>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-6 right-6 z-50 rounded-md bg-[#1C1917] px-4 py-2.5 text-[13px] font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
