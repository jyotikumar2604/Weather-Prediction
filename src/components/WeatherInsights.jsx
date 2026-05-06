const card = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '20px',
  padding: '24px',
};

export default function WeatherInsights({ weather, city, unitSymbol }) {
  const current = weather.current;
  const daily = weather.daily;

  const comfortScore = Math.max(0, Math.min(100,
    100 - Math.abs(current.apparent_temperature - 24) * 2 - Math.max(0, current.relative_humidity_2m - 65)
  ));

  const alerts = [];
  if ((current.uv_index || 0) >= 7) alerts.push('High UV — use sunscreen and avoid direct sun at noon.');
  if ((current.wind_gusts_10m || 0) >= 35) alerts.push('Strong gusts expected — secure loose outdoor items.');
  if ((daily.precipitation_sum?.[0] || 0) >= 15) alerts.push('Heavy rain likely today — carry rain protection.');
  if (current.temperature_2m >= 36) alerts.push('Heat risk — stay hydrated and limit prolonged outdoor exposure.');
  if (alerts.length === 0) alerts.push('No severe weather signals right now. Conditions look calm.');

  const trend = daily.temperature_2m_max[1] - daily.temperature_2m_max[0];
  const trendUp = trend > 0;

  return (
    <section style={{ ...card, gridColumn: 'span 2' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.9)', margin: 0 }}>Smart Insights</h3>
        <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', margin: 0 }}>{city.name}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '14px' }}>
        {/* Comfort */}
        <div style={{ background: 'linear-gradient(135deg, rgba(102,126,234,0.2), rgba(118,75,162,0.2))', border: '1px solid rgba(102,126,234,0.25)', borderRadius: '14px', padding: '16px' }}>
          <p style={{ fontSize: '11px', color: 'rgba(180,190,255,0.6)', margin: 0, letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 600 }}>Comfort</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: '#fff', margin: '6px 0 2px' }}>{Math.round(comfortScore)}<span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)' }}>/100</span></p>
          <p style={{ fontSize: '11px', color: 'rgba(180,190,255,0.5)', margin: 0 }}>Feels-like + humidity</p>
        </div>

        {/* Tomorrow trend */}
        <div style={{ background: trendUp ? 'linear-gradient(135deg, rgba(248,113,113,0.2), rgba(239,68,68,0.1))' : 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(14,165,233,0.1))', border: `1px solid ${trendUp ? 'rgba(248,113,113,0.25)' : 'rgba(56,189,248,0.25)'}`, borderRadius: '14px', padding: '16px' }}>
          <p style={{ fontSize: '11px', color: trendUp ? 'rgba(255,160,160,0.7)' : 'rgba(140,210,255,0.7)', margin: 0, letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 600 }}>Tomorrow</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: '#fff', margin: '6px 0 2px' }}>
            {trend > 0 ? '+' : ''}{Math.round(trend)}{unitSymbol}
          </p>
          <p style={{ fontSize: '11px', color: trendUp ? 'rgba(255,160,160,0.5)' : 'rgba(140,210,255,0.5)', margin: 0 }}>vs today's max</p>
        </div>

        {/* Rain */}
        <div style={{ background: 'linear-gradient(135deg, rgba(17,153,142,0.2), rgba(56,239,125,0.1))', border: '1px solid rgba(56,239,125,0.2)', borderRadius: '14px', padding: '16px' }}>
          <p style={{ fontSize: '11px', color: 'rgba(140,255,200,0.6)', margin: 0, letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 600 }}>Rain today</p>
          <p style={{ fontSize: '28px', fontWeight: 700, color: '#fff', margin: '6px 0 2px' }}>{Math.round(daily.precipitation_sum?.[0] || 0)}<span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)' }}>mm</span></p>
          <p style={{ fontSize: '11px', color: 'rgba(140,255,200,0.5)', margin: 0 }}>Estimated precipitation</p>
        </div>
      </div>

      {/* Advisories */}
      <div style={{ background: alerts[0].startsWith('No severe') ? 'rgba(56,239,125,0.07)' : 'rgba(248,113,113,0.1)', border: `1px solid ${alerts[0].startsWith('No severe') ? 'rgba(56,239,125,0.2)' : 'rgba(248,113,113,0.2)'}`, borderRadius: '14px', padding: '14px 16px' }}>
        <p style={{ fontSize: '11px', fontWeight: 600, color: alerts[0].startsWith('No severe') ? 'rgba(140,255,200,0.6)' : 'rgba(255,160,160,0.7)', margin: '0 0 8px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Advisories</p>
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {alerts.map((item) => (
            <li key={item} style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <span style={{ marginTop: '1px', fontSize: '10px', opacity: 0.5 }}>▸</span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}