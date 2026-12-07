import { demoRequest } from './demo.mjs';

export const isDemo = import.meta.env.MODE === 'demo';

const ATTENDANCE_BASE = '/v1/user/api';
const PAYROLL_BASE = '/api/payroll';

export const formatINR = (amount) => {
  if (amount == null || Number.isNaN(Number(amount))) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount));
};

export const formatFieldLabel = (key) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (ch) => ch.toUpperCase());

export const toQueryString = (params) => new URLSearchParams(params).toString();

async function request(path, method = 'GET', body) {
  if (isDemo) return demoRequest(path, method, body);
  const response = await fetch(path, {
    method,
    signal: AbortSignal.timeout(8000),
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const rawText = await response.text();
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    parsed = rawText;
  }

  if (!response.ok) {
    const errMsg =
      (typeof parsed === 'object' && parsed?.message) ||
      (typeof parsed === 'string' && !/<[a-z!/]/i.test(parsed) && parsed.trim()) ||
      `Request failed with HTTP ${response.status}`;
    throw new Error(errMsg);
  }

  return parsed;
}

export const hrmsApi = {
  checkGatewayHealth: () => request(`${ATTENDANCE_BASE}/`),
  createEmployee: (payload) =>
    request(`${ATTENDANCE_BASE}/addemp`, 'POST', {
      ...payload,
      empId: Number(payload.empId),
    }),
  findEmployeeById: (empId) =>
    request(`${ATTENDANCE_BASE}/findbyid/${encodeURIComponent(empId)}`),
  markAttendance: (payload) =>
    request(`${ATTENDANCE_BASE}/attendance/markattendance`, 'POST', payload),
  getMonthlyAttendance: (empId, month, year) =>
    request(
      `${ATTENDANCE_BASE}/attendance/employee/${encodeURIComponent(empId)}/monthly?${toQueryString({
        month,
        year,
      })}`
    ),
  saveSalaryStructure: (payload) =>
    request(`${PAYROLL_BASE}/structure`, 'POST', {
      employeeId: Number(payload.employeeId),
      basicSalary: Number(payload.basicSalary),
      hra: Number(payload.hra),
      otherAllowance: Number(payload.otherAllowance),
      pf: Number(payload.pf),
      esi: Number(payload.esi),
    }),
  getSalaryStructure: (employeeId) =>
    request(`${PAYROLL_BASE}/structure/${encodeURIComponent(employeeId)}`),
  calculatePayrollFromAttendance: (params) =>
    request(`${PAYROLL_BASE}/calculate-from-attendance?${toQueryString(params)}`, 'POST'),
  calculatePayrollManual: (params) =>
    request(`${PAYROLL_BASE}/calculate?${toQueryString(params)}`, 'POST'),
  getPayrollHistory: (employeeId) =>
    request(`${PAYROLL_BASE}/history/${encodeURIComponent(employeeId)}`),
};
