import { Link } from 'react-router-dom';
import EmptyState from '../components/layout/EmptyState.jsx';
import Button from '../components/ui/Button.jsx';
import StatCard from '../components/ui/StatCard.jsx';
import { formatDateLabel, getLastSevenDays, isThisWeek } from '../lib/dateUtils.js';
import { summarizeQuestion } from '../lib/paperUtils.js';
import { useResearchData } from '../hooks/useResearchData.jsx';

export default function Dashboard() {
  const { papers, logs, settings } = useResearchData();
  const weekLogs = logs.filter((log) => isThisWeek(log.date));
  const weekMinutes = weekLogs.reduce((sum, log) => sum + Number(log.minutes || 0), 0);
  const weekPaperCount = new Set(weekLogs.map((log) => log.paperId).filter(Boolean)).size;
  const deepReadCount = papers.filter((paper) => paper.status === '已精读' || paper.status === '可汇报').length;
  const reportReadyCount = papers.filter((paper) => paper.status === '可汇报').length;
  const lastSevenDays = getLastSevenDays();
  const maxDailyMinutes = Math.max(
    60,
    ...lastSevenDays.map((date) =>
      logs.filter((log) => log.date === date).reduce((sum, log) => sum + Number(log.minutes || 0), 0),
    ),
  );
  const importantQuestions = papers
    .map((paper) => ({ paper, question: summarizeQuestion(paper) }))
    .filter((item) => item.question)
    .slice(0, 5);

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="本周阅读论文"
          value={weekPaperCount}
          hint={`目标 ${settings.weeklyPaperGoal} 篇`}
          tone="moss"
        />
        <StatCard
          label="本周阅读时长"
          value={`${weekMinutes}m`}
          hint={`目标 ${settings.weeklyMinuteGoal}m`}
          tone="gold"
        />
        <StatCard label="精读论文" value={deepReadCount} hint="已精读 + 可汇报" tone="steel" />
        <StatCard label="可汇报论文" value={reportReadyCount} hint="组会弹药库" tone="coral" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-ink">最近 7 天阅读记录</h2>
              <p className="text-sm text-slate-500">每天一点进度，最后会变成能讲清楚的论文。</p>
            </div>
            <Link to="/daily-log">
              <Button variant="secondary">记录今日</Button>
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-7 gap-2">
            {lastSevenDays.map((date) => {
              const total = logs
                .filter((log) => log.date === date)
                .reduce((sum, log) => sum + Number(log.minutes || 0), 0);
              const height = Math.max(8, Math.round((total / maxDailyMinutes) * 130));
              return (
                <div key={date} className="flex min-h-48 flex-col justify-end gap-2">
                  <div className="flex flex-1 items-end rounded-md bg-slate-100 p-1">
                    <div
                      className="w-full rounded bg-moss transition-all"
                      style={{ height }}
                      title={`${date}: ${total} minutes`}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-black text-slate-700">{total}m</p>
                    <p className="text-[11px] font-medium text-slate-500">{formatDateLabel(date).replace('周', '')}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-ink">最重要的未解问题</h2>
              <p className="text-sm text-slate-500">优先消灭会卡住汇报的问题。</p>
            </div>
            <Link to="/papers">
              <Button variant="ghost">论文库</Button>
            </Link>
          </div>
          {importantQuestions.length ? (
            <div className="mt-5 space-y-3">
              {importantQuestions.map(({ paper, question }) => (
                <Link
                  key={`${paper.id}-${question}`}
                  to={`/papers/${paper.id}`}
                  className="block rounded-lg border border-slate-200 bg-paper p-4 transition hover:border-moss/40"
                >
                  <p className="text-sm font-black text-ink">{paper.title}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{question}</p>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="还没有未解问题"
              body="在论文详情里记录 Still Confused、Mentor Questions 或未解问题，首页会自动抓出它们。"
            />
          )}
        </div>
      </section>
    </div>
  );
}
