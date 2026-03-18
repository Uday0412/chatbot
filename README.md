# Gemini Flash Chatbot - Full Stack

A premium, ChatGPT-style AI chatbot built with **FastAPI**, **React (Vite)**, and **Google Gemini 3 Flash**.

### **Developer: Uday Kushwaha**

---

## 🚀 Features
- **Smooth Streaming:** Character-by-character "typing" effect.
- **SQLite Persistence:** Every chat and message is saved locally.
- **Professional UI/UX:** Built with Tailwind CSS, Framer Motion, and Lucide Icons.
- **Markdown & Syntax Highlighting:** Support for code blocks, tables, and formatted text.
- **Session Management:** Rename, Delete, and persistence across refreshes.
- **Secure & Responsive:** Modern dark theme with mobile-friendly sidebar.

---

## 🛠️ Prerequisites
- **Python 3.10+**
- **Node.js (LTS)** & **Bun** (Preferred) or **NPM/Yarn**
- **Google Gemini API Key** (Get it from [Google AI Studio](https://aistudio.google.com/))

---

## ⚙️ Setup & Installation

### 1. Clone the Repository
```bash
git clone <your-repo-link>
cd fastapigemini
```

### 2. Backend Setup (FastAPI)
```bash
cd fastapi
# Create virtual environment (Optional but Recommended)
python -m venv venv

# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

# Install dependencies
pip install fastapi uvicorn sqlalchemy google-generativeai python-dotenv
```

### 3. Frontend Setup (React/Vite)
```bash
cd ../frontend
# Using Bun (Recommended)
bun install
# OR using NPM
npm install
```

### 4. Configuration
Create a `.env` file in the `fastapi/` folder:
```env
GOOGLE_API_KEY=your_api_key_here
```

---

## 🏃 Running the Application

### **Windows**
1. **Start Backend:**
   ```bash
   cd fastapi
   python main.py
   ```
2. **Start Frontend:** (In a new terminal)
   ```bash
   cd frontend
   bun run dev  # or npm run dev
   ```

### **Linux / macOS**
1. **Start Backend:**
   ```bash
   cd fastapi
   python3 main.py
   ```
2. **Start Frontend:** (In a new terminal)
   ```bash
   cd frontend
   bun run dev  # or npm run dev
   ```

---

## 📱 Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Framer Motion, Lucide-React.
- **Backend:** FastAPI, Python, SQLAlchemy, SQLite, Google Generative AI.
- **Deployment:** Ready for deployment to Azure/AWS/Vercel.

---

**Developed with ❤️ by Uday Kushwaha**
