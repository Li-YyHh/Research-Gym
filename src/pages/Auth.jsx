import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../hooks/useAuth.jsx';

export default function Auth() {
  const location = useLocation();
  const { user, loading, error, isConfigured, signIn, signUp } = useAuth();
  const [mode, setMode] = useState('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const from = location.state?.from?.pathname || '/';

  if (user) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      if (mode === 'signIn') {
        await signIn(email, password);
      } else {
        await signUp(email, password);
        setMessage('注册请求已提交。如果 Supabase 开启了邮箱确认，请先去邮箱完成确认。');
      }
    } catch {
      setMessage('操作失败，请检查邮箱、密码或 Supabase Auth 设置。');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper px-4 py-10 text-ink">
      <main className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="flex min-h-[520px] flex-col justify-between rounded-lg border border-slate-200 bg-white p-7 shadow-soft">
          <div>
            <div className="grid h-12 w-12 place-items-center rounded-lg bg-moss text-xl font-black text-white">R</div>
            <h1 className="mt-6 text-4xl font-black">Research Gym</h1>
            <p className="mt-3 text-base leading-7 text-slate-600">
              一个可以发给同学、组员或朋友使用的论文阅读训练台。每个人登录后只会看到自己的论文库、每日记录和汇报卡片。
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-mint p-4 text-moss">
              <p className="text-2xl font-black">Auth</p>
              <p className="mt-1 text-sm font-semibold">Supabase 登录</p>
            </div>
            <div className="rounded-lg bg-[#fff7df] p-4 text-[#9a6b12]">
              <p className="text-2xl font-black">RLS</p>
              <p className="mt-1 text-sm font-semibold">用户隔离</p>
            </div>
            <div className="rounded-lg bg-[#eef4f7] p-4 text-steel">
              <p className="text-2xl font-black">JSON</p>
              <p className="mt-1 text-sm font-semibold">导入导出</p>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-7 shadow-soft">
          {!isConfigured ? (
            <div>
              <h2 className="text-2xl font-black text-ink">先连接 Supabase</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                当前缺少环境变量。创建 `.env.local`，填入你的 Supabase Project URL 和 anon key，然后重启 dev server。
              </p>
              <pre className="mt-5 overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key`}
              </pre>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                数据库表结构在 `supabase/schema.sql`。把它复制到 Supabase SQL Editor 执行一次即可。
              </p>
            </div>
          ) : (
            <>
              <div className="flex rounded-lg bg-slate-100 p-1">
                <button
                  className={`flex-1 rounded-md px-4 py-2 text-sm font-black transition ${mode === 'signIn' ? 'bg-white text-moss shadow-sm' : 'text-slate-500'}`}
                  onClick={() => setMode('signIn')}
                  type="button"
                >
                  登录
                </button>
                <button
                  className={`flex-1 rounded-md px-4 py-2 text-sm font-black transition ${mode === 'signUp' ? 'bg-white text-moss shadow-sm' : 'text-slate-500'}`}
                  onClick={() => setMode('signUp')}
                  type="button"
                >
                  注册
                </button>
              </div>

              <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                <label className="block">
                  <span className="label">邮箱</span>
                  <input
                    className="field mt-1"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                  />
                </label>
                <label className="block">
                  <span className="label">密码</span>
                  <input
                    className="field mt-1"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
                    minLength={6}
                    required
                  />
                </label>
                <Button className="w-full" type="submit" disabled={loading || submitting}>
                  {submitting ? '处理中...' : mode === 'signIn' ? '登录 Research Gym' : '创建账号'}
                </Button>
              </form>

              {(error || message) ? (
                <p className="mt-5 rounded-lg border border-slate-200 bg-paper p-4 text-sm leading-6 text-slate-700">
                  {error || message}
                </p>
              ) : null}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
