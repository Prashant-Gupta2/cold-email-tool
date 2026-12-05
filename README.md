[README (1).md](https://github.com/user-attachments/files/35914456/README.1.md)
# StartupConnect

StartupConnect is a cold-email outreach tool that helps job seekers discover relevant Indian startup founders, generate personalized emails, and track their outreach.

## Features

- User registration and login using JWT
- PDF resume upload and skill extraction
- Candidate profile management
- Startup and founder discovery
- Founder ranking using TF-IDF and cosine similarity
- Personalized cold email generation and editing
- Test email sending using Nodemailer
- Outreach history and status tracking

## Tech Stack

- Frontend: React.js, Tailwind CSS, Axios
- Backend: Node.js, Express.js, MongoDB, Mongoose
- ML Service: Python, FastAPI, Scikit-learn
- Authentication: JWT, bcryptjs
- Email: Nodemailer

## Project Structure

```text
startup-connect/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── ml-service/
└── frontend/
```

## Setup

### 1. Backend

```bash
cd backend
npm install
```

Create a `.env` file inside `backend`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
ML_SERVICE_URL=http://127.0.0.1:8000
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_google_app_password
TEST_EMAIL=your_email@gmail.com
DEMO_OWNER_EMAIL=your_registered_email@gmail.com
```

Seed the startup database and start the backend:

```bash
npm run seed
npm run dev
```

### 2. Python ML Service

Open a separate terminal from the project root (Windows PowerShell):

```powershell
cd backend/ml-service
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn main:app --port 8000
```

### 3. Frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside `frontend`:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## How It Works

1. Register or log in and complete your profile.
2. Upload a resume or manually enter your skills and education.
3. Discover founders ranked using TF-IDF, cosine similarity and rule-based matching.
4. Generate a personalized email, review it and edit the draft.
5. Send a test email and track its status in the outreach dashboard.

## Notes

- Email generation uses fact-based templates, not a generative AI model.
- Test emails are restricted to the configured test address and demo owner. No real founders are contacted by the application during the assignment.
- The startup dataset uses public company information. Match scores indicate relevance, not hiring probability.
- Never commit `.env` files, passwords or other secrets to GitHub.

Built as a full-stack internship assignment for Proofr.
