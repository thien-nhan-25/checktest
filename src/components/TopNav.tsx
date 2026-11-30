interface TopNavProps {
  onResetSession: () => void;
  onNavigateSection: (sectionId: string) => void;
  hasResults: boolean;
}

export function TopNav({
  onResetSession,
  onNavigateSection,
  hasResults,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#workspace"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('workspace');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
        >
          PharmCheck Lab
        </a>

        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#workspace"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('workspace');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Tra cứu đơn thuốc
          </a>
          <a
            href="#presets"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('presets');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Ca lâm sàng mẫu
          </a>
          <a
            href="#severity-guide"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('severity-guide');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Phân loại mức độ
          </a>
          <a
            href="#history-section"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('history-section');
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Lịch sử tra cứu
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onResetSession}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {hasResults ? 'Tạo ca mới' : 'Xóa danh sách'}
          </button>
        </div>
      </div>
    </header>
  );
}
