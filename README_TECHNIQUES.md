# Techniques & Patterns Used

A comprehensive guide to the development techniques, architectural patterns, and design strategies used in this project.

---

## Table of Contents
1. [Framework & Architecture](#1-framework--architecture)
2. [Styling & Design System](#2-styling--design-system)
3. [Authentication & Authorization](#3-authentication--authorization)
4. [Database & API Layer](#4-database--api-layer)
5. [Interactive Simulations](#5-interactive-simulations)
6. [Real-Time Terminal Streaming](#6-real-time-terminal-streaming)
7. [Internationalization (i18n)](#7-internationalization-i18n)
8. [Responsive Design Techniques](#8-responsive-design-techniques)
9. [Component Architecture](#9-component-architecture)
10. [State Management](#10-state-management)

---

## 1. Framework & Architecture

### Next.js 16 App Router
The project uses the **Next.js App Router** (`src/app/` directory), which provides:
- **File-based routing** — Each `page.js` file inside `src/app/[route]/` automatically becomes a route.
- **API Routes** — Server-side endpoints defined in `src/app/api/` run as serverless functions.
- **Server-Side Rendering (SSR)** — The root layout (`layout.js`) renders on the server, while pages are marked `'use client'` for client-side interactivity.
- **Middleware** — `src/middleware.js` intercepts every request before it reaches the page for route protection.

### Mono-Repo File Structure
All code is organized under `src/` with clear separation:
- `app/` — Pages and API routes (Next.js convention)
- `components/` — Reusable UI components
- `context/` — React Context providers
- `lib/` — Database utilities and translations
- `scripts/` — Database initialization scripts

---

## 2. Styling & Design System

### CSS Custom Properties (Variables)
A centralized **design token system** is defined in `globals.css` using CSS custom properties:
```css
:root, [data-theme="dark"] {
  --bg-color: #05070a;
  --primary-color: #58a6ff;
  --glass-bg: rgba(13, 17, 23, 0.85);
  --transition-premium: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}
```
All components reference these tokens, ensuring consistent theming and easy theme switching.

### CSS Modules
Each component has a co-located `.module.css` file:
- **Scoped class names** — No global CSS conflicts
- **Composition** — Multiple classes combined via template literals: `` className={`glass-panel ${styles.toolCard}`} ``

### Glassmorphism
Frosted glass effect applied to panels using:
```css
.glass-panel {
  background: var(--glass-bg);
  backdrop-filter: blur(16px);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  box-shadow: 0 8px 32px var(--shadow-color);
}
```

### Luxury Micro-Animations
- **Card hover lifts** — `transform: translateY(-15px)` with cubic-bezier easing
- **Icon scale + rotation** — `.toolCard:hover .toolIcon { transform: scale(1.15) rotate(8deg) }`
- **Aurora glow** — Animated `hue-rotate` on background blobs
- **Shimmer effect** — `background-position` animation for a moving highlight
- **Page fade-in** — Every page uses `animation: fadeInPage 0.6s ease-out`

### Responsive Typography
`clamp()` function for fluid font sizes that scale with viewport:
```css
.page-header h1 {
  font-size: clamp(2rem, 5vw, 3.5rem);
}
```

---

## 3. Authentication & Authorization

### Cookie-Based Session Management
Login credentials are validated client-side against known users, and roles are stored in browser cookies:
```javascript
document.cookie = "auth_role=admin; path=/; max-age=86400; SameSite=Lax";
```

### Next.js Middleware for Route Protection
`src/middleware.js` runs before every navigation:
1. **Unauthenticated users** → Redirected to `/login`
2. **Non-admin on `/admin`** → Redirected to `/`
3. **Logged-in users on `/login`** → Redirected to their dashboard

```javascript
export function middleware(request) {
  const role = request.cookies.get('auth_role')?.value;
  if (!role) return NextResponse.redirect(new URL('/login', request.url));
  if (pathname.startsWith('/admin') && role !== 'admin')
    return NextResponse.redirect(new URL('/', request.url));
}
```

### Two User Roles
- **Visitor (User)** — Access to all learning pages, quizzes, and personal results
- **Administrator** — Additional access to quiz management, user management, and results dashboard

---

## 4. Database & API Layer

### MySQL with Connection Pooling
`src/lib/db.js` creates a **connection pool** using `mysql2/promise`:
```javascript
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  connectionLimit: 10,
  queueLimit: 0,
});
```

### Compatibility Adapter Pattern
The `getDb()` function wraps MySQL pool connections with SQLite-style method names (`all`, `get`, `run`), enabling easy database switching:
```javascript
export async function getDb() {
  const connection = await pool.getConnection();
  return {
    all: async (sql, params) => { ... },
    get: async (sql, params) => { ... },
    run: async (sql, params) => { ... },
  };
}
```

### RESTful API Routes
All API routes follow REST conventions:

| Endpoint | Method | Action |
|---|---|---|
| `/api/quizzes` | GET | List all quizzes (optionally filtered by `?tool=`) |
| `/api/quizzes` | POST | Create a new quiz question |
| `/api/quizzes/[id]` | PUT | Update a quiz question |
| `/api/quizzes/[id]` | DELETE | Delete a quiz question |
| `/api/users` | GET/POST | List/create users |
| `/api/users/[id]` | PUT/DELETE | Update/delete users |
| `/api/results` | GET/POST | List/save quiz results |
| `/api/terminal` | POST | Execute real network commands |

### Database Initialization & Seeding
`src/scripts/init-db.js` handles:
1. Creating the database if it doesn't exist
2. Creating `QUIZ`, `USERS`, and `QUIZ_RESULTS` tables
3. Seeding quiz questions (27+ questions across all tools)
4. Seeding default admin and user accounts

---

## 5. Interactive Simulations

### GUI Simulators
Each tool page includes a **GUI simulator** with:
- Configurable target host input
- Scenario selection dropdown (Success/Timeout/Packet Loss, etc.)
- Progressive output display using `async/await` with `setTimeout` for realistic delays
- Animated spinner during execution

### Multi-Scenario Diagnostic Lab
The simulation page (`simulation/page.js`) implements a **step-based investigation system**:
1. User selects a scenario (Connectivity, DNS, Security)
2. Each scenario has 3 sequential diagnostic steps
3. Steps execute progressively with simulated terminal output
4. Each log entry is color-coded by type: `cmd` (white), `info` (gray), `error` (red), `success` (green)
5. A final diagnosis is revealed upon completion

---

## 6. Real-Time Terminal Streaming

### Server-Side Command Execution
`src/app/api/terminal/route.js` uses Node.js `child_process.spawn()` to execute real network commands:
```javascript
const child = spawn(executable, args, { shell: true });
```

### ReadableStream for Real-Time Output
Output is streamed to the client using the **Web Streams API**:
```javascript
const stream = new ReadableStream({
  start(controller) {
    child.stdout.on('data', (data) => {
      controller.enqueue(encoder.encode(data.toString()));
    });
    child.on('close', () => controller.close());
  },
});
return new Response(stream, { headers: { 'Content-Type': 'text/plain' } });
```

### Client-Side Stream Consumption
The browser reads chunks using `ReadableStream.getReader()`:
```javascript
const reader = response.body.getReader();
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  addLine(decoder.decode(value, { stream: true }), 'stream');
}
```

### Security: Input Validation
- Only `ping`, `tracert`, `nslookup`, and `netstat` commands are allowed
- Target hostnames are validated against a strict regex: `/^[a-zA-Z0-9.-]+$/`
- No arbitrary shell command execution is possible

---

## 7. Internationalization (i18n)

### React Context-Based Language System
`src/context/LanguageContext.js` provides:
- `lang` — Current language ('en' or 'ar')
- `toggleLang()` — Switch between languages
- `t` — Translation object for the current language

### Translation Files
`src/lib/translations/en.js` and `ar.js` contain identical object structures with all strings:
```javascript
const en = {
  nav: { home: 'Home', ping: 'Ping', ... },
  ping: { title: 'Ping — Connectivity Tester', ... },
  ...
};
```

### RTL Support
When Arabic is selected:
- `document.documentElement.dir` is set to `'rtl'`
- CSS rules use `[dir="rtl"]` selectors for layout adjustments
- Terminal components maintain `direction: ltr` for command-line content

---

## 8. Responsive Design Techniques

### Mobile-First Breakpoint System
Styles are progressively enhanced across 6 breakpoints:

| Breakpoint | Target |
|---|---|
| `480px` | Small phones |
| `600px` | Large phones |
| `768px` | Tablets |
| `900px` | Small laptops |
| `1024px` | Laptops (grid collapse) |
| `1100px` | Desktop (nav collapse) |

### Modern CSS Functions
- **`clamp()`** — Fluid typography: `font-size: clamp(2rem, 5vw, 3.5rem)`
- **`min()`** — Safe grid columns: `grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr))`
- **`calc()`** — Dynamic heights: `min-height: calc(100vh - 80px)`

### Sticky Navigation with Full-Screen Mobile Menu
- Desktop: Sticky top bar with dropdown Tool menu
- Mobile (<1100px): Full-screen overlay with animated link entry
- Animated hamburger → X transition

---

## 9. Component Architecture

### Reusable Quiz Widget
`QuizWidget` is used on every page with a `tool` prop to filter questions:
```jsx
<QuizWidget tool="ping" />       // Shows only ping quiz questions
<QuizWidget tool="general" />    // Shows general knowledge questions
```
Features: question navigation, answer selection, instant feedback, score calculation, and API submission.

### Terminal Simulator Component
`TerminalSimulator` is a self-contained interactive terminal:
- Command history navigation (Arrow Up/Down)
- Stream-aware output (appends to last line for chunked data)
- Built-in `clear` and `help` commands
- Customizable via `onExecute` callback prop

### Navigation Component
Handles:
- Role-based link visibility (admin link hidden for non-admins)
- Active route highlighting
- Responsive collapse to mobile menu
- Theme and language toggle buttons
- Logout with cookie clearing

---

## 10. State Management

### React Context API
Two global contexts wrap the entire application:
- **ThemeContext** — Manages dark/light theme with `localStorage` persistence
- **LanguageContext** — Manages EN/AR language with `localStorage` persistence

### Local Component State
Each page manages its own simulation state using `useState`:
```javascript
const [target, setTarget] = useState('google.com');
const [simType, setSimType] = useState('success');
const [output, setOutput] = useState('');
const [isSimulating, setIsSimulating] = useState(false);
```

### Cookie-Based Auth State
User authentication state is read from cookies both in middleware (server-side) and in components (client-side):
```javascript
const role = document.cookie.split('; ')
  .find(row => row.startsWith('auth_role='))?.split('=')[1];
```
