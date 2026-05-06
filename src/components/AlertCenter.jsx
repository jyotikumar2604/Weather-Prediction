const card = {
  background: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '20px',
  padding: '24px',
};

export default function AlertCenter({ rules, onRulesChange, notificationPermission, onEnableNotifications, activeAlerts }) {
  const permColor = notificationPermission === 'granted' ? '#38ef7d' : 'rgba(255,255,255,0.5)';

  return (
    <section style={{ ...card, gridColumn: 'span 2' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.9)', margin: 0 }}>Alert Rules</h3>
        <button
          type="button"
          onClick={onEnableNotifications}
          style={{
            background: notificationPermission === 'granted' ? 'rgba(56,239,125,0.15)' : 'rgba(255,255,255,0.08)',
            color: permColor,
            border: `1px solid ${notificationPermission === 'granted' ? 'rgba(56,239,125,0.3)' : 'rgba(255,255,255,0.12)'}`,
            borderRadius: '10px',
            padding: '6px 14px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          🔔 Notifications: {notificationPermission}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px', marginBottom: '14px' }}>
        <RuleSlider label="Rain probability" value={rules.rainProbability} min={20} max={100} unit="%" onChange={(v) => onRulesChange({ ...rules, rainProbability: v })} />
        <RuleSlider label="High temperature" value={rules.temperatureHigh} min={28} max={50} unit="°" onChange={(v) => onRulesChange({ ...rules, temperatureHigh: v })} />
        <RuleSlider label="AQI threshold" value={rules.aqiHigh} min={50} max={300} unit=" AQI" onChange={(v) => onRulesChange({ ...rules, aqiHigh: v })} />
      </div>

      <div style={{ background: activeAlerts.length > 0 ? 'rgba(248,113,113,0.1)' : 'rgba(56,239,125,0.07)', border: `1px solid ${activeAlerts.length > 0 ? 'rgba(248,113,113,0.25)' : 'rgba(56,239,125,0.2)'}`, borderRadius: '14px', padding: '14px 16px' }}>
        <p style={{ fontSize: '11px', fontWeight: 600, color: activeAlerts.length > 0 ? 'rgba(255,150,150,0.7)' : 'rgba(140,255,180,0.6)', margin: '0 0 8px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          Active alerts
        </p>
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {activeAlerts.length === 0 && (
            <li style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)' }}>No active alerts based on current rules.</li>
          )}
          {activeAlerts.map((item) => (
            <li key={item} style={{ fontSize: '13px', color: 'rgba(255,200,200,0.9)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <span style={{ marginTop: '2px', fontSize: '10px', color: '#f87171' }}>▲</span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RuleSlider({ label, value, min, max, unit, onChange }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px' }}>
      <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', margin: 0, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{label}</p>
      <p style={{ fontSize: '18px', fontWeight: 700, color: '#fff', margin: '6px 0 8px' }}>{value}{unit}</p>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: '#667eea', cursor: 'pointer' }}
      />
    </div>
  );
}