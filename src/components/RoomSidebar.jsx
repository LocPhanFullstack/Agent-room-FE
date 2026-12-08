import { useState } from 'react';
import { getRoomStats } from '../engine/simulation.js';
import { officeApi } from '../services/api.js';

function getAgentBadge(agent) {
  switch (agent.status) {
    case 'waiting_approval':
      return {
        label: 'Có việc chờ duyệt',
        cls: 'bg-orange-50 text-orange-700 border-orange-200',
      };
    case 'working':
      return {
        label: 'Đang làm',
        cls: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    case 'moving':
      return {
        label: agent.bubble || 'Đang di chuyển',
        cls: 'bg-amber-50 text-amber-700 border-amber-200',
      };
    default:
      return {
        label: 'Rảnh',
        cls: 'bg-slate-100 text-slate-600 border-slate-200',
      };
  }
}

export function RoomSidebar({
  room,
  rooms,
  agents,
  tasks,
  onApproveTask,
  onReturnTask,
  onQuickAssign,
  onOpenAddAgent,
  onDeleteAgent,
}) {
  const [openLogsTaskId, setOpenLogsTaskId] = useState(null);
  const [taskLogs, setTaskLogs] = useState({});

  const toggleLogs = async (taskId) => {
    if (openLogsTaskId === taskId) {
      setOpenLogsTaskId(null);
      return;
    }
    setOpenLogsTaskId(taskId);
    try {
      const res = await officeApi.getTaskLogs(taskId);
      setTaskLogs((prev) => ({ ...prev, [taskId]: res.logs || [] }));
    } catch {
      setTaskLogs((prev) => ({ ...prev, [taskId]: [] }));
    }
  };

  if (!room) return null;

  const stats = getRoomStats(room, tasks, agents);
  const roomLookup = Object.fromEntries(rooms.map((r) => [r.id, r]));

  const displayedAgents = agents.filter(
    (a) => a.roomId === room.id || a.homeRoomId === room.id
  );

  const pendingApprovalTasks = room.isCommand
    ? tasks.filter((t) => t.status === 'pending_approval')
    : [];

  const activeTasks = room.isQA
    ? tasks.filter((t) => t.status === 'qa_review')
    : tasks.filter(
        (t) =>
          (t.status === 'running' || t.status === 'qa_review') &&
          (room.isCommand || t.sourceRoomId === room.id)
      );

  const recentCompleted = tasks
    .filter(
      (t) =>
        t.status === 'completed' && (room.isCommand || t.sourceRoomId === room.id)
    )
    .slice(0, 4);

  return (
    <aside className="w-full lg:w-[340px] xl:w-[360px] bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col overflow-hidden shrink-0">
      <div className="p-4 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm"
            style={{ backgroundColor: room.color }}
          >
            {room.shortCode}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-slate-900">{room.name}</h2>
              {room.badgeType && (
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    room.isCommand
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {room.badgeType}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {room.description}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-3.5">
          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
            <div className="text-lg font-bold text-slate-900 leading-none">
              {room.isCommand ? stats.pendingApproval : stats.roomAgents.length}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {room.isCommand ? 'Chờ anh duyệt' : 'Agent tại phòng'}
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
            <div className="text-lg font-bold text-slate-900 leading-none">
              {stats.completedCount}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {room.isCommand ? 'Đã duyệt' : 'Hoàn thành'}
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
            <div className="text-lg font-bold text-slate-900 leading-none">
              {room.isQA ? stats.qaTasks : stats.runningTasks}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {room.isQA ? 'Đang soát' : 'Đang chạy'}
            </div>
          </div>
        </div>

        {!room.isRecreation && !room.isShared && (
          <button
            type="button"
            onClick={() => onQuickAssign(room.id)}
            className="mt-3 w-full py-1.5 px-3 rounded-xl border border-dashed border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition"
          >
            + Giao task mới cho {room.name}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider uppercase text-slate-400">
              AGENT & SUBAGENT ({displayedAgents.length})
            </span>
            {!room.isRecreation && !room.isShared && (
              <button
                type="button"
                onClick={() => onOpenAddAgent(room.id)}
                className="text-[11px] font-semibold text-orange-600 hover:text-orange-700"
              >
                + Thêm Agent
              </button>
            )}
          </div>

          {displayedAgents.length === 0 ? (
            <div className="text-xs text-slate-400 bg-slate-50 rounded-xl p-3 border border-slate-100 text-center">
              Phòng hiện đang trống — các agent sẽ ghé qua khi có việc hoặc nghỉ giải lao.
            </div>
          ) : (
            <div className="space-y-2">
              {displayedAgents.map((agent) => {
                const badge = getAgentBadge(agent);
                const visitingElsewhere = agent.roomId !== room.id;
                return (
                  <div
                    key={agent.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 hover:border-slate-200 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: agent.color }}
                      >
                        {agent.initials}
                      </div>
                        <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {agent.name}
                          </span>
                          {agent.provider && agent.provider !== 'system' && (
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">
                              {agent.provider === 'openai_compatible' ? 'Custom AI' : agent.provider}
                            </span>
                          )}
                          {agent.isCustom && (!agent.provider || agent.provider === 'system') && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200 shrink-0">
                              Custom
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {visitingElsewhere
                            ? `Đang ở ${roomLookup[agent.roomId]?.name || agent.roomId}`
                            : agent.role}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border max-w-[115px] truncate ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      {agent.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteAgent(agent.id)}
                          title="Xóa Agent này"
                          className="w-5 h-5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center text-xs"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {room.isCommand && (
          <div className="bg-orange-50/70 border border-orange-200/70 rounded-2xl p-3">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold tracking-wider uppercase text-orange-700">
                CHỜ ANH DUYỆT · {pendingApprovalTasks.length}
              </span>
            </div>

            {pendingApprovalTasks.length === 0 ? (
              <div className="text-xs text-orange-700/70 bg-white/80 rounded-xl p-3 text-center">
                Tất cả đầu ra đã được duyệt xong!
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingApprovalTasks.map((task) => {
                  const srcRoom = roomLookup[task.sourceRoomId];
                  return (
                    <div
                      key={task.id}
                      className="bg-white rounded-xl p-3 border border-orange-100 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-slate-900">
                              {task.title}
                            </span>
                            {task.tag && (
                              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                {task.tag}
                              </span>
                            )}
                            {task.aiProvider && (
                              <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                  task.aiProvider.startsWith('demo-ai')
                                    ? 'bg-slate-100 text-slate-500'
                                    : 'bg-indigo-50 text-indigo-700'
                                }`}
                              >
                                {task.aiProvider}
                              </span>
                            )}
                          </div>
                          {task.summary && (
                            <p className="text-[11px] text-slate-500 mt-1">
                              {task.summary}
                            </p>
                          )}
                          {task.output && (
                            <pre className="mt-2 p-2 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] text-slate-700 whitespace-pre-wrap font-sans leading-relaxed max-h-28 overflow-y-auto custom-scrollbar">
                              {task.output}
                            </pre>
                          )}
                          {task.qaNote && (
                            <p className="text-[10px] text-amber-700 bg-amber-50/80 border border-amber-200/60 rounded-md px-2 py-1 mt-1.5">
                              {task.qaNote}
                            </p>
                          )}
                        </div>

                        {srcRoom && (
                          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-600 shrink-0">
                            <span
                              className="w-2 h-2 rounded-sm"
                              style={{ backgroundColor: srcRoom.color }}
                            />
                            <span>{srcRoom.name.replace('Phòng ', '')}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-2.5">
                        <button
                          type="button"
                          onClick={() => onApproveTask(task.id)}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shadow-sm"
                        >
                          Duyệt
                        </button>
                        <button
                          type="button"
                          onClick={() => onReturnTask(task.id)}
                          className="px-3 py-1 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition"
                        >
                          Trả lại
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleLogs(task.id)}
                          className="ml-auto px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
                        >
                          {openLogsTaskId === task.id ? 'Ẩn lịch sử' : 'Lịch sử'}
                        </button>
                      </div>

                      {openLogsTaskId === task.id && (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-1.5">
                          {(taskLogs[task.id] || []).length === 0 ? (
                            <p className="text-[11px] text-slate-400">
                              Chưa có nhật ký chi tiết (task mẫu ban đầu).
                            </p>
                          ) : (
                            (taskLogs[task.id] || []).map((log) => (
                              <div
                                key={log.id}
                                className="text-[11px] bg-slate-50 rounded-lg px-2 py-1.5 border border-slate-100"
                              >
                                <div className="flex items-center justify-between text-slate-700 font-semibold">
                                  <span>
                                    {log.agentName || log.agentId} · {log.action}
                                  </span>
                                  <span className="text-[10px] font-normal text-slate-400">
                                    {log.createdAt}
                                  </span>
                                </div>
                                {log.feedback && (
                                  <div className="text-slate-500 mt-0.5">{log.feedback}</div>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTasks.length > 0 && (
          <div>
            <div className="text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-2">
              ĐANG XỬ LÝ · {activeTasks.length}
            </div>
            <div className="space-y-2">
              {activeTasks.map((task) => {
                const srcRoom = roomLookup[task.sourceRoomId];
                const isQa = task.status === 'qa_review';
                return (
                  <div
                    key={task.id}
                    className="p-3 rounded-xl bg-blue-50/60 border border-blue-100"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{task.title}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          isQa ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {isQa ? 'Team QA-QC soát' : 'Đang chạy'}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white rounded-full overflow-hidden mt-2">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isQa ? 'bg-amber-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${task.progress || 20}%` }}
                      />
                    </div>
                    {srcRoom && (
                      <div className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-sm"
                          style={{ backgroundColor: srcRoom.color }}
                        />
                        <span>Phụ trách: {srcRoom.name}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {recentCompleted.length > 0 && (
          <div>
            <div className="text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-2">
              ĐÃ HOÀN THÀNH GẦN ĐÂY
            </div>
            <div className="space-y-1.5">
              {recentCompleted.map((task) => {
                const srcRoom = roomLookup[task.sourceRoomId];
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span className="text-slate-700 truncate">{task.title}</span>
                    </div>
                    {srcRoom && (
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {srcRoom.shortCode}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
