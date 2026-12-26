# FindIt – Lost & Found Community

**Every item has a story. Let's help it find its way home.**

FindIt is a full-stack MERN application designed to help communities reconnect people with their lost belongings. Users can report lost and found items, browse listings, submit claims, receive notifications, and discover potential matches.

## Features

- User registration, login and authentication
- Dashboard with reports and activity overview
- Report lost and found items with photos
- Browse, search and filter item listings
- Manage and delete personal reports
- Rule-based smart matching for potential lost-and-found matches
- Submit and manage claim requests
- Notifications for claim updates
- Admin dashboard for managing users, reports and claims
- Responsive interface for desktop and mobile

## Technology Stack

**Frontend**
- React.js
- Vite
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- REST APIs

**Database and Services**
- MongoDB
- Mongoose
- Cloudinary for image uploads
- JWT authentication
- bcrypt for password hashing

## Project Structure

```text
FindIt/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/sanikakulkarni385-alt/FindIt-Lost-and-Found-Community.git
cd FindIt-Lost-and-Found-Community
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `server` directory with:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Replace placeholder values with your own credentials. Never commit actual `.env` files or credentials to GitHub.

### 4. Start the backend

From the project root:

```bash
node server/server.js
```

### 5. Start the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Application Workflow

1. Register or log in.
2. Browse available lost and found reports.
3. Submit a report with item details and an image.
4. Search and filter reports.
5. Explore potential matches.
6. Submit a claim request for an item.
7. Track claim status through notifications.
8. Admin users can manage platform activity.

## Smart Matching

FindIt uses rule-based matching to identify potentially related lost and found reports based on available item information. It is not a trained AI or machine-learning model.

## Testing

Major application workflows were manually tested, including authentication, item reporting, image uploads, browsing, claims, notifications and admin functionality. The responsive layout was also checked on a mobile viewport.

## Current Limitations

- Smart matching is rule-based.
- Image uploads require valid Cloudinary configuration.
- The application currently runs in a local development environment.
- Additional production-level security and automated testing can be added.

## AI-Assisted Development

### CodeZero Tasks and Development Evidence

The CodeZero VS Code extension was used during the development and verification of FindIt.

1. **MERN Architecture Analysis**
   - Used CodeZero to inspect the frontend, backend, API routes, database models and authentication flow.
   - Reviewed the generated architecture explanation.

2. **Frontend Entry-Point Investigation**
   - Identified that `main.jsx` imported an incomplete `App.jsx`, while the complete interface existed in `App_backup.jsx`.
   - Verified the relevant source files.

3. **Project Quality and Security Assessment**
   - Reviewed CodeZero findings about validation, authentication, error handling, CORS and production readiness.
   - Used the findings to understand project limitations.

4. **Frontend Entry-Point Correction**
   - Updated `client/src/main.jsx` to import `App_backup.jsx`.
   - Preserved the existing `App.jsx`.

5. **Production Build Verification**
   - Verified the frontend using `npm.cmd run build`.
   - Vite successfully transformed 16 modules and generated production assets.

CodeZero assisted with codebase understanding, issue investigation and implementation. I independently checked the source files and verified the final production build.
## Future Enhancements

- Advanced matching and recommendation features
- Email notifications
- More comprehensive automated testing
- Production deployment and performance improvements

---

**Developed as a Software Developer Internship Assessment Project.**
## Screenshots

### FindIt Application

![Dashboard](screenshots/01-dashboard.png)
![Browse Items](screenshots/02-browse-items.png)
![Report Item](screenshots/03-report-item.png)
![Login](screenshots/04-login.png)
![My Reports](screenshots/05-my-reports.png)
![Claims](screenshots/06-claims.png)
![Notifications](screenshots/07-notifications.png)
![Admin Overview](screenshots/08-admin-overview.png)

### CodeZero Development Evidence

![CodeZero Task 1](screenshots/09-codezero-task-1.png)
![CodeZero Task 2](screenshots/10-codezero-task-1.png.png)
![CodeZero Completion](screenshots/11-codezero-task-1.png.png)
