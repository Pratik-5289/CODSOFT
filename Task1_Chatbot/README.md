# Octo-ai · Intelligent Rule-Based Chat Assistant

Octo-ai is a complete web application chatbot project. It features a premium, responsive React user interface (inspired by modern developer platforms) and a lightweight Python Flask backend that runs a rule-based NLP (Natural Language Processing) query matching engine.

---

## 📂 Project Directory Structure

The project has been arranged into a clean, separated structure suitable for deployment and Git submission:

```text
octo-ai/
├── backend/               # Python Flask NLP Backend Server
│   ├── app.py             # Main entry point (CORS, server setup, error handling)
│   ├── chatbot.py         # Predefined conversation rules & NLP text-cleansing
│   ├── requirements.txt   # Python dependency packages (Flask, Flask-CORS)
│   └── README.md          # Backend-specific startup guide
│
├── frontend/              # Vite + React + TanStack Start Frontend App
│   ├── src/               # Application source code
│   │   ├── components/    # Reusable React components (Navbar, ChatbotPreview, etc.)
│   │   ├── routes/        # App routing definitions
│   │   └── ...            
│   ├── package.json       # Node package manager configurations & scripts
│   ├── tsconfig.json      # TypeScript compiler configuration
│   ├── vite.config.ts     # Vite bundler rules & plugins
│   └── ...
│
├── .gitignore             # Root-level configuration to ignore dev cache & node_modules
└── README.md              # Main project description & setup guide (this file)
```

---

## ⚡ Quick Start Guide

To run this project locally, ensure you have **Python 3.8+** and **Node.js 20.19+** (or **Bun**) installed on your PC.

### 1. Launch the Backend Server
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the Flask server:
   ```bash
   python app.py
   ```
   *The backend will boot up and run on `http://127.0.0.1:5000`.*

### 2. Launch the Frontend Application
1. Open a new terminal window and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   # or if you use Bun
   bun install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   # or
   bun run dev
   ```
   *The frontend will boot up and run on `http://localhost:8080/`. Open this URL in your web browser, scroll down to the **Live Preview** section, and enjoy the interactive chatbot experience!*

---

## 💬 Predefined Chatbot Rules

The backend processes queries (case-insensitively and removing double-spaces) matching them to these predefined responses:
1. **Greetings** (`"hello"`, `"hi"`, `"hey"`) ➔ `"Hello! How can I help you today?"`
2. **Well-being inquiries** (`"how are you"`) ➔ `"I'm doing well. Thank you for asking!"`
3. **Bot Identity** (`"what is your name"`) ➔ `"I am a rule-based chatbot."`
4. **Academic queries** (`"college"`, `"exam"`, `"assignment"`) ➔ `"Please contact your faculty or check the college portal."`
5. **Farewell** (`"bye"`, `"goodbye"`) ➔ `"Goodbye! Have a great day."`
6. **Fallback** (No match found) ➔ `"Sorry, I don't understand that question."`
