import React, { useState } from 'react';
import { formatINR, hrmsApi } from '../api';
import ActionCard from './ActionCard';

export default function CompensationSection() {
  const [preview, setPreview] = useState({
    basicSalary: 0,
    hra: 0,
    otherAllowance: 0,
    pf: 0,
    esi: 0,
  });

  const gross = preview.basicSalary + preview.hra + preview.otherAllowance;
  const deductions = preview.pf + preview.esi;
  const estimatedNet = gross - deductions;

  function updatePreview(field, rawValue) {
    setPreview((prev) => ({
      ...prev,
      [field]: Number(rawValue) || 0,
    }));
  }

  return (
    <div className="stack-lg">
      <div className="section-intro">
        <h1>Salary Structures &amp; Compensation</h1>
        <p>Configure monthly earnings and statutory deductions (PF &amp; ESI) in INR.</p>
      </div>

      <div className="two-col">
        <ActionCard
          badge="POST /api/payroll/structure"
          title="Define Salary Structure"
          subtitle="Each employee ID can have one unique compensation structure."
          submitLabel="Save Structure"
          onSubmitAction={(values) => hrmsApi.saveSalaryStructure(values)}
        >
          <label>
            Employee ID
            <input name="employeeId" type="number" min="1" step="1" placeholder="e.g. 101" required />
          </label>
          <label>
            Basic Salary (₹)
            <input
              name="basicSalary"
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 45000"
              onChange={(e) => updatePreview('basicSalary', e.target.value)}
              required
            />
          </label>
          <label>
            HRA (₹)
            <input
              name="hra"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0"
              onChange={(e) => updatePreview('hra', e.target.value)}
              required
            />
          </label>
          <label>
            Other Allowances (₹)
            <input
              name="otherAllowance"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0"
              onChange={(e) => updatePreview('otherAllowance', e.target.value)}
              required
            />
          </label>
          <label>
            PF Deduction (₹)
            <input
              name="pf"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0"
              onChange={(e) => updatePreview('pf', e.target.value)}
              required
            />
          </label>
          <label>
            ESI Deduction (₹)
            <input
              name="esi"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0"
              onChange={(e) => updatePreview('esi', e.target.value)}
              required
            />
          </label>

          <div className="span-2 preview-strip">
            <div>
              <span>Gross Earnings</span>
              <strong>{formatINR(gross)}</strong>
            </div>
            <div>
              <span>PF + ESI</span>
              <strong>{formatINR(deductions)}</strong>
            </div>
            <div>
              <span>Full-Month Net</span>
              <strong>{formatINR(estimatedNet)}</strong>
            </div>
          </div>
        </ActionCard>

        <ActionCard
          badge="GET /api/payroll/structure/{employeeId}"
          title="Inspect Compensation Package"
          subtitle="Look up saved monthly salary components for any employee."
          submitLabel="Fetch Structure"
          onSubmitAction={(values) => hrmsApi.getSalaryStructure(values.employeeId)}
        >
          <label className="span-2">
            Employee ID
            <input name="employeeId" type="number" min="1" step="1" placeholder="Enter employee ID" required />
          </label>
        </ActionCard>
      </div>
    </div>
  );
}
