## Subtitle Translation and Back-Translation Validation using NMT

This project is a full‑stack application for:

- Translating `.srt` subtitle files between languages using NMT.
- Back‑translating and computing semantic similarity scores.
- Helping users manually review low‑similarity lines.

### Tech Stack

- **Frontend**

  - React (JavaScript, single‑page app)
  - Fetch API for HTTP calls

- **Backend**

  - Node.js + Express
  - Multer (file uploads)
  - JSON Web Tokens (`jsonwebtoken`) for auth
  - Bcrypt (`bcryptjs`) for password hashing
  - Mongoose (MongoDB ODM)
  - Python integration via `child_process.spawn` for heavy NLP

- **NLP / Python**

  - PyTorch
  - Hugging Face `transformers` (MarianMT models for translation / back‑translation)
  - `sentence-transformers` for semantic similarity
  - `pysrt` for working with subtitle files

- **Database**
  - MongoDB database: **`subtitleApp`**
  - Required collections:
    - `users`
    - `translations`
    - `similarities`

---

## Prerequisites

- Node.js (recommended: 18+)
- Python 3.9+ (for the translation and similarity scripts)
- MongoDB running locally

MongoDB must have a database named **`subtitleApp`**. Collections will be created automatically via Mongoose when you use the app:

- `users`
- `translations`
- `similarities`

---

## Running the Project

Open **three terminals**: one for MongoDB, one for the backend, and one for the frontend.

### 1. Start MongoDB

Make sure MongoDB is running and listening on `mongodb://localhost:27017`.
The app expects the database name **`subtitleApp`**.

MongoDB should be installed and run locally

Verify you have (or will create) the database:

- Database: `subtitleApp`
- Collections: `users`, `translations`, `similarities`

---

### 2. Run the Backend (Node + Python integration)

From the project root:

```bash
cd backend
npm install
npm start
```

```bash
cd python_scripts
pip install -r requirements.txt
```

Optional but recommended environment variables for the backend:

- **`MONGO_URI`** – override default MongoDB URI (otherwise uses `mongodb://localhost:27017/subtitleApp`).
- **`SECRET_KEY`** – JWT signing key.
- **`PYTHON_PATH`** – path to the Python executable used to run the scripts.

The backend runs on **`http://localhost:8007`** by default.

---

### 3. Run the Frontend

In a separate terminal, from the project root:

```bash
cd frontend
npm install
npm start
```

The frontend runs on **`http://localhost:3000`**.

---

## Usage Flow

1. **Register / Login** on the frontend (data is stored in MongoDB `subtitleApp.users`).
2. **Translate Page**
   - Upload an `.srt` file.
   - Choose source and target languages.
   - Click **Translate** to generate a translated subtitle file.
3. **Similarity Page**
   - Upload the original `.srt` and the translated `.srt`.
   - Choose the correct source and target languages.
   - Run similarity to compute back‑translation and semantic similarity.
   - Inspect low‑similarity lines on the UI and in the **Manual Review** page.
4. Translation and similarity metadata are stored in:
   - `subtitleApp.translations`
   - `subtitleApp.similarities`

---

## Notes

- Ensure **MongoDB is ON** before starting the backend.
- Ensure the **database name is exactly `subtitleApp`** so the collections match:
  - `users`
  - `translations`
  - `similarities`
- Frontend: `npm start`  
  Backend: `npm start`  
  with MongoDB running as described above.
