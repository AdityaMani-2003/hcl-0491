import React from 'react';
import { formatINR, hrmsApi } from '../api';
import ActionCard from './ActionCard';

export default function PayrollSection() {
  const now = new Date();

  return (
    <div className="stack-lg">
      <div className="section-intro">
        <h1>Payroll Computation &amp; Payslip Ledger</h1>
        <p>
          Calculate monthly salaries automatically via OpenFeign attendance sync or manual entry.
        </p>
      </div>

      <div className="info-banner">
        Payroll calculation enforces one payslip per employee per month/year and rejects negative net
        salaries or present days exceeding total working days.
      </div>

      <div className="two-col">
        <ActionCard
          badge="POST /api/payroll/calculate-from-attendance"
          title="Auto Payroll (Attendance Sync)"
          subtitle="Fetches monthly present days from Attendance Service via OpenFeign."
          submitLabel="Compute via Attendance"
          renderResult={(p) => (
            <div className="payslip-box">
              <div className="payslip-top">
                <span>
                  Payslip #{p.id} · Employee #{p.employeeId} ({p.month}/{p.year})
                </span>
                <strong>{formatINR(p.netSalary)}</strong>
              </div>
              <div className="payslip-stats">
                <span>Present: {p.presentDays}/{p.totalWorkingDays} days</span>
                <span>Gross: {formatINR(p.grossSalary)}</span>
                <span>Absent Deduction: {formatINR(p.absentDeduction)}</span>
                <span>PF: {formatINR(p.pf)} · ESI: {formatINR(p.esi)}</span>
              </div>
            </div>
          )}
          onSubmitAction={(values) => hrmsApi.calculatePayrollFromAttendance(values)}
        >
          <label>
            Employee ID
            <input name="empId" type="number" min="1" step="1" placeholder="e.g. 101" required />
          </label>
          <label>
            Total Working Days
            <input name="totalWorkingDays" type="number" min="1" max="31" defaultValue="22" required />
          </label>
          <label>
            Month (1–12)
            <input
              name="month"
              type="number"
              min="1"
              max="12"
              defaultValue={now.getMonth() + 1}
              required
            />
          </label>
          <label>
            Year
            <input
              name="year"
              type="number"
              min="2000"
              max="2100"
              defaultValue={now.getFullYear()}
              required
            />
          </label>
        </ActionCard>

        <ActionCard
          badge="POST /api/payroll/calculate"
          title="Manual Payroll Calculation"
          subtitle="Compute salary with explicitly provided present day count."
          submitLabel="Compute Manually"
          onSubmitAction={(values) => {
            if (Number(values.presentDays) > Number(values.totalWorkingDays)) {
              throw new Error('Present days cannot exceed total working days.');
            }
            return hrmsApi.calculatePayrollManual(values);
          }}
        >
          <label>
            Employee ID
            <input name="employeeId" type="number" min="1" step="1" placeholder="e.g. 101" required />
          </label>
          <label>
            Present Days
            <input name="presentDays" type="number" min="0" max="31" defaultValue="20" required />
          </label>
          <label>
            Total Working Days
            <input name="totalWorkingDays" type="number" min="1" max="31" defaultValue="22" required />
          </label>
          <label>
            Month (1–12)
            <input
              name="month"
              type="number"
              min="1"
              max="12"
              defaultValue={now.getMonth() + 1}
              required
            />
          </label>
          <label className="span-2">
            Year
            <input
              name="year"
              type="number"
              min="2000"
              max="2100"
              defaultValue={now.getFullYear()}
              required
            />
          </label>
        </ActionCard>
      </div>

      <ActionCard
        badge="GET /api/payroll/history/{employeeId}"
        title="Employee Payslip History"
        subtitle="View all processed monthly payroll records for an employee."
        submitLabel="Load Payslip Ledger"
        emptyMessage="No payroll records found for this employee."
        onSubmitAction={(values) => hrmsApi.getPayrollHistory(values.employeeId)}
      >
        <label className="span-2">
          Employee ID
          <input name="employeeId" type="number" min="1" step="1" placeholder="Enter employee ID" required />
        </label>
      </ActionCard>
    </div>
  );
}
