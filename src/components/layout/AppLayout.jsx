import { Outlet } from 'react-router-dom';
import { NavLink } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

const mobileItems = [
  { to: '/', label: 'Dash' },
  { to: '/papers', label: 'Papers' },
  { to: '/daily-log', label: 'Log' },
  { to: '/settings', label: 'Data' },
];

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex">
        <Sidebar />
      </div>
      <div className="lg:pl-64">
        <Topbar />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-5 lg:px-7">
          <Outlet />
        </main>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white p-2 lg:hidden">
        <div className="grid grid-cols-4 gap-1 text-center text-xs font-semibold">
          {mobileItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-md px-2 py-2 ${isActive ? 'bg-mint text-moss' : 'text-slate-600'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  );
}
