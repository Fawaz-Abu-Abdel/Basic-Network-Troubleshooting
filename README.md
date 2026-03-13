# Network Troubleshooting Tools

An interactive, educational web application for learning and practicing basic network troubleshooting using tools such as **Ping**, **Traceroute**, **NSLookup**, and **Netstat**.

Built with **Next.js 16**, **React 19**, and **MySQL**.

---

## Features

### Visitor (User)
- **Home Page** — Overview of troubleshooting tools, visual process diagram, quick links, and an introductory quiz.
- **Ping Page** — ICMP connectivity testing with a GUI simulator and a real terminal emulator.
- **Traceroute Page** — Packet path tracing with interactive simulations (normal, congested, failure).
- **NSLookup Page** — DNS record querying with A Record, MX Record, and NXDOMAIN scenarios.
- **Netstat Page** — Network connection viewing with active, listening, and suspicious activity simulations.
- **Best Practices** — Network maintenance tips, security hardening, and a troubleshooting workflow.
- **TCP/IP Stack** — Four-layer model explained with interactive visual diagram.
- **Diagnostic Lab** — Multi-scenario simulations: Connectivity, DNS Hijacking, and Security Breach.
- **Interactive Quizzes** — Quiz at the end of every page with instant feedback and score tracking.
- **Results Page** — View personal quiz scores and performance history.

### Administrator
- **Quiz Management** — Full CRUD (Create, Read, Update, Delete) for quiz questions stored in MySQL.
- **User Management** — Add, edit, and delete users with role assignment (admin/user).
- **Results Dashboard** — View all users' quiz scores grouped by user with progress bars.

### Design
- **Dark/Light Theme** toggle with CSS custom properties.
- **Bilingual** — English and Arabic with full RTL support.
- **Responsive** — Mobile-first design with breakpoints at 480px, 600px, 768px, 900px, 1024px, and 1100px.
- **Glassmorphism** — Frosted glass panels with backdrop blur throughout.
- **Micro-animations** — Hover effects, card lifts, icon rotations, shimmer effects, and page fade-ins.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| **Next.js 16** | Full-stack React framework (App Router, API Routes, SSR) |
| **React 19** | UI component library |
| **MySQL** | Relational database for quizzes, users, and results |
| **CSS Modules** | Scoped, component-level styling |
| **Lucide React** | Icon library |
| **Google Fonts (Outfit)** | Typography |
| **Node.js `child_process`** | Real terminal command execution for network tools |

---

## Project Structure

```
src/
├── app/
│   ├── page.js                    # Home page
│   ├── page.module.css            # Shared + home styles
│   ├── globals.css                # Design system & CSS variables
│   ├── layout.js                  # Root layout with providers
│   ├── login/page.js              # Login page
│   ├── ping/page.js               # Ping tool page
│   ├── traceroute/page.js         # Traceroute tool page
│   ├── nslookup/page.js           # NSLookup tool page
│   ├── netstat/page.js            # Netstat tool page
│   ├── best-practices/page.js     # Best practices page
│   ├── tcp-ip/page.js             # TCP/IP stack page
│   ├── simulation/page.js         # Diagnostic lab page
│   ├── results/page.js            # User results page
│   ├── admin/
│   │   ├── page.js                # Admin dashboard (Quizzes, Users, Results tabs)
│   │   └── page.module.css        # Admin styles
│   └── api/
│       ├── quizzes/route.js       # GET all / POST new quiz
│       ├── quizzes/[id]/route.js  # PUT / DELETE quiz by ID
│       ├── users/route.js         # GET all / POST new user
│       ├── users/[id]/route.js    # PUT / DELETE user by ID
│       ├── results/route.js       # GET / POST quiz results
│       └── terminal/route.js      # Real-time terminal command streaming
├── components/
│   ├── Navigation.js              # Responsive navbar with dropdown
│   ├── Navigation.module.css      # Navigation styles
│   ├── QuizWidget.js              # Reusable quiz component
│   ├── QuizWidget.module.css      # Quiz styles
│   ├── TerminalSimulator.js       # Interactive terminal emulator
│   └── TerminalSimulator.module.css
├── context/
│   ├── LanguageContext.js         # EN/AR language provider
│   └── ThemeContext.js            # Dark/Light theme provider
├── lib/
│   ├── db.js                      # MySQL connection pool
│   └── translations/
│       ├── en.js                  # English translations
│       └── ar.js                  # Arabic translations
├── middleware.js                   # Route protection (auth + role checks)
└── scripts/
    └── init-db.js                 # Database initialization + seed data
```

---

## Database Schema

### QUIZ Table
| Column | Type | Description |
|---|---|---|
| `question_id` | INT (PK, AUTO_INCREMENT) | Unique question identifier |
| `question_text` | TEXT | The question content |
| `answer_option_1` | VARCHAR(255) | First answer choice |
| `answer_option_2` | VARCHAR(255) | Second answer choice |
| `answer_option_3` | VARCHAR(255) | Third answer choice |
| `answer_option_4` | VARCHAR(255) | Fourth answer choice |
| `correct_answer` | VARCHAR(255) | The correct answer text |
| `tool` | VARCHAR(50) | Related tool category |

### USERS Table
| Column | Type | Description |
|---|---|---|
| `user_id` | INT (PK, AUTO_INCREMENT) | Unique user identifier |
| `username` | VARCHAR(255) UNIQUE | Login username |
| `password` | VARCHAR(255) | Login password |
| `role` | VARCHAR(50) | `admin` or `user` |
| `created_at` | TIMESTAMP | Account creation date |

### QUIZ_RESULTS Table
| Column | Type | Description |
|---|---|---|
| `result_id` | INT (PK, AUTO_INCREMENT) | Unique result identifier |
| `username` | VARCHAR(255) | User who took the quiz |
| `tool` | VARCHAR(50) | Tool category of the quiz |
| `score` | INT | Number of correct answers |
| `total` | INT | Total number of questions |
| `percentage` | FLOAT | Calculated score percentage |
| `completed_at` | TIMESTAMP | Completion timestamp |

---

## Setup & Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure MySQL** — Create a `.env` file:
   ```env
   DB_HOST=127.0.0.1
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=network_troubleshooting_db
   ```

3. **Initialize the database:**
   ```bash
   node src/scripts/init-db.js
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open** [http://localhost:3000](http://localhost:3000)

### Default Credentials
| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| User | `user` | `user123` |

---

## 📖 Techniques Documentation

For detailed descriptions of all development techniques, patterns, and design strategies used in this project, see [README_TECHNIQUES.md](./README_TECHNIQUES.md).
