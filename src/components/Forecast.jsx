import { getWeatherInfo, getDayName } from '../utils/weather';

const card = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '20px',
  padding: '24px',
};

export default function Forecast({ weather, unitSymbol }) {
  const daily = weather.daily;

  return (
    <section style={card}>
      <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.9)', margin: '0 0 16px', letterSpacing: '0.02em' }}>
        7-Day Forecast
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {daily.time.map((date, index) => {
          const info = getWeatherInfo(daily.weather_code[index]);
          const maxTemp = Math.round(daily.temperature_2m_max[index]);
          const minTemp = Math.round(daily.temperature_2m_min[index]);
          const dayName = getDayName(date);
          const rain = daily.precipitation_sum[index];
          const wind = Math.round(daily.wind_speed_10m_max[index]);

          return (
            <div
              key={date}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '12px',
                padding: '11px 14px',
              }}
            >
              <p style={{ width: '72px', fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.8)', margin: 0 }}>{dayName}</p>
              <span style={{ fontSize: '20px', width: '28px', textAlign: 'center' }}>{info.icon}</span>
              <p style={{ flex: 1, fontSize: '12px', color: 'rgba(255,255,255,0.4)', margin: 0 }}>{info.description}</p>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#fff' }}>
                  {minTemp}{unitSymbol} / {maxTemp}{unitSymbol}
                </p>
                <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
                  {rain}mm · {wind}km/h
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}