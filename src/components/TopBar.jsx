import { useEffect, useState } from 'react';
import { Plus, RefreshCw, Trash2, UserPlus } from 'lucide-react';

function getBeBadge(beStatus) {
  if (beStatus === 'gemini') {
    return {
      label: 'BE: Gemini AI',
      cls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    };
  }
  if (beStatus === 'demo-ai') {
    return {
      label: 'BE: Demo AI',
      cls: 'bg-sky-50 text-sky-700 border-sky-200',
    };
  }
  if (beStatus === 'offline') {
    return {
      label: 'BE: Mất kết nối',
      cls: 'bg-red-50 text-red-700 border-red-200',
    };
  }
  return {
    label: 'Đang kết nối...',
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
  };
}

export function TopBar({
  lastUpdated,
  isRunning,
  beStatus,
  ceoName,
  onToggleRunning,
  onRefreshState,
  onResetSample,
  onOpenAssign,
  onOpenAddAgent,
}) {
  const badge = getBeBadge(beStatus);
  const [liveTime, setLiveTime] = useState(() =>
    new Date().toLocaleTimeString('vi-VN', { hour12: false })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTime(new Date().toLocaleTimeString('vi-VN', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-white border-b border-slate-200/80 shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-base shadow-sm">
          R
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-900 leading-tight">
            Routine - CX Office
          </h1>
          <p className="text-xs text-slate-500">
            Giám đốc điều hành trụ sở: {ceoName || 'Đang tải...'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border ${badge.cls}`}>
          {badge.label}
        </span>

        <span
          title={`Lần đồng bộ server gần nhất: ${lastUpdated}`}
          className="text-xs text-slate-500 bg-slate-100 px-2.5 py-1.5 rounded-lg font-mono tabular-nums"
        >
          cập nhật {liveTime}
        </span>

        <button
          type="button"
          onClick={onToggleRunning}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
            isRunning
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
            }`}
          />
          <span>{isRunning ? 'Đang chạy' : 'Tạm dừng'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenAddAgent}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 transition"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Thêm Agent</span>
        </button>

        <button
          type="button"
          onClick={onOpenAssign}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Giao việc</span>
        </button>

        <button
          type="button"
          onClick={onRefreshState}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới</span>
        </button>

        <button
          type="button"
          onClick={onResetSample}
          title="Xóa toàn bộ task và lịch sử trong SQLite"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-red-600 border border-red-200 hover:bg-red-50 transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Reset DB</span>
        </button>
      </div>
    </header>
  );
}
