import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EmptyState from '../components/layout/EmptyState.jsx';
import PaperCard from '../components/papers/PaperCard.jsx';
import PaperForm from '../components/papers/PaperForm.jsx';
import PdfDropZone from '../components/papers/PdfDropZone.jsx';
import { PAPER_STATUS } from '../lib/constants.js';
import { useResearchData } from '../hooks/useResearchData.jsx';
import Button from '../components/ui/Button.jsx';

export default function Papers() {
  const navigate = useNavigate();
  const { papers, addPaper, deletePaper } = useResearchData();
  const [showForm, setShowForm] = useState(false);
  const [draftPaper, setDraftPaper] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('全部');

  const filteredPapers = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return papers.filter((paper) => {
      const statusMatch = status === '全部' || paper.status === status;
      const keywordMatch =
        !keyword ||
        [paper.title, paper.authors, paper.venue, paper.year, ...(paper.tags || [])]
          .join(' ')
          .toLowerCase()
          .includes(keyword);
      return statusMatch && keywordMatch;
    });
  }, [papers, query, status]);

  async function handleAddPaper(input) {
    const id = await addPaper(input);
    setShowForm(false);
    setDraftPaper(null);
    navigate(`/papers/${id}`);
  }

  function handlePdfExtract(extractedPaper) {
    setDraftPaper(extractedPaper);
    setShowForm(true);
  }

  async function handleDeletePaper(event, paper) {
    event.preventDefault();
    event.stopPropagation();
    if (window.confirm(`确定删除《${paper.title}》以及关联阅读记录吗？`)) {
      await deletePaper(paper.id);
    }
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <section className="panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black text-ink">论文库</h2>
            <p className="text-sm text-slate-500">把论文变成一个个可训练、可复盘的小关卡。</p>
          </div>
          <Button
            onClick={() => {
              setDraftPaper(null);
              setShowForm((value) => !value);
            }}
          >
            {showForm ? '收起表单' : '手动新增'}
          </Button>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_220px]">
          <input
            className="field"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索标题、作者、会议、标签"
          />
          <select className="field" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option>全部</option>
            {PAPER_STATUS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
      </section>

      <PdfDropZone onExtract={handlePdfExtract} />

      {showForm ? (
        <PaperForm
          draft={draftPaper}
          onSubmit={handleAddPaper}
          onCancel={() => {
            setShowForm(false);
            setDraftPaper(null);
          }}
        />
      ) : null}

      {filteredPapers.length ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredPapers.map((paper) => (
            <div key={paper.id} className="relative">
              <PaperCard paper={paper} />
              <div className="absolute bottom-3 right-3 flex gap-2">
                <Link
                  to={`/papers/${paper.id}`}
                  className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm hover:bg-slate-50"
                >
                  编辑
                </Link>
                <button
                  className="rounded-md bg-white px-3 py-1.5 text-xs font-bold text-coral shadow-sm hover:bg-[#fff0ec]"
                  onClick={(event) => handleDeletePaper(event, paper)}
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </section>
      ) : (
        <EmptyState
          title="还没有论文"
          body="先添加一篇正在读或准备读的论文。MVP 会把所有信息保存在浏览器 localStorage。"
          action={<Button onClick={() => setShowForm(true)}>新增第一篇</Button>}
        />
      )}
    </div>
  );
}
