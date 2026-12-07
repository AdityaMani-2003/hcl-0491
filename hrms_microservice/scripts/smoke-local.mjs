import assert from 'node:assert/strict';

const base = process.env.HRMS_SMOKE_URL || 'http://127.0.0.1:5173';
const root = '/v1/user/api';
const payroll = '/api/payroll';
const id = Date.now();
const period = 'month=1&year=2026';

async function request(path, { method = 'GET', body, status = 200 } = {}) {
  const response = await fetch(base + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  const text = await response.text();
  assert.equal(response.status, status, `${method} ${path}: ${text.slice(0, 200)}`);
  try { return JSON.parse(text); } catch { return text; }
}

assert.match(await request('/'), /<title>Staffline/);
assert.match(await request(root + '/'), /Attendance service is available/);
const employee = {
  empId: id, empName: 'Staffline Smoke Test', designation: 'Test Employee',
  stack: 'Java', email: `smoke-${id}@example.test`,
};
const created = await request(root + '/addemp', { method: 'POST', status: 201, body: employee });
assert.equal(created.empId, id);
assert.ok(!('password' in created));
assert.equal((await request(root + '/findbyid/' + id)).empName, employee.empName);
await request(root + '/addemp', { method: 'POST', status: 409, body: employee });
await request(root + '/attendance/markattendance', {
  method: 'POST', body: {
    employee: { empId: id }, attendancedate: '2026-01-05',
    inTime: '2026-01-05T09:00:00', outTime: '2026-01-05T18:00:00', comment: 'Present',
  },
});
const attendance = await request(root + '/attendance/employee/' + id + '/monthly?' + period);
assert.equal(attendance.presentDays, 1);
await request(payroll + '/structure', {
  method: 'POST', body: { employeeId: id, basicSalary: 22000, hra: 0, otherAllowance: 0, pf: 0, esi: 0 },
});
const payslip = await request(payroll + '/calculate-from-attendance?empId=' + id + '&' + period + '&totalWorkingDays=22', { method: 'POST' });
assert.equal(payslip.presentDays, 1);
assert.equal(Number(payslip.netSalary), 1000);
const history = await request(payroll + '/history/' + id);
assert.equal(history.length, 1);
assert.equal(Number(history[0].netSalary), 1000);
console.log('PASS: Vite proxy, employee creation/lookup, duplicate rejection, attendance, compensation, payroll and history.');
