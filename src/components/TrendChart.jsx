import { getNextHourlySlots } from '../utils/weather';

const CHART_HEIGHT = 140;
const CHART_WIDTH = 720;

function toPoints(values) {
  const cleaned = values.filter((v) => Number.isFinite(v));
  if (cleaned.length === 0) return '';
  const max = Math.max(...cleaned);
  const min = Math.min(...cleaned);
  const range = max - min || 1;
  return values.map((v, i) => {
    const x = (i / (values.length - 1 || 1)) * CHART_WIDTH;
    const y = CHART_HEIGHT - ((v - min) / range) * CHART_HEIGHT;
    return `${x},${y}`;
  }).join(' ');
}

const card = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '20px',
  padding: '24px',
};

export default function TrendChart({ weather, unitSymbol }) {
  const next24 = getNextHourlySlots(weather, 24);
  const tempPoints = toPoints(next24.map((d) => d.temperature));
  const rainPoints = toPoints(next24.map((d) => d.precipitationProbability));
  const windPoints = toPoints(next24.map((d) => d.wind));

  return (
    <section style={{ ...card, gridColumn: 'span 2' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.9)', margin: 0 }}>Trend Chart · Next 24h</h3>
        <div style={{ display: 'flex', gap: '14px' }}>
          {[['#a78bfa', 'Temp'], ['#f87171', 'Rain %'], ['#38bdf8', 'Wind']].map(([color, label]) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <div style={{ width: '12px', height: '3px', borderRadius: '2px', background: color }} />
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', padding: '12px' }}>
        <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} style={{ width: '100%', height: '140px', display: 'block' }}>
          <polyline fill="none" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={tempPoints} />
          <polyline fill="none" stroke="#f87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={rainPoints} />
          <polyline fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={windPoints} />
        </svg>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: '12px' }}>
        {[
          { label: 'Temperature now', value: `${Math.round(next24[0]?.temperature ?? 0)}${unitSymbol}`, color: '#a78bfa' },
          { label: 'Rain probability', value: `${Math.round(next24[0]?.precipitationProbability ?? 0)}%`, color: '#f87171' },
          { label: 'Wind speed', value: `${Math.round(next24[0]?.wind ?? 0)} km/h`, color: '#38bdf8' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', margin: 0 }}>{label}</p>
            </div>
            <p style={{ fontSize: '16px', fontWeight: 700, color: '#fff', margin: 0 }}>{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}