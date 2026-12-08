import { useEffect, useMemo, useState } from 'react';
import { computeKpis } from './engine/simulation.js';
import { officeApi } from './services/api.js';
import { TopBar } from './components/TopBar.jsx';
import { MarsOffice3D } from './components/MarsOffice3D.jsx';
import { RoomSidebar } from './components/RoomSidebar.jsx';
import { KpiBar } from './components/KpiBar.jsx';
import { AssignTaskModal } from './components/AssignTaskModal.jsx';
import { AddAgentModal } from './components/AddAgentModal.jsx';

export default function App() {
  const [state, setState] = useState({
    rooms: [],
    agents: [],
    tasks: [],
    presets: [],
    ceoName: '',
    isRunning: true,
    lastUpdated: '--:--:--',
  });
  const [selectedRoomId, setSelectedRoomId] = useState('cx');
  const [beStatus, setBeStatus] = useState('connecting'); // 'connecting' | 'gemini' | 'demo-ai' | 'offline'
  const [assignDefaultRoom, setAssignDefaultRoom] = useState(null);
  const [addAgentDefaultRoom, setAddAgentDefaultRoom] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const applyServerState = (serverState) => {
    setBeStatus(serverState.aiMode || 'demo-ai');
    setState({
      rooms: serverState.rooms || [],
      agents: serverState.agents || [],
      tasks: serverState.tasks || [],
      presets: serverState.presets || [],
      ceoName: serverState.ceoName || '',
      isRunning: Boolean(serverState.isRunning),
      lastUpdated: serverState.lastUpdated || '--:--:--',
    });
  };

  useEffect(() => {
    let closed = false;

    officeApi
      .getState()
      .then((serverState) => {
        if (!closed) applyServerState(serverState);
      })
      .catch(() => {
        if (!closed) setBeStatus('offline');
      });

    const unsubscribe = officeApi.subscribeEvents(
      (serverState) => {
        if (!closed) applyServerState(serverState);
      },
      () => {
        if (!closed) setBeStatus('offline');
      }
    );

    return () => {
      closed = true;
      unsubscribe();
    };
  }, []);

  const handleRetryConnect = async () => {
    setBeStatus('connecting');
    try {
      const serverState = await officeApi.getState();
      applyServerState(serverState);
      showToast('Đã kết nối lại Backend');
    } catch {
      setBeStatus('offline');
      showToast('Không thể kết nối Backend');
    }
  };

  const selectedRoom = useMemo(
    () => state.rooms.find((r) => r.id === selectedRoomId) || state.rooms[0] || null,
    [state.rooms, selectedRoomId]
  );

  const kpis = useMemo(() => computeKpis(state), [state]);

  const handleToggleRunning = async () => {
    try {
      const next = await officeApi.toggleSimulation();
      applyServerState(next);
      showToast(next.isRunning ? 'Đã tiếp tục mô phỏng agent' : 'Đã tạm dừng mô phỏng');
    } catch {
      showToast('Lỗi kết nối Backend');
    }
  };

  const handleRefreshState = async () => {
    try {
      const latest = await officeApi.getState();
      applyServerState(latest);
      showToast('Đã đồng bộ dữ liệu mới nhất từ SQLite');
    } catch {
      showToast('Lỗi khi tải dữ liệu từ Backend');
    }
  };

  const handleResetSample = async () => {
    const ok = window.confirm(
      'Thao tác này sẽ XÓA toàn bộ task và lịch sử hiện tại trong SQLite. Bạn có chắc chắn không?'
    );
    if (!ok) return;
    try {
      const fresh = await officeApi.resetSimulation();
      applyServerState(fresh);
      showToast('Đã reset toàn bộ task về trống');
    } catch {
      showToast('Lỗi khi reset dữ liệu từ Backend');
    }
  };

  const handleApproveTask = async (taskId) => {
    try {
      const next = await officeApi.approveTask(taskId);
      applyServerState(next);
      showToast('Đã duyệt đầu ra và ghi nhận hoàn thành ✓');
    } catch {
      showToast('Lỗi khi duyệt task');
    }
  };

  const handleReturnTask = async (taskId) => {
    const feedback = window.prompt(
      'Nhập góp ý để AI Agent chỉnh sửa lại (bỏ trống nếu dùng góp ý mặc định):',
      ''
    );
    if (feedback === null) return;

    try {
      const next = await officeApi.returnTask(taskId, feedback);
      applyServerState(next);
      showToast('Đã trả lại để AI chỉnh sửa theo góp ý');
    } catch {
      showToast('Lỗi khi trả lại task');
    }
  };

  const handleCreateTask = async (payload) => {
    try {
      const res = await officeApi.createTask(payload);
      if (res.state) applyServerState(res.state);
      showToast(`Đã giao việc cho ${payload.sourceRoomId.toUpperCase()} — AI đang xử lý`);
    } catch {
      showToast('Lỗi khi giao việc lên Backend');
    }
  };

  const handleCreateAgent = async (payload) => {
    try {
      const res = await officeApi.createAgent(payload);
      if (res.state) applyServerState(res.state);
      showToast(`Đã thêm Agent "${payload.name}" vào phòng`);
    } catch {
      showToast('Lỗi khi thêm Agent mới');
    }
  };

  const handleDeleteAgent = async (agentId) => {
    try {
      const next = await officeApi.deleteAgent(agentId);
      applyServerState(next);
      showToast('Đã xóa Agent khỏi phòng');
    } catch {
      showToast('Lỗi khi xóa Agent');
    }
  };

  if (state.rooms.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-md w-full text-center space-y-3">
          <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-lg mx-auto">
            R
          </div>
          <h2 className="text-base font-bold text-slate-900">
            {beStatus === 'offline'
              ? 'Chưa kết nối được Backend'
              : 'Đang tải dữ liệu từ Server...'}
          </h2>
          <p className="text-xs text-slate-500">
            {beStatus === 'offline'
              ? 'Hãy chắc chắn bạn đã chạy Backend tại routine-office-be (npm run start).'
              : 'Đang đồng bộ phòng ban, agent và task từ SQLite.'}
          </p>
          {beStatus === 'offline' && (
            <button
              type="button"
              onClick={handleRetryConnect}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition"
            >
              Thử kết nối lại
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-slate-100 text-slate-900 overflow-x-hidden lg:overflow-hidden">
      <TopBar
        lastUpdated={state.lastUpdated}
        isRunning={state.isRunning}
        beStatus={beStatus}
        ceoName={state.ceoName}
        onToggleRunning={handleToggleRunning}
        onRefreshState={handleRefreshState}
        onResetSample={handleResetSample}
        onOpenAssign={() => setAssignDefaultRoom(selectedRoom?.id || state.rooms[0]?.id)}
        onOpenAddAgent={() => setAddAgentDefaultRoom(selectedRoom?.id || state.rooms[0]?.id)}
      />

      <main className="flex-1 flex flex-col gap-3 p-3 sm:p-4 min-h-0">
        <div className="flex-1 flex flex-col lg:flex-row gap-3 min-h-0">
          <div className="flex-1 h-[440px] sm:h-[520px] lg:h-auto min-h-0">
            <MarsOffice3D
              rooms={state.rooms}
              agents={state.agents}
              tasks={state.tasks}
              selectedRoomId={selectedRoom?.id}
              onSelectRoom={setSelectedRoomId}
              isRunning={state.isRunning}
            />
          </div>

          <RoomSidebar
            room={selectedRoom}
            rooms={state.rooms}
            agents={state.agents}
            tasks={state.tasks}
            onApproveTask={handleApproveTask}
            onReturnTask={handleReturnTask}
            onQuickAssign={(roomId) => setAssignDefaultRoom(roomId)}
            onOpenAddAgent={(roomId) => setAddAgentDefaultRoom(roomId)}
            onDeleteAgent={handleDeleteAgent}
          />
        </div>

        <KpiBar kpis={kpis} ceoName={state.ceoName} />
      </main>

      {assignDefaultRoom && (
        <AssignTaskModal
          rooms={state.rooms}
          presets={state.presets}
          ceoName={state.ceoName}
          defaultRoomId={assignDefaultRoom}
          onClose={() => setAssignDefaultRoom(null)}
          onSubmit={handleCreateTask}
        />
      )}

      {addAgentDefaultRoom && (
        <AddAgentModal
          rooms={state.rooms}
          defaultRoomId={addAgentDefaultRoom}
          onClose={() => setAddAgentDefaultRoom(null)}
          onSubmit={handleCreateAgent}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 animate-fade-in">
          {toast}
        </div>
      )}
    </div>
  );
}
