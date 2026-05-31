@echo off
TITLE MenuVerse Launcher
echo 🚀 Starting MenuVerse AI...

:: Check if node_modules exists
if not exist "node_modules\" (
    echo 📦 node_modules not found. Installing dependencies...
    call npm install
)

:: Run the dev server
echo 🌐 App starting on http://localhost:3000
npm run dev
pause
