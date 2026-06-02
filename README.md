# V-Fin - Loan Lead Generation Platform

Full-stack finance lead generation website with customer application form, admin dashboard, agent dashboard, lead tracking, commission calculation, SEO setup, and responsive UI.

## Stack
- Frontend: React + Vite + CSS
- Backend: Node.js + Express
- Database: MongoDB Atlas / Railway Mongo-compatible connection
- Deployment: Vercel frontend + Railway backend

## Demo Login
After running seed:
- Admin: admin@vfin.in / Admin@123
- Agent: agent@vfin.in / Agent@123

## Local Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Deploy
### Railway Backend
1. Create Railway project.
2. Add MongoDB service or use MongoDB Atlas.
3. Add env values from `backend/.env.example`.
4. Deploy backend folder.
5. Copy backend domain and put it in frontend `VITE_API_URL`.

### Vercel Frontend
1. Import frontend folder to Vercel.
2. Add env: `VITE_API_URL=https://your-railway-backend.up.railway.app/api`.
3. Deploy.

## Features
- SEO meta tags, sitemap, robots.txt, manifest
- Mobile responsive landing page
- Loan application form with document upload URL fields
- Admin dashboard: all leads, filters, status update, assign agent, commission summary
- Agent dashboard: own leads, add leads, commission view
- JWT authentication
- Role-based APIs
