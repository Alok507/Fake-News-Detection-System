# Veritas — Fake News Detection System

A full-stack web application that detects whether a piece of news (pasted text or a URL)
is likely **Fake** or **Real**, using an NLP classifier (TF‑IDF + Logistic Regression),
with a Node/Express REST API, a MongoDB database, and a React + Tailwind SaaS-style dashboard.

> Built to be resume-ready for final-year MCA / engineering projects — clean MVC backend,
> a separate Python ML microservice (so the model can be swapped/retrained independently),
> JWT auth, history tracking, and an admin panel.

---

## 1. Architecture

```
                 ┌───────────────────────┐
                 │   React + Tailwind    │   (frontend/, port 5173)
                 │  Login / Dashboard /  │
                 │  Analyzer / Admin UI  │
                 └───────────┬───────────┘
                             │ REST (JWT bearer)
                 ┌───────────▼───────────┐
                 │   Node.js + Express   │   (backend/, port 5000)
                 │  MVC: routes/         │
                 │  controllers/models/  │
                 │  Auth, History, Admin │
                 └───────────┬───────────┘
                   │ Mongo   │ REST (internal call)
        ┌──────────▼──┐   ┌──▼─────────────────────┐
        │   MongoDB   │   │  FastAPI ML service     │  (ml-service/, port 8000)
        │  users,     │   │  TF-IDF + LogisticReg   │
        │  history    │   │  /predict endpoint      │
        └─────────────┘   └─────────────────────────┘
```

The Node backend never touches the ML model directly — it forwards text to the
Python microservice over HTTP. This keeps concerns cleanly separated and lets you
retrain / swap the model (e.g. for a BERT-based one) without touching the API layer.

---

## 2. Folder structure

```
fake-news-detector/
├── backend/                     # Node.js + Express REST API (MVC)
│   ├── src/
│   │   ├── config/db.js         # MongoDB connection
│   │   ├── controllers/         # authController, analyzeController, historyController
│   │   ├── middleware/          # authMiddleware (JWT), errorMiddleware
│   │   ├── models/               # User.js, History.js (Mongoose schemas)
│   │   ├── routes/               # authRoutes, analyzeRoutes, historyRoutes
│   │   ├── utils/generateToken.js
│   │   ├── app.js               # Express app + route wiring
│   │   └── server.js            # Entry point
│   ├── package.json
│   └── .env.example
│
├── ml-service/                   # Python FastAPI microservice
│   ├── dataset/
│   │   ├── generate_dataset.py       # builds a demo sample_data.csv (no download needed)
│   │   ├── prepare_kaggle_dataset.py # converts the real Kaggle dataset into the same format
│   │   └── sample_data.csv           # generated at setup time
│   ├── model/                    # vectorizer.pkl, model.pkl, metrics.json (generated)
│   ├── train_model.py            # trains & saves TF-IDF + LogisticRegression
│   ├── app.py                    # FastAPI app exposing POST /predict
│   └── requirements.txt
│
├── frontend/                     # React (Vite) + Tailwind CSS
│   ├── src/
│   │   ├── api/axios.js          # axios instance with JWT interceptor
│   │   ├── context/AuthContext.jsx
│   │   ├── components/           # Navbar, ProtectedRoute, ConfidenceGauge,
│   │   │                         # ScanLoader, HighlightedText
│   │   ├── pages/                # Home, Login, Register, Dashboard, Admin
│   │   ├── App.jsx, main.jsx, index.css
│   ├── tailwind.config.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## 3. Database schema (MongoDB / Mongoose)

**users**

| field      | type     | notes                          |
|------------|----------|---------------------------------|
| name       | String   | required                        |
| email      | String   | required, unique, lowercase     |
| password   | String   | required, bcrypt-hashed, hidden |
| role       | String   | `user` \| `admin`, default user |
| createdAt / updatedAt | Date | auto (timestamps)     |

**history**

| field           | type      | notes                                |
|-----------------|-----------|---------------------------------------|
| user            | ObjectId  | ref → User, required, indexed         |
| inputType       | String    | `text` \| `url`                       |
| inputContent    | String    | analyzed text (truncated to 2000 chars) |
| sourceUrl       | String    | original URL if inputType = url       |
| prediction      | String    | `FAKE` \| `REAL`                      |
| confidence      | Number    | 0–100                                 |
| suspiciousWords | [String]  | sensational words found in the text   |
| topKeywords     | [String]  | words that most influenced the model  |
| createdAt / updatedAt | Date | auto (timestamps)               |

If you prefer MySQL, the equivalent relational schema is:

```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user','admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  input_type ENUM('text','url') NOT NULL,
  input_content TEXT NOT NULL,
  source_url VARCHAR(500),
  prediction ENUM('FAKE','REAL') NOT NULL,
  confidence DECIMAL(5,2) NOT NULL,
  suspicious_words JSON,
  top_keywords JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## 4. REST API reference

All endpoints are prefixed with `/api`.

| Method | Endpoint                | Auth        | Description                          |
|--------|--------------------------|-------------|----------------------------------------|
| POST   | `/auth/register`         | Public      | Create an account, returns JWT         |
| POST   | `/auth/login`             | Public      | Log in, returns JWT                    |
| GET    | `/auth/profile`           | Bearer JWT  | Get current user profile               |
| POST   | `/analyze`                | Bearer JWT  | Analyze `{ text }` or `{ url }`        |
| GET    | `/history?page=&limit=`   | Bearer JWT  | Paginated search history               |
| DELETE | `/history/:id`            | Bearer JWT  | Delete one history entry               |
| GET    | `/history/admin/stats`    | Admin only  | System-wide usage stats                |

`POST /analyze` response:
```json
{
  "success": true,
  "data": {
    "id": "665f1...",
    "prediction": "FAKE",
    "confidence": 94.02,
    "suspiciousWords": ["shocking", "secret"],
    "topKeywords": ["sheeple", "wake", "secret"],
    "createdAt": "2026-07-10T10:00:00.000Z"
  }
}
```

---

## 5. Machine learning notes

- **Technique**: TF-IDF vectorization (unigrams + bigrams, 5000 features) feeding a
  Logistic Regression classifier — fast to train, easy to explain (good for a viva/defense),
  and a strong baseline for text classification.
- **Explainability**: for every prediction, the service multiplies each present word's
  TF-IDF weight by its learned coefficient to surface the words that most influenced
  that specific prediction (`top_keywords`), plus a curated sensational-word list
  (`suspicious_words`) that the frontend highlights inline.
- **Demo dataset**: `dataset/generate_dataset.py` creates a template-based dataset so the
  whole project runs immediately without any external downloads. It trains to ~100%
  accuracy on itself because it's formulaic — good for demonstrating the working pipeline,
  **not** a substitute for a real dataset in your final submission.
- **Swap in the real dataset** (recommended before submitting/presenting):
  1. Download the Kaggle **"Fake and Real News Dataset"**:
     https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset
  2. Place `Fake.csv` and `True.csv` inside `ml-service/dataset/`.
  3. Run `python prepare_kaggle_dataset.py` (inside `dataset/`) to merge them into `sample_data.csv`.
  4. Re-run `python train_model.py` (inside `ml-service/`) to retrain on the real data.
- **Upgrading to BERT**: swap `TfidfVectorizer` + `LogisticRegression` in `train_model.py`
  for a `sentence-transformers` embedding + classifier head, or fine-tune
  `bert-base-uncased` with HuggingFace `transformers`. The FastAPI `/predict` contract
  (`{text} -> {prediction, confidence, ...}`) doesn't need to change.

---

## 6. Local setup — step by step

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB running locally (or a free MongoDB Atlas cluster)

### Step 1 — ML microservice
```bash
cd ml-service
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

python dataset/generate_dataset.py   # creates the demo dataset
python train_model.py                # trains & saves model/vectorizer.pkl + model.pkl

uvicorn app:app --reload --port 8000
```
Verify it's up: `curl http://localhost:8000/health`

### Step 2 — Backend API
```bash
cd backend
cp .env.example .env      # edit MONGO_URI / JWT_SECRET if needed
npm install
npm run dev                # nodemon, http://localhost:5000
```
Verify it's up: `curl http://localhost:5000/api/health`

### Step 3 — Frontend
```bash
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                # http://localhost:5173
```

### Step 4 — Use it
1. Open http://localhost:5173, click **Get started**, register an account.
2. Paste a news article (text or URL) on the Home page and click **Detect Fake News**.
3. Check the **Dashboard** to see saved history and the fake/real mix chart.
4. To try the **Admin panel**, manually set a user's `role` to `admin` in MongoDB:
   ```js
   db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
   ```
   then visit `/admin` while logged in as that user.

---

## 7. Notes for your report / viva

- **Clean architecture**: MVC on the backend, a decoupled ML microservice, and a
  component-based frontend — each layer can be explained, tested, and replaced independently.
- **Security**: passwords are bcrypt-hashed, routes are protected with JWT middleware,
  and role-based access control gates the admin panel.
- **Extensibility**: the ML contract is a single HTTP endpoint, so you can upgrade from
  TF-IDF/Logistic Regression to an LSTM or fine-tuned BERT model later without changing
  the Node API or the React UI.
- **Suggested future work**: real-time fact-checking via a news API, browser extension,
  multi-language support, and active-learning feedback loop where user corrections
  retrain the model.
