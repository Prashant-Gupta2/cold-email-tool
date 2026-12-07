
# StartupConnect – Intelligent Cold Email Outreach Tool

StartupConnect is a full-stack cold email outreach tool that helps job seekers discover relevant Indian startup founders, calculate profile matching scores, generate personalized emails, and track their outreach.

## Live Demo

- Live Application: https://cold-email-tool-sigma.vercel.app
- GitHub: https://github.com/Prashant-Gupta2/cold-email-tool

## Features

- User registration and login using JWT
- PDF resume upload and skill extraction
- Candidate profile management
- Real startup and founder data
- Founder ranking using TF-IDF and cosine similarity
- Dynamic weighted matching algorithm
- Human-readable matching reasons
- Personalized cold email generation and editing
- Test email delivery using Brevo Email API
- Outreach history and status tracking
- Responsive user interface

## Tech Stack

### Frontend
- React.js
- Tailwind CSS
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### Machine Learning Service
- Python
- FastAPI
- Scikit-learn
- TF-IDF Vectorization
- Cosine Similarity

### Authentication and Email
- JWT
- bcryptjs
- Brevo Email API

### Deployment
- Vercel
- Render

## Matching Algorithm

The application uses a hybrid content-based recommendation system that combines text similarity with rule-based weighted scoring.

| Matching Criteria | Base Weight |
|---|---:|
| TF-IDF and Cosine Similarity | 50% |
| Technical Skills | 20% |
| Common Education | 10% |
| Preferred Job Role | 15% |
| Common Interests | 5% |

The algorithm performs the following operations:

1. Converts candidate and founder profiles into text documents.
2. Uses TF-IDF to convert text into numerical vectors.
3. Calculates textual relevance using cosine similarity.
4. Identifies common skills, education, roles and interests.
5. Calculates a dynamically normalized weighted score.
6. Converts the final score into a percentage between 0 and 100.
7. Generates matching reasons and ranks founders in descending order.

When certain profile information is unavailable, the corresponding scoring component is excluded and the remaining weights are normalized.

The system does not require a supervised machine learning model.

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

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/Prashant-Gupta2/cold-email-tool.git
cd cold-email-tool
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
ML_SERVICE_URL=http://127.0.0.1:8000
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
TEST_EMAIL=your_test_email
DEMO_OWNER_EMAIL=your_registered_email
```

Seed the startup database:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

### 3. Python ML Service Setup

Open a separate terminal from the project root:

```powershell
cd backend/ml-service
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn main:app --port 8000
```

FastAPI documentation:

http://127.0.0.1:8000/docs

### 4. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## How It Works

1. Register or log in to the application.
2. Upload a PDF resume or manually complete your profile.
3. Discover relevant startup founders.
4. View matching percentages and matching reasons.
5. Generate and customize a personalized cold email.
6. Send a test email using the Brevo Email API.
7. Track email status in the outreach dashboard.

## Security and Responsible Outreach

- Authentication is implemented using JWT.
- Passwords are hashed using bcryptjs.
- Test email delivery is restricted to the configured test address and demo owner.
- No real founders are contacted during the assignment.
- API keys and credentials are managed using environment variables.
- Never commit `.env` files or sensitive credentials to GitHub.

## Limitations

- Email generation uses fact-based templates rather than a generative AI model.
- Startup and founder data is collected from public company information.
- Relevant roles and interests are matching keywords, not verified job openings or personal founder interests.
- TF-IDF primarily measures lexical similarity rather than semantic meaning.
- Match scores represent profile relevance, not the probability of getting hired.

## Future Improvements

- Semantic matching using sentence embeddings
- Automated startup data synchronization
- Integration with verified job listings
- Feedback-based recommendation improvements
- Advanced outreach analytics

## Author

Prashant Kumar

Built as a full-stack internship assignment for Proofr.
