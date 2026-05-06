import { formatHour, getNextHourlySlots } from '../utils/weather';

function getTempScore(temp, unitSymbol) {
  const minComfort = unitSymbol === '°F' ? 64 : 18;
  const maxComfort = unitSymbol === '°F' ? 86 : 30;
  if (temp >= minComfort && temp <= maxComfort) return 40;
  const delta = temp < minComfort ? minComfort - temp : temp - maxComfort;
  return Math.max(5, 40 - delta * 3);
}

function getOutdoorScore(slot, unitSymbol) {
  const tempScore = getTempScore(slot.temperature, unitSymbol);
  const rainScore = Math.max(0, 35 - slot.rainProbability * 0.5);
  const windScore = Math.max(0, 15 - slot.wind * 0.4);
  const humidityScore = Math.max(0, 10 - Math.max(0, slot.humidity - 70) * 0.25);
  return Math.round(tempScore + rainScore + windScore + humidityScore);
}

function scoreConfig(score) {
  if (score >= 80) return { label: 'Excellent', bg: 'rgba(56,239,125,0.15)', border: 'rgba(56,239,125,0.3)', color: '#38ef7d', dot: '#38ef7d' };
  if (score >= 65) return { label: 'Good', bg: 'rgba(56,189,248,0.15)', border: 'rgba(56,189,248,0.3)', color: '#38bdf8', dot: '#38bdf8' };
  if (score >= 50) return { label: 'Moderate', bg: 'rgba(251,191,36,0.15)', border: 'rgba(251,191,36,0.3)', color: '#fbbf24', dot: '#fbbf24' };
  return { label: 'Risky', bg: 'rgba(248,113,113,0.15)', border: 'rgba(248,113,113,0.3)', color: '#f87171', dot: '#f87171' };
}

const card = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '20px',
  padding: '24px',
};

export default function ActivityPlanner({ weather, city, unitSymbol }) {
  const candidates = getNextHourlySlots(weather, 24)
    .map((slot) => ({ ...slot, score: getOutdoorScore(slot, unitSymbol) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return (
    <section style={{ ...card, gridColumn: 'span 2' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.9)', margin: 0 }}>Outdoor Planner · Next 24h</h3>
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', margin: 0 }}>{city.name}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' }}>
        {candidates.map((slot) => {
          const cfg = scoreConfig(slot.score);
          return (
            <article
              key={slot.time}
              style={{
                background: cfg.bg,
                border: `1px solid ${cfg.border}`,
                borderRadius: '14px',
                padding: '14px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <p style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.8)', margin: 0 }}>{formatHour(slot.time, weather.timezone)}</p>
                <span style={{ fontSize: '11px', fontWeight: 700, color: cfg.color, background: 'rgba(0,0,0,0.2)', borderRadius: '6px', padding: '2px 8px' }}>
                  {cfg.label}
                </span>
              </div>
              <p style={{ fontSize: '26px', fontWeight: 700, color: '#fff', margin: 0 }}>
                {slot.score}<span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)' }}>/100</span>
              </p>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', margin: '6px 0 0' }}>
                {Math.round(slot.temperature)}{unitSymbol} · {Math.round(slot.rainProbability)}% rain · {Math.round(slot.wind)}km/h
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}