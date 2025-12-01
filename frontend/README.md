// Author: prathapbelli (https://github.com/prathapbelli)
# 🏥 No More Tumor - Frontend UI

A modern React-based web application for MRI brain tumor detection using machine learning.

## 🚀 Overview

This frontend application provides an intuitive interface for users to:
- 🔐 **Login** to secure accounts
- 📤 **Upload** MRI brain scans
- 🤖 **Get AI predictions** for tumor detection
- 📊 **View history** of past analyses

## 🛠️ Technologies Used

| Technology | Purpose | Version |
|------------|---------|---------|
| **React** | UI Framework | ^18.3.1 |
| **Vite** | Build Tool & Dev Server | ^5.1.0 |
| **React Router** | Client-side Routing | ^6.20.1 |
| **Axios** | HTTP API Client | ^1.6.0 |
| **Tailwind CSS** | Utility-first Styling | ^3.4.1 |


## ⚙️ Setup Instructions

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** or **yarn**

### Installation
```bash
# 1. Clone the repository
git clone <repository-url>
cd no-more-tumor-ui

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open in browser
# Visit: http://localhost:5173
```

## ⚙️ API Configuration

The application uses a configurable API base URL for connecting to the backend server.

### Environment Configuration
The API base URL can be configured using environment variables:

1. **Create `.env` file** :
   ```bash
   # API Configuration
   VITE_API_BASE_URL=http://127.0.0.1:8000
   ```

2. **Modify for different environments**:
   ```bash
   # Development
   VITE_API_BASE_URL=http://127.0.0.1:8000
   
   # Production
   VITE_API_BASE_URL=https://your-api-domain.com
   
   # Different port
   VITE_API_BASE_URL=http://127.0.0.1:3001
   ```

3. **Restart the development server** after changing the `.env` file:
   ```bash
   npm run dev
   ```

All URLs are automatically built using the base URL from your environment configuration.

## 🔧 Development Commands

# Start development server (with hot reload)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview


## 📝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m "Add feature"`
4. Push to branch: `git push origin feature-name`
5. Submit pull request

---

-- Incase any issue with tailwinf styling relate error
run:
npm i -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npm i lucide-react axios react-router-dom
npm run dev