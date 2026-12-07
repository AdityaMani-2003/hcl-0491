import React from 'react';
import { hrmsApi } from '../api';
import ActionCard from './ActionCard';

export default function EmployeesSection() {
  return (
    <div className="stack-lg">
      <div className="section-intro">
        <h1>Employee Onboarding &amp; Lookup</h1>
        <p>Create employee records in Attendance Service and verify profiles by ID.</p>
      </div>

      <div className="two-col">
        <ActionCard
          badge="POST /v1/user/api/addemp"
          title="Onboard New Employee"
          subtitle="Persists a new employee record into the HRMS MySQL directory."
          submitLabel="Add Employee"
          onSubmitAction={(values) => hrmsApi.createEmployee(values)}
        >
          <label>
            Employee ID
            <input name="empId" type="number" min="1" step="1" placeholder="e.g. 101" required />
          </label>
          <label>
            Full Name
            <input name="empName" type="text" placeholder="e.g. Aditya Mani Tripathi" required />
          </label>
          <label>
            Designation
            <input name="designation" type="text" placeholder="e.g. Software Engineer" required />
          </label>
          <label>
            Primary Stack
            <input name="stack" type="text" placeholder="e.g. Java / Spring Boot / React" required />
          </label>
          <label>
            Work Email
            <input name="email" type="email" placeholder="aditya@example.com" required />
          </label>
          <label>
            Account Password
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Set initial password"
              required
            />
          </label>
        </ActionCard>

        <ActionCard
          badge="GET /v1/user/api/findbyid/{empId}"
          title="Employee Profile Lookup"
          subtitle="Fetch stored employee details (passwords are redacted in UI)."
          submitLabel="Search Directory"
          emptyMessage="No employee found with that Employee ID."
          onSubmitAction={(values) => hrmsApi.findEmployeeById(values.empId)}
        >
          <label className="span-2">
            Employee ID
            <input name="empId" type="number" min="1" step="1" placeholder="Enter employee ID" required />
          </label>
        </ActionCard>
      </div>
    </div>
  );
}
