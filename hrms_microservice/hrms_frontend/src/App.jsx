import React, { useState } from 'react';
import DashboardHome from './components/DashboardHome';
import EmployeesSection from './components/EmployeesSection';
import AttendanceSection from './components/AttendanceSection';
import CompensationSection from './components/CompensationSection';
import PayrollSection from './components/PayrollSection';

const NAV_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'employees', label: 'Employees' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'compensation', label: 'Compensation' },
  { id: 'payroll', label: 'Payroll' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-mark" onClick={() => setActiveTab('overview')} role="button" tabIndex={0}>
            <span className="brand-badge">A</span>
            <div>
              <strong>AdityaHR</strong>
              <span>Microservices Suite</span>
            </div>
          </div>

          <nav className="topnav" aria-label="Workspace Sections">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={activeTab === tab.id ? 'nav-pill active' : 'nav-pill'}
                aria-current={activeTab === tab.id ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="owner-pill" title="Workspace Owner">
            <span className="owner-initials">AM</span>
            <span className="owner-name">Aditya Mani</span>
          </div>
        </div>
      </header>

      <main className="main-container">
        {activeTab === 'overview' && <DashboardHome onNavigate={setActiveTab} />}
        {activeTab === 'employees' && <EmployeesSection />}
        {activeTab === 'attendance' && <AttendanceSection />}
        {activeTab === 'compensation' && <CompensationSection />}
        {activeTab === 'payroll' && <PayrollSection />}
      </main>

      <footer className="app-footer">
        <span>AdityaHR · Built by Aditya Mani Tripathi</span>
        <span>Eureka :8761 · Gateway :8080 · Attendance :8081 · Payroll :8082</span>
      </footer>
    </div>
  );
}
