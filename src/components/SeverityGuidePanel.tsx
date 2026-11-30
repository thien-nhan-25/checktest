import { AlertTriangle, BookOpen, Clock, ShieldAlert } from 'lucide-react';
import type { LookupHistoryEntry } from '../types/pharmacology';

interface SeverityGuidePanelProps {
  history: LookupHistoryEntry[];
  onLoadHistory: (entry: LookupHistoryEntry) => void;
  onClearHistory: () => void;
}

export function SeverityGuidePanel({
  history,
  onLoadHistory,
  onClearHistory,
}: SeverityGuidePanelProps) {
  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-blue-700">
            Hướng dẫn dược lý lâm sàng
          </p>
          <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mt-1">
            Quy trình phân tích tương tác thuốc
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed mt-2">
            Nhập danh sách thuốc bệnh nhân đang sử dụng ở khung bên trái hoặc chọn một ca lâm
            sàng thực hành, sau đó nhấn <strong className="font-semibold text-slate-900">Phân tích</strong>.
            Hệ thống sẽ rà soát tương tác cặp đôi theo cơ chế Dược động học và Dược lực học,
            đồng thời phân loại mức độ nguy cơ.
          </p>
        </div>

        <div
          id="severity-guide"
          className="mt-6 pt-6 border-t border-slate-100 space-y-4"
        >
          <h3 className="text-sm font-semibold text-slate-900">
            Thang phân loại mức độ nghiêm trọng
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-rose-50/70 border border-rose-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-800">
                <span aria-hidden="true">✖</span>
                <span>Nghiêm trọng</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mt-2">
                Chống chỉ định hoặc có nguy cơ gây biến cố nặng, đe dọa tính mạng. Cần tránh
                phối hợp hoặc thay thế bằng thuốc an toàn hơn.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-amber-50/70 border border-amber-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                <span aria-hidden="true">▲</span>
                <span>Trung bình</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mt-2">
                Có thể làm thay đổi đáng kể hiệu quả hoặc độc tính. Cần hiệu chỉnh liều, giãn
                cách thời điểm dùng hoặc theo dõi xét nghiệm sát sao.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-sky-50/70 border border-sky-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-800">
                <span aria-hidden="true">●</span>
                <span>Nhẹ</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mt-2">
                Ảnh hưởng lâm sàng mức độ thấp, thường không cần thay đổi phác đồ nhưng cần
                theo dõi biểu hiện bất thường ở nhóm nguy cơ cao.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <BookOpen className="w-4 h-4 text-blue-700" aria-hidden="true" />
              <span>Cơ chế Dược động học (PK)</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
              Tác động lên quá trình ADME: tạo phức chelat giảm hấp thu tại ruột, cạnh tranh
              gắn protein huyết tương, cảm ứng hoặc ức chế hệ enzym gan CYP450 (CYP3A4,
              CYP2C9, CYP2D6), và ức chế bơm P-gp hoặc cạnh tranh thải trừ qua thận.
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ShieldAlert className="w-4 h-4 text-blue-700" aria-hidden="true" />
              <span>Cơ chế Dược lực học (PD)</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mt-1.5">
              Xảy ra tại thụ thể hoặc cơ quan đích: hiệp đồng làm tăng tác dụng/độc tính
              (xuất huyết tiêu hóa, kéo dài khoảng QT, hội chứng Serotonin, tăng kali máu)
              hoặc đối kháng làm giảm hiệu lực điều trị.
            </p>
          </div>
        </div>
      </section>

      <section
        id="history-section"
        className="bg-white border border-slate-200 rounded-xl p-6"
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-900">
              Lịch sử tra cứu gần đây
            </h3>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Xóa lịch sử
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-slate-500 pt-3">
            Chưa có lượt phân tích nào được lưu trong phiên trình duyệt này.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 mt-1">
            {history.map((item) => {
              const drugsPreview = item.medicationsText
                .split(/[\n,;]+/)
                .map((s) => s.trim())
                .filter(Boolean)
                .slice(0, 4)
                .join(' · ');
              const dateText = new Date(item.timestamp).toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onLoadHistory(item)}
                  className="w-full text-left py-3 flex items-center justify-between gap-4 hover:bg-slate-50/70 px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {drugsPreview}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {dateText} · {item.totalInteractions} tương tác phát hiện · Cao nhất:{' '}
                      {item.highestSeverity}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-blue-700 whitespace-nowrap shrink-0">
                    Xem lại
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle
          className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="text-xs text-slate-700 leading-relaxed">
          <strong className="font-semibold text-slate-900">
            Cảnh báo miễn trừ trách nhiệm y khoa:
          </strong>{' '}
          Công cụ phục vụ mục đích học tập và rèn luyện tư duy dược lâm sàng cho sinh viên Dược.
          Không sử dụng kết quả từ AI để thay thế quyết định kê đơn hoặc điều trị thực tế.
        </p>
      </div>
    </div>
  );
}
