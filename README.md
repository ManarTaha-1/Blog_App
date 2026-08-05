# Blog Application (NestJS + MongoDB)

Backend API for a blog platform with authentication, RBAC, groups, and media upload via ImageKit.

## Features
- JWT authentication (register/login, password hashing with bcrypt)
- Users CRUD + profile image upload
- Posts CRUD (global + group posts, sorted by createdAt) + image upload
- Groups with admins/members and permissions
- Post ownership rules with super admin override
- Joi validation on all write requests

## Setup

```bash
npm install
cp .env.example .env
npm run start:dev
```

## Environment Variables

See `.env.example`:
- `MONGO_URI`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT`

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### Users
- `GET /api/users`
- `GET /api/users/:id`
- `PATCH /api/users/:id`
- `DELETE /api/users/:id`
- `POST /api/users/:id/profile-image` (multipart, field: `image`)

### Posts
- `POST /api/posts`
- `GET /api/posts`
- `GET /api/posts/me`
- `GET /api/posts/:id`
- `PATCH /api/posts/:id`
- `DELETE /api/posts/:id`
- `POST /api/posts/:id/images` (multipart, field: `images`, up to 5 files)

### Groups
- `POST /api/groups`
- `GET /api/groups`
- `GET /api/groups/:id`
- `POST /api/groups/:id/members`
- `PATCH /api/groups/:id/members/remove`
- `POST /api/groups/:id/admins`
- `PATCH /api/groups/:id/permissions`

## Deployment
Deployed via Vercel (`vercel.json` included). Set the environment variables above in the Vercel project settings.
