// import { useState, useCallback } from 'react';
// import SearchBar from './components/SearchBar';
// import CurrentWeather from './components/CurrentWeather';
// import Forecast from './components/Forecast';
// import ErrorMessage from './components/ErrorMessage';
// import { searchCity, fetchWeather } from './utils/weather';
// import logo from './assets/weather-logo.svg';

// export default function App() {
//   const [weather, setWeather] = useState(null);
//   const [city, setCity] = useState(null);
//   const [error, setError] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [lastQuery, setLastQuery] = useState('');

//   const handleSearch = useCallback(async (query) => {
//     setIsLoading(true);
//     setError(null);
//     setLastQuery(query);

//     try {
//       const cityData = await searchCity(query);
//       const weatherData = await fetchWeather(cityData.latitude, cityData.longitude);

//       setCity(cityData);
//       setWeather(weatherData);
//     } catch (err) {
//       setError(err.message);
//       setWeather(null);
//       setCity(null);
//     } finally {
//       setIsLoading(false);
//     }
//   }, []);

//   const handleDismissError = () => setError(null);
//   const handleRetry = () => lastQuery && handleSearch(lastQuery);

//   return (
//     <div
//       className="min-h-screen w-full bg-[#ffd34d] p-3 sm:p-4"
//       style={{
//         backgroundImage:
//           'linear-gradient(0deg, rgba(0,0,0,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.08) 1px, transparent 1px)',
//         backgroundSize: '24px 24px',
//       }}
//     >
//       <div className="min-h-[calc(100vh-1.5rem)] w-full flex flex-col gap-4">
//         <header className="rounded-xl border-4 border-black bg-white p-4 shadow-[8px_8px_0_#111111]">
//           <div className="flex items-center gap-3">
//             <img src={logo} alt="Weather App logo" className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
//             <div>
//               <h1 className="text-2xl font-bold leading-tight text-black sm:text-3xl">Weather App</h1>
//               <p className="text-sm text-black/80 sm:text-base">Simple forecast for Indian cities</p>
//             </div>
//           </div>
//         </header>

//         <main className="flex flex-1 flex-col gap-4">
//           <SearchBar onSearch={handleSearch} isLoading={isLoading} onFocus={handleDismissError} />

//           {isLoading && !weather && (
//             <p className="text-center text-base font-semibold text-black">Loading weather data...</p>
//           )}

//           {error && (
//             <ErrorMessage
//               message={error}
//               onDismiss={handleDismissError}
//               onRetry={handleRetry}
//             />
//           )}

//           {weather && city && (
//             <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
//               <CurrentWeather weather={weather} city={city} />
//               <Forecast weather={weather} />
//             </div>
//           )}
//         </main>

//         <footer className="rounded-xl border-4 border-black bg-white px-4 py-3 text-center text-sm text-black shadow-[6px_6px_0_#111111]">
//           Weather data from{' '}
//           <a
//             href="https://open-meteo.com/"
//             target="_blank"
//             rel="noopener noreferrer"
//             className="underline"
//           >
//             Open-Meteo
//           </a>
//         </footer>
//       </div>
//     </div>
//   );
// }
import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import SearchBar from './components/SearchBar';
import CurrentWeather from './components/CurrentWeather';
import Forecast from './components/Forecast';
import HourlyForecast from './components/HourlyForecast';
import WeatherInsights from './components/WeatherInsights';
import AirQualityPanel from './components/AirQualityPanel';
import TrendChart from './components/TrendChart';
import AlertCenter from './components/AlertCenter';
import ActivityPlanner from './components/ActivityPlanner';
import ErrorMessage from './components/ErrorMessage';
import { searchCity, fetchWeather, reverseGeocode, fetchApproximateLocation, fetchAirQuality } from './utils/weather';
import logo from './assets/weather-logo.svg';

const RECENT_KEY = 'weather-app-recent-searches';
const FAVORITES_KEY = 'weather-app-favorites';
const ALERT_RULES_KEY = 'weather-app-alert-rules';

function getGeolocationErrorMessage(error) {
  if (!error) return 'Could not detect your location.';
  if (error.code === 1) return 'Location permission denied. Allow location in browser site settings and try again.';
  if (error.code === 2) return 'Location unavailable right now. Check GPS/network and retry.';
  if (error.code === 3) return 'Location request timed out. Please try again.';
  return 'Could not detect your location.';
}

export default function App() {
  const [weather, setWeather] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [city, setCity] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastQuery, setLastQuery] = useState('');
  const [temperatureUnit, setTemperatureUnit] = useState('celsius');
  const [recentSearches, setRecentSearches] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [searchClearToken, setSearchClearToken] = useState(0);
  const [alertRules, setAlertRules] = useState({ rainProbability: 60, temperatureHigh: 38, aqiHigh: 120 });
  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const lastNotifiedRef = useRef('');

  const unitSymbol = useMemo(() => (temperatureUnit === 'celsius' ? '°C' : '°F'), [temperatureUnit]);

  useEffect(() => {
    const savedRecent = localStorage.getItem(RECENT_KEY);
    const savedFavorites = localStorage.getItem(FAVORITES_KEY);
    const savedRules = localStorage.getItem(ALERT_RULES_KEY);
    try {
      if (savedRecent) setRecentSearches(JSON.parse(savedRecent));
      if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
      if (savedRules) setAlertRules(JSON.parse(savedRules));
    } catch {
      setRecentSearches([]);
      setFavorites([]);
    }
  }, []);

  useEffect(() => { localStorage.setItem(RECENT_KEY, JSON.stringify(recentSearches)); }, [recentSearches]);
  useEffect(() => { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem(ALERT_RULES_KEY, JSON.stringify(alertRules)); }, [alertRules]);

  const getTriggeredAlerts = useCallback((weatherData, airData, rules) => {
    const triggered = [];
    const current = weatherData?.current;
    if (!current) return triggered;
    const hourly = weatherData?.hourly;
    if (hourly?.precipitation_probability?.length) {
      const maxRain = Math.max(...hourly.precipitation_probability.slice(0, 6));
      if (maxRain >= rules.rainProbability) triggered.push(`Rain risk high in next hours (${Math.round(maxRain)}%)`);
    }
    if ((current.temperature_2m || 0) >= rules.temperatureHigh) triggered.push(`Temperature is high (${Math.round(current.temperature_2m)}${unitSymbol})`);
    const aqi = airData?.current?.us_aqi;
    if (typeof aqi === 'number' && aqi >= rules.aqiHigh) triggered.push(`Air quality is unhealthy (AQI ${Math.round(aqi)})`);
    return triggered;
  }, [unitSymbol]);

  const activeAlerts = useMemo(() => getTriggeredAlerts(weather, airQuality, alertRules), [weather, airQuality, alertRules, getTriggeredAlerts]);

  const addToRecent = useCallback((cityData, queryLabel) => {
    setRecentSearches((prev) => {
      const normalized = { ...cityData, searchLabel: queryLabel || cityData.searchLabel || cityData.name };
      const next = [normalized, ...prev.filter((item) => !(item.latitude === cityData.latitude && item.longitude === cityData.longitude))];
      return next.slice(0, 6);
    });
  }, []);

  const loadWeatherByCity = useCallback(async (cityData, queryLabel = cityData.name) => {
    const [weatherData, airData] = await Promise.all([
      fetchWeather(cityData.latitude, cityData.longitude, temperatureUnit),
      fetchAirQuality(cityData.latitude, cityData.longitude).catch(() => null),
    ]);
    setCity(cityData);
    setWeather(weatherData);
    setAirQuality(airData);
    setLastQuery(queryLabel);
    addToRecent(cityData, queryLabel);
  }, [addToRecent, temperatureUnit]);

  const handleSearch = useCallback(async (query) => {
    setIsLoading(true);
    setError(null);
    setLastQuery(query);
    try {
      const cityData = await searchCity(query);
      await loadWeatherByCity(cityData, query);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [loadWeatherByCity]);

  const handleSelectSavedCity = useCallback(async (cityData) => {
    setIsLoading(true);
    setError(null);
    try {
      await loadWeatherByCity(cityData, cityData.name);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [loadWeatherByCity]);

  const handleUseLocation = useCallback(() => {
    if (!navigator.geolocation) { setError('Geolocation is not supported by your browser'); return; }
    setIsLoading(true);
    setError(null);
    const options = { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 };
    const loadByCoordinates = async (latitude, longitude, label = 'Current Location', region = null, country = 'Your Area') => {
      let cityData;
      try { cityData = await reverseGeocode(latitude, longitude); }
      catch { cityData = { name: label, admin1: region, country, latitude, longitude, searchLabel: label }; }
      await loadWeatherByCity(cityData, cityData.searchLabel || cityData.name);
    };
    navigator.geolocation.getCurrentPosition(async (position) => {
      try { const { latitude, longitude } = position.coords; await loadByCoordinates(latitude, longitude); }
      catch (err) { setError(err.message || 'Failed to load weather for your location'); }
      finally { setIsLoading(false); }
    }, (geoError) => {
      (async () => {
        try { const approx = await fetchApproximateLocation(); await loadByCoordinates(approx.latitude, approx.longitude, approx.city, approx.region, approx.country); }
        catch { setError(getGeolocationErrorMessage(geoError)); }
        finally { setIsLoading(false); }
      })();
    }, options);
  }, [loadWeatherByCity]);

  const handleToggleFavorite = useCallback(() => {
    if (!city) return;
    setFavorites((prev) => {
      const exists = prev.some((item) => item.latitude === city.latitude && item.longitude === city.longitude);
      if (exists) return prev.filter((item) => !(item.latitude === city.latitude && item.longitude === city.longitude));
      return [city, ...prev].slice(0, 8);
    });
  }, [city]);

  const handleTemperatureUnitChange = useCallback(async (nextUnit) => {
    if (nextUnit === temperatureUnit) return;
    setTemperatureUnit(nextUnit);
    if (!city) return;
    setIsLoading(true);
    setError(null);
    try {
      const [weatherData, airData] = await Promise.all([
        fetchWeather(city.latitude, city.longitude, nextUnit),
        fetchAirQuality(city.latitude, city.longitude).catch(() => null),
      ]);
      setWeather(weatherData);
      setAirQuality(airData);
    } catch (err) { setError(err.message); }
    finally { setIsLoading(false); }
  }, [city, temperatureUnit]);

  const handleRefreshWeather = useCallback(async () => {
    if (!city) return;
    setIsLoading(true);
    setError(null);
    try {
      const [weatherData, airData] = await Promise.all([
        fetchWeather(city.latitude, city.longitude, temperatureUnit),
        fetchAirQuality(city.latitude, city.longitude).catch(() => null),
      ]);
      setWeather(weatherData);
      setAirQuality(airData);
    } catch (err) { setError(err.message); }
    finally { setIsLoading(false); }
  }, [city, temperatureUnit]);

  useEffect(() => {
    if (!autoRefresh || !city) return;
    const id = setInterval(() => { handleRefreshWeather(); }, 300000);
    return () => clearInterval(id);
  }, [autoRefresh, city, handleRefreshWeather]);

  const handleShareReport = useCallback(async () => {
    if (!weather || !city) return;
    const current = weather.current;
    const aqi = airQuality?.current?.us_aqi;
    const text = `${city.name}: ${Math.round(current.temperature_2m)}${unitSymbol}, feels like ${Math.round(current.apparent_temperature)}${unitSymbol}, humidity ${current.relative_humidity_2m}%, wind ${Math.round(current.wind_speed_10m)} km/h${typeof aqi === 'number' ? `, AQI ${Math.round(aqi)}` : ''}.`;
    try { await navigator.clipboard.writeText(text); }
    catch { setError('Could not copy report. Please copy manually.'); }
  }, [weather, city, unitSymbol, airQuality]);

  const handleEnableNotifications = useCallback(async () => {
    if (typeof Notification === 'undefined') { setNotificationPermission('unsupported'); setError('Browser notifications are not supported on this device.'); return; }
    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);
    if (permission !== 'granted') setError('Notifications are blocked. Allow them in browser settings to enable alerts.');
  }, []);

  useEffect(() => {
    if (notificationPermission !== 'granted') return;
    if (!city || activeAlerts.length === 0) return;
    const signature = `${city.name}|${activeAlerts.join('|')}`;
    if (lastNotifiedRef.current === signature) return;
    new Notification(`Weather Alert: ${city.name}`, { body: activeAlerts.slice(0, 2).join(' | ') });
    lastNotifiedRef.current = signature;
  }, [notificationPermission, city, activeAlerts]);

  const handleDismissError = () => setError(null);
  const handleDismissErrorAndClearSearch = () => { setError(null); setSearchClearToken((token) => token + 1); };
  const handleRetry = () => lastQuery && handleSearch(lastQuery);
  const isFavorite = !!city && favorites.some((item) => item.latitude === city.latitude && item.longitude === city.longitude);

  return (
    <div className="min-h-screen w-full" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
      {/* Subtle animated background dots */}
      <div className="fixed inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)', backgroundSize: '32px 32px' }} />

      <div className="relative min-h-screen w-full flex flex-col gap-5 p-4 sm:p-6 max-w-7xl mx-auto">

        {/* ── Header ── */}
        <header className="rounded-2xl p-5 sm:p-6" style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
                🌤️
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">WeatherIQ</h1>
                <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>Live intelligence for Indian cities</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Unit toggle */}
              <div className="flex items-center rounded-xl p-1" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {['celsius', 'fahrenheit'].map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => handleTemperatureUnitChange(unit)}
                    className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200"
                    style={temperatureUnit === unit
                      ? { background: 'linear-gradient(135deg, #667eea, #764ba2)', color: '#fff' }
                      : { color: 'rgba(255,255,255,0.55)', background: 'transparent' }
                    }
                  >
                    {unit === 'celsius' ? '°C' : '°F'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* ── Main ── */}
        <main className="flex flex-1 flex-col gap-5">
          <SearchBar
            key={searchClearToken}
            onSearch={handleSearch}
            isLoading={isLoading}
            onFocus={handleDismissError}
            onUseLocation={handleUseLocation}
            recentSearches={recentSearches}
            favorites={favorites}
            onSelectRecent={handleSelectSavedCity}
            onSelectFavorite={handleSelectSavedCity}
          />

          {/* Action bar */}
          {city && weather && (
            <div className="flex flex-wrap items-center gap-2">
              {[
                { label: isLoading ? 'Refreshing…' : 'Refresh', onClick: handleRefreshWeather, disabled: isLoading },
                { label: autoRefresh ? 'Auto-refresh on · 5m' : 'Auto-refresh off', onClick: () => setAutoRefresh((v) => !v), active: autoRefresh },
                { label: 'Copy report', onClick: handleShareReport },
              ].map(({ label, onClick, disabled, active }) => (
                <button
                  key={label}
                  type="button"
                  onClick={onClick}
                  disabled={disabled}
                  className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-40"
                  style={active
                    ? { background: 'linear-gradient(135deg, #11998e, #38ef7d)', color: '#fff', border: '1px solid transparent' }
                    : { background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.75)', border: '1px solid rgba(255,255,255,0.12)' }
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {isLoading && !weather && (
            <div className="text-center py-16">
              <div className="inline-block w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'rgba(102,126,234,0.4)', borderTopColor: '#667eea' }} />
              <p className="mt-3 text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>Fetching weather data…</p>
            </div>
          )}

          {error && (
            <ErrorMessage
              message={error}
              onDismiss={handleDismissErrorAndClearSearch}
              onRetry={handleRetry}
            />
          )}

          {weather && city && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <CurrentWeather weather={weather} city={city} unitSymbol={unitSymbol} isFavorite={isFavorite} onToggleFavorite={handleToggleFavorite} />
              <Forecast weather={weather} unitSymbol={unitSymbol} />
              <AirQualityPanel airQuality={airQuality} />
              <HourlyForecast weather={weather} unitSymbol={unitSymbol} />
              <TrendChart weather={weather} unitSymbol={unitSymbol} />
              <ActivityPlanner weather={weather} city={city} unitSymbol={unitSymbol} />
              <AlertCenter rules={alertRules} onRulesChange={setAlertRules} notificationPermission={notificationPermission} onEnableNotifications={handleEnableNotifications} activeAlerts={activeAlerts} />
              <WeatherInsights weather={weather} city={city} unitSymbol={unitSymbol} />
            </div>
          )}
        </main>

        {/* ── Footer ── */}
        <footer className="text-center text-xs py-4" style={{ color: 'rgba(255,255,255,0.3)' }}>
          Weather data from{' '}
          <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Open-Meteo
          </a>
        </footer>
      </div>
    </div>
  );
}