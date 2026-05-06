const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';

// 🔍 Search City (India only)
export async function searchCity(query) {
  const response = await fetch(
    `${GEOCODING_API}?name=${encodeURIComponent(query)}&count=10&language=en&format=json`
  );

  if (!response.ok) throw new Error('Failed to search for location');

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error(`No place found with name "${query}"`);
  }

  const indianCities = data.results.filter((city) => city.country_code === 'IN');

  if (indianCities.length === 0) {
    throw new Error(`"${query}" not found in India`);
  }

  return indianCities[0];
}

// 🌤️ Fetch Weather
export async function fetchWeather(latitude, longitude, unit = 'celsius') {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    temperature_unit: unit === 'fahrenheit' ? 'fahrenheit' : 'celsius',

    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
      'uv_index',
      'visibility',
      'rain',
      'precipitation'
    ].join(','),

    hourly: [
      'temperature_2m',
      'precipitation_probability',
      'relative_humidity_2m',
      'wind_speed_10m',
      'weather_code'
    ].join(','),

    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'precipitation_sum',
      'wind_speed_10m_max'
    ].join(','),

    timezone: 'Asia/Kolkata',
    forecast_days: '7',
  });

  const response = await fetch(`${WEATHER_API}?${params}`);
  if (!response.ok) throw new Error('Failed to fetch weather');

  return response.json();
}

// 🌍 Reverse Geocode
export async function reverseGeocode(latitude, longitude) {
  const res = await fetch(
    `${GEOCODING_API}?latitude=${latitude}&longitude=${longitude}&format=json`
  );
  if (!res.ok) throw new Error('Reverse geocoding failed');

  const data = await res.json();
  return data.results?.[0] || {
    name: 'Your Location',
    latitude,
    longitude,
  };
}

// 🌐 Approx Location (Fallback)
export async function fetchApproximateLocation() {
  const res = await fetch('https://ipapi.co/json/');
  if (!res.ok) throw new Error('Failed location fetch');

  const data = await res.json();
  return {
    latitude: data.latitude,
    longitude: data.longitude,
    city: data.city,
    region: data.region,
    country: data.country_name,
  };
}

// 🌫️ Air Quality
export async function fetchAirQuality(latitude, longitude) {
  const res = await fetch(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide`
  );
  if (!res.ok) throw new Error('AQI fetch failed');

  return res.json();
}

// 🎯 Weather Info
export function getWeatherInfo(code, isDay = true) {
  const map = {
    0: { description: 'Clear sky', icon: isDay ? '☀️' : '🌙' },
    1: { description: 'Mainly clear', icon: '🌤️' },
    2: { description: 'Partly cloudy', icon: '⛅' },
    3: { description: 'Overcast', icon: '☁️' },
    61: { description: 'Rain', icon: '🌧️' },
    95: { description: 'Thunderstorm', icon: '⛈️' },
  };
  return map[code] || { description: 'Unknown', icon: '🌡️' };
}

// 🕒 Time Format
export function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTime(dateStr) {
  return new Date(dateStr).toLocaleString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    day: 'numeric',
    month: 'short',
  });
}

// 🧭 Wind Direction
export function formatWindDirection(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

// 📅 Day Name
export function getDayName(dateStr) {
  const date = new Date(dateStr);
  const today = new Date();

  if (date.toDateString() === today.toDateString()) return 'Today';

  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

  return date.toLocaleDateString('en-IN', { weekday: 'short' });
}

// 📊 Hourly Data Helper
export function getNextHourlySlots(weather, hours = 24) {
  if (!weather?.hourly) return [];

  return Array.from({ length: hours }, (_, i) => ({
    time: weather.hourly.time?.[i],
    temperature: weather.hourly.temperature_2m?.[i],
    precipitationProbability: weather.hourly.precipitation_probability?.[i],
    wind: weather.hourly.wind_speed_10m?.[i],
    humidity: weather.hourly.relative_humidity_2m?.[i],
    code: weather.hourly.weather_code?.[i],
  }));
}
// 🕐 Format Hour (REQUIRED for HourlyForecast)
export function formatHour(dateStr, timezone = 'Asia/Kolkata') {
  if (!dateStr) return '--';
  const date = new Date(dateStr);
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: timezone,
  });
}
// 🌫️ AQI Label
export function getAqiLabel(aqi) {
  if (aqi <= 50) return { label: 'Good' };
  if (aqi <= 100) return { label: 'Moderate' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive' };
  if (aqi <= 200) return { label: 'Unhealthy' };
  if (aqi <= 300) return { label: 'Very Unhealthy' };
  return { label: 'Hazardous' };
}