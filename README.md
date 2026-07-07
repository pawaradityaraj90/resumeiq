# 🚀 ResumeIQ - AI Resume & Career Assistant

> Made with ❤️ by **Aditya Shivaji Pawar** © 2026

A comprehensive AI-powered resume and career assistant built with React, Tailwind CSS, and Google Gemini AI. Build resumes, check ATS scores, generate cover letters, prepare for interviews, and get personalized career guidance — all in one place.

---

## ✨ Features

### 🔐 1. Authentication
- User Signup & Login
- Forgot Password
- User Profile Management
- Secure Logout

### 📄 2. AI Resume Builder
- Create resumes from scratch
- Edit existing resumes
- 4 Professional templates (Classic, Modern, Minimal, Creative)
- Live preview
- Download as PDF
- Save multiple resumes
- Version history

### 📤 3. Resume Upload & AI Parsing
- Drag & Drop PDF/DOCX upload
- Auto extract: Name, Email, Phone, Skills, Education, Experience, Projects, Certifications

### 🤖 4. AI Resume Analysis
- Professional summary generation
- Strengths & weaknesses
- Missing sections
- Content quality, grammar & writing style analysis
- Action verb suggestions

### 📊 5. ATS Checker
- Overall ATS compatibility score
- Formatting, keyword, readability & section scores
- Detailed report
- Download PDF report

### 🔍 6. Job Description Matching
- Keyword extraction
- Match percentage
- Missing keywords
- One-click resume optimization

### ✨ 7. AI Resume Improvement
- Improve summary, experience, projects, skills
- Rewrite weak bullets
- Achievement-based bullets

### 📨 8. Cover Letter Generator
- Company & job-specific
- Editable preview
- PDF download

### 🎯 9. Career Recommendations
- Best job roles with fit scores
- Salary ranges
- Recommended industries
- Career tips

### 📈 10. Skill Gap Analysis
- Missing technical & soft skills
- Missing certifications & tools
- Priority skills to learn
- Downloadable report

### 🗺️ 11. Personalized Learning Roadmap
- Week-by-week plan
- Recommended technologies
- Practice projects
- Estimated completion time

### 💬 12. AI Interview Preparation
- HR, Technical, Resume-based & Job-based questions
- Suggested answers
- Difficulty levels

### 📚 13. Analysis History
- View all past analyses, reports & letters
- Delete individual items or clear categories

### 📥 14. Export & Reports
- Download ATS Report as PDF
- Download Resume as PDF
- Download Cover Letter as PDF
- Download Skill Gap Report

### 📊 15. Dashboard
- Total Resumes count
- Latest ATS Score
- Resume Improvement Progress
- Recent Analyses
- Recommended Jobs
- Quick Actions

### 🌟 Bonus Features
- 🌙 Dark/Light Mode
- 📱 Fully Responsive Design
- 🎨 Drag & Drop PDF Upload
- 🤖 AI Chat Assistant ("Ask about your resume")
- 📂 Resume Version History
- ⚖️ Resume Comparison (compare two resumes for the same job)
- ⚡ One-click "Optimize Resume for This Job"

---

## 🛠️ Tech Stack

- **Frontend:** React 19, React Router v7
- **Styling:** Tailwind CSS v4
- **AI:** Google Gemini 2.0 Flash
- **PDF:** html2pdf.js, pdfjs-dist
- **Document Parsing:** mammoth (DOCX)
- **Icons:** Lucide React
- **Notifications:** react-hot-toast
- **Build Tool:** Vite

---

## 📦 Installation

### Prerequisites
- Node.js 18+ installed
- Free Google Gemini API key

### Steps

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd resumeiq

# 2. Install dependencies
npm install

# 3. Create .env file in root folder
# Add your Gemini API key:
VITE_GEMINI_API_KEY=your_key_here

# 4. Run dev server
npm run dev

# 5. Open in browser
# http://localhost:5173
```

### Build for Production

```bash
npm run build
npm run preview
```

---

## 🔑 Get Free Gemini API Key

1. Visit: https://aistudio.google.com/apikey
2. Sign in with Google
3. Click "Create API Key"
4. Copy the key
5. Add to your `.env` file:

```env
VITE_GEMINI_API_KEY=AIzaSyD...your_key_here
```

⚠️ **Never share or commit your API key publicly!**

---

## 📁 Project Structure

```
resumeiq/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── PageHeader.jsx
│   │   │   └── ResumeSelector.jsx
│   │   ├── Footer.jsx
│   │   ├── Layout.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── Sidebar.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   ├── pages/
│   │   ├── Auth.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ResumeBuilder.jsx
│   │   ├── UploadResume.jsx
│   │   ├── AIAnalysis.jsx
│   │   ├── ATSChecker.jsx
│   │   ├── JobMatch.jsx
│   │   ├── ImproveResume.jsx
│   │   ├── CoverLetter.jsx
│   │   ├── CareerSuggestions.jsx
│   │   ├── SkillGap.jsx
│   │   ├── LearningRoadmap.jsx
│   │   ├── InterviewPrep.jsx
│   │   ├── CompareResumes.jsx
│   │   ├── AIChat.jsx
│   │   ├── History.jsx
│   │   ├── Profile.jsx
│   │   └── NotFound.jsx
│   ├── utils/
│   │   ├── geminiAI.js
│   │   ├── pdfParser.js
│   │   ├── pdfExport.js
│   │   └── storage.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

---

## 🎨 Screenshots

- 🏠 Beautiful Dashboard
- 📝 Resume Builder with Live Preview
- 📊 ATS Score with Visual Charts
- 🤖 AI Chat Assistant
- 🌙 Dark Mode Support

---

## 🚀 Deployment

Deploy to **Vercel** (free):

1. Push code to GitHub
2. Go to https://vercel.com
3. Import your GitHub repo
4. Add environment variable: `VITE_GEMINI_API_KEY`
5. Click Deploy ✅

---

## 📜 License

© 2026 **Aditya Shivaji Pawar**. All Rights Reserved.

This project is proprietary software. Unauthorized copying, distribution, modification, or use of this software, in whole or in part, is strictly prohibited without prior written permission from the author.

---

## 👨‍💻 Author

**Aditya Shivaji Pawar**

- 📧 Email: pawaradityaraj90@gmail.com
- 💼 Project: ResumeIQ
- 📅 Year: 2026

---

## 🙏 Acknowledgments

- Google Gemini AI for powering all AI features
- React & Tailwind CSS communities
- All open-source contributors

---

<div align="center">

### Made with ❤️ and AI by **Aditya Shivaji Pawar**

**© 2026 ResumeIQ — All Rights Reserved**

</div>