export function KpiBar({ kpis, ceoName }) {
  const cards = [
    {
      label: 'Agent online',
      value: kpis.agentOnline,
      valueCls: 'text-slate-900',
      sub: `${kpis.workingAgents} đang làm · ${kpis.movingAgents} đang di chuyển`,
    },
    {
      label: 'Task đang chạy',
      value: kpis.runningTasks,
      valueCls: 'text-blue-600',
      sub: `${kpis.queuedTasks} chờ giao`,
    },
    {
      label: 'QA đang soát',
      value: kpis.qaReviewing,
      valueCls: 'text-amber-500',
      sub: 'tại Team QA-QC',
    },
    {
      label: ceoName ? `Chờ ${ceoName} duyệt` : 'Chờ duyệt cuối',
      value: kpis.pendingApproval,
      valueCls: 'text-orange-600',
      sub: 'tại Phòng CX điều hành',
    },
    {
      label: 'Hoàn thành',
      value: kpis.completedTasks,
      valueCls: 'text-emerald-600',
      sub: `trên tổng ${kpis.totalTasks} task`,
    },
  ];

  return (
    <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 shrink-0">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3 shadow-sm"
        >
          <div className="text-xs font-medium text-slate-500">{card.label}</div>
          <div className={`text-2xl font-extrabold mt-1 leading-none ${card.valueCls}`}>
            {card.value}
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5">{card.sub}</div>
        </div>
      ))}
    </section>
  );
}
