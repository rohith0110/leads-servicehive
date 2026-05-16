# Deploy

---

Best options for no cold starts

┌──────────┬────────────────┬──────────┬────────────┬─────────────────┐
│ Platform │ Cost │ Cold │ Docker? │ Single │
│ │ │ start? │ │ platform? │
├──────────┼────────────────┼──────────┼────────────┼─────────────────┤
│ │ $5 free │ │ │ Yes (both │
│ Railway │ credit/month │ No │ Yes │ frontend + │
│ │ │ │ │ backend) │
├──────────┼────────────────┼──────────┼────────────┼─────────────────┤
│ Koyeb │ Free forever │ No │ Yes │ Backend only │
├──────────┼────────────────┼──────────┼────────────┼─────────────────┤
│ Render │ Free │ Yes (15 │ Yes │ Yes │
│ │ │ min) │ │ │
├──────────┼────────────────┼──────────┼────────────┼─────────────────┤
│ Vercel │ Free forever │ No │ No (static │ Frontend only │
│ │ │ │ only) │ │
└──────────┴────────────────┴──────────┴────────────┴─────────────────┘

Recommendation: Railway for everything — single platform, Docker, no cold
starts, and the $5/month credit for a demo app with zero real traffic will
basically never run out.

---

Exact Railway instructions (single platform, Docker)

Step 1 — Push to GitHub

If you haven't already:
cd D:\Coding\Randoms\leads
git add .
git commit -m "initial commit"
Then create a repo on github.com and push.

---

Step 2 — Sign up & create project

1. Go to railway.app → sign up with GitHub
2. Click New Project → Deploy from GitHub repo → select your repo
3. Click Add Service → GitHub Repo again (you'll add two services from the
   same repo)

---

Step 3 — Deploy the backend first

1. In your new project, click the service Railway created → Settings
2. Set Root Directory to backend
3. Railway auto-detects the Dockerfile — no extra config needed
4. Go to Variables tab and add:

MONGODB_URI = mongodb+srv://banothrohithrathod_db_user:kqs3yqw75GCissI3
@leads.olbeurr.mongodb.net/gigflow?appName=leads
JWT_SECRET = CPXIFfGHHUk1gtRFDco3XoKzGn9Sry4I1SIVSGd1CQy
NODE_ENV = production
PORT = 5000
JWT_EXPIRES_IN = 7d
CLIENT_ORIGIN = (leave blank for now, fill in after frontend is deployed)

1. Go to Settings → Networking → click Generate Domain — copy this URL
   (e.g. <https://gigflow-backend-xxxx.up.railway.app>)

---

Step 4 — Deploy the frontend

1. In the same Railway project → New → GitHub Repo → same repo
2. Go to Settings → set Root Directory to frontend
3. Go to Variables tab and add:

VITE_API_URL = <https://gigflow-backend-xxxx.up.railway.app>

1. Go to Settings → Networking → Generate Domain — copy this URL (e.g.
   <https://gigflow-frontend-xxxx.up.railway.app>)

---

Step 5 — Wire them together

Go back to the backend service → Variables and now fill in:
CLIENT_ORIGIN = <https://gigflow-frontend-xxxx.up.railway.app>

Railway will auto-redeploy. Done.

---

Step 6 — Seed the Atlas DB (only needed once)

Since Railway doesn't auto-seed (only the in-memory DB does that), run this
once locally pointing at Atlas:

cd backend
pnpm seed

Your local .env already points at Atlas so this seeds the real database.
After that, Railway needs no seeding.

---

Open your frontend Railway URL and log in with <admin@gigflow.dev> /
Admin@123.
