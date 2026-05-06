import { getAqiLabel } from '../utils/weather';

const card = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '20px',
  padding: '24px',
};

const aqiBadgeColors = {
  Good: { bg: 'rgba(17,153,142,0.25)', color: '#38ef7d', border: 'rgba(56,239,125,0.3)' },
  Moderate: { bg: 'rgba(239,166,39,0.2)', color: '#ffd200', border: 'rgba(255,210,0,0.3)' },
  'Unhealthy for Sensitive': { bg: 'rgba(255,120,40,0.2)', color: '#ff8c42', border: 'rgba(255,140,66,0.3)' },
  Unhealthy: { bg: 'rgba(220,50,50,0.2)', color: '#ff5f5f', border: 'rgba(255,95,95,0.3)' },
  'Very Unhealthy': { bg: 'rgba(130,50,200,0.2)', color: '#c084fc', border: 'rgba(192,132,252,0.3)' },
  Hazardous: { bg: 'rgba(180,30,30,0.3)', color: '#ff4444', border: 'rgba(255,68,68,0.4)' },
};

export default function AirQualityPanel({ airQuality }) {
  if (!airQuality?.current) return null;
  const current = airQuality.current;
  const aqi = Math.round(current.us_aqi ?? 0);
  const aqiMeta = getAqiLabel(aqi);
  const badge = aqiBadgeColors[aqiMeta.label] || aqiBadgeColors.Moderate;

  const metrics = [
    ['US AQI', aqi],
    ['PM2.5', `${Math.round(current.pm2_5 ?? 0)} µg/m³`],
    ['PM10', `${Math.round(current.pm10 ?? 0)} µg/m³`],
    ['Ozone', `${Math.round(current.ozone ?? 0)} µg/m³`],
    ['NO₂', `${Math.round(current.nitrogen_dioxide ?? 0)} µg/m³`],
    ['SO₂', `${Math.round(current.sulphur_dioxide ?? 0)} µg/m³`],
  ];

  return (
    <section style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.9)', margin: 0 }}>Air Quality</h3>
        <span style={{
          background: badge.bg,
          color: badge.color,
          border: `1px solid ${badge.border}`,
          borderRadius: '8px',
          padding: '4px 12px',
          fontSize: '12px',
          fontWeight: 600,
        }}>
          {aqiMeta.label}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
        {metrics.map(([label, value]) => (
          <div key={label} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '12px 14px' }}>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', margin: 0, fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</p>
            <p style={{ fontSize: '15px', fontWeight: 700, color: '#fff', margin: '4px 0 0' }}>{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}