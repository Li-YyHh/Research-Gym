const tones = {
  待读: 'bg-slate-100 text-slate-600',
  略读中: 'bg-[#eef4f7] text-steel',
  精读中: 'bg-[#fff7df] text-[#9a6b12]',
  已精读: 'bg-mint text-moss',
  可汇报: 'bg-[#fff0ec] text-coral',
  暂缓: 'bg-slate-200 text-slate-500',
};

export default function PaperStatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${tones[status] || tones.待读}`}>
      {status || '待读'}
    </span>
  );
}
