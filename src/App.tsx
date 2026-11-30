/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { TopNav } from './components/TopNav';
import { MedicationInputConsole } from './components/MedicationInputConsole';
import { SeverityGuidePanel } from './components/SeverityGuidePanel';
import { AnalysisResultsPanel } from './components/AnalysisResultsPanel';
import type {
  AnalysisResult,
  ClinicalCasePreset,
  LookupHistoryEntry,
} from './types/pharmacology';

const HISTORY_STORAGE_KEY = 'pharmcheck_lookup_history_v1';

export default function App() {
  const [medicationsText, setMedicationsText] = useState('');
  const [patientContext, setPatientContext] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analyzedContext, setAnalyzedContext] = useState('');
  const [history, setHistory] = useState<LookupHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const runAnalysis = async (medsOverride?: string, ctxOverride?: string) => {
    const medsToAnalyze = (medsOverride ?? medicationsText).trim();
    const ctxToAnalyze = (ctxOverride ?? patientContext).trim();

    if (medsToAnalyze.length < 2) {
      setErrorMsg('Vui lòng nhập danh sách thuốc bệnh nhân đang dùng trước khi phân tích.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          medicationsText: medsToAnalyze,
          patientContext: ctxToAnalyze,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          data && typeof data.error === 'string'
            ? data.error
            : 'Không thể hoàn tất phân tích tương tác thuốc. Vui lòng thử lại.';
        setErrorMsg(message);
        return;
      }

      const analysisResult = data as AnalysisResult;
      setResult(analysisResult);
      setAnalyzedContext(ctxToAnalyze);

      const newEntry: LookupHistoryEntry = {
        id: `${Date.now()}`,
        timestamp: Date.now(),
        medicationsText: medsToAnalyze,
        patientContext: ctxToAnalyze || undefined,
        totalInteractions: analysisResult.totalInteractions,
        highestSeverity: analysisResult.highestSeverity,
        result: analysisResult,
      };

      setHistory((prev) => [newEntry, ...prev].slice(0, 8));
    } catch {
      setErrorMsg(
        'Lỗi kết nối tới máy chủ phân tích. Vui lòng kiểm tra kết nối mạng và thử lại.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (preset: ClinicalCasePreset) => {
    setMedicationsText(preset.medicationsText);
    setPatientContext(preset.patientContext);
    setErrorMsg(null);
    runAnalysis(preset.medicationsText, preset.patientContext);
  };

  const handleResetSession = () => {
    setMedicationsText('');
    setPatientContext('');
    setResult(null);
    setAnalyzedContext('');
    setErrorMsg(null);
    const inputEl = document.getElementById('medications-input');
    if (inputEl) {
      inputEl.focus();
    }
  };

  const handleClearInput = () => {
    setMedicationsText('');
    setPatientContext('');
    setErrorMsg(null);
  };

  const handleLoadHistory = (entry: LookupHistoryEntry) => {
    setMedicationsText(entry.medicationsText);
    setPatientContext(entry.patientContext ?? '');
    setAnalyzedContext(entry.patientContext ?? '');
    setResult(entry.result);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleNavigateSection = (sectionId: string) => {
    if ((sectionId === 'severity-guide' || sectionId === 'history-section') && result) {
      setResult(null);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav
        onResetSession={handleResetSession}
        onNavigateSection={handleNavigateSection}
        hasResults={result !== null}
      />

      <main id="workspace" className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="max-w-3xl mb-8">
          <p className="text-xs font-medium text-blue-700">
            Dành cho sinh viên Dược · Hỗ trợ thực hành Dược lâm sàng
          </p>
          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-slate-900 mt-1.5 text-balance leading-tight">
            Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mt-2.5">
            Đóng vai dược sĩ lâm sàng kiểm tra tương tác cặp đôi tiềm ẩn, phân loại mức độ
            nghiêm trọng và giải thích cơ chế dược lý ngắn gọn kèm khuyến nghị theo dõi.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-8">
          <MedicationInputConsole
            medicationsText={medicationsText}
            patientContext={patientContext}
            isLoading={isLoading}
            onChangeMedications={setMedicationsText}
            onChangeContext={setPatientContext}
            onAnalyze={() => runAnalysis()}
            onClearInput={handleClearInput}
            onSelectPreset={handleSelectPreset}
          />

          <div className="flex-1 min-w-0 w-full space-y-6">
            {errorMsg && (
              <div
                role="alert"
                className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3"
              >
                <AlertCircle
                  className="w-5 h-5 text-rose-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="text-sm text-rose-900">
                  <p className="font-semibold">Không thể thực hiện phân tích</p>
                  <p className="mt-0.5 text-rose-800">{errorMsg}</p>
                </div>
              </div>
            )}

            {isLoading ? (
              <section
                aria-live="polite"
                className="bg-white border border-slate-200 rounded-xl p-8 sm:p-12 flex flex-col items-center justify-center text-center"
              >
                <Loader2
                  className="w-7 h-7 text-blue-700 animate-spin"
                  aria-hidden="true"
                />
                <h3 className="text-base font-semibold text-slate-900 mt-4">
                  Dược sĩ lâm sàng đang rà soát đơn thuốc
                </h3>
                <p className="text-sm text-slate-600 max-w-md mt-1.5 leading-relaxed">
                  Đang đối chiếu hoạt chất, kiểm tra chuyển hóa qua enzym gan CYP450,
                  tương tác dược lực học và phân loại mức độ nghiêm trọng.
                </p>
              </section>
            ) : result ? (
              <AnalysisResultsPanel result={result} patientContext={analyzedContext} />
            ) : (
              <SeverityGuidePanel
                history={history}
                onLoadHistory={handleLoadHistory}
                onClearHistory={handleClearHistory}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>PharmCheck Lab · Trợ lý Học tập Dược lâm sàng</span>
          <span>
            Chỉ sử dụng cho mục đích đào tạo, không thay thế quyết định điều trị y khoa.
          </span>
        </div>
      </footer>
    </div>
  );
}
