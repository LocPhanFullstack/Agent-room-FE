export function getRoomStats(room, tasks, agents) {
  const roomAgents = agents.filter((a) => a.roomId === room.id);
  const workingCount = roomAgents.filter((a) => a.status === 'working').length;
  const movingInRoom = roomAgents.filter((a) => a.status === 'moving').length;

  const pendingApproval = tasks.filter(
    (t) => t.status === 'pending_approval' && room.isCommand
  ).length;
  const runningTasks = tasks.filter(
    (t) => t.status === 'running' && t.sourceRoomId === room.id
  ).length;
  const qaTasks = tasks.filter((t) => t.status === 'qa_review').length;
  const completedCount = tasks.filter(
    (t) => t.status === 'completed' && (room.isCommand || t.sourceRoomId === room.id)
  ).length;

  let statusText = 'rảnh';
  if (room.isCommand) {
    statusText = pendingApproval > 0 ? `${pendingApproval} chờ anh duyệt` : 'ổn định';
  } else if (room.isQA) {
    statusText = `${qaTasks} đang soát`;
  } else if (room.isShared) {
    statusText = roomAgents.length > 0 ? `${roomAgents.length} đang họp` : 'trống';
  } else if (room.isRecreation) {
    statusText = roomAgents.length > 0 ? `${roomAgents.length} thư giãn` : 'vắng';
  } else if (runningTasks > 0) {
    statusText = `${runningTasks} đang chạy`;
  } else if (roomAgents.length === 0) {
    statusText = 'vắng';
  } else if (workingCount > 0) {
    statusText = `${workingCount} đang làm`;
  }

  return {
    roomAgents,
    workingCount,
    movingInRoom,
    pendingApproval,
    runningTasks,
    qaTasks,
    completedCount,
    statusText,
  };
}

export function computeKpis(state) {
  const { agents, tasks } = state;
  const agentOnline = agents.length;
  const workingAgents = agents.filter((a) => a.status === 'working').length;
  const movingAgents = agents.filter((a) => a.status === 'moving').length;

  const runningTasks = tasks.filter((t) => t.status === 'running').length;
  const queuedTasks = tasks.filter((t) => t.status === 'queued').length;
  const qaReviewing = tasks.filter((t) => t.status === 'qa_review').length;
  const pendingApproval = tasks.filter((t) => t.status === 'pending_approval').length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const totalTasks = tasks.length;

  return {
    agentOnline,
    workingAgents,
    movingAgents,
    runningTasks,
    queuedTasks,
    qaReviewing,
    pendingApproval,
    completedTasks,
    totalTasks,
  };
}
