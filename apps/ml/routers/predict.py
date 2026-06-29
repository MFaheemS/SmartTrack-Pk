from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from services.predictor import DelayPredictor

router = APIRouter()
predictor = DelayPredictor()


class PredictRequest(BaseModel):
    tracking_number: str
    courier: str
    origin_city: str
    destination_city: str
    booked_date: str          # ISO date string e.g. "2024-08-01"
    weight_kg: Optional[float] = 1.0
    is_cod: Optional[bool] = False


class PredictResponse(BaseModel):
    tracking_number: str
    delay_probability: float          # 0.0 – 1.0
    predicted_delay_days: int         # expected extra days
    estimated_delivery_date: str      # ISO date string
    risk_level: str                   # "low" | "medium" | "high"
    reason: Optional[str]


@router.post("/", response_model=PredictResponse)
def predict_delay(req: PredictRequest):
    return predictor.predict(req)
