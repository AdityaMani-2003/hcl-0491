import React from 'react';
import { hrmsApi } from '../api';
import ActionCard from './ActionCard';

function getTodayISO() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function AttendanceSection() {
  const now = new Date();
  const today = getTodayISO();

  return (
    <div className="stack-lg">
      <div className="section-intro">
        <h1>Attendance Tracking &amp; Monthly Summary</h1>
        <p>Record employee check-in / check-out logs and inspect monthly present-day counts.</p>
      </div>

      <div className="two-col">
        <ActionCard
          badge="POST /v1/user/api/attendance/markattendance"
          title="Log Daily Attendance"
          subtitle="Ensure the employee ID is registered before marking attendance."
          submitLabel="Submit Attendance"
          onSubmitAction={(values) => {
            if (values.outTime < values.inTime) {
              throw new Error('Check-out timestamp must be after check-in timestamp.');
            }
            return hrmsApi.markAttendance({
              employee: { empId: Number(values.empId) },
              attendancedate: values.attendancedate,
              inTime: `${values.inTime}:00`,
              outTime: `${values.outTime}:00`,
              comment: values.comment,
            });
          }}
        >
          <label>
            Employee ID
            <input name="empId" type="number" min="1" step="1" placeholder="e.g. 101" required />
          </label>
          <label>
            Work Date
            <input name="attendancedate" type="date" defaultValue={today} required />
          </label>
          <label>
            Check-In Time
            <input name="inTime" type="datetime-local" defaultValue={`${today}T09:30`} required />
          </label>
          <label>
            Check-Out Time
            <input name="outTime" type="datetime-local" defaultValue={`${today}T18:30`} required />
          </label>
          <label className="span-2">
            Remarks / Work Mode
            <input name="comment" type="text" defaultValue="Present - On Site" required />
          </label>
        </ActionCard>

        <ActionCard
          badge="GET /v1/user/api/attendance/employee/{empId}/monthly"
          title="Monthly Attendance Report"
          subtitle="Aggregates distinct present dates for the selected month and year."
          submitLabel="Load Monthly Summary"
          renderResult={(report) => (
            <div className="summary-card">
              <div className="summary-metric">
                <span className="metric-number">{report.presentDays}</span>
                <span className="metric-caption">Present Days</span>
              </div>
              <div className="summary-meta">
                <strong>{report.empName}</strong>
                <span>
                  ID #{report.empId} · {report.designation}
                </span>
                <span>
                  Billing Period: {report.month}/{report.year}
                </span>
              </div>
            </div>
          )}
          onSubmitAction={(values) =>
            hrmsApi.getMonthlyAttendance(values.empId, values.month, values.year)
          }
        >
          <label className="span-2">
            Employee ID
            <input name="empId" type="number" min="1" step="1" placeholder="e.g. 101" required />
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
      </div>
    </div>
  );
}
