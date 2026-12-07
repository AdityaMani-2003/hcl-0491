# Staffline HRMS

Staffline is an HCL training project for employee records, attendance, compensation and monthly payroll. It uses a React frontend, a Spring Cloud gateway and discovery service, two Spring Boot services, and MySQL. The backend is a local training environment, not a public HR system. It has no user sign-in or authorization yet. Use fictional data only.

## Run locally on Windows

Requirements: JDK 21 (set JAVA_HOME and add its bin directory to PATH), Node.js 22, and Docker Desktop with Compose. The Spring projects use the checked-in Maven wrappers; no global Maven install is required.

From this HRMS directory:

    powershell -ExecutionPolicy Bypass -File scripts/setup-local.ps1

This creates an ignored local .env with generated passwords and starts project-owned MySQL on 127.0.0.1:3307. It initializes abeshclhrms and hrms_payroll, both scoped to hrms_app. Hibernate creates or updates tables at startup for this training project. The Docker volume persists the database. The setup does not change your existing localhost MySQL server.

Open four terminals in this directory, one command per terminal. Start discovery first and wait for it to show as started, then start the other services:

    powershell -ExecutionPolicy Bypass -File scripts/start-service.ps1 -Service registry
    powershell -ExecutionPolicy Bypass -File scripts/start-service.ps1 -Service attendance
    powershell -ExecutionPolicy Bypass -File scripts/start-service.ps1 -Service payroll
    powershell -ExecutionPolicy Bypass -File scripts/start-service.ps1 -Service gateway

Eureka runs on 8761, the gateway on 8080, attendance on 8081, and payroll on 8082. Give Eureka time to register both attendance and payroll before running the smoke test; the registry UI is at http://127.0.0.1:8761.

Then run the React app:

    cd hrms_frontend
    npm ci
    npm run dev

Open http://localhost:5173. The Vite development proxy sends API calls to localhost:8080. npm run build creates frontend assets; the API-dependent build requires a same-origin reverse proxy in any hosted environment. The separate AWS demo uses fictional data in the browser and is independent of these local services.

To stop the database without deleting its volume: docker compose stop mysql. Do not run docker compose down -v unless you intentionally want to delete the demo database. Keep the generated .env with its Docker volume: changing it alone will not rotate passwords in an initialized database.

## Verify the local stack

Run node scripts/smoke-local.mjs after all services and the Vite server are up. This creates a fictional employee and exercises attendance and payroll through the frontend proxy.

For a standalone demo, run npm run build:demo from hrms_frontend. The dist-demo output uses in-memory sample data only and requires no MySQL or backend.

## Existing MySQL installation

You can instead provision the two databases and a dedicated user on a MySQL instance you control. Set HRMS_DB_USER and HRMS_DB_PASSWORD in your process environment, and set HRMS_ATTENDANCE_JDBC_URL and HRMS_PAYROLL_JDBC_URL to the appropriate JDBC addresses before starting the services. Never commit those secrets. Configure and verify TLS for non-loopback database connections.

## Attribution

The backend started from the [original training repository](https://github.com/jassu2244/hcl-2912), used with permission. This checkout adds the Staffline UI and local database setup.
