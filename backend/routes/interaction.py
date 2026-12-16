import json
import re
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ml.predictor import predictor

router = APIRouter()
DATA_DIR = Path(__file__).resolve().parent.parent / "data"


class InteractionRequest(BaseModel):
    smiles_a: str
    name_a: str = "Drug A"
    smiles_b: str
    name_b: str = "Drug B"


@router.post("/interaction")
def analyze_interaction(req: InteractionRequest):
    try:
        pred_a = predictor.predict(req.smiles_a, model_name="xgboost", include_heatmap=False)
        pred_b = predictor.predict(req.smiles_b, model_name="xgboost", include_heatmap=False)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    p_a = pred_a["probability"]
    p_b = pred_b["probability"]
    combined_risk = round(1.0 - (1.0 - p_a) * (1.0 - p_b), 4)

    rules_path = DATA_DIR / "interaction_rules.json"
    matched_rules = []
    if rules_path.exists():
        with open(rules_path, "r", encoding="utf-8") as f:
            rules = json.load(f)
        na = req.name_a.lower()
        nb = req.name_b.lower()
        for r in rules:
            pat_a = r["drug_a_pattern"]
            pat_b = r["drug_b_pattern"]
            if (re.search(pat_a, na) and re.search(pat_b, nb)) or (
                re.search(pat_a, nb) and re.search(pat_b, na)
            ):
                matched_rules.append(r)

    if matched_rules:
        severities = [r["severity"] for r in matched_rules]
        risk_level = "HIGH" if "HIGH" in severities else "MODERATE"
        alert_message = "; ".join(f"{r['id']}: {r['mechanism']} ({r['source']})" for r in matched_rules)
    else:
        risk_level = "HIGH" if combined_risk >= 0.7 else ("MODERATE" if combined_risk >= 0.4 else "LOW")
        alert_message = f"Estimated combined hERG blockade probability is {round(combined_risk * 100, 1)}% under independent-risk combination."

    return {
        "basis": "ML + rule-based",
        "method": "independent_risk_combination",
        "drug_a": {"name": req.name_a, **pred_a},
        "drug_b": {"name": req.name_b, **pred_b},
        "combined_risk": combined_risk,
        "risk_level": risk_level,
        "matched_rules": matched_rules,
        "alert_message": alert_message,
    }
