# 🚀 React + Vite Setup Guide - Professional SaaS

## Why React?

For a production-grade SaaS application, React provides:
- ✅ Component-based architecture
- ✅ Built-in routing (React Router)
- ✅ State management
- ✅ Rich ecosystem
- ✅ Easy to maintain and scale
- ✅ Hot reload during development
- ✅ Optimized production builds

## 🎯 Quick Setup (5 minutes)

### Step 1: Create React App with Vite

```bash
# Navigate to your project folder
cd "D:\intern match ai"

# Create new React app
npm create vite@latest internmatch-frontend -- --template react

# Navigate into the project
cd internmatch-frontend

# Install dependencies
npm install
```

### Step 2: Install Required Packages

```bash
# Routing
npm install react-router-dom

# HTTP Client
npm install axios

# UI Components (Optional but recommended)
npm install @headlessui/react @heroicons/react

# Charts for Dashboard
npm install recharts

# Animations
npm install framer-motion

# Form handling
npm install react-hook-form

# Notifications
npm install react-hot-toast

# Tailwind CSS (Styling)
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### Step 3: Configure Tailwind CSS

**tailwind.config.js:**
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#667eea',
          dark: '#5568d3',
          light: '#7c8ef0',
        },
        secondary: '#764ba2',
      },
    },
  },
  plugins: [],
}
```

**src/index.css:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-gradient-to-br from-purple-500 to-purple-700;
  }
}
```

### Step 4: Project Structure

```
internmatch-frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── InternshipCard.jsx
│   │   ├── FilterSidebar.jsx
│   │   ├── StatsCard.jsx
│   │   └── LoadingSpinner.jsx
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Recommendations.jsx
│   │   ├── SavedInternships.jsx
│   │   ├── Profile.jsx
│   │   ├── Feedback.jsx
│   │   ├── About.jsx
│   │   └── Contact.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── utils/
│   │   ├── helpers.js
│   │   └── storage.js
│   │
│   ├── hooks/
│   │   ├── useInternships.js
│   │   └── useSavedItems.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── public/
├── package.json
└── vite.config.js
```

## 📝 Key Files to Create

### 1. src/App.jsx

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Recommendations from './pages/Recommendations';
import SavedInternships from './pages/SavedInternships';
import Profile from './pages/Profile';
import Feedback from './pages/Feedback';
import About from './pages/About';
import Contact from './pages/Contact';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/recommendations" element={<Recommendations />} />
            <Route path="/saved" element={<SavedInternships />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/feedback" element={<Feedback />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </main>
        <Toaster position="top-right" />
      </div>
    </BrowserRouter>
  );
}

export default App;
```

### 2. src/components/Navbar.jsx

```jsx
import { Link, useLocation } from 'react-router-dom';
import { 
  HomeIcon, 
  StarIcon, 
  BookmarkIcon, 
  UserIcon 
} from '@heroicons/react/24/outline';

export default function Navbar() {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Dashboard', icon: HomeIcon },
    { path: '/recommendations', label: 'Recommendations', icon: StarIcon },
    { path: '/saved', label: 'Saved', icon: BookmarkIcon },
    { path: '/profile', label: 'Profile', icon: UserIcon },
  ];

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🚀</span>
            <span className="text-xl font-bold text-purple-600">
              InternMatch AI
            </span>
          </div>
          
          <div className="flex space-x-1">
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${
                  location.pathname === path
                    ? 'bg-gradient-to-r from-purple-500 to-purple-700 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
```

### 3. src/pages/Dashboard.jsx

```jsx
import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StatsCard from '../components/StatsCard';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalMatches: 0,
    avgMatch: 0,
    saved: 0,
    applied: 0
  });

  useEffect(() => {
    // Load stats from localStorage or API
    const saved = JSON.parse(localStorage.getItem('savedInternships') || '[]');
    setStats(prev => ({ ...prev, saved: saved.length }));
  }, []);

  const chartData = [
    { name: 'Web Dev', value: 45 },
    { name: 'Mobile', value: 30 },
    { name: 'Data Science', value: 25 },
    { name: 'ML/AI', value: 20 },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Welcome back! 👋
        </h1>
        <p className="text-gray-600">
          Here's your internship search overview
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Matches"
          value={stats.totalMatches}
          icon="📊"
          color="blue"
        />
        <StatsCard
          title="Avg Match %"
          value={`${stats.avgMatch}%`}
          icon="🎯"
          color="green"
        />
        <StatsCard
          title="Saved"
          value={stats.saved}
          icon="💾"
          color="purple"
        />
        <StatsCard
          title="Applied"
          value={stats.applied}
          icon="✅"
          color="orange"
        />
      </div>

      <div className="bg-white rounded-2xl p-8 shadow-lg">
        <h2 className="text-2xl font-bold mb-6">Domain Distribution</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#667eea" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
```

### 4. src/pages/Recommendations.jsx

```jsx
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import InternshipCard from '../components/InternshipCard';
import FilterSidebar from '../components/FilterSidebar';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Recommendations() {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    tech_stack: [],
    domains: [],
    experience: 'Beginner',
    remote_only: false,
  });

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/match', filters);
      setInternships(response.data.matches);
      toast.success(`Found ${response.data.total_matches} matches!`);
    } catch (error) {
      toast.error('Failed to fetch recommendations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-6">
      <FilterSidebar filters={filters} setFilters={setFilters} onSearch={fetchRecommendations} />
      
      <div className="flex-1">
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
          <h1 className="text-2xl font-bold">Your Recommendations</h1>
          <p className="text-gray-600">{internships.length} matches found</p>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {internships.map(internship => (
              <InternshipCard key={internship.id} internship={internship} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
```

### 5. src/services/api.js

```javascript
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const matchInternships = (preferences) => 
  api.post('/api/match', preferences);

export const getSpreadsheetData = () => 
  api.get('/api/internships/spreadsheet');

export const getGeminiSuggestions = (preferences) => 
  api.post('/api/gemini/suggestions', preferences);

export const submitFeedback = (feedback) => 
  api.post('/api/feedback', feedback);

export default api;
```

## 🚀 Run the Application

### Development Mode

```bash
# Terminal 1: Start Backend
cd "Landing Page"
python -m uvicorn main:app --reload --port 8000

# Terminal 2: Start Frontend
cd internmatch-frontend
npm run dev
```

Visit: **http://localhost:5173**

### Production Build

```bash
npm run build
npm run preview
```

## 🎨 Styling Tips

Use Tailwind utility classes for rapid development:

```jsx
// Card
<div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition">

// Button
<button className="bg-gradient-to-r from-purple-500 to-purple-700 text-white px-6 py-3 rounded-lg hover:scale-105 transition">

// Input
<input className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
```

## 📦 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm run build
# Drag and drop the 'dist' folder to Netlify
```

## ✅ Benefits of This Setup

- ✅ **Fast Development** - Hot reload, component reusability
- ✅ **Modern UI** - Tailwind CSS for rapid styling
- ✅ **Type Safety** - Can add TypeScript easily
- ✅ **SEO Ready** - Can upgrade to Next.js later
- ✅ **Production Ready** - Optimized builds
- ✅ **Scalable** - Easy to add new features

---

**This is the professional way to build a modern SaaS application!** 🚀

Ready to start? Run the commands above and you'll have a production-grade app in minutes!
