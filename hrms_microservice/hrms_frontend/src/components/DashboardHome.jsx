import React, { useState } from 'react';
import { hrmsApi } from '../api';

const SERVICES = [
  { name: 'Eureka Discovery', port: '8761', role: 'Service Registry & Heartbeats' },
  { name: 'API Gateway', port: '8080', role: 'Central Edge Routing (/v1/user/api, /api/payroll)' },
  { name: 'Attendance Service', port: '8081', role: 'Employee Directory & Workday Logs (MySQL: abeshclhrms)' },
  { name: 'Payroll Service', port: '8082', role: 'Salary Structures & OpenFeign Payslips (MySQL: hrms_payroll)' },
];

const QUICK_MODULES = [
  {
    id: 'employees',
    title: 'Employee Directory',
    summary: 'Register new hires with stack/designation and retrieve employee profiles by ID.',
    cta: 'Open Employees',
  },
  {
    id: 'attendance',
    title: 'Time & Attendance',
    summary: 'Log daily check-in / check-out entries and compute monthly present-day totals.',
    cta: 'Open Attendance',
  },
  {
    id: 'compensation',
    title: 'Compensation Setup',
    summary: 'Define Basic, HRA, Allowances, PF, and ESI breakdowns in INR per employee.',
    cta: 'Open Compensation',
  },
  {
    id: 'payroll',
    title: 'Payroll Engine',
    summary: 'Generate monthly payslips automatically via Feign attendance sync or manual overrides.',
    cta: 'Open Payroll',
  },
];

export default function DashboardHome({ onNavigate }) {
  const [gatewayState, setGatewayState] = useState({
    checking: false,
    label: 'Idle — Click test to ping Gateway (:8080)',
    tone: 'neutral',
  });

  async function testGateway() {
    setGatewayState({ checking: true, label: 'Pinging Gateway...', tone: 'neutral' });
    try {
      await hrmsApi.checkGatewayHealth();
      setGatewayState({
        checking: false,
        label: 'Connected — Gateway (:8080) routed to Attendance Service (:8081)',
        tone: 'ok',
      });
    } catch (err) {
      setGatewayState({
        checking: false,
        label: `Unreachable: ${err.message}`,
        tone: 'err',
      });
    }
  }

  return (
    <div className="stack-lg">
      <div className="hero-banner">
        <div>
          <span className="hero-tag">Aditya Mani Tripathi · HCL Microservices</span>
          <h1>AdityaHR Operations Hub</h1>
          <p className="hero-copy">
            Unified React command center for employee onboarding, daily attendance tracking,
            compensation modeling, and Feign-powered payroll computation.
          </p>
          <div className="hero-buttons">
            <button type="button" className="btn-primary" onClick={() => onNavigate('employees')}>
              Register Employee
            </button>
            <button type="button" className="btn-ghost" onClick={() => onNavigate('payroll')}>
              Run Monthly Payroll
            </button>
          </div>
        </div>

        <div className="gateway-box">
          <div className="gateway-head">
            <span className="status-label">LIVE GATEWAY DIAGNOSTIC</span>
            <span className={`dot-indicator ${gatewayState.tone}`} />
          </div>
          <p className="gateway-status-text">{gatewayState.label}</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={testGateway}
            disabled={gatewayState.checking}
          >
            {gatewayState.checking ? 'Checking...' : 'Test Gateway Connection'}
          </button>
        </div>
      </div>

      <div className="modules-grid">
        {QUICK_MODULES.map((mod) => (
          <article key={mod.id} className="module-tile">
            <h3>{mod.title}</h3>
            <p>{mod.summary}</p>
            <button
              type="button"
              className="btn-link"
              onClick={() => onNavigate(mod.id)}
            >
              {mod.cta} →
            </button>
          </article>
        ))}
      </div>

      <section className="card">
        <div className="card-header">
          <span className="chip">Topology</span>
          <h2>Microservices Architecture Map</h2>
          <p className="card-subtitle">
            Vite dev server proxies API calls to the Spring Cloud API Gateway on port 8080.
          </p>
        </div>
        <div className="topology-grid">
          {SERVICES.map((svc) => (
            <div key={svc.name} className="topology-item">
              <div className="topology-top">
                <strong>{svc.name}</strong>
                <span className="port-badge">:{svc.port}</span>
              </div>
              <p>{svc.role}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
