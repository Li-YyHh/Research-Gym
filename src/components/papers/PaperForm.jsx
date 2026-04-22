import { useEffect, useState } from 'react';
import { PAPER_STATUS } from '../../lib/constants.js';
import { joinList, joinTags, splitLines, splitTags } from '../../lib/paperUtils.js';
import Button from '../ui/Button.jsx';

const emptyForm = {
  title: '',
  authors: '',
  year: '',
  venue: '',
  url: '',
  tags: '',
  status: '待读',
  importance: '普通',
  problem: '',
  method: '',
  evidence: '',
  limitations: '',
  unresolved: '',
  stillConfused: '',
  mentorQuestions: '',
  hook: '',
  presentationProblem: '',
  presentationMethod: '',
  presentationResult: '',
  takeaway: '',
};

function paperToForm(paper) {
  if (!paper) return emptyForm;
  return {
    title: paper.title || '',
    authors: paper.authors || '',
    year: paper.year || '',
    venue: paper.venue || '',
    url: paper.url || '',
    tags: joinTags(paper.tags),
    status: paper.status || '待读',
    importance: paper.importance || '普通',
    problem: paper.template?.problem || '',
    method: paper.template?.method || '',
    evidence: paper.template?.evidence || '',
    limitations: paper.template?.limitations || '',
    unresolved: joinList(paper.template?.unresolved),
    stillConfused: joinList(paper.stillConfused),
    mentorQuestions: joinList(paper.mentorQuestions),
    hook: paper.presentation?.hook || '',
    presentationProblem: paper.presentation?.problem || '',
    presentationMethod: paper.presentation?.method || '',
    presentationResult: paper.presentation?.result || '',
    takeaway: paper.presentation?.takeaway || '',
  };
}

function formToPaper(form) {
  return {
    title: form.title.trim(),
    authors: form.authors.trim(),
    year: form.year.trim(),
    venue: form.venue.trim(),
    url: form.url.trim(),
    tags: splitTags(form.tags),
    status: form.status,
    importance: form.importance,
    template: {
      problem: form.problem.trim(),
      method: form.method.trim(),
      evidence: form.evidence.trim(),
      limitations: form.limitations.trim(),
      unresolved: splitLines(form.unresolved),
    },
    stillConfused: splitLines(form.stillConfused),
    mentorQuestions: splitLines(form.mentorQuestions),
    presentation: {
      hook: form.hook.trim(),
      problem: form.presentationProblem.trim(),
      method: form.presentationMethod.trim(),
      result: form.presentationResult.trim(),
      takeaway: form.takeaway.trim(),
    },
  };
}

export default function PaperForm({ paper, draft, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => paperToForm(paper || draft));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setForm(paperToForm(paper || draft));
  }, [paper, draft]);

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(formToPaper(form));
      if (!paper) setForm(emptyForm);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel space-y-5 p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <label>
          <span className="label">标题</span>
          <input className="field mt-1" value={form.title} onChange={(e) => update('title', e.target.value)} required />
        </label>
        <label>
          <span className="label">作者</span>
          <input className="field mt-1" value={form.authors} onChange={(e) => update('authors', e.target.value)} />
        </label>
        <label>
          <span className="label">年份</span>
          <input className="field mt-1" value={form.year} onChange={(e) => update('year', e.target.value)} />
        </label>
        <label>
          <span className="label">会议 / 期刊</span>
          <input className="field mt-1" value={form.venue} onChange={(e) => update('venue', e.target.value)} />
        </label>
        <label>
          <span className="label">链接</span>
          <input className="field mt-1" value={form.url} onChange={(e) => update('url', e.target.value)} />
        </label>
        <label>
          <span className="label">标签，逗号分隔</span>
          <input className="field mt-1" value={form.tags} onChange={(e) => update('tags', e.target.value)} />
        </label>
        <label>
          <span className="label">状态</span>
          <select className="field mt-1" value={form.status} onChange={(e) => update('status', e.target.value)}>
            {PAPER_STATUS.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">重要程度</span>
          <select className="field mt-1" value={form.importance} onChange={(e) => update('importance', e.target.value)}>
            <option>普通</option>
            <option>重要</option>
          </select>
        </label>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <label>
          <span className="label">研究问题</span>
          <textarea className="field mt-1 min-h-24" value={form.problem} onChange={(e) => update('problem', e.target.value)} />
        </label>
        <label>
          <span className="label">核心方法</span>
          <textarea className="field mt-1 min-h-24" value={form.method} onChange={(e) => update('method', e.target.value)} />
        </label>
        <label>
          <span className="label">证据 / 实验</span>
          <textarea className="field mt-1 min-h-24" value={form.evidence} onChange={(e) => update('evidence', e.target.value)} />
        </label>
        <label>
          <span className="label">限制</span>
          <textarea className="field mt-1 min-h-24" value={form.limitations} onChange={(e) => update('limitations', e.target.value)} />
        </label>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <label>
          <span className="label">Still Confused，每行一条</span>
          <textarea className="field mt-1 min-h-28" value={form.stillConfused} onChange={(e) => update('stillConfused', e.target.value)} />
        </label>
        <label>
          <span className="label">Mentor Questions，每行一条</span>
          <textarea className="field mt-1 min-h-28" value={form.mentorQuestions} onChange={(e) => update('mentorQuestions', e.target.value)} />
        </label>
        <label>
          <span className="label">未解问题，每行一条</span>
          <textarea className="field mt-1 min-h-28" value={form.unresolved} onChange={(e) => update('unresolved', e.target.value)} />
        </label>
      </section>

      <section className="grid gap-4 md:grid-cols-5">
        <label className="md:col-span-1">
          <span className="label">开场</span>
          <textarea className="field mt-1 min-h-24" value={form.hook} onChange={(e) => update('hook', e.target.value)} />
        </label>
        <label className="md:col-span-1">
          <span className="label">问题</span>
          <textarea className="field mt-1 min-h-24" value={form.presentationProblem} onChange={(e) => update('presentationProblem', e.target.value)} />
        </label>
        <label className="md:col-span-1">
          <span className="label">方法</span>
          <textarea className="field mt-1 min-h-24" value={form.presentationMethod} onChange={(e) => update('presentationMethod', e.target.value)} />
        </label>
        <label className="md:col-span-1">
          <span className="label">结果</span>
          <textarea className="field mt-1 min-h-24" value={form.presentationResult} onChange={(e) => update('presentationResult', e.target.value)} />
        </label>
        <label className="md:col-span-1">
          <span className="label">带走一句话</span>
          <textarea className="field mt-1 min-h-24" value={form.takeaway} onChange={(e) => update('takeaway', e.target.value)} />
        </label>
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        {onCancel ? <Button variant="secondary" onClick={onCancel}>取消</Button> : null}
        <Button type="submit" disabled={submitting}>{submitting ? '保存中...' : paper ? '保存论文' : '新增论文'}</Button>
      </div>
    </form>
  );
}
