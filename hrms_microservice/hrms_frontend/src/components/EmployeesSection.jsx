import { hrmsApi } from '../api';
import ActionCard from './ActionCard';

export default function EmployeesSection() {
  return (
    <div className="stack-lg">
      <header className="section-intro">
        <h1>Employees</h1>
        <p>Add a sample employee or find an existing record by ID.</p>
      </header>
      <div className="two-col">
        <ActionCard title="Add an employee" submitLabel="Save employee"
          onSubmitAction={hrmsApi.createEmployee}>
          <label>Employee ID<input name="empId" type="number" min="1" required /></label>
          <label>Full name<input name="empName" maxLength="150" required /></label>
          <label>Job title<input name="designation" maxLength="120" required /></label>
          <label>Technology stack<input name="stack" maxLength="120" required /></label>
          <label className="span-2">Work email<input name="email" type="email" placeholder="employee@example.test" maxLength="254" required /></label>
        </ActionCard>
        <ActionCard title="Find an employee" submitLabel="Find employee"
          onSubmitAction={(values) => hrmsApi.findEmployeeById(values.empId)}>
          <label className="span-2">Employee ID<input name="empId" type="number" min="1" required /></label>
        </ActionCard>
      </div>
    </div>
  );
}
