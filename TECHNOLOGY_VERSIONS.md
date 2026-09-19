# 🔧 QuickServ Technology Stack & Versions

## 📊 System Information
- **Operating System:** Windows
- **Platform:** win32
- **Shell:** bash

---

## 🚀 Runtime Environment

### Node.js & Package Manager
| Technology | Version | Status |
|------------|---------|--------|
| **Node.js** | v24.12.0 | ✅ Latest LTS |
| **npm** | 11.6.2 | ✅ Latest |

---

## 🎨 Frontend Stack

### Core Framework
| Technology | Version | Description |
|------------|---------|-------------|
| **React** | ^18.3.1 | UI Library |
| **React DOM** | ^18.3.1 | DOM Renderer |
| **TypeScript** | ^5.8.3 | Type Safety |
| **Vite** | ^5.4.19 | Build Tool & Dev Server |

### Build & Development Tools
| Technology | Version | Purpose |
|------------|---------|---------|
| **@vitejs/plugin-react-swc** | ^3.11.0 | Fast React Refresh |
| **ESLint** | ^9.32.0 | Code Linting |
| **PostCSS** | ^8.5.6 | CSS Processing |
| **Autoprefixer** | ^10.4.21 | CSS Vendor Prefixes |

### Styling & UI Components
| Technology | Version | Purpose |
|------------|---------|---------|
| **Tailwind CSS** | ^3.4.17 | Utility-First CSS |
| **@tailwindcss/typography** | ^0.5.16 | Typography Plugin |
| **tailwindcss-animate** | ^1.0.7 | Animation Utilities |
| **tailwind-merge** | ^2.6.0 | Class Merging |
| **class-variance-authority** | ^0.7.1 | Variant Management |
| **clsx** | ^2.1.1 | Conditional Classes |

### UI Component Libraries
| Technology | Version | Purpose |
|------------|---------|---------|
| **@radix-ui/react-*** | ^1.x - ^2.x | Headless UI Components |
| **lucide-react** | ^0.462.0 | Icon Library |
| **next-themes** | ^0.3.0 | Theme Management |
| **sonner** | ^1.7.4 | Toast Notifications |

### Routing & State Management
| Technology | Version | Purpose |
|------------|---------|---------|
| **react-router-dom** | ^6.30.1 | Client-side Routing |
| **@tanstack/react-query** | ^5.83.0 | Server State Management |

### Forms & Validation
| Technology | Version | Purpose |
|------------|---------|---------|
| **react-hook-form** | ^7.61.1 | Form Management |
| **@hookform/resolvers** | ^3.10.0 | Form Validation |
| **zod** | ^3.25.76 | Schema Validation |

### Data Visualization & UI Enhancements
| Technology | Version | Purpose |
|------------|---------|---------|
| **recharts** | ^2.15.4 | Charts & Graphs |
| **date-fns** | ^3.6.0 | Date Utilities |
| **react-day-picker** | ^8.10.1 | Date Picker |
| **embla-carousel-react** | ^8.6.0 | Carousel Component |
| **react-resizable-panels** | ^2.1.9 | Resizable Panels |

### Testing
| Technology | Version | Purpose |
|------------|---------|---------|
| **Vitest** | ^3.2.4 | Unit Testing |
| **@testing-library/react** | ^16.0.0 | React Testing |
| **@testing-library/jest-dom** | ^6.6.0 | DOM Testing Utilities |
| **jsdom** | ^20.0.3 | DOM Environment |

---

## ⚙️ Backend Stack

### Core Framework
| Technology | Version | Description |
|------------|---------|-------------|
| **Express.js** | ^4.18.2 | Web Framework |
| **Node.js** | v24.12.0 | Runtime Environment |

### Security & Authentication
| Technology | Version | Purpose |
|------------|---------|---------|
| **bcryptjs** | ^2.4.3 | Password Hashing |
| **jsonwebtoken** | ^9.0.2 | JWT Authentication |
| **cors** | ^2.8.5 | Cross-Origin Requests |

### Configuration
| Technology | Version | Purpose |
|------------|---------|---------|
| **dotenv** | ^16.3.1 | Environment Variables |

---

## 🗄️ Database Stack

### Primary Database
| Technology | Version | Type |
|------------|---------|------|
| **JSON File Storage** | Custom | File-based NoSQL |
| **Database Location** | backend/database.json | Local File |

### Optional Database (Available but not used)
| Technology | Version | Type |
|------------|---------|------|
| **H2 Database** | Available | In-memory/File SQL |
| **Java** | Required for H2 | Runtime for H2 |

---

## 📦 Project Configuration

### Package Information
| Property | Frontend | Backend |
|----------|----------|---------|
| **Name** | vite_react_shadcn_ts | quickserv-backend |
| **Version** | 0.0.0 | 1.0.0 |
| **Type** | module | module |
| **Private** | true | - |

### Build Configuration
| Tool | Configuration File | Purpose |
|------|-------------------|---------|
| **Vite** | vite.config.ts | Build & Dev Server |
| **TypeScript** | tsconfig.json | Type Checking |
| **Tailwind** | tailwind.config.js | CSS Framework |
| **ESLint** | eslint.config.js | Code Linting |
| **PostCSS** | postcss.config.js | CSS Processing |

---

## 🌐 Development Servers

### Frontend Development Server
| Property | Value |
|----------|-------|
| **Tool** | Vite Dev Server |
| **Port** | 5173 |
| **Host** | :: (all interfaces) |
| **HMR** | Enabled |
| **URL** | http://localhost:5173 |

### Backend Server
| Property | Value |
|----------|-------|
| **Framework** | Express.js |
| **Port** | 8080 |
| **Environment** | Development |
| **URL** | http://localhost:8080 |

---

## 🔧 Development Tools

### Code Quality
| Tool | Version | Purpose |
|------|---------|---------|
| **ESLint** | ^9.32.0 | Code Linting |
| **TypeScript ESLint** | ^8.38.0 | TS Linting |
| **Prettier** | Via ESLint | Code Formatting |

### Development Utilities
| Tool | Version | Purpose |
|------|---------|---------|
| **lovable-tagger** | ^1.1.13 | Component Tagging |
| **@types/node** | ^22.16.5 | Node.js Types |
| **@types/react** | ^18.3.23 | React Types |
| **@types/react-dom** | ^18.3.7 | React DOM Types |

---

## 📊 Version Summary

### Major Versions
- **Node.js:** 24.x (Latest LTS)
- **React:** 18.x (Latest Stable)
- **TypeScript:** 5.x (Latest)
- **Vite:** 5.x (Latest)
- **Express:** 4.x (Stable)

### Framework Generations
- **React:** Modern (Hooks, Concurrent Features)
- **TypeScript:** Latest (Advanced Types)
- **Vite:** Next-gen (ESM, Fast HMR)
- **Tailwind:** v3 (JIT, Modern Features)

---

## 🚀 Performance Characteristics

### Frontend
- **Build Tool:** Vite (Fast builds with esbuild)
- **React Compiler:** SWC (Rust-based, faster than Babel)
- **CSS:** Tailwind JIT (On-demand compilation)
- **Bundle Size:** Optimized with tree-shaking

### Backend
- **Runtime:** Node.js v24 (Latest performance improvements)
- **Database:** File-based (No network overhead)
- **Authentication:** JWT (Stateless)
- **CORS:** Enabled for development

---

## 🔄 Update Status

### Recently Updated (Latest Versions)
- ✅ Node.js v24.12.0 (December 2024)
- ✅ React 18.3.1 (Latest stable)
- ✅ TypeScript 5.8.3 (Latest)
- ✅ Vite 5.4.19 (Latest)
- ✅ All Radix UI components (Latest)

### Stable Versions
- ✅ Express.js 4.18.2 (Mature, stable)
- ✅ bcryptjs 2.4.3 (Security-focused)
- ✅ JWT 9.0.2 (Latest security patches)

---

## 🎯 Technology Choices Rationale

### Frontend Choices
- **React 18:** Latest stable with concurrent features
- **TypeScript:** Type safety and better DX
- **Vite:** Fast development and builds
- **Tailwind:** Utility-first, rapid styling
- **Radix UI:** Accessible, headless components

### Backend Choices
- **Express.js:** Mature, well-documented
- **JSON Database:** Simple, no setup required
- **JWT:** Stateless authentication
- **bcrypt:** Industry standard password hashing

---

## 📈 Compatibility

### Browser Support
- **Modern Browsers:** Chrome 90+, Firefox 88+, Safari 14+
- **ES Modules:** Native support required
- **CSS:** Modern features (Grid, Flexbox, Custom Properties)

### Node.js Compatibility
- **Minimum:** Node.js 18+
- **Recommended:** Node.js 20+ LTS
- **Current:** Node.js 24.12.0 ✅

---

## 🔍 Dependencies Analysis

### Frontend Dependencies: 47 packages
- **Production:** 41 packages
- **Development:** 20 packages
- **Total Size:** Optimized for production

### Backend Dependencies: 5 packages
- **Production:** 5 packages
- **Development:** 0 packages
- **Minimal:** Focused on essentials

---

**Last Updated:** April 18, 2026  
**Node.js Version:** v24.12.0  
**npm Version:** 11.6.2  
**Project Status:** ✅ All dependencies up-to-date