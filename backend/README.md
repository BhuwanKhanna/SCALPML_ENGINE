
# MCX Signal Backend (FastAPI)

## 1) Setup

First, navigate into this directory from your root project folder.
`cd backend`

### Create and Activate Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\\Scripts\\activate
```

**Linux/macOS:**
```bash
python -m venv venv
source venv/bin/activate
```

### Install Dependencies
```bash
pip install -r requirements.txt
```

## 2) Running the Server

With your virtual environment active, run the following command:
```bash
uvicorn main:app --reload --port 8000
```
The API will be available at `http://localhost:8000`. The `--reload` flag means the server will restart automatically when you save changes to the code.

## 3) Adding an ML Model (Optional)

1. Make sure you have a trained, `scikit-learn` compatible model.
2. The model must have a `predict_proba` method.
3. Save the model using `joblib.dump()`.
4. Place the file at `backend/model/model.pkl`.
5. Restart the server. It will automatically detect and load the model. If the model is not found, it will use the hardcoded rule-based logic as a fallback.
