from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os

app = FastAPI(title="MindCare AI — Prediction API", version="1.0.0")

allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url and frontend_url not in allowed_origins:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class InputData(BaseModel):
    Sleep_Hours: float
    Physical_Activity_Hours: float
    Social_Support_Score: float
    Self_Esteem_Score: float
    Life_Satisfaction_Score: float
    Loneliness_Score: float
    Financial_Stress: float
    Work_Stress: float
    Meditation: int
    Therapy: int
    Substance_Use: int


@app.get("/")
def root():
    return {"status": "ok", "message": "MindCare AI prediction server is running"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/predict")
def predict(data: InputData):
    sleep = data.Sleep_Hours
    activity = data.Physical_Activity_Hours
    social = data.Social_Support_Score
    esteem = data.Self_Esteem_Score
    satisfaction = data.Life_Satisfaction_Score
    loneliness = data.Loneliness_Score
    fin_stress = data.Financial_Stress
    work_stress = data.Work_Stress
    meditation = data.Meditation
    therapy = data.Therapy
    substance = data.Substance_Use

    # ─── Anxiety ────────────────────────────────────────
    anxiety_score = 0
    if work_stress > 7: anxiety_score += 2
    elif work_stress > 5: anxiety_score += 1
    if fin_stress > 7: anxiety_score += 2
    elif fin_stress > 5: anxiety_score += 1
    if sleep < 5: anxiety_score += 2
    elif sleep < 6.5: anxiety_score += 1
    if loneliness > 7: anxiety_score += 1
    if meditation: anxiety_score -= 1
    if therapy: anxiety_score -= 1
    if substance: anxiety_score += 1

    if anxiety_score <= 1: anxiety = "Low"
    elif anxiety_score <= 4: anxiety = "Moderate"
    else: anxiety = "High"

    # ─── Depression ─────────────────────────────────────
    depression_score = 0
    if esteem < 3: depression_score += 3
    elif esteem < 5: depression_score += 2
    elif esteem < 7: depression_score += 1
    if satisfaction < 3: depression_score += 2
    elif satisfaction < 5: depression_score += 1
    if loneliness > 7: depression_score += 2
    elif loneliness > 5: depression_score += 1
    if activity < 1: depression_score += 2
    elif activity < 3: depression_score += 1
    if sleep < 5: depression_score += 2
    elif sleep < 6: depression_score += 1
    if social > 7: depression_score -= 2
    elif social > 5: depression_score -= 1
    if meditation: depression_score -= 1
    if therapy: depression_score -= 2
    if substance: depression_score += 2

    if depression_score <= 2: depression = "Low"
    elif depression_score <= 5: depression = "Moderate"
    else: depression = "High"

    # ─── Stress ─────────────────────────────────────────
    stress_score = 0
    if work_stress > 7: stress_score += 3
    elif work_stress > 5: stress_score += 2
    if fin_stress > 7: stress_score += 3
    elif fin_stress > 5: stress_score += 2
    if sleep < 6: stress_score += 1
    if activity < 2: stress_score += 1
    if social > 7: stress_score -= 1
    if meditation: stress_score -= 1
    if substance: stress_score += 1

    if stress_score <= 2: stress = "Low"
    elif stress_score <= 5: stress = "Moderate"
    else: stress = "High"

    # ─── Overthinking ───────────────────────────────────
    ot_score = 0
    if loneliness > 7: ot_score += 2
    elif loneliness > 5: ot_score += 1
    if work_stress > 7: ot_score += 2
    elif work_stress > 5: ot_score += 1
    if esteem < 5: ot_score += 2
    elif esteem < 7: ot_score += 1
    if sleep < 6: ot_score += 1
    if meditation: ot_score -= 2
    if therapy: ot_score -= 1
    if substance: ot_score += 1

    if ot_score <= 1: overthinking = "Low"
    elif ot_score <= 4: overthinking = "Moderate"
    else: overthinking = "High"

    return {
        "anxiety": anxiety,
        "depression": depression,
        "stress": stress,
        "overthinking": overthinking,
    }
