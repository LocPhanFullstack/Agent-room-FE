import { useState } from 'react';
import { CheckCircle2, Loader2, X, AlertCircle } from 'lucide-react';
import { officeApi } from '../services/api.js';

const PROVIDERS = [
  {
    id: 'system',
    label: 'Gemini mặc định của hệ thống',
    defaultModel: 'gemini-3.5-flash-lite',
    needsKey: false,
    needsUrl: false,
  },
  {
    id: 'gemini',
    label: 'Google Gemini (API Key riêng)',
    defaultModel: 'gemini-3.5-flash-lite',
    needsKey: true,
    needsUrl: false,
  },
  {
    id: 'openai',
    label: 'OpenAI (ChatGPT / GPT-4o)',
    defaultModel: 'gpt-4o-mini',
    needsKey: true,
    needsUrl: false,
  },
  {
    id: 'anthropic',
    label: 'Anthropic (Claude)',
    defaultModel: 'claude-3-5-haiku-latest',
    needsKey: true,
    needsUrl: false,
  },
  {
    id: 'openai_compatible',
    label: 'Custom / Ollama / Groq / OpenRouter',
    defaultModel: 'llama3.2',
    needsKey: false,
    needsUrl: true,
  },
];

export function AddAgentModal({ rooms, defaultRoomId, onClose, onSubmit }) {
  const assignableRooms = rooms.filter((r) => !r.isRecreation && !r.isShared);
  const initialRoom =
    assignableRooms.find((r) => r.id === defaultRoomId)?.id ||
    assignableRooms[0]?.id ||
    '';

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [roomId, setRoomId] = useState(initialRoom);
  const [provider, setProvider] = useState('openai');
  const [model, setModel] = useState('gpt-4o-mini');
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('http://127.0.0.1:11434/v1');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [testState, setTestState] = useState(null); // { loading, ok, message }

  const activeProvider = PROVIDERS.find((p) => p.id === provider) || PROVIDERS[0];

  const handleProviderChange = (nextId) => {
    setProvider(nextId);
    const meta = PROVIDERS.find((p) => p.id === nextId);
    if (meta) setModel(meta.defaultModel);
    setTestState(null);
  };

  const handleTest = async () => {
    setTestState({ loading: true });
    try {
      const res = await officeApi.testAgentConnection({
        provider,
        model,
        apiKey,
        baseUrl: activeProvider.needsUrl ? baseUrl : undefined,
      });
      setTestState({
        loading: false,
        ok: res.ok,
        message: res.ok ? `${res.label}: ${res.reply}` : res.error,
      });
    } catch (err) {
      setTestState({ loading: false, ok: false, message: err.message });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !roomId) return;
    onSubmit({
      name,
      role,
      roomId,
      provider,
      model,
      apiKey: provider === 'system' ? '' : apiKey,
      baseUrl: activeProvider.needsUrl ? baseUrl : '',
      systemPrompt,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base font-bold text-slate-900">Thêm AI Agent của riêng bạn</h3>
            <p className="text-xs text-slate-500">
              Gắn OpenAI, Claude, Gemini riêng hoặc Ollama/Groq để xử lý công việc trong phòng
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

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tên Agent *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Claude Writer"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phòng ban *
              </label>
              <select
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
              >
                {assignableRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Vai trò / Chức danh
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="VD: Subagent · Chuyên gia viết kịch bản bán hàng"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nhà cung cấp AI
                </label>
                <select
                  value={provider}
                  onChange={(e) => handleProviderChange(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
                >
                  {PROVIDERS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Model
                </label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="VD: gpt-4o-mini"
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
                />
              </div>
            </div>

            {activeProvider.needsUrl && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Base URL (OpenAI-compatible)
                </label>
                <input
                  type="text"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="http://127.0.0.1:11434/v1 hoặc https://api.groq.com/openai/v1"
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
                />
              </div>
            )}

            {provider !== 'system' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  API Key {activeProvider.needsKey ? '*' : '(Tùy chọn nếu chạy Ollama local)'}
                </label>
                <input
                  type="password"
                  required={activeProvider.needsKey}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-... / AIza... / sk-ant-..."
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleTest}
                disabled={testState?.loading}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition flex items-center gap-1.5"
              >
                {testState?.loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Kiểm tra kết nối AI</span>
              </button>

              {testState && !testState.loading && (
                <div
                  className={`flex items-center gap-1 text-[11px] font-medium truncate ${
                    testState.ok ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {testState.ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span className="truncate">{testState.message}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              System Prompt (Chuyên môn & phong cách riêng)
            </label>
            <textarea
              rows={2}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="VD: Viết ngắn gọn, bắt trend GenZ, luôn kèm CTA..."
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
              Thêm AI vào phòng
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
