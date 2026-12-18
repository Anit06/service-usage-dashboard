export const SERVICES = [
  'auth-api',
  'ledger',
  'media-resize',
  'notifications',
  'payments-api',
  'reports',
  'search',
  'web-gateway',
];

export default function ServiceFilter({ value, onChange }) {
  return (
    <label className="service-filter">
      <span>Service</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All services</option>
        {SERVICES.map((service) => (
          <option key={service} value={service}>{service}</option>
        ))}
      </select>
    </label>
  );
}
