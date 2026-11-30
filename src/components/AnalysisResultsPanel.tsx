import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileWarning,
  Info,
  Stethoscope,
} from 'lucide-react';
import type {
  AnalysisResult,
  DrugInteraction,
  InteractionSeverity,
} from '../types/pharmacology';

interface AnalysisResultsPanelProps {
  result: AnalysisResult;
  patientContext: string;
}

type SeverityFilter = 'Tất cả' | InteractionSeverity;

function getSeverityDisplay(severity: InteractionSeverity) {
  switch (severity) {
    case 'Nghiêm trọng':
      return {
        glyph: '✖',
        label: 'Nghiêm trọng',
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
        textClass: 'text-rose-700',
      };
    case 'Trung bình':
      return {
        glyph: '▲',
        label: 'Trung bình',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        textClass: 'text-amber-700',
      };
    case 'Nhẹ':
      return {
        glyph: '●',
        label: 'Nhẹ',
        badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
        textClass: 'text-sky-700',
      };
  }
}

function InteractionCard({ interaction }: { interaction: DrugInteraction }) {
  const sev = getSeverityDisplay(interaction.severity);

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 bg-slate-50/60 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-base font-semibold text-slate-900">
            {interaction.drugA}{' '}
            <span className="text-slate-400 font-normal mx-1" aria-hidden="true">
              +
            </span>{' '}
            {interaction.drugB}
          </h4>
          <p className="text-xs text-slate-500 mt-0.5 font-mono">
            {interaction.mechanismType}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border whitespace-nowrap shrink-0 ${sev.badgeClass}`}
        >
          <span aria-hidden="true">{sev.glyph}</span>
          <span>Mức độ: {sev.label}</span>
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        <div className="px-5 py-3.5">
          <dt className="text-xs font-semibold text-slate-500">Cơ chế tương tác</dt>
          <dd className="text-sm text-slate-800 leading-relaxed mt-1">
            {interaction.mechanismBrief}
          </dd>
        </div>

        <div className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <dt className="text-xs font-semibold text-slate-500">Hậu quả lâm sàng</dt>
            <dd className="text-sm text-slate-800 leading-relaxed mt-1">
              {interaction.clinicalEffect}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-slate-500">
              Khuyến nghị xử trí của Dược sĩ
            </dt>
            <dd className="text-sm text-slate-800 leading-relaxed mt-1">
              {interaction.managementAdvice}
            </dd>
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50/40 flex flex-wrap items-baseline gap-2">
          <span className="text-xs font-semibold text-slate-600 shrink-0">
            Thông số cần theo dõi:
          </span>
          <span className="text-xs text-slate-700 font-mono">
            {interaction.monitoringParameters}
          </span>
        </div>
      </div>
    </article>
  );
}

export function AnalysisResultsPanel({
  result,
  patientContext,
}: AnalysisResultsPanelProps) {
  const [filter, setFilter] = useState<SeverityFilter>('Tất cả');
  const [copied, setCopied] = useState(false);

  const filteredInteractions =
    filter === 'Tất cả'
      ? result.interactions
      : result.interactions.filter((item) => item.severity === filter);

  const handleCopyReport = async () => {
    const lines: string[] = [
      'BÁO CÁO PHÂN TÍCH TƯƠNG TÁC THUỐC (PHARMCHECK LAB)',
      `Số thuốc phân tích: ${result.analyzedDrugs.length} | Tổng tương tác phát hiện: ${result.totalInteractions} | Mức độ cao nhất: ${result.highestSeverity}`,
      '',
      `Nhận định tổng quan: ${result.clinicalSummary}`,
      '',
    ];

    if (result.interactions.length > 0) {
      lines.push('CHI TIẾT TƯƠNG TÁC:');
      result.interactions.forEach((item, idx) => {
        lines.push(
          `${idx + 1}. ${item.drugA} + ${item.drugB} [${item.severity} · ${item.mechanismType}]`,
        );
        lines.push(`   - Cơ chế: ${item.mechanismBrief}`);
        lines.push(`   - Hậu quả lâm sàng: ${item.clinicalEffect}`);
        lines.push(`   - Xử trí: ${item.managementAdvice}`);
        lines.push(`   - Theo dõi: ${item.monitoringParameters}`);
      });
    } else {
      lines.push('Không phát hiện tương tác thuốc - thuốc đáng kể về mặt lâm sàng.');
    }

    if (result.studyTakeaway) {
      lines.push('', `Điểm ghi nhớ cho sinh viên Dược: ${result.studyTakeaway}`);
    }

    lines.push('', result.disclaimer);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silently if clipboard permission unavailable
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-blue-700">
              <Stethoscope className="w-4 h-4" aria-hidden="true" />
              <span>Kết quả đánh giá của Dược sĩ lâm sàng</span>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mt-1">
              Báo cáo rà soát tương tác thuốc
            </h2>
            {patientContext.trim().length > 0 && (
              <p className="text-xs text-slate-500 mt-1">
                Bối cảnh bệnh nhân: <span className="text-slate-700">{patientContext}</span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sao chép báo cáo</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-b border-slate-100">
          <div>
            <div className="text-xs text-slate-500">Số thuốc rà soát</div>
            <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {result.analyzedDrugs.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Cặp tương tác</div>
            <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {result.totalInteractions}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Nghiêm trọng</div>
            <div
              className={`text-2xl font-semibold font-mono tabular-nums mt-1 ${
                result.severityCounts.major > 0 ? 'text-rose-700' : 'text-slate-900'
              }`}
            >
              {result.severityCounts.major}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Trung bình / Nhẹ</div>
            <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
              {result.severityCounts.moderate}{' '}
              <span className="text-sm font-normal text-slate-400">/</span>{' '}
              {result.severityCounts.minor}
            </div>
          </div>
        </div>

        <div className="pt-5">
          <h3 className="text-xs font-semibold text-slate-500">
            Nhận định lâm sàng tổng quan
          </h3>
          <p className="text-sm text-slate-800 leading-relaxed mt-1.5">
            {result.clinicalSummary}
          </p>
        </div>

        {result.analyzedDrugs.length > 0 && (
          <div className="mt-5 pt-5 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-500 mb-3">
              Danh mục hoạt chất &amp; nhóm dược lý nhận diện
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-2 px-3 font-semibold">Tên nhập vào</th>
                    <th className="py-2 px-3 font-semibold">Hoạt chất chuẩn (INN)</th>
                    <th className="py-2 px-3 font-semibold">Nhóm dược lý</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.analyzedDrugs.map((drug, idx) => (
                    <tr key={`${drug.inputName}-${idx}`} className="bg-white">
                      <td className="py-2 px-3 font-medium text-slate-900">
                        {drug.inputName}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-700">
                        {drug.activeIngredient}
                      </td>
                      <td className="py-2 px-3 text-slate-600">
                        {drug.recognized ? (
                          drug.drugClass
                        ) : (
                          <span className="text-amber-700">
                            Chưa xác định rõ ({drug.drugClass})
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <section aria-label="Chi tiết tương tác thuốc" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900">
            Chi tiết tương tác thuốc tiềm ẩn
          </h3>

          {result.interactions.length > 0 && (
            <div
              role="tablist"
              aria-label="Lọc theo mức độ nghiêm trọng"
              className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg overflow-x-auto"
            >
              {(
                [
                  { id: 'Tất cả', count: result.totalInteractions },
                  { id: 'Nghiêm trọng', count: result.severityCounts.major },
                  { id: 'Trung bình', count: result.severityCounts.moderate },
                  { id: 'Nhẹ', count: result.severityCounts.minor },
                ] as { id: SeverityFilter; count: number }[]
              ).map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.id} ({tab.count})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {result.interactions.length === 0 ? (
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-6 flex items-start gap-3.5">
            <CheckCircle2
              className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h4 className="text-sm font-semibold text-emerald-950">
                ✓ Không phát hiện tương tác thuốc đáng kể về mặt lâm sàng
              </h4>
              <p className="text-xs text-emerald-900/90 leading-relaxed mt-1">
                Với danh sách thuốc đã nhập, hiện chưa ghi nhận tương tác thuốc - thuốc ở
                mức độ Nhẹ, Trung bình hay Nghiêm trọng. Sinh viên vẫn cần kiểm tra liều
                dùng theo chức năng gan, thận và tương tác với thức ăn/dược liệu nếu có.
              </p>
            </div>
          </div>
        ) : filteredInteractions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-center">
            <p className="text-sm text-slate-600">
              Không có tương tác nào thuộc mức độ <strong>{filter}</strong> trong đơn thuốc
              này.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInteractions.map((interaction, idx) => (
              <InteractionCard
                key={interaction.id || `${interaction.drugA}-${interaction.drugB}-${idx}`}
                interaction={interaction}
              />
            ))}
          </div>
        )}
      </section>

      {result.studyTakeaway && (
        <section className="bg-blue-50/60 border border-blue-200 rounded-xl p-5 flex items-start gap-3">
          <Info
            className="w-4 h-4 text-blue-700 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h4 className="text-xs font-semibold text-blue-950">
              Điểm cốt lõi cho sinh viên Dược
            </h4>
            <p className="text-sm text-blue-950/90 leading-relaxed mt-1">
              {result.studyTakeaway}
            </p>
          </div>
        </section>
      )}

      <footer
        aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
        className="bg-slate-100 border border-slate-300 rounded-xl p-4 sm:p-5 flex items-start gap-3.5"
      >
        {result.severityCounts.major > 0 ? (
          <FileWarning
            className="w-5 h-5 text-rose-700 shrink-0 mt-0.5"
            aria-hidden="true"
          />
        ) : (
          <AlertTriangle
            className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
            aria-hidden="true"
          />
        )}
        <div className="text-xs text-slate-700 leading-relaxed">
          <p className="font-semibold text-slate-900 mb-1">
            Miễn trừ trách nhiệm y khoa
          </p>
          <p>{result.disclaimer}</p>
        </div>
      </footer>
    </div>
  );
}
