# AdityaHR — React Frontend

Workforce, Attendance, and Payroll UI built by **Aditya Mani Tripathi** for the HRMS Spring Boot Microservices architecture.

## Prerequisites
- Node.js 20+ (Node 22 recommended)
- Running backend services:
  1. `hrmseurekaserver` (`8761`)
  2. `HrmsDatabase` / `attendance-service` (`8081`)
  3. `hrmsPayroll` / `payroll-service` (`8082`)
  4. `hrmsapigateway` (`8080`)

## Local Development
```bash
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/v1/user/api` and `/api/payroll` to the API Gateway at `http://localhost:8080`.

## Production Build
```bash
npm run build
```
Generates optimized static assets in `dist/`.
