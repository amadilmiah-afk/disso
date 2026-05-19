export default function Spinner({ size = 28, label = 'Loading…' }) {
  return (
    <div className="spinner-wrap" role="status" aria-label={label}>
      <div className="spinner" style={{ width: size, height: size }} />
      <span className="spinner-label">{label}</span>
    </div>
  )
}
