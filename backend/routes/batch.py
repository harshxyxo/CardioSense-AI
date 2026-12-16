import csv
import io
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, BackgroundTasks, File, HTTPException, Request, UploadFile
from fastapi.responses import StreamingResponse
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

from ml.predictor import predictor

router = APIRouter()


def _process_batch_job(job_id: str, rows: list[dict], db):
    results = []
    errors = []
    total = len(rows)

    for idx, row in enumerate(rows):
        drug_name = (row.get("drug_name") or row.get("name") or f"Compound-{idx+1}").strip()
        smiles = (row.get("smiles") or "").strip()
        try:
            pred = predictor.predict(smiles, model_name="xgboost", include_heatmap=False)
            results.append(
                {
                    "drug_name": drug_name,
                    "smiles": pred["smiles"],
                    "toxicity_label": pred["toxicity_label"],
                    "probability": pred["probability"],
                    "herg_risk_level": pred["herg_risk_level"],
                    "ic50_nm": pred["ic50_nm"],
                }
            )
        except Exception as e:
            errors.append({"row": idx + 1, "drug_name": drug_name, "smiles": smiles, "error": str(e)})

        if db is not None and (idx % 20 == 0 or idx == total - 1):
            progress = int(((idx + 1) / max(1, total)) * 100)
            db["batch_jobs"].update_one(
                {"job_id": job_id},
                {"$set": {"progress": progress, "processed": idx + 1}},
            )

    if db is not None:
        db["batch_jobs"].update_one(
            {"job_id": job_id},
            {
                "$set": {
                    "status": "completed",
                    "progress": 100,
                    "results": results,
                    "errors": errors,
                    "completed_at": datetime.now(timezone.utc).isoformat(),
                }
            },
        )


@router.post("/batch")
async def upload_batch(
    background_tasks: BackgroundTasks,
    request: Request,
    file: UploadFile = File(...),
):
    db = request.app.state.db
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")

    content = await file.read()
    text = content.decode("utf-8", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    rows = list(reader)
    if not rows:
        raise HTTPException(status_code=422, detail="CSV file is empty or missing headers (drug_name, smiles).")
    if len(rows) > 5000:
        raise HTTPException(status_code=422, detail="Maximum 5000 rows allowed per batch.")

    job_id = f"BATCH-{uuid.uuid4().hex[:8].upper()}"
    job_doc = {
        "job_id": job_id,
        "filename": file.filename,
        "status": "processing",
        "progress": 0,
        "total": len(rows),
        "processed": 0,
        "results": [],
        "errors": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    db["batch_jobs"].insert_one({**job_doc})
    background_tasks.add_task(_process_batch_job, job_id, rows, db)
    return {"job_id": job_id, "status": "processing", "total": len(rows)}


@router.get("/batch/{job_id}")
def get_batch_status(job_id: str, request: Request):
    db = request.app.state.db
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")
    doc = db["batch_jobs"].find_one({"job_id": job_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail=f"Batch job {job_id} not found")
    return doc


@router.get("/batch/{job_id}/csv")
def export_batch_csv(job_id: str, request: Request):
    db = request.app.state.db
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")
    doc = db["batch_jobs"].find_one({"job_id": job_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Batch job not found")

    buf = io.StringIO()
    fieldnames = ["drug_name", "smiles", "toxicity_label", "probability", "herg_risk_level", "ic50_nm"]
    writer = csv.DictWriter(buf, fieldnames=fieldnames)
    writer.writeheader()
    for r in doc.get("results", []):
        writer.writerow(r)
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={job_id}.csv"},
    )


@router.get("/batch/{job_id}/pdf")
def export_batch_pdf(job_id: str, request: Request):
    db = request.app.state.db
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")
    doc = db["batch_jobs"].find_one({"job_id": job_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Batch job not found")

    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=letter)
    c.setFont("Helvetica-Bold", 15)
    c.drawString(50, 750, f"CardioSense AI — Batch Screening Report ({job_id})")
    c.setFont("Helvetica", 10)
    results = doc.get("results", [])
    errors = doc.get("errors", [])
    toxic_cnt = sum(1 for r in results if r["toxicity_label"] == "CARDIOTOXIC")
    c.drawString(50, 725, f"Total Rows: {doc.get('total')} | Valid: {len(results)} | Cardiotoxic: {toxic_cnt} | Errors: {len(errors)}")

    y = 695
    c.setFont("Helvetica-Bold", 9)
    c.drawString(50, y, "Drug Name")
    c.drawString(180, y, "Label")
    c.drawString(270, y, "Prob")
    c.drawString(330, y, "Risk")
    c.drawString(400, y, "IC50 (nM)")
    y -= 15
    c.setFont("Helvetica", 9)
    for r in results[:35]:
        c.drawString(50, y, str(r["drug_name"])[:22])
        c.drawString(180, y, str(r["toxicity_label"]))
        c.drawString(270, y, str(r["probability"]))
        c.drawString(330, y, str(r["herg_risk_level"]))
        c.drawString(400, y, str(r["ic50_nm"]))
        y -= 14
        if y < 70:
            break

    c.setFont("Helvetica-Oblique", 8)
    c.drawString(50, 45, "Disclaimer: Research use only. Predictions are generated by ML models trained on TDC/ChEMBL data.")
    c.save()
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={job_id}.pdf"},
    )
