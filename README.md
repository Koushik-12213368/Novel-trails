# DriveHub - Self Drive Rental

A full-stack self-drive rental platform with three account types: **User**, **Operator**, and **Admin**.

## Features

### User
- Sign up / Sign in with **email**, **mobile**, or **Google/Facebook**
- Browse all cars and bikes with pricing (₹/day, ₹/hour)
- Rent vehicles: upload driving license, enter LPU registration number
- See timer until operator accepts (timer shows after operator sets it when dispatching)
- Chat with operator
- View rental history

### Operator
- Manage vehicles: add/edit cars and bikes, set cost per day and per hour
- View all user profiles (licenses, rentals)
- Set dispatch timer (30m, 60m) when vehicle is dispatched
- Accept rentals (stops the timer)
- Chat with users

### Admin
- Full oversight: users, vehicles, rentals
- Take actions: enable/disable vehicles, delete vehicles
- Access operator dashboard as well

## Login Credentials

**Run the seed first** so operator/admin and test user exist:
```bash
npm run db:seed
```

| Role     | Username/Email   | Password   |
|----------|------------------|------------|
| User     | test@test.com    | test123    |
| Operator | operator         | operator123 |
| Admin    | admin            | admin123   |

## Setup

1. **Install dependencies**
   ```bash
   cd rental-app
   npm install
   ```

2. **Configure environment**
   - Copy `.env.example` to `.env` if needed
   - Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for Google login (optional)
   - Add `FACEBOOK_CLIENT_ID` and `FACEBOOK_CLIENT_SECRET` for Facebook login (optional)
   - Change `DEFAULT_OPERATOR_USER`, `DEFAULT_OPERATOR_PASS`, `DEFAULT_ADMIN_USER`, `DEFAULT_ADMIN_PASS` if desired

3. **Database**
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
   (Or run directly: `node prisma/seed.mjs`)

4. **Run**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

## Social Login (Google/Facebook)

- **Google**: Create OAuth credentials at [Google Cloud Console](https://console.cloud.google.com/)
- **Facebook**: Create an app at [Facebook Developers](https://developers.facebook.com/) and add Facebook Login

Add the redirect URI: `http://localhost:3000/api/auth/callback/google` (or facebook).

## Troubleshooting

**Login not working / Auth error**
1. Run `npm run db:seed` to create operator, admin, and test user
2. If accessing via IP (e.g. `192.168.56.1:3000`), set in `.env`: `NEXTAUTH_URL="http://192.168.56.1:3000"`
3. Restart the dev server after changing `.env`

**Unresponsive pages**
- Ensure you've run `npm run db:seed` so the database has data
