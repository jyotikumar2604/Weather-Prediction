// export default function ErrorMessage({ message, onDismiss, onRetry }) {
//   return (
//     <div className="rounded-xl border-4 border-black bg-[#ffb0b9] p-4 text-black shadow-[8px_8px_0_#111111]">
//       <p className="text-base font-bold">Could not fetch weather</p>
//       <p className="mt-1 text-sm">{message}</p>

//       <div className="mt-3 flex flex-wrap gap-2">
//         {onRetry && (
//           <button
//             onClick={onRetry}
//             className="inline-flex items-center justify-center rounded-lg border-4 border-black bg-black px-4 py-2 text-sm font-bold text-white shadow-[3px_3px_0_#111111]"
//           >
//             Retry
//           </button>
//         )}
//         {onDismiss && (
//           <button
//             onClick={onDismiss}
//             className="inline-flex items-center justify-center rounded-lg border-4 border-black bg-white px-4 py-2 text-sm font-bold text-black shadow-[3px_3px_0_#111111]"
//           >
//             Dismiss
//           </button>
//         )}
//       </div>
//     </div>
//   );
// }
export default function ErrorMessage({ message, onDismiss, onRetry }) {
  return (
    <div style={{
      background: 'rgba(248,113,113,0.12)',
      border: '1px solid rgba(248,113,113,0.3)',
      borderRadius: '16px',
      padding: '16px 20px',
      backdropFilter: 'blur(20px)',
    }}>
      <p style={{ fontSize: '14px', fontWeight: 600, color: '#fca5a5', margin: '0 0 4px' }}>Could not fetch weather</p>
      <p style={{ fontSize: '13px', color: 'rgba(255,200,200,0.75)', margin: 0 }}>{message}</p>

      <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
        {onRetry && (
          <button
            onClick={onRetry}
            style={{
              background: 'rgba(248,113,113,0.25)',
              color: '#fca5a5',
              border: '1px solid rgba(248,113,113,0.35)',
              borderRadius: '10px',
              padding: '7px 18px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            style={{
              background: 'rgba(255,255,255,0.07)',
              color: 'rgba(255,255,255,0.6)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px',
              padding: '7px 18px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}
