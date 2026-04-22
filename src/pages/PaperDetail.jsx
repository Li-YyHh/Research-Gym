import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EmptyState from '../components/layout/EmptyState.jsx';
import PaperForm from '../components/papers/PaperForm.jsx';
import PaperStatusBadge from '../components/papers/PaperStatusBadge.jsx';
import Button from '../components/ui/Button.jsx';
import { useResearchData } from '../hooks/useResearchData.jsx';
import { formatDateLabel } from '../lib/dateUtils.js';

function TextBlock({ title, children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-black uppercase tracking-wide text-slate-500">{title}</h3>
      <div className="mt-3 text-sm leading-7 text-slate-700">{children || <span className="text-slate-400">待补充</span>}</div>
    </section>
  );
}

function ListBlock({ title, items }) {
  return (
    <TextBlock title={title}>
      {items?.length ? (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item} className="rounded-md bg-paper px-3 py-2">{item}</li>
          ))}
        </ul>
      ) : null}
    </TextBlock>
  );
}

export default function PaperDetail() {
  const { paperId } = useParams();
  const navigate = useNavigate();
  const { papers, logs, updatePaper, deletePaper } = useResearchData();
  const [editing, setEditing] = useState(false);
  const paper = papers.find((item) => item.id === paperId);
  const paperLogs = logs.filter((log) => log.paperId === paperId);

  if (!paper) {
    return (
      <EmptyState
        title="找不到这篇论文"
        body="它可能已经被删除，或者当前浏览器的 localStorage 没有这份数据。"
        action={<Link to="/papers"><Button>回论文库</Button></Link>}
      />
    );
  }

  async function handleUpdate(input) {
    await updatePaper(paper.id, input);
    setEditing(false);
  }

  async function handleDelete() {
    if (window.confirm(`确定删除《${paper.title}》以及关联阅读记录吗？`)) {
      await deletePaper(paper.id);
      navigate('/papers');
    }
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <section className="panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <PaperStatusBadge status={paper.status} />
              {paper.importance === '重要' ? (
                <span className="rounded-full bg-[#fff7df] px-2.5 py-1 text-xs font-bold text-[#9a6b12]">重要</span>
              ) : null}
            </div>
            <h2 className="mt-3 text-2xl font-black text-ink">{paper.title}</h2>
            <p className="mt-2 text-sm text-slate-500">
              {[paper.authors, paper.year, paper.venue].filter(Boolean).join(' · ') || '作者与出处待补充'}
            </p>
            {paper.url ? (
              <a className="mt-3 inline-block text-sm font-semibold text-moss hover:underline" href={paper.url} target="_blank" rel="noreferrer">
                打开论文链接
              </a>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setEditing((value) => !value)}>
              {editing ? '查看详情' : '编辑论文'}
            </Button>
            <Button variant="danger" onClick={handleDelete}>删除</Button>
          </div>
        </div>
      </section>

      {editing ? (
        <PaperForm paper={paper} onSubmit={handleUpdate} onCancel={() => setEditing(false)} />
      ) : (
        <>
          <section className="grid gap-4 lg:grid-cols-2">
            <TextBlock title="结构化阅读模板 · 研究问题">{paper.template?.problem}</TextBlock>
            <TextBlock title="结构化阅读模板 · 核心方法">{paper.template?.method}</TextBlock>
            <TextBlock title="结构化阅读模板 · 证据 / 实验">{paper.template?.evidence}</TextBlock>
            <TextBlock title="结构化阅读模板 · 限制">{paper.template?.limitations}</TextBlock>
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <ListBlock title="Still Confused" items={paper.stillConfused} />
            <ListBlock title="Mentor Questions" items={paper.mentorQuestions} />
            <ListBlock title="Unresolved" items={paper.template?.unresolved} />
          </section>

          <section className="panel p-5">
            <h2 className="text-lg font-black text-ink">3-Minute Presentation Card</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-5">
              {[
                ['开场', paper.presentation?.hook],
                ['问题', paper.presentation?.problem],
                ['方法', paper.presentation?.method],
                ['结果', paper.presentation?.result],
                ['一句话', paper.presentation?.takeaway],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-slate-200 bg-paper p-4">
                  <p className="text-xs font-black uppercase tracking-wide text-slate-500">{label}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{value || '待补充'}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-ink">关联阅读记录</h2>
                <p className="text-sm text-slate-500">这篇论文的每日训练轨迹。</p>
              </div>
              <Link to="/daily-log">
                <Button variant="secondary">新增记录</Button>
              </Link>
            </div>
            {paperLogs.length ? (
              <div className="mt-4 divide-y divide-slate-100">
                {paperLogs.map((log) => (
                  <div key={log.id} className="py-3">
                    <p className="text-sm font-black text-ink">
                      {formatDateLabel(log.date)} · {log.minutes}m · {log.type}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{log.notes || '没有记录笔记'}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-lg bg-paper p-4 text-sm text-slate-500">还没有关联阅读记录。</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
