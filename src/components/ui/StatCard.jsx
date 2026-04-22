export default function StatCard({ label, value, hint, tone = 'moss' }) {
  const tones = {
    moss: 'border-moss/20 bg-mint/40 text-moss',
    coral: 'border-coral/20 bg-[#fff0ec] text-coral',
    gold: 'border-gold/20 bg-[#fff7df] text-[#9a6b12]',
    steel: 'border-steel/20 bg-[#eef4f7] text-steel',
  };

  return (
    <div className={`rounded-lg border p-4 ${tones[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
      {hint ? <p className="mt-1 text-sm opacity-80">{hint}</p> : null}
    </div>
  );
}
