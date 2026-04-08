📅 Seasonal Wall Calendar App

A modern, interactive wall-style calendar built using React + Vite + Tailwind CSS.
Includes features like date range selection, notes saving, Indian holidays, and seasonal animations (snow, blossoms, etc.).

✨ Features
📆 Monthly calendar view
🖱️ Click & drag date range selection
📝 Notes for each month (auto-saved in browser)
💾 Export notes as JSON (offline backup)

🇮🇳 Indian holidays highlighted
❄️ Seasonal animations (winter snow, spring blossoms, etc.)
🎨 Realistic wall background UI

🛠️ Tech Stack
React (Vite)
Tailwind CSS
JavaScript (ES6)
LocalStorage API
📦 How to Run Locally

Follow these steps carefully:

1️⃣ Download the Project
Click Code → Download ZIP on GitHub
Extract the ZIP file to your system

2️⃣ Open in VS Code
Open the extracted folder in VS Code
Open terminal (Ctrl + ~)

3️⃣ Install Dependencies
Run:
npm install

4️⃣ Install Required Packages
npm install lucide-react

5️⃣ Setup Tailwind CSS

Run:
npm install -D tailwindcss@3.4.1 postcss autoprefixer
npx tailwindcss init -p

6️⃣ Configure Tailwind
👉 Open tailwind.config.js and replace with:
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
<img width="685" height="332" alt="image" src="https://github.com/user-attachments/assets/a2ed9456-8601-41a8-96eb-7ee9bbde9ddd" />

👉 Open src/index.css and add:
@tailwind base;
@tailwind components;
@tailwind utilities;

7️⃣ Run the Project
npm run dev

8️⃣ Open in Browser
Go to:
http://localhost:5173

📁 Project Structure
calendar-app/
│── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── index.css
│
│── public/
│── package.json
│── tailwind.config.js


⚠️ Common Issues & Fixes

❌ Tailwind not working

✔ Restart server after setup:

npm run dev

❌ Icons not showing

✔ Install:

npm install lucide-react

❌ App not starting

✔ Make sure Node.js is installed:

Recommended version: 18+

🚀 Future Improvements
Add event system (like Google Calendar)
Dark mode support

👨‍💻 Author

Yash Kumar Choudhary

📜 License

This project is open-source and free to use.
