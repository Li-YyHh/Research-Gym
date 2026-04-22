import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/layout/EmptyState.jsx';
import Button from '../components/ui/Button.jsx';
import { LOG_TYPES } from '../lib/constants.js';
import { formatDateLabel, toDateInputValue } from '../lib/dateUtils.js';
import { useResearchData } from '../hooks/useResearchData.jsx';

const emptyLog = {
  date: toDateInputValue(),
  paperId: '',
  minutes: 25,
  type: '精读',
  notes: '',
  questions: '',
};

function LogForm({ papers, log, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => ({ ...emptyLog, ...log }));

  useEffect(() => {
    setForm({ ...emptyLog, ...log });
  }, [log]);

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({ ...form, minutes: Number(form.minutes || 0) });
    if (!log) setForm(emptyLog);
  }

  return (
    <form onSubmit={handleSubmit} className="panel space-y-4 p-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <label>
          <span className="label">日期</span>
          <input className="field mt-1" type="date" value={form.date} onChange={(event) => update('date', event.target.value)} required />
        </label>
        <label>
          <span className="label">论文</span>
          <select className="field mt-1" value={form.paperId} onChange={(event) => update('paperId', event.target.value)}>
            <option value="">不关联论文</option>
            {papers.map((paper) => (
              <option key={paper.id} value={paper.id}>{paper.title}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">时长，分钟</span>
          <input
            className="field mt-1"
            type="number"
            min="0"
            value={form.minutes}
            onChange={(event) => update('minutes', event.target.value)}
          />
        </label>
        <label>
          <span className="label">类型</span>
          <select className="field mt-1" value={form.type} onChange={(event) => update('type', event.target.value)}>
            {LOG_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label>
          <span className="label">今天读到了什么</span>
          <textarea className="field mt-1 min-h-28" value={form.notes} onChange={(event) => update('notes', event.target.value)} />
        </label>
        <label>
          <span className="label">新增问题 / 明天继续</span>
          <textarea className="field mt-1 min-h-28" value={form.questions} onChange={(event) => update('questions', event.target.value)} />
        </label>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        {onCancel ? <Button variant="secondary" onClick={onCancel}>取消</Button> : null}
        <Button type="submit">{log ? '保存记录' : '新增记录'}</Button>
      </div>
    </form>
  );
}

export default function DailyLog() {
  const { papers, logs, addLog, updateLog, deleteLog } = useResearchData();
  const [editingLog, setEditingLog] = useState(null);
  const totalMinutes = logs.reduce((sum, log) => sum + Number(log.minutes || 0), 0);
  const groupedLogs = useMemo(() => {
    return logs.reduce((groups, log) => {
      const key = log.date || '未记录日期';
      groups[key] = groups[key] || [];
      groups[key].push(log);
      return groups;
    }, {});
  }, [logs]);

  async function handleSubmit(input) {
    if (editingLog) {
      await updateLog(editingLog.id, input);
      setEditingLog(null);
    } else {
      await addLog(input);
    }
  }

  async function handleDelete(log) {
    if (window.confirm('确定删除这条每日阅读记录吗？')) {
      await deleteLog(log.id);
      if (editingLog?.id === log.id) setEditingLog(null);
    }
  }

  function paperTitle(paperId) {
    return papers.find((paper) => paper.id === paperId)?.title || '未关联论文';
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="label">总记录数</p>
          <p className="mt-2 text-3xl font-black text-ink">{logs.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="label">累计时长</p>
          <p className="mt-2 text-3xl font-black text-moss">{totalMinutes}m</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="label">关联论文</p>
          <p className="mt-2 text-3xl font-black text-coral">{new Set(logs.map((log) => log.paperId).filter(Boolean)).size}</p>
        </div>
      </section>

      <LogForm
        papers={papers}
        log={editingLog}
        onSubmit={handleSubmit}
        onCancel={editingLog ? () => setEditingLog(null) : undefined}
      />

      {logs.length ? (
        <section className="space-y-4">
          {Object.entries(groupedLogs).map(([date, items]) => (
            <div key={date} className="panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-black text-ink">{date === '未记录日期' ? date : formatDateLabel(date)}</h2>
                <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-moss">
                  {items.reduce((sum, log) => sum + Number(log.minutes || 0), 0)}m
                </span>
              </div>
              <div className="mt-4 divide-y divide-slate-100">
                {items.map((log) => (
                  <article key={log.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-black text-ink">
                          {log.type} · {log.minutes}m
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {log.paperId ? (
                            <Link className="font-semibold text-moss hover:underline" to={`/papers/${log.paperId}`}>
                              {paperTitle(log.paperId)}
                            </Link>
                          ) : (
                            '未关联论文'
                          )}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="secondary" className="min-h-8 px-3 py-1 text-xs" onClick={() => setEditingLog(log)}>
                          编辑
                        </Button>
                        <Button variant="ghost" className="min-h-8 px-3 py-1 text-xs text-coral" onClick={() => handleDelete(log)}>
                          删除
                        </Button>
                      </div>
                    </div>
                    {log.notes ? <p className="mt-3 text-sm leading-6 text-slate-700">{log.notes}</p> : null}
                    {log.questions ? (
                      <p className="mt-2 rounded-md bg-paper px-3 py-2 text-sm leading-6 text-slate-600">{log.questions}</p>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
      ) : (
        <EmptyState title="还没有每日记录" body="记录阅读时长、当天产出和遗留问题，Dashboard 会自动汇总最近 7 天与本周训练量。" />
      )}
    </div>
  );
}
