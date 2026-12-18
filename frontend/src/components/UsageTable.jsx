const numberFormat = new Intl.NumberFormat('en-US');
const currencyFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function formatCost(value) {
  return typeof value === 'number' ? currencyFormat.format(value) : '—';
}

export default function UsageTable({ records }) {
  return (
    <div className="table-scroll">
      <table className="usage-table">
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Service</th>
            <th scope="col">Region</th>
            <th scope="col" className="numeric">Requests</th>
            <th scope="col" className="numeric">Errors</th>
            <th scope="col" className="numeric">P95 latency</th>
            <th scope="col" className="numeric">Cost (USD)</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record, index) => (
            <tr key={`${record.date}-${record.service}-${record.region}-${index}`}>
              <td className="date-cell">{record.date}</td>
              <td><span className="service-name">{record.service}</span></td>
              <td className="region-cell">{record.region}</td>
              <td className="numeric">{numberFormat.format(record.requests)}</td>
              <td className="numeric">{numberFormat.format(record.errors)}</td>
              <td className="numeric">{record.p95_ms == null ? '—' : `${numberFormat.format(record.p95_ms)} ms`}</td>
              <td className={`numeric cost-cell ${record.cost_valid === false ? 'cost-cell--invalid' : ''}`}>
                <span>{formatCost(record.cost_usd)}</span>
                {record.cost_valid === false && (
                  <span className="invalid-badge" title="This source cost is invalid and excluded from cost totals">Invalid</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
