import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.jsx';
import Button from '../ui/Button.jsx';

const titles = {
  '/': ['Dashboard', '本周研究训练状态'],
  '/papers': ['Papers', '论文库与精读进度'],
  '/daily-log': ['Daily Log', '记录每天真实读了什么'],
  '/settings': ['Settings / Data', '本地数据管理'],
};

export default function Topbar() {
  const location = useLocation();
  const { user, signOut } = useAuth();
  const pair = titles[location.pathname] ?? ['Paper Detail', '结构化阅读与汇报准备'];

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-paper/95 px-5 py-4 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-ink">{pair[0]}</h1>
          <p className="text-sm text-slate-500">{pair[1]}</p>
        </div>
        <div className="hidden items-center gap-3 sm:flex">
          <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600">
            {user?.email}
          </div>
          <Button variant="secondary" className="min-h-9 px-3 py-1.5" onClick={signOut}>
            退出
          </Button>
        </div>
      </div>
    </header>
  );
}
