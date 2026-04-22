import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', label: 'Dashboard', icon: '⌂' },
  { to: '/papers', label: 'Papers', icon: '□' },
  { to: '/daily-log', label: 'Daily Log', icon: '✓' },
  { to: '/settings', label: 'Data', icon: '⚙' },
];

export default function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-slate-200 bg-white px-4 py-5">
      <div className="mb-7">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-moss text-lg font-black text-white">R</div>
          <div>
            <p className="text-lg font-black text-ink">Research Gym</p>
            <p className="text-xs font-medium text-slate-500">Paper training log</p>
          </div>
        </div>
      </div>

      <nav className="space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition ${
                isActive ? 'bg-mint text-moss' : 'text-slate-600 hover:bg-slate-100 hover:text-ink'
              }`
            }
          >
            <span className="grid h-6 w-6 place-items-center rounded bg-white/70 text-xs">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-lg border border-slate-200 bg-paper p-3">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Training Rule</p>
        <p className="mt-2 text-sm leading-6 text-slate-700">读完不是终点，能讲清楚才算升级。</p>
      </div>
    </aside>
  );
}
