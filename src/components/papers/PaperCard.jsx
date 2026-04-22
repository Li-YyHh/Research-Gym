import { Link } from 'react-router-dom';
import PaperStatusBadge from './PaperStatusBadge.jsx';

export default function PaperCard({ paper }) {
  return (
    <Link to={`/papers/${paper.id}`} className="panel block p-4 transition hover:-translate-y-0.5 hover:border-moss/40">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-ink">{paper.title || 'Untitled paper'}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {[paper.authors, paper.year, paper.venue].filter(Boolean).join(' · ') || '作者与出处待补充'}
          </p>
        </div>
        <PaperStatusBadge status={paper.status} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {(paper.tags || []).slice(0, 4).map((tag) => (
          <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {tag}
          </span>
        ))}
        {paper.importance === '重要' ? (
          <span className="rounded-full bg-[#fff7df] px-2.5 py-1 text-xs font-bold text-[#9a6b12]">重要</span>
        ) : null}
      </div>
    </Link>
  );
}
