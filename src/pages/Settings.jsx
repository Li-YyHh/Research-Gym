import { useMemo, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import { createExportPayload } from '../lib/storage.js';
import { useResearchData } from '../hooks/useResearchData.jsx';

export default function Settings() {
  const { papers, logs, settings, rawData, updateSettings, importData, resetData, isRemote, syncError } = useResearchData();
  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState('');
  const [clearArmed, setClearArmed] = useState(false);
  const [clearText, setClearText] = useState('');

  const exportPreview = useMemo(() => JSON.stringify(createExportPayload(rawData), null, 2), [rawData]);

  function exportJson() {
    const blob = new Blob([exportPreview], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `research-gym-export-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setMessage('已生成 JSON 导出文件。');
  }

  function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImportText(String(reader.result || ''));
    reader.readAsText(file);
  }

  async function handleImport() {
    try {
      const parsed = JSON.parse(importText);
      await importData(parsed);
      setMessage(isRemote ? '导入成功，数据已写入 Supabase。' : '导入成功，数据已写入 localStorage。');
      setImportText('');
    } catch {
      setMessage('导入失败：JSON 格式无法解析。');
    }
  }

  async function handleClear() {
    if (!clearArmed) {
      setClearArmed(true);
      setMessage('请在确认框输入 CLEAR 后再次点击清空。');
      return;
    }
    if (clearText !== 'CLEAR') {
      setMessage('二次确认未通过：请输入 CLEAR。');
      return;
    }
    if (window.confirm('最后确认：这会清空 Research Gym 的全部数据，确定继续吗？')) {
      await resetData();
      setClearText('');
      setClearArmed(false);
      setMessage('数据已清空。');
    }
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="label">论文</p>
          <p className="mt-2 text-3xl font-black text-ink">{papers.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="label">每日记录</p>
          <p className="mt-2 text-3xl font-black text-moss">{logs.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="label">存储位置</p>
          <p className="mt-2 text-sm font-bold text-slate-600">{isRemote ? 'Supabase 云端数据库' : '浏览器 localStorage'}</p>
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="text-lg font-black text-ink">训练目标</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label>
            <span className="label">每周阅读分钟目标</span>
            <input
              className="field mt-1"
              type="number"
              min="0"
              value={settings.weeklyMinuteGoal}
              onChange={(event) => updateSettings({ weeklyMinuteGoal: Number(event.target.value || 0) })}
            />
          </label>
          <label>
            <span className="label">每周论文数量目标</span>
            <input
              className="field mt-1"
              type="number"
              min="0"
              value={settings.weeklyPaperGoal}
              onChange={(event) => updateSettings({ weeklyPaperGoal: Number(event.target.value || 0) })}
            />
          </label>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="panel p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-ink">导出全部数据</h2>
              <p className="text-sm text-slate-500">包含论文、每日记录和设置。</p>
            </div>
            <Button onClick={exportJson}>导出 JSON</Button>
          </div>
          <textarea className="field mt-4 min-h-72 font-mono text-xs" value={exportPreview} readOnly />
        </div>

        <div className="panel p-5">
          <h2 className="text-lg font-black text-ink">从 JSON 导入</h2>
          <p className="mt-1 text-sm text-slate-500">支持 Research Gym 导出的完整 JSON，也支持直接包含 papers/logs/settings 的对象。</p>
          <input className="mt-4 block w-full text-sm text-slate-600" type="file" accept="application/json,.json" onChange={handleFile} />
          <textarea
            className="field mt-4 min-h-64 font-mono text-xs"
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
            placeholder="粘贴 JSON 到这里"
          />
          <div className="mt-4 flex justify-end">
            <Button onClick={handleImport} disabled={!importText.trim()}>导入数据</Button>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-coral/30 bg-[#fff0ec] p-5">
        <h2 className="text-lg font-black text-ink">清空数据</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          清空会删除当前账号下 Research Gym 的论文、每日记录和设置。
        </p>
        {clearArmed ? (
          <label className="mt-4 block max-w-sm">
            <span className="label">输入 CLEAR 进行二次确认</span>
            <input className="field mt-1" value={clearText} onChange={(event) => setClearText(event.target.value)} />
          </label>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="danger" onClick={handleClear}>{clearArmed ? '确认清空全部数据' : '准备清空数据'}</Button>
          {clearArmed ? <Button variant="secondary" onClick={() => setClearArmed(false)}>取消</Button> : null}
        </div>
      </section>

      {(message || syncError) ? (
        <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-700">
          {syncError || message}
        </p>
      ) : null}
    </div>
  );
}
