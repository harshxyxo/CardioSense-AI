import csv
import io
import json
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.responses import StreamingResponse

router = APIRouter()
DATA_DIR = Path(__file__).resolve().parent.parent / "data"

_IC50 = {}
try:
    from rdkit import Chem
    with open(DATA_DIR / "herg_ic50.csv", "r", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            mol = Chem.MolFromSmiles(row["smiles"])
            if mol is not None:
                canon = Chem.MolToSmiles(mol, canonical=True)
                _IC50[canon] = float(row["ic50_nm"])
except Exception:
    pass


def _build_query(
    tox_class: Optional[str] = None,
    source: Optional[list[str]] = None,
    mw_min: Optional[float] = None,
    mw_max: Optional[float] = None,
    logp_min: Optional[float] = None,
    logp_max: Optional[float] = None,
    q: Optional[str] = None,
):
    query = {}
    if tox_class and tox_class.lower() in ("toxic", "cardiotoxic", "1"):
        query["label"] = 1
    elif tox_class and tox_class.lower() in ("safe", "0"):
        query["label"] = 0

    if source:
        query["source"] = {"$in": source}

    if mw_min is not None or mw_max is not None:
        query["mw"] = {}
        if mw_min is not None:
            query["mw"]["$gte"] = mw_min
        if mw_max is not None:
            query["mw"]["$lte"] = mw_max

    if logp_min is not None or logp_max is not None:
        query["logp"] = {}
        if logp_min is not None:
            query["logp"]["$gte"] = logp_min
        if logp_max is not None:
            query["logp"]["$lte"] = logp_max

    if q and q.strip():
        regex = {"$regex": q.strip(), "$options": "i"}
        query["$or"] = [{"smiles": regex}, {"compound_id": regex}]

    return query


@router.get("/dataset")
def list_dataset(
    request: Request,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    tox_class: Optional[str] = None,
    source: Optional[list[str]] = Query(None),
    mw_min: Optional[float] = None,
    mw_max: Optional[float] = None,
    logp_min: Optional[float] = None,
    logp_max: Optional[float] = None,
    q: Optional[str] = None,
):
    db = request.app.state.db
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")

    query = _build_query(tox_class, source, mw_min, mw_max, logp_min, logp_max, q)
    col = db["drug_database"]
    total = col.count_documents(query)
    skip = (page - 1) * limit
    items = list(col.find(query, {"_id": 0}).skip(skip).limit(limit))
    for item in items:
        canon = item.get("smiles")
        try:
            mol = Chem.MolFromSmiles(canon)
            if mol is not None:
                canon = Chem.MolToSmiles(mol, canonical=True)
        except Exception:
            pass
        nm = _IC50.get(canon)
        item["hERG_ic50_nM"] = nm
        item["hERG_ic50_um"] = round(nm / 1000.0, 4) if nm is not None else None
    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit,
    }


@router.get("/dataset/stats")
def dataset_stats(request: Request):
    stats_path = DATA_DIR / "dataset_stats.json"
    if stats_path.exists():
        with open(stats_path, "r", encoding="utf-8") as f:
            return json.load(f)
    db = request.app.state.db
    if db is None:
        raise HTTPException(status_code=503, detail="Dataset stats unavailable")
    col = db["drug_database"]
    total = col.count_documents({})
    toxic = col.count_documents({"label": 1})
    safe = col.count_documents({"label": 0})
    return {"total": total, "toxic": toxic, "safe": safe, "class_ratio": round(toxic / total, 4) if total else 0}


@router.get("/dataset/mw-histogram")
def mw_histogram(
    request: Request,
    tox_class: Optional[str] = None,
    source: Optional[list[str]] = Query(None),
    q: Optional[str] = None,
):
    db = request.app.state.db
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")

    query = _build_query(tox_class=tox_class, source=source, q=q)
    boundaries = [0, 200, 300, 400, 500, 600, 800, 2000]
    pipeline = [
        {"$match": query},
        {
            "$bucket": {
                "groupBy": "$mw",
                "boundaries": boundaries,
                "default": "800+",
                "output": {"count": {"$sum": 1}},
            }
        },
    ]
    buckets = list(db["drug_database"].aggregate(pipeline))
    labels = {0: "<200", 200: "200-300", 300: "300-400", 400: "400-500", 500: "500-600", 600: "600-800", 800: "800+"}
    return {
        "bins": [
            {"range": labels.get(b["_id"], str(b["_id"])), "count": b["count"]}
            for b in buckets
        ]
    }


@router.get("/dataset/scaffolds")
def top_scaffolds(request: Request):
    db = request.app.state.db
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")
    col = db["drug_database"]
    total = col.count_documents({})
    if total == 0:
        return {"alerts": []}
    pipeline = [
        {"$unwind": "$alerts"},
        {"$group": {"_id": "$alerts", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10},
    ]
    res = list(col.aggregate(pipeline))
    return {
        "alerts": [
            {
                "name": r["_id"],
                "count": r["count"],
                "percentage": round(100.0 * r["count"] / total, 1),
            }
            for r in res
        ]
    }


@router.get("/dataset/export")
def export_dataset_csv(
    request: Request,
    tox_class: Optional[str] = None,
    source: Optional[list[str]] = Query(None),
    mw_min: Optional[float] = None,
    mw_max: Optional[float] = None,
    logp_min: Optional[float] = None,
    logp_max: Optional[float] = None,
    q: Optional[str] = None,
):
    db = request.app.state.db
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")

    query = _build_query(tox_class, source, mw_min, mw_max, logp_min, logp_max, q)
    docs = list(db["drug_database"].find(query, {"_id": 0}).limit(5000))

    buf = io.StringIO()
    fieldnames = ["compound_id", "smiles", "source", "label", "mw", "logp", "hbd", "hba", "tpsa", "rot_bonds", "arom_rings", "scaffold", "split"]
    writer = csv.DictWriter(buf, fieldnames=fieldnames, extrasaction="ignore")
    writer.writeheader()
    for d in docs:
        writer.writerow(d)

    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=cardiosense_dataset.csv"},
    )


@router.get("/dataset/toxicity-indices")
def toxicity_indices(request: Request):
    db=request.app.state.db
    if db is None: return {"alerts":[],"descriptors":{"toxic":{},"safe":{}}}
    col=db["drug_database"]
    alerts=list(col.aggregate([
        {"$unwind":{"path":"$alerts","preserveNullAndEmptyArrays":False}},
        {"$group":{"_id":"$alerts","toxic":{"$sum":{"$cond":[{"$eq":["$label",1]},1,0]}},"total":{"$sum":1}}},
        {"$sort":{"total":-1}},{"$limit":20}
    ]))
    def desc(label):
        pipeline=[{"$match":{"label":label}},{"$group":{"_id":None,"mw":{"$avg":"$mw"},"logp":{"$avg":"$logp"},"tpsa":{"$avg":"$tpsa"},"count":{"$sum":1}}}]
        rows=list(col.aggregate(pipeline))
        if not rows:return {}
        r=rows[0]; r.pop("_id",None)
        return r
    return {"alerts":[{"name":r["_id"],"toxic_rate":round(r["toxic"]/r["total"],4),"count":r["total"]} for r in alerts],
            "descriptors":{"toxic":desc(1),"safe":desc(0)}}


@router.get("/dataset/scaffold-library")
def scaffold_library(request:Request):
    db=request.app.state.db
    if db is None: return {"items":[]}
    pipeline=[
        {"$match":{"scaffold":{"$exists":True,"$ne":None}}},
        {"$group":{"_id":"$scaffold","count":{"$sum":1},"toxic":{"$sum":{"$cond":[{"$eq":["$label",1]},1,0]}}}},
        {"$sort":{"count":-1}},{"$limit":50}
    ]
    rows=list(db["drug_database"].aggregate(pipeline))
    return {"items":[{"scaffold":r["_id"],"count":r["count"],"toxic_pct":round(100*r["toxic"]/r["count"],1)} for r in rows]}
