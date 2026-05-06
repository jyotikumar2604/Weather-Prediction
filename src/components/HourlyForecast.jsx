import { getWeatherInfo, formatHour, getNextHourlySlots } from '../utils/weather';

const card = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '20px',
  padding: '24px',
};

export default function HourlyForecast({ weather, unitSymbol }) {
  const timezone = weather?.timezone || 'Asia/Kolkata';
  const next24 = getNextHourlySlots(weather, 24);

  return (
    <section style={card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          24-Hour Timeline
        </h3>
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', margin: 0 }}>
          {timezone}
        </p>
      </div>

      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
        {next24?.length > 0 &&
          next24.map((hour) => {
            const info = getWeatherInfo(hour.code, true);

            return (
              <article
                key={hour.time}
                style={{
                  minWidth: '100px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '14px',
                  padding: '12px',
                  flexShrink: 0,
                }}
              >
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', margin: 0, fontWeight: 500 }}>
                  {formatHour(hour.time, timezone)}
                </p>

                <p style={{ fontSize: '22px', margin: '8px 0 4px' }}>
                  {info.icon}
                </p>

                <p style={{ fontSize: '16px', fontWeight: 700, color: '#fff', margin: 0 }}>
                  {Math.round(hour.temperature || 0)}
                  {unitSymbol}
                </p>

                <p style={{ fontSize: '11px', color: 'rgba(102,165,255,0.8)', margin: '6px 0 1px' }}>
                  💧 {hour.precipitationProbability || 0}%
                </p>

                <p style={{ fontSize: '11px', color: 'rgba(180,200,255,0.6)', margin: '1px 0' }}>
                  💨 {Math.round(hour.wind || 0)}
                </p>

                <p style={{ fontSize: '11px', color: 'rgba(180,200,255,0.6)', margin: '1px 0' }}>
                  💦 {hour.humidity || 0}%
                </p>
              </article>
            );
          })}
      </div>
    </section>
  );
}