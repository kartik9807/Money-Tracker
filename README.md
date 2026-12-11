# 💰 Expensio — Personal Finance Tracker

**Take control of your money. Track income, manage expenses, and understand your financial habits.**

Expensio is a full-stack personal finance management application built using the MERN stack. It helps users manage their finances by tracking income, expenses, transfers, accounts, and budgets through a centralized dashboard.

The application focuses on secure authentication, structured backend architecture, and meaningful financial insights to make personal finance management easier.

---

## ✨ Features

### 🔐 Authentication & Security
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Access token and refresh token authentication.
- HTTP-only cookies for secure token storage.
- Session management with device and user-agent information.
- Logout from the current session or all active sessions.

### 💳 Account Management
- Create and manage multiple financial accounts.
- Keep track of account balances.
- Organize financial activities across accounts.

### 📊 Transaction Management
- Add, update, and delete transactions.
- Track income, expenses, and transfers.
- Categorize transactions.
- Maintain transaction descriptions, dates, amounts, and payment methods.

### 📈 Financial Dashboard & Statistics
- View total income, expenses, and transfers.
- Analyze financial trends over different time periods.
- Compare current and previous financial periods.
- Visualize spending across different categories.
- Analyze payment methods.
- Identify spending patterns and biggest expenses.

### 🎯 Budget Management
- Create category-based budgets.
- Set custom budget periods.
- Track spending against budget limits.
- Monitor budget utilization.

### 👤 Profile Management
- Manage personal profile information.
- Update profile details and avatar.
- Change account password.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Styling | CSS, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt, HTTP-only Cookies |
| API Communication | Axios |
| Charts | Recharts |
| File & Image Management | Multer, Cloudinary |
| Version Control | Git, GitHub |

---

### Backend Design

The backend is organized into separate layers to keep responsibilities clear and make the application easier to maintain.

- **Routes:** Define API endpoints.
- **Controllers:** Handle incoming requests and business logic.
- **Models:** Define MongoDB schemas using Mongoose.
- **Middleware:** Handle authentication and request-level operations.
- **Utilities:** Contain reusable helper functions.

### Authentication Flow

Expensio uses access tokens and refresh tokens to manage authenticated sessions.

- Access tokens are used to authenticate protected API requests.
- Refresh tokens help obtain new access tokens when required.
- Tokens are stored in HTTP-only cookies.
- Session records allow users to manage individual login sessions.
- Users can revoke their current session or all active sessions.

---

## 📁 Project Structure

The project is organized into separate frontend and backend applications.

```text
Expensio/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── ...
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── index.js
│   └── package.json
│
└── README.md
```

*Note: Update this structure to match the actual folders and filenames in your repository.*

---

## ⚙️ Getting Started

Follow these steps to run Expensio locally.

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd Expensio
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Add any other environment variables required by your implementation.

Start the backend development server:

```bash
npm run dev
```

### 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory and configure your backend API URL according to your frontend setup.

For example:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the Application

Visit the local URL displayed by your frontend development server.

---

## 🔒 Security Considerations

- Passwords are hashed before being stored.
- JWT authentication protects private API routes.
- HTTP-only cookies help protect authentication tokens from JavaScript access.
- Refresh token sessions are tracked separately.
- Users can revoke active sessions.
- Environment variables are used for sensitive configuration.

---

## 👨‍💻 Author

**Your Name**

- GitHub: [Your GitHub Profile](YOUR_GITHUB_PROFILE_URL)

---

⭐ If you find this project useful, consider giving it a star!
