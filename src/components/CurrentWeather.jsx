import { getWeatherInfo, formatTime, formatDateTime, formatWindDirection } from '../utils/weather';

const card = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '20px',
  padding: '24px',
};

const statCard = {
  background: 'rgba(255,255,255,0.06)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '12px',
  padding: '12px 14px',
};

export default function CurrentWeather({ weather, city, unitSymbol, isFavorite, onToggleFavorite }) {
  const current = weather.current;
  const daily = weather.daily;
  const info = getWeatherInfo(current.weather_code, current.is_day);
  const sunrise = formatTime(daily.sunrise[0]);
  const sunset = formatTime(daily.sunset[0]);
  const updatedAt = formatDateTime(current.time, weather.timezone);
  const windDirection = formatWindDirection(current.wind_direction_10m || 0);

  return (
    <section style={card}>
      {/* Top row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#fff', margin: 0 }}>{city.name}</h2>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', margin: '2px 0 0' }}>
            {city.admin1 ? `${city.admin1}, ` : ''}{city.country || 'India'}
          </p>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', margin: '4px 0 0' }}>Updated {updatedAt}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
          <span style={{ fontSize: '40px', lineHeight: 1 }}>{info.icon}</span>
          <button
            type="button"
            onClick={onToggleFavorite}
            style={{
              background: isFavorite ? 'linear-gradient(135deg, #f7971e, #ffd200)' : 'rgba(255,255,255,0.08)',
              color: isFavorite ? '#3a2600' : 'rgba(255,255,255,0.7)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '10px',
              padding: '5px 14px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {isFavorite ? '★ Saved' : '☆ Save'}
          </button>
        </div>
      </div>

      {/* Temp + description */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
          <span style={{ fontSize: '56px', fontWeight: 700, color: '#fff', lineHeight: 1 }}>{Math.round(current.temperature_2m)}{unitSymbol}</span>
          <span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.6)' }}>{info.description}</span>
        </div>
        <p style={{ marginTop: '6px', fontSize: '13px', color: 'rgba(255,255,255,0.45)' }}>
          High {Math.round(daily.temperature_2m_max[0])}{unitSymbol} · Low {Math.round(daily.temperature_2m_min[0])}{unitSymbol}
        </p>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
        {[
          ['Feels like', `${Math.round(current.apparent_temperature)}${unitSymbol}`],
          ['Humidity', `${current.relative_humidity_2m}%`],
          ['Wind', `${Math.round(current.wind_speed_10m)} km/h ${windDirection}`],
          ['Gust', `${Math.round(current.wind_gusts_10m || 0)} km/h`],
          ['Pressure', `${Math.round(current.pressure_msl)} hPa`],
          ['Cloud cover', `${current.cloud_cover}%`],
          ['UV index', current.uv_index?.toFixed(1) || 'N/A'],
          ['Visibility', `${Math.round((current.visibility || 0) / 1000)} km`],
          ['Rain', `${(current.rain || 0).toFixed(1)} mm`],
          ['Precipitation', `${(current.precipitation || 0).toFixed(1)} mm`],
          ['Sunrise', sunrise],
          ['Sunset', sunset],
        ].map(([label, value]) => (
          <div key={label} style={statCard}>
            <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', margin: 0, fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</p>
            <p style={{ fontSize: '14px', color: '#fff', margin: '4px 0 0', fontWeight: 600 }}>{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}