import json
from pathlib import Path

from fastapi import APIRouter, HTTPException, Query

router = APIRouter()
RESULTS_DIR = Path(__file__).resolve().parent.parent / "ml" / "results"


def _load_metrics():
    path = RESULTS_DIR / "metrics.json"
    if not path.exists():
        raise HTTPException(status_code=503, detail="Model metrics not found. Run training first.")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


@router.get("/models/performance")
def get_models_performance(
    split: str = Query("test", pattern="^(train|test|cv)$"),
    variant: str = Query("none", pattern="^(none|SMOTE|BorderlineSMOTE|ADASYN)$"),
):
    data = _load_metrics()
    models_out = {}
    best_model = None
    best_auc = -1.0

    for key in ["rf", "xgboost", "transformer"]:
        if key not in data:
            models_out[key] = {"status": "not_trained"}
            continue
        entry = data[key]
        variants = entry.get("variants") or {}
        selected = variants.get(variant) if variant != "none" else None
        if split == "cv":
            split_metrics = (
                selected.get("cv") if isinstance(selected, dict)
                else entry.get("cv") if variant == "none"
                else None
            )
            if not isinstance(split_metrics, dict) or not split_metrics:
                models_out[key] = {
                    "status": "unavailable",
                    "best_variant": entry.get("best_variant", "class_balanced"),
                    "metrics": None,
                    "variants": {
                        vname: vval.get("cv") if isinstance(vval, dict) else None
                        for vname, vval in variants.items()
                    },
                }
                continue
        else:
            split_metrics = entry.get(split) or entry.get("test")
            if isinstance(selected, dict):
                split_metrics = selected.get(split) or selected.get("test") or split_metrics
        models_out[key] = {
            "status": "trained",
            "best_variant": entry.get("best_variant", "class_balanced"),
            "metrics": split_metrics,
            "variants": {
                vname: (
                    vval.get("cv") if split == "cv"
                    else vval.get(split) or vval.get("test")
                ) if isinstance(vval, dict) else None
                for vname, vval in variants.items()
            },
        }
        test_auc = (entry.get("test") or {}).get("roc_auc", -1.0)
        if test_auc > best_auc:
            best_auc = test_auc
            best_model = key

    aucs=[]
    for key in ["rf","xgboost","transformer"]:
        entry=data.get(key)
        if entry and isinstance(entry.get("test"),dict):
            aucs.append((key,float(entry["test"].get("roc_auc",-1))))
    aucs.sort(key=lambda x:x[1],reverse=True)
    winner=aucs[0][0] if len(aucs)>1 and aucs[0][1]-aucs[1][1]>0.005 else None
    return {
        "split": split,
        "winner": winner,
        "comparable": bool(len(aucs)>1 and aucs[0][1]-aucs[1][1]<=0.005),
        "models": models_out,
    }


@router.get("/smote-data")
def get_smote_data(method: str = Query("SMOTE", pattern="^(SMOTE|BorderlineSMOTE|ADASYN)$")):
    path = RESULTS_DIR / "smote_viz.json"
    if not path.exists():
        raise HTTPException(status_code=503, detail="SMOTE visualization data not found. Run training first.")
    with open(path, "r", encoding="utf-8") as f:
        viz = json.load(f)
    if method not in viz:
        raise HTTPException(status_code=404, detail=f"Method {method} not found in smote_viz.json")
    payload = dict(viz[method])
    before = payload.get("before_counts") or {}
    after = payload.get("after_counts") or {}
    return {
        "method": method,
        "minority_class": "safe",
        "majority_class": "toxic",
        "counts_before": before,
        "counts_after": after,
        **payload,
        "synthetic_safe": payload.get("synthetic_toxic", []),
    }


@router.get("/about/metrics")
def get_about_metrics():
    data = _load_metrics()
    best_model = None
    best_auc = -1.0
    best_f1 = 0.0
    for key in ["rf", "xgboost", "transformer"]:
        if key in data and "test" in data[key]:
            auc = data[key]["test"].get("roc_auc", 0.0)
            if auc > best_auc:
                best_auc = auc
                best_f1 = data[key]["test"].get("f1", 0.0)
                best_model = key
    return {
        "best_model": best_model,
        "roc_auc": best_auc,
        "f1": best_f1,
    }
