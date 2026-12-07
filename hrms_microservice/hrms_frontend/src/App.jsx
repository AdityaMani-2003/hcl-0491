import { useState } from 'react';
import { isDemo } from './api';
import DashboardHome from './components/DashboardHome';
import EmployeesSection from './components/EmployeesSection';
import AttendanceSection from './components/AttendanceSection';
import CompensationSection from './components/CompensationSection';
import PayrollSection from './components/PayrollSection';

const tabs = [
  ['overview', 'Overview', DashboardHome],
  ['employees', 'Employees', EmployeesSection],
  ['attendance', 'Attendance', AttendanceSection],
  ['compensation', 'Compensation', CompensationSection],
  ['payroll', 'Payroll', PayrollSection],
];

export default function App() {
  const [active, setActive] = useState('overview');
  const [, , Page] = tabs.find(([id]) => id === active);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand-mark" type="button" onClick={() => setActive('overview')}>
            <svg aria-hidden="true" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 5h16v14H4zM8 9h8M8 12h8M8 15h5" />
            </svg>
            <strong>Staffline</strong>
          </button>
          <span className="workspace-label">{isDemo ? 'Demo mode' : 'Training workspace'}</span>
        </div>
        <nav className="topnav" aria-label="HR sections">
          {tabs.map(([id, label]) => (
            <button key={id} type="button" className={active === id ? 'nav-pill active' : 'nav-pill'}
              aria-current={active === id ? 'page' : undefined} onClick={() => setActive(id)}>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main id="main" className="main-container">
        <Page onNavigate={setActive} />
      </main>
      <footer className="app-footer">Staffline · HCL training project · Use sample data only</footer>
    </div>
  );
}
