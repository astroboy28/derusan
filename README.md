# 🌐 derusan.com — Innovative Solutions for the Digital World

A full-stack, production-ready web application with 3D hero, bilingual support, blog, admin dashboard, newsletter, and contact system.

## ✨ Features
- **3D Hero** — Three.js + React Three Fiber with floating geometry and mouse parallax
- **Framer Motion** — Smooth scroll-triggered animations throughout
- **Glassmorphism** — Premium glass-card services section
- **Bilingual** — English & Japanese (i18next)
- **Blog CMS** — Categories, tags, featured posts, rich HTML content
- **Admin Dashboard** — Manage posts, users, messages, subscribers, services
- **Auth System** — JWT-based login/register for admin and users
- **Newsletter** — Subscribe/unsubscribe with PostgreSQL storage
- **Contact Form** — Stored in database, email-ready
- **Responsive** — Mobile-first design

## 🚀 Quick Start

### Prerequisites: Node.js 18+, PostgreSQL 14+

```bash
# 1. Clone
git clone https://github.com/astroboy28/derusan.git
cd derusan

# 2. Setup env
cp .env.example .env
cp server/.env.example server/.env
# Edit server/.env with your DB credentials

# 3. Run DB migrations
cd server && npm install && npm run db:migrate && cd ..

# 4. Start backend (terminal 1)
cd server && npm run dev

# 5. Start frontend (terminal 2, from root)
npm install --legacy-peer-deps && npm start
```

## 🐳 Docker
```bash
docker-compose up -d
```

## 🔐 Default Admin
- **Email**: admin@derusan.com  
- **Password**: Admin@Derusan2024!

> Change this immediately in production!

## 📁 Structure
```
derusan/
├── src/                    # React frontend
│   ├── components/3d/      # Three.js hero scene
│   ├── components/sections/ # Hero, About, Services, Blog, Contact
│   ├── pages/admin/        # Admin dashboard
│   ├── pages/blog/         # Blog pages
│   ├── pages/auth/         # Login, Register
│   ├── locales/en|ja/      # Translations
│   └── store/              # Zustand auth store
├── server/src/             # Express.js API
│   ├── config/             # DB + migrations
│   ├── controllers/        # Auth, blog, contact, admin
│   └── routes/             # API routes
├── docker-compose.yml
└── .github/workflows/      # CI/CD
```

## 🔧 Tech Stack
- **Frontend**: React 18, TypeScript, Three.js, Framer Motion, Tailwind CSS
- **3D**: @react-three/fiber, @react-three/drei
- **i18n**: react-i18next (EN + JA)
- **Backend**: Express.js, TypeScript, PostgreSQL
- **Auth**: JWT + bcrypt
- **Security**: Helmet, rate-limiting, CORS

## 🌐 Links
- GitHub: https://github.com/astroboy28
- LinkedIn: https://www.linkedin.com/in/edilberto-icalla-0a995377/
