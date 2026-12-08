import { useState } from 'react';
import { X } from 'lucide-react';

export function AssignTaskModal({
  rooms,
  presets = [],
  ceoName,
  defaultRoomId,
  onClose,
  onSubmit,
}) {
  const assignableRooms = rooms.filter((r) => !r.isRecreation && !r.isShared);
  const initialRoom =
    assignableRooms.find((r) => r.id === defaultRoomId)?.id ||
    assignableRooms[0]?.id ||
    '';

  const [title, setTitle] = useState('');
  const [sourceRoomId, setSourceRoomId] = useState(initialRoom);
  const [tag, setTag] = useState('');
  const [summary, setSummary] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !sourceRoomId) return;
    onSubmit({ title, sourceRoomId, tag, summary });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Giao việc mới từ Phòng CX</h3>
            <p className="text-xs text-slate-500">
              Dispatcher sẽ điều phối agent xử lý → qua QA-QC → gửi {ceoName || 'Giám đốc'} duyệt
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {presets.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gợi ý nhanh
              </label>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((p) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() => {
                      setTitle(p.title);
                      setSourceRoomId(p.sourceRoomId);
                      setTag(p.tag);
                    }}
                    className="text-[11px] px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition text-left"
                  >
                    + {p.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tên đầu việc *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Đăng ký template ZNS chăm sóc sau mua"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phòng ban phụ trách
              </label>
              <select
                value={sourceRoomId}
                onChange={(e) => setSourceRoomId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
              >
                {assignableRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nhãn (tùy chọn)
              </label>
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="VD: mẫu, gấp..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mô tả yêu cầu
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder={`Ghi chú tiêu chí đầu ra để QA-QC và ${ceoName || 'Giám đốc'} đối soát...`}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white shadow-sm"
            >
              Giao việc ngay
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
