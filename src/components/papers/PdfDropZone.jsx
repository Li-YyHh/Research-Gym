import { useRef, useState } from 'react';
import { extractPaperInfoFromPdf } from '../../lib/pdfParser.js';
import Button from '../ui/Button.jsx';

export default function PdfDropZone({ onExtract }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleFile(file) {
    if (!file) return;
    setProcessing(true);
    setError('');
    setResult(null);

    try {
      const extracted = await extractPaperInfoFromPdf(file);
      setResult(extracted);
      onExtract(extracted);
    } catch (err) {
      setError(err.message || 'PDF 识别失败，请手动新增论文。');
    } finally {
      setProcessing(false);
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  }

  return (
    <section
      className={`rounded-lg border border-dashed p-5 transition ${
        dragging ? 'border-moss bg-mint/60' : 'border-slate-300 bg-white'
      }`}
      onDragEnter={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-ink">拖入 PDF 新增论文</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            自动提取标题、作者、年份、DOI/arXiv 和链接；PDF 文件本身不会上传或保存。
          </p>
        </div>
        <div>
          <input
            ref={inputRef}
            className="hidden"
            type="file"
            accept="application/pdf,.pdf"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
          <Button variant="secondary" onClick={() => inputRef.current?.click()} disabled={processing}>
            {processing ? '识别中...' : '选择 PDF'}
          </Button>
        </div>
      </div>

      {result ? (
        <div className="mt-4 rounded-lg bg-paper p-4">
          <p className="text-xs font-black uppercase tracking-wide text-slate-500">识别结果</p>
          <p className="mt-2 text-sm font-black text-ink">{result.title || '未识别标题'}</p>
          <p className="mt-1 text-sm text-slate-600">{result.authors || '作者待确认'}</p>
        </div>
      ) : null}

      {error ? <p className="mt-4 rounded-lg bg-[#fff0ec] p-3 text-sm font-semibold text-coral">{error}</p> : null}
    </section>
  );
}
