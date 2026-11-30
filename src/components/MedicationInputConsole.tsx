import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Loader2, Plus, SearchCheck, Trash2 } from 'lucide-react';
import { CLINICAL_CASE_PRESETS } from '../data/clinicalPresets';
import type { ClinicalCasePreset } from '../types/pharmacology';

interface MedicationInputConsoleProps {
  medicationsText: string;
  patientContext: string;
  isLoading: boolean;
  onChangeMedications: (value: string) => void;
  onChangeContext: (value: string) => void;
  onAnalyze: () => void;
  onClearInput: () => void;
  onSelectPreset: (preset: ClinicalCasePreset) => void;
}

function countMedicationEntries(raw: string): number {
  return raw
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean).length;
}

export function MedicationInputConsole({
  medicationsText,
  patientContext,
  isLoading,
  onChangeMedications,
  onChangeContext,
  onAnalyze,
  onClearInput,
  onSelectPreset,
}: MedicationInputConsoleProps) {
  const [quickDrug, setQuickDrug] = useState('');
  const entryCount = countMedicationEntries(medicationsText);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isLoading && medicationsText.trim().length > 0) {
      onAnalyze();
    }
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!isLoading && medicationsText.trim().length > 0) {
        onAnalyze();
      }
    }
  };

  const handleAddQuickDrug = () => {
    const trimmed = quickDrug.trim();
    if (!trimmed) return;
    const nextValue = medicationsText.trim()
      ? `${medicationsText.trim()}\n${trimmed}`
      : trimmed;
    onChangeMedications(nextValue);
    setQuickDrug('');
  };

  const handleQuickDrugKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddQuickDrug();
    }
  };

  return (
    <aside className="w-full lg:w-[420px] xl:w-[440px] shrink-0 space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Danh sách thuốc bệnh nhân đang dùng
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Nhập mỗi thuốc một dòng hoặc ngăn cách bằng dấu phẩy.
            </p>
          </div>
          {medicationsText.trim().length > 0 && (
            <button
              type="button"
              onClick={onClearInput}
              disabled={isLoading}
              aria-label="Xóa danh sách thuốc hiện tại"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 px-2 rounded hover:bg-slate-50 disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xóa</span>
            </button>
          )}
        </div>

        <form onSubmit={handleFormSubmit} className="pt-4 space-y-4">
          <div>
            <label
              htmlFor="quick-drug-input"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Thêm nhanh từng thuốc (hoạt chất hoặc biệt dược)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="quick-drug-input"
                type="text"
                value={quickDrug}
                onChange={(e) => setQuickDrug(e.target.value)}
                onKeyDown={handleQuickDrugKeyDown}
                placeholder="Ví dụ: Warfarin 5mg"
                disabled={isLoading}
                className="flex-1 min-w-0 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-colors"
              />
              <button
                type="button"
                onClick={handleAddQuickDrug}
                disabled={isLoading || quickDrug.trim().length === 0}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thêm</span>
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="medications-input"
                className="block text-xs font-medium text-slate-700"
              >
                Đơn thuốc cần kiểm tra
              </label>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {entryCount} mục thuốc
              </span>
            </div>
            <textarea
              id="medications-input"
              rows={6}
              value={medicationsText}
              onChange={(e) => onChangeMedications(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              disabled={isLoading}
              placeholder={'Warfarin 5mg\nAspirin 81mg\nAmiodarone 200mg\nOmeprazole 20mg'}
              className="w-full px-3.5 py-2.5 text-sm leading-relaxed bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-colors font-sans resize-y"
            />
          </div>

          <div>
            <label
              htmlFor="patient-context-input"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Thông tin bệnh nhân bổ sung (tùy chọn)
            </label>
            <input
              id="patient-context-input"
              type="text"
              value={patientContext}
              onChange={(e) => onChangeContext(e.target.value)}
              disabled={isLoading}
              placeholder="Ví dụ: Nam 68 tuổi, eGFR 45 mL/phút, tiền sử loét dạ dày"
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-colors"
            />
          </div>

          <div className="pt-1 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              Phím tắt: <span className="font-mono text-slate-700">Ctrl + Enter</span>
            </span>
            <button
              type="submit"
              disabled={isLoading || medicationsText.trim().length < 2}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Đang phân tích...</span>
                </>
              ) : (
                <>
                  <SearchCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Phân tích</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <section
        id="presets"
        aria-labelledby="presets-heading"
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
      >
        <div className="pb-3 border-b border-slate-100">
          <h3 id="presets-heading" className="text-sm font-semibold text-slate-900">
            Ca lâm sàng thực hành
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Chọn nhanh một đơn thuốc mẫu để nạp vào ô nhập liệu và rà soát tương tác.
          </p>
        </div>

        <div className="divide-y divide-slate-100 mt-1">
          {CLINICAL_CASE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={isLoading}
              onClick={() => onSelectPreset(preset)}
              className="w-full text-left py-3 first:pt-3 last:pb-1 group cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-blue-700 rounded"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-slate-900 group-hover:text-blue-700 transition-colors">
                  {preset.title}
                </span>
                <span className="text-xs text-slate-500 shrink-0">{preset.specialty}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                {preset.learningFocus}
              </p>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}
