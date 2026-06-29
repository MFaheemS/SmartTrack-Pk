import os
import joblib
import numpy as np
import pandas as pd
from datetime import date, timedelta
from pathlib import Path

MODEL_PATH = Path(__file__).parent.parent / "models" / "delay_model.pkl"

# Courier historical avg delay days (fallback when model not trained yet)
COURIER_BASELINE: dict[str, float] = {
    "leopards": 0.8,
    "tcs": 0.6,
    "trax": 1.2,
    "mnp": 1.0,
    "callcourier": 1.5,
    "dhl": 0.3,
    "fedex": 0.2,
}

# Pakistan public holidays 2024-2025 (YYYY-MM-DD)
PK_HOLIDAYS = {
    "2024-08-14", "2024-11-09", "2024-12-25",
    "2025-03-23", "2025-05-01", "2025-08-14",
}


class DelayPredictor:
    def __init__(self):
        self.model = None
        if MODEL_PATH.exists():
            self.model = joblib.load(MODEL_PATH)

    def predict(self, req) -> dict:
        booked = date.fromisoformat(req.booked_date)
        baseline_days = COURIER_BASELINE.get(req.courier.lower(), 1.0)

        # Feature engineering
        is_holiday = req.booked_date in PK_HOLIDAYS
        day_of_week = booked.weekday()           # 0=Mon … 6=Sun
        is_weekend = day_of_week >= 5
        same_city = req.origin_city.lower() == req.destination_city.lower()

        # Rule-based prediction when model not yet trained
        if self.model is None:
            delay_days = self._rule_based(
                baseline_days, is_holiday, is_weekend, same_city, req.weight_kg or 1.0
            )
        else:
            features = pd.DataFrame([{
                "courier_encoded": list(COURIER_BASELINE.keys()).index(req.courier.lower())
                    if req.courier.lower() in COURIER_BASELINE else 0,
                "day_of_week": day_of_week,
                "is_holiday": int(is_holiday),
                "is_weekend": int(is_weekend),
                "same_city": int(same_city),
                "weight_kg": req.weight_kg or 1.0,
                "is_cod": int(req.is_cod or False),
            }])
            delay_days = max(0, int(round(self.model.predict(features)[0])))

        delay_prob = min(1.0, delay_days / 5.0)
        estimated_delivery = booked + timedelta(days=int(baseline_days) + delay_days + 1)

        if delay_prob < 0.3:
            risk = "low"
        elif delay_prob < 0.6:
            risk = "medium"
        else:
            risk = "high"

        reason = self._reason(is_holiday, is_weekend, same_city, req.courier)

        return {
            "tracking_number": req.tracking_number,
            "delay_probability": round(delay_prob, 2),
            "predicted_delay_days": delay_days,
            "estimated_delivery_date": estimated_delivery.isoformat(),
            "risk_level": risk,
            "reason": reason,
        }

    def _rule_based(
        self,
        baseline: float,
        is_holiday: bool,
        is_weekend: bool,
        same_city: bool,
        weight_kg: float,
    ) -> int:
        delay = 0
        if is_holiday:
            delay += 1
        if is_weekend:
            delay += 1
        if not same_city:
            delay += 1
        if weight_kg > 10:
            delay += 1
        return delay

    def _reason(self, is_holiday: bool, is_weekend: bool, same_city: bool, courier: str) -> str | None:
        reasons = []
        if is_holiday:
            reasons.append("public holiday")
        if is_weekend:
            reasons.append("weekend booking")
        if not same_city:
            reasons.append("inter-city shipment")
        if COURIER_BASELINE.get(courier.lower(), 1.0) > 1.0:
            reasons.append(f"{courier} historically slower")
        return ", ".join(reasons) if reasons else None
