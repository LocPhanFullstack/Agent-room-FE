const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:4000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}`);
  }
  return res.json();
}

export const officeApi = {
  getState: () => request('/state'),
  getTaskLogs: (taskId) => request(`/tasks/${encodeURIComponent(taskId)}/logs`),
  createTask: (payload) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  createAgent: (payload) =>
    request('/agents', { method: 'POST', body: JSON.stringify(payload) }),
  testAgentConnection: (payload) =>
    request('/agents/test', { method: 'POST', body: JSON.stringify(payload) }),
  deleteAgent: (agentId) =>
    request(`/agents/${encodeURIComponent(agentId)}`, { method: 'DELETE' }),
  approveTask: (taskId) =>
    request(`/tasks/${encodeURIComponent(taskId)}/approve`, { method: 'POST' }),
  returnTask: (taskId, feedback) =>
    request(`/tasks/${encodeURIComponent(taskId)}/return`, {
      method: 'POST',
      body: JSON.stringify({ feedback }),
    }),
  toggleSimulation: () => request('/simulation/toggle', { method: 'POST' }),
  resetSimulation: () => request('/simulation/reset', { method: 'POST' }),
  subscribeEvents: (onState, onError) => {
    const es = new EventSource(`${API_BASE}/events`);
    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onState(data);
      } catch {
        // Ignore malformed frame
      }
    };
    es.onerror = () => {
      onError?.();
    };
    return () => es.close();
  },
};
