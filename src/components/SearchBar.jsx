// import { useState, useRef, useEffect } from 'react';

// export default function SearchBar({ onSearch, isLoading, onFocus }) {
//   const [query, setQuery] = useState('');
//   const inputRef = useRef(null);

//   useEffect(() => {
//     inputRef.current?.focus();
//   }, []);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (query.trim() && !isLoading) {
//       onSearch(query.trim());
//     }
//   };

//   const clearQuery = () => {
//     setQuery('');
//     inputRef.current?.focus();
//   };

//   return (
//     <section className="rounded-xl border-4 border-black bg-white p-4 shadow-[8px_8px_0_#111111]">
//       <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
//         <input
//           ref={inputRef}
//           id="search-input"
//           type="text"
//           value={query}
//           onChange={(e) => setQuery(e.target.value)}
//           onFocus={onFocus}
//           placeholder="Enter city name"
//           className="min-w-0 flex-1 rounded-lg border-4 border-black bg-[#f4f7ff] px-3 py-2 text-[15px] text-black placeholder:text-black/50 focus:outline-none focus:ring-0"
//           disabled={isLoading}
//           autoComplete="off"
//         />
//         <button
//           id="search-button"
//           type="submit"
//           disabled={!query.trim() || isLoading}
//           className="inline-flex items-center justify-center rounded-lg border-4 border-black bg-[#ff5d73] px-4 py-2 text-sm font-bold text-black shadow-[3px_3px_0_#111111] disabled:cursor-not-allowed disabled:opacity-60"
//         >
//           {isLoading ? 'Searching...' : 'Search'}
//         </button>
//         {query && (
//           <button
//             type="button"
//             onClick={clearQuery}
//             className="inline-flex items-center justify-center rounded-lg border-4 border-black bg-white px-4 py-2 text-sm font-bold text-black shadow-[3px_3px_0_#111111]"
//           >
//             Clear
//           </button>
//         )}
//       </form>

//     </section>
//   );
// }
import { useState, useRef, useEffect } from 'react';

export default function SearchBar({ onSearch, isLoading, onFocus, onUseLocation, recentSearches, favorites, onSelectRecent, onSelectFavorite }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && !isLoading) onSearch(query.trim());
  };

  const clearQuery = () => { setQuery(''); inputRef.current?.focus(); };

  const cardStyle = {
    background: 'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '16px',
    padding: '20px',
  };

  const inputStyle = {
    flex: 1,
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '12px',
    padding: '10px 16px',
    fontSize: '15px',
    color: '#fff',
    outline: 'none',
    minWidth: 0,
  };

  const btnPrimary = {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  };

  const btnSecondary = {
    background: 'rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.8)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '12px',
    padding: '10px 20px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  };

  const chipStyle = {
    background: 'rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.75)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '4px 12px',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
  };

  const favChipStyle = {
    ...chipStyle,
    background: 'rgba(102,126,234,0.2)',
    border: '1px solid rgba(102,126,234,0.3)',
    color: 'rgba(180,190,255,0.9)',
  };

  return (
    <section style={cardStyle}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={onFocus}
          placeholder="Search city (e.g. Mumbai, Delhi)…"
          style={inputStyle}
          disabled={isLoading}
          autoComplete="off"
        />
        <button type="submit" disabled={!query.trim() || isLoading} style={{ ...btnPrimary, opacity: (!query.trim() || isLoading) ? 0.5 : 1 }}>
          {isLoading ? 'Searching…' : 'Search'}
        </button>
        <button type="button" onClick={onUseLocation} disabled={isLoading} style={{ ...btnSecondary, opacity: isLoading ? 0.5 : 1 }}>
          Use My Location
        </button>
        {query && (
          <button type="button" onClick={clearQuery} style={btnSecondary}>Clear</button>
        )}
      </form>

      {favorites.length > 0 && (
        <div style={{ marginTop: '14px' }}>
          <p style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' }}>Saved</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {favorites.map((item) => (
              <button key={`${item.latitude}-${item.longitude}`} type="button" onClick={() => onSelectFavorite(item)} style={favChipStyle}>
                ★ {item.searchLabel || item.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {recentSearches.length > 0 && (
        <div style={{ marginTop: '12px' }}>
          <p style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' }}>Recent</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {recentSearches.map((item) => (
              <button key={`${item.latitude}-${item.longitude}`} type="button" onClick={() => onSelectRecent(item)} style={chipStyle}>
                {item.searchLabel || item.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}