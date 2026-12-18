import { useCallback, useEffect, useState } from 'react';
import ServiceFilter from './components/ServiceFilter.jsx';
import SummaryCard from './components/SummaryCard.jsx';
import UsageTable from './components/UsageTable.jsx';
import { fetchUsage } from './services/usageApi.js';

const integerFormat = new Intl.NumberFormat('en-US');

function App() {
  const [service, setService] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsage = useCallback(async (selectedService) => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchUsage(selectedService);
      setData(result);
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Unable to load usage data. Check that the API is running and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsage(service);
  }, [service, loadUsage]);

  const summary = data?.summary;
  const records = data?.records ?? [];

  return (
    <main className="dashboard-shell">
      <header className="page-header">
        <div className="brand-lockup">
          <div className="brand-icon" aria-hidden="true"><span /><span /><span /></div>
          <span>OPERATIONS</span>
        </div>
        <div className="header-content">
          <div>
            <p className="eyebrow">PLATFORM OVERVIEW <span className="live-indicator" /></p>
            <h1>Service usage</h1>
            <p className="page-description">A clear view of traffic, reliability, and latency across your services.</p>
          </div>
          <div className="header-period"><span className="period-dot" /> October 2026 dataset</div>
        </div>
      </header>

      <section className="summary-section" aria-label="Usage summary">
        <div className="section-heading">
          <div>
            <h2>Key metrics</h2>
            <p>Aggregated for the selected service and date range</p>
          </div>
          <ServiceFilter value={service} onChange={setService} />
        </div>
        <div className="summary-grid">
          <SummaryCard
            label="Total requests"
            value={summary ? integerFormat.format(summary.totalRequests) : '—'}
            detail="Requests in selected period"
            accent="blue"
          />
          <SummaryCard
            label="Error rate"
            value={summary ? `${(summary.errorRate * 100).toFixed(2)}%` : '—'}
            detail={summary ? `${integerFormat.format(summary.totalErrors)} errors recorded` : 'Across all requests'}
            accent="rose"
          />
          <SummaryCard
            label="Average P95 latency"
            value={summary?.averageP95Ms == null ? '—' : `${summary.averageP95Ms.toFixed(1)} ms`}
            detail="Excludes records with missing latency"
            accent="violet"
          />
        </div>
      </section>

      <section className="usage-panel" aria-labelledby="usage-title">
        <div className="panel-heading">
          <div>
            <h2 id="usage-title">Usage records</h2>
            <p>{loading ? 'Refreshing usage data…' : `${integerFormat.format(records.length)} records`}</p>
          </div>
          {summary?.invalidCostRecordCount > 0 && (
            <div className="cost-note" role="status">
              <span className="cost-note__icon">!</span>
              {summary.invalidCostRecordCount} invalid cost {summary.invalidCostRecordCount === 1 ? 'record' : 'records'} flagged
            </div>
          )}
        </div>

        {error ? (
          <div className="state-message state-message--error" role="alert">
            <div className="state-symbol">!</div>
            <h3>Couldn’t load usage data</h3>
            <p>{error}</p>
            <button className="retry-button" onClick={() => loadUsage(service)}>Try again</button>
          </div>
        ) : loading && !data ? (
          <div className="state-message" role="status">
            <div className="spinner" />
            <h3>Loading usage data</h3>
            <p>Fetching the latest service records…</p>
          </div>
        ) : records.length === 0 ? (
          <div className="state-message">
            <div className="state-symbol state-symbol--quiet">⌕</div>
            <h3>No usage records found</h3>
            <p>Try selecting another service to see its usage.</p>
          </div>
        ) : (
          <UsageTable records={records} />
        )}
        {loading && data && <div className="refresh-indicator" role="status">Updating results…</div>}
      </section>
      <footer className="page-footer"><span>Service usage dashboard</span><span>Metrics reflect the selected records</span></footer>
    </main>
  );
}

export default App;
