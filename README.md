# 🐾 PawHome – Pet Adoption Portal

A MERN-stack web app where shelters list pets for adoption and users apply to adopt them.

## Tech stack
- **Backend:** Node.js, Express, MongoDB + Mongoose, dotenv, bcrypt (password hashing), jsonwebtoken (JWT auth)
- **Frontend:** React (Vite), react-router-dom, Fetch API, Context API

## Features
| Requirement | Where it lives |
|---|---|
| Roles: adopter, shelter, admin | `User.role`, `middleware/auth.js` (`protect`, `authorize`), `ProtectedRoute.jsx` |
| Pet CRUD (breed, age, vaccination, photo URL) | `routes/pets.js`, `ManagePets.jsx`, `PetForm.jsx` |
| Search & filter by species, breed, age | `GET /api/pets?search&species&breed&minAge&maxAge&vaccinated`, `Home.jsx` |
| Adoption application flow (pending → approved / rejected) | `routes/applications.js`, `MyApplications.jsx`, `ShelterApplications.jsx` |
| Favourite pets per user | `routes/favourites.js`, `Favourites.jsx`, heart button in `PetCard.jsx` |
| Shelter dashboard with aggregation | `routes/stats.js` (`$match/$group/$project`), `ShelterDashboard.jsx` |

**Collections:** `User`, `Pet`, `Application`, `Favourite`

Business rules: one application per user per pet (unique index); approving an application marks the pet *adopted* and auto-rejects other pending applications for it; only a pet's owning shelter (or admin) can edit/delete it; admins cannot be self-registered.

## Setup
Requires Node 18+ and a running MongoDB (local or Atlas).

```bash
# 1. Backend
cd server
cp .env.example .env        # edit MONGO_URI / JWT_SECRET
npm install
npm run seed                # optional: demo data
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173  (proxies /api to :5000)
```

## Demo logins (after `npm run seed`)
| Role | Email | Password |
|---|---|---|
| Admin | admin@pawhome.com | admin123 |
| Shelter | shelter@pawhome.com | shelter123 |
| Adopter | adopter@pawhome.com | adopter123 |

## API summary
```
POST   /api/auth/register | /login          GET /api/auth/me
GET    /api/pets                            (public, filterable, paginated)
GET    /api/pets/:id                        GET /api/pets/mine/list  (shelter)
POST   /api/pets                            PUT|DELETE /api/pets/:id (owner/admin)
POST   /api/applications                    (adopter)
GET    /api/applications/mine               (adopter)
GET    /api/applications/shelter            (shelter)
PATCH  /api/applications/:id/status         (shelter)  body: {status: approved|rejected}
DELETE /api/applications/:id                (adopter, pending only)
GET    /api/favourites   POST|DELETE /api/favourites/:petId   (adopter)
GET    /api/stats/shelter                   (shelter: adoptions/month, pets/species)
GET    /api/admin/overview | /users | /pets DELETE /api/admin/users/:id   (admin)
```

## Ideas for extension
Image upload (multer/Cloudinary), email notifications, pagination on dashboards, unit tests (Jest + Supertest), deployment (Render + Vercel).
