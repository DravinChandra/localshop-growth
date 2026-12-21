# Local Business Growth System

A starter monorepo containing **two separate websites** and one shared API:

1. **Public website** (`client-public`) — visitors can view services and submit enquiries.
2. **Admin website** (`client-admin`) — authorized team members can review enquiries, update statuses, manage services, edit public website content, and manage team access.
3. **Backend** (`server`) — Express API with MongoDB, password hashing, JWT authentication, role checks, input validation, and rate limits.

This is a working starter project, not a finished audited commercial system. Use realistic test data first, keep secrets private, and complete the deployment/security checklist before storing real customer data.

## Technology

- React + Vite (two independent frontend apps)
- Node.js + Express
- MongoDB + Mongoose
- JWT bearer tokens (kept in `sessionStorage` in the admin browser)
- bcryptjs password hashing
- Helmet, CORS allow-list, and express-rate-limit

## Folder structure

```text
local-business-growth-system/
├── client-public/       # Public website (Vite, default port 5173)
├── client-admin/        # Private admin portal (Vite, default port 5174)
├── server/              # Express API (default port 5000)
├── package.json         # npm workspaces and combined scripts
└── README.md
```

## Requirements

- Node.js 20 or newer (LTS recommended)
- npm 10 or newer
- MongoDB Atlas account or local MongoDB
- Git (optional, for deployment)

Check versions:

```powershell
node -v
npm -v
```

## 1. Install dependencies

Open PowerShell in the project root (the folder containing the root `package.json`):

```powershell
npm install
```

## 2. Configure the backend

Copy the example file:

```powershell
Copy-Item server/.env.example server/.env
```

Edit `server/.env` and set:

- `MONGODB_URI`: your MongoDB connection string
- `JWT_SECRET`: a long random secret (at least 32 characters)
- `ADMIN_EMAIL`: your first owner/admin email
- `ADMIN_PASSWORD`: a strong initial password (at least 12 characters)
- `ALLOWED_ORIGINS`: local public/admin URLs, comma-separated

Example local values are already shown in `server/.env.example`. Do not commit `.env` to GitHub or share it in screenshots.

For MongoDB Atlas:

1. Create a database user in Atlas Database Access.
2. Add your current IP in Network Access while developing.
3. Copy the Node.js connection string and replace the username/password placeholders.
4. Use a database name such as `local_business_growth` in the URI.
5. Never put the MongoDB URI in either frontend `.env` file.

## 3. Configure both frontends

Copy both frontend example files:

```powershell
Copy-Item client-public/.env.example client-public/.env
Copy-Item client-admin/.env.example client-admin/.env
```

For local development, keep:

```env
VITE_API_URL=http://localhost:5000/api
```

The public website and admin site are independent Vite apps.

## 4. Create the first admin account

After MongoDB and `server/.env` are configured, run:

```powershell
npm run seed:admin
```

The seed command creates the owner account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. It will not overwrite an account that already exists. Keep this account private. Do not create a public admin-registration page.

## 5. Run all three apps

In the project root:

```powershell
npm run dev
```

Open:

- Public website: http://localhost:5173
- Admin website: http://localhost:5174
- API health: http://localhost:5000/api/health

Sign in to the admin website using the email and password from `server/.env`.

You can also run each app in a separate PowerShell terminal:

```powershell
npm run dev:server
npm run dev:public
npm run dev:admin
```

## 6. Admin roles

- `owner`: full access, including creating/deactivating team accounts.
- `admin`: can manage enquiries, services, and public website content.
- `staff`: can view/update enquiries but cannot manage services, website settings, or team members.

The current starter does not include a self-service password-change screen. For real team use, add that workflow before inviting multiple people, and rotate/revoke accounts promptly when access is no longer needed.

Team members are created from **Admin → Team** by an owner. Use individual accounts; do not share one password across the team.

## 7. Main API endpoints

Public:

- `GET /api/health`
- `GET /api/public/settings`
- `GET /api/public/services`
- `POST /api/public/enquiries`

Authentication:

- `POST /api/auth/login`
- `GET /api/auth/me`

Admin (requires `Authorization: Bearer <token>`):

- `GET /api/admin/dashboard`
- `GET /api/admin/enquiries`
- `PATCH /api/admin/enquiries/:id`
- `DELETE /api/admin/enquiries/:id` (admin/owner)
- `GET /api/admin/services`
- `POST /api/admin/services` (admin/owner)
- `PATCH /api/admin/services/:id` (admin/owner)
- `DELETE /api/admin/services/:id` (admin/owner; soft-deactivates)
- `GET /api/admin/settings`
- `PUT /api/admin/settings` (admin/owner)
- `GET /api/admin/team` (owner)
- `POST /api/admin/team` (owner)
- `PATCH /api/admin/team/:id` (owner)

## 8. Deployment overview

### Backend on Render

1. Push this project to a private GitHub repository.
2. Create a Render **Web Service** from that repository.
3. Set Root Directory to `server`.
4. Build Command: `npm install`.
5. Start Command: `npm start`.
6. Add environment variables from `server/.env.example` in Render. Set `NODE_ENV=production`, your Atlas URI, a new strong `JWT_SECRET`, owner credentials, and the exact deployed frontend origins in `ALLOWED_ORIGINS`.
7. Deploy and verify `https://YOUR-API.onrender.com/api/health`.
8. Run the seed command once against the production database from a secure local terminal with production env values, or use Render Shell if available. Never add credentials to source code.

### Public website on Vercel

1. Import the same GitHub repository as a new Vercel project.
2. Set Root Directory to `client-public`.
3. Framework preset: Vite.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Add `VITE_API_URL=https://YOUR-API.onrender.com/api`.
7. Deploy.

### Admin website on Vercel

Create a second Vercel project from the same repository:

1. Set Root Directory to `client-admin`.
2. Framework preset: Vite.
3. Build Command: `npm run build`.
4. Output Directory: `dist`.
5. Add the same `VITE_API_URL` value.
6. Deploy.

Finally, update the backend `ALLOWED_ORIGINS` to include both exact Vercel origins, separated by commas, then redeploy the backend. Do not include a trailing slash in origins.

You can later attach custom domains, for example `www.yourbrand.in` and `admin.yourbrand.in`.

## 9. Before using real customer information

- Replace the sample company copy, contact details, and sample services with accurate owner-approved information.
- Use a privacy notice that explains what enquiry data is collected and why.
- Collect only the details needed to respond to an enquiry.
- Restrict database access and use a strong unique MongoDB password.
- Use HTTPS in production; Vercel and Render provide HTTPS on their hosted domains.
- Keep `JWT_SECRET`, `MONGODB_URI`, and admin credentials only in server environment variables.
- The admin token is kept in `sessionStorage` for this starter so separate Vercel domains can call the API without cross-site cookie dependence. Protect admin pages from untrusted scripts, avoid embedding third-party scripts, keep dependencies updated, and consider moving to a same-site HttpOnly cookie architecture when you use custom domains.
- Add backups, audit logs, a retention/deletion policy, and professional security review before scaling.
- This starter uses simple request-rate limiting. It is not a substitute for monitoring or a production security audit.

## 10. Common issues

**MongoDB connection error**: check `MONGODB_URI`, database user credentials, and Atlas Network Access.

**CORS error**: add the exact public and admin website origins to `ALLOWED_ORIGINS` on the backend, with no trailing slash, then restart/redeploy the backend.

**Admin login fails**: confirm the admin seed was run against the same MongoDB database used by the running API. Check the email spelling and password.

**Frontend says API unavailable**: confirm the backend is running and `VITE_API_URL` points to `/api`, not just the server root.

**Changes are not visible**: check the browser console and API response; Vite environment variable changes require restarting the frontend dev server.

## Windows PowerShell quick-start (all commands)

Run these commands in order from the extracted project folder:

```powershell
# 1. Check Node and npm
node -v
npm -v

# 2. Install every workspace dependency
npm install

# 3. Create backend environment file
Copy-Item server/.env.example server/.env

# 4. Create public frontend environment file
Copy-Item client-public/.env.example client-public/.env

# 5. Create admin frontend environment file
Copy-Item client-admin/.env.example client-admin/.env

# 6. Open and edit the backend environment values
notepad server/.env

# 7. Create the first owner/admin account (after MongoDB is configured)
npm run seed:admin

# 8. Start API + public website + admin website
npm run dev
```

Then visit `http://localhost:5173` and `http://localhost:5174`.

To build both frontend websites:

```powershell
npm run build
```
