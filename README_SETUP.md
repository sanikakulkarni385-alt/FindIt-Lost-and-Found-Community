# FindIt — setup guide

This archive contains your existing Express/MongoDB backend and a new React/Vite frontend. The original `.env` file and `node_modules` folders are intentionally excluded for security and portability.

## 1. Restore backend configuration

Open `server/.env.example` only as a template (create `server/.env` yourself) with these variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Use your own rotated credentials. Never upload or share `.env`.

## 2. Install and run backend

Open a terminal in the `FindIt` root folder:

```powershell
npm install
node server/server.js
```

The API should be available at `http://localhost:5000`.

## 3. Install and run frontend

Open a second terminal:

```powershell
cd client
npm install
npm run dev
```

Open the local URL Vite prints (normally `http://localhost:5173`).

If your API is hosted somewhere else, create `client/.env` based on `client/.env.example` and set `VITE_API_URL` to the API base URL ending in `/api`, then restart Vite.

## Included screens

- Register and sign in
- Overview dashboard
- Browse/search/filter lost and found reports
- Create a lost/found report with optional Cloudinary image upload
- My reports and delete action
- Smart matching view (uses the existing rule-based backend matching endpoint)
- Send claim requests; view sent and received claims; approve/reject received claims
- Notifications and mark-as-read actions
- Admin statistics for admin accounts

## Important notes

- The Smart Matching logic in the existing backend is rule-based (category, title keywords and location); it is not a trained AI model.
- Admin console is visible only when the signed-in account has the `admin` role.
- The frontend uses the endpoints already present in your backend. Image upload expects the existing `/api/upload` endpoint and Cloudinary configuration.
- This is a development build. Test each flow with non-sensitive test accounts before any public deployment. Add production hardening, input validation and rate limiting before deployment.
