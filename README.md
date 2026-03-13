# Network Troubleshooting Educational Platform

A modern, interactive web application designed to teach and simulate fundamental network troubleshooting tools (Ping, Traceroute, NSLookup, and Netstat). Built with a premium "Luxury UI" aesthetic and full multilingual support.

## 🚀 Features

- **Interactive Simulations**: Real-time simulation of network tool outputs (Ping, Traceroute, DNS lookup, and Port scanning).
- **Interactive Quizzes**: Test your knowledge after learning each tool.
- **Admin Dashboard**: Manage quiz questions, users, and view students' performance results.
- **User Results**: Track personal quiz history and success rates.
- **Premium UI/UX**: Dark and Light mode support with a sleek, responsive design.
- **Multilingual**: Fully translated in **English** and **Arabic** (with proper RTL support).

## 🛠️ Tech Stack

- **Framework**: Next.js (App Router)
- **Styling**: Vanilla CSS Modules (Theme-aware)
- **Database**: MySQL (via XAMPP)
- **Icons**: Lucide React
- **Authentication**: Role-based (Admin/User) via middleware/cookies.

## 📋 Requirements

- [Node.js](https://nodejs.org/) (v18 or higher)
- [XAMPP](https://www.apachefriends.org/index.html) or any MySQL server.

## ⚙️ Setup & Installation

1. **Clone the repository**:
   ```bash
   cd network-troubleshooting
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory (or update the existing one):
   ```env
   DB_HOST=127.0.0.1
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=network_troubleshooting_db
   ```

4. **Initialize the Database**:
   Ensure MySQL is running in XAMPP, then run:
   ```bash
   node src/scripts/init-db.js
   ```
   *This will create the database, tables, and seed initial data.*

5. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 👤 Credentials

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` |
| **User** | `user` | `user123` |

## 📁 Project Structure

- `/src/app`: Application pages and API routes.
- `/src/components`: Reusable UI components (QuizWidget, Navigation, etc.).
- `/src/context`: Theme and Language contexts.
- `/src/lib`: Database configuration and translation files.
- `/src/scripts`: Database initialization and seeding scripts.
