import { useState } from 'react';
import { hrmsApi, isDemo } from '../api';

const tasks = [
  ['employees', 'Look up an employee', 'Find a record by ID or add a new employee.'],
  ['attendance', 'Record a workday', 'Save check-in and check-out times or open a monthly summary.'],
  ['compensation', 'Set monthly pay', 'Enter base salary, allowances and deductions.'],
  ['payroll', 'Run payroll', 'Calculate pay for a month and review previous payslips.'],
];

export default function DashboardHome({ onNavigate }) {
  const [connection, setConnection] = useState('unchecked');

  async function checkConnection() {
    setConnection('checking');
    try {
      await hrmsApi.checkGatewayHealth();
      setConnection('ready');
    } catch {
      setConnection('offline');
    }
  }

  return (
    <div className="stack-lg">
      <section className="workspace-intro">
        <div className="workspace-date">
          {new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date())}
        </div>
        <h1>Staff operations</h1>
        <p>Manage employee records, log attendance and close monthly payroll.</p>
      </section>
      <div className="overview-layout">
        <section aria-labelledby="task-list-title">
          <h2 id="task-list-title">Start a task</h2>
          <ol className="task-list">
            {tasks.map(([id, label, detail]) => (
              <li key={id}>
                <button type="button" onClick={() => onNavigate(id)}>
                  <span><strong>{label}</strong><small>{detail}</small></span>
                  <span aria-hidden="true">→</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
        <aside className="connection-panel">
          {isDemo ? <><h2>Try the demo</h2><p>Use employee ID 101. Data is fictional and resets on refresh.</p></> : <>
          <h2>Local services</h2>
          <p aria-live="polite">
            {connection === 'ready' ? 'Connected to attendance through the gateway.'
              : connection === 'offline' ? 'Could not reach the gateway. Start the local services and try again.'
              : connection === 'checking' ? 'Checking connection…'
              : 'Check that the local services are running before adding records.'}
          </p>
          <button type="button" className="btn-secondary" onClick={checkConnection} disabled={connection === 'checking'}>
            Check connection
          </button>
        </>
          }
        </aside>
      </div>
    </div>
  );
}
