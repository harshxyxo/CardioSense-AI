import io
import sys
from pathlib import Path

from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from main import app

client = TestClient(app)


def test_predict_valid_smiles():
    res = client.post(
        "/api/predict",
        json={"smiles": "CC(=O)Oc1ccccc1C(=O)O", "model": "xgboost", "include_heatmap": True},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["toxicity_label"] in ("CARDIOTOXIC", "SAFE")
    assert 0.0 <= data["probability"] <= 1.0
    assert data["qt_prolongation_ms"] is None
    assert data["qt_risk_category"] in ("LOW", "MODERATE", "HIGH")
    assert len(data["attention_weights"]) > 0
    assert data["analysis_id"].startswith("TX-")


def test_predict_invalid_smiles():
    res = client.post(
        "/api/predict",
        json={"smiles": "NOT_A_VALID_SMILES_123", "model": "xgboost"},
    )
    assert res.status_code == 422


def test_structure_image_and_3d():
    res2d = client.post("/api/structure/image", json={"smiles": "CC(=O)Oc1ccccc1C(=O)O"})
    assert res2d.status_code == 200
    assert "<svg" in res2d.json()["svg"]

    res3d = client.post("/api/structure/3d", json={"smiles": "CC(=O)Oc1ccccc1C(=O)O"})
    assert res3d.status_code == 200
    d3 = res3d.json()
    assert len(d3["atoms"]) > 0
    assert len(d3["bonds"]) > 0
    assert d3["formula"] == "C9H8O4"


def test_interaction():
    res = client.post(
        "/api/interaction",
        json={
            "smiles_a": "CC(=O)Oc1ccccc1C(=O)O",
            "name_a": "Aspirin",
            "smiles_b": "COCCc1ccc(OCC(O)CNC(C)C)cc1",
            "name_b": "Metoprolol",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["basis"] == "ML + rule-based"
    assert 0.0 <= data["combined_risk"] <= 1.0


def test_dataset_and_stats():
    res = client.get("/api/dataset?page=1&limit=5")
    assert res.status_code == 200
    assert len(res.json()["items"]) <= 5

    stats = client.get("/api/dataset/stats")
    assert stats.status_code == 200
    assert stats.json()["total"] > 0


def test_smote_and_performance():
    smote = client.get("/api/smote-data?method=SMOTE")
    assert smote.status_code == 200
    assert "original_safe" in smote.json()
    assert smote.json()["minority_class"] == "safe"
    assert "synthetic_safe" in smote.json()

    perf = client.get("/api/models/performance?split=test")
    assert perf.status_code == 200
    assert perf.json()["winner"] in ("rf", "xgboost", "transformer", None)

    cv_perf = client.get("/api/models/performance?split=cv")
    assert cv_perf.status_code == 200
    assert cv_perf.json()["models"]["transformer"]["status"] == "unavailable"
    assert cv_perf.json()["models"]["transformer"]["metrics"] is None


def test_cv_metrics_do_not_fall_back_to_test(monkeypatch):
    from routes import models as models_routes

    metrics = {
        "rf": {
            "cv": {"roc_auc": 0.9},
            "test": {"roc_auc": 0.8},
            "variants": {"SMOTE": {"test": {"roc_auc": 0.7}}},
        },
        "transformer": {"test": {"roc_auc": 0.82}},
    }
    monkeypatch.setattr(models_routes, "_load_metrics", lambda: metrics)

    response = client.get("/api/models/performance?split=cv")
    assert response.status_code == 200
    models = response.json()["models"]
    assert models["rf"]["metrics"] == {"roc_auc": 0.9}
    assert models["transformer"]["status"] == "unavailable"
    assert models["transformer"]["metrics"] is None

    variant_response = client.get("/api/models/performance?split=cv&variant=SMOTE")
    assert variant_response.status_code == 200
    assert variant_response.json()["models"]["rf"]["status"] == "unavailable"


def test_unavailable_transformer_returns_503_and_health_reason(monkeypatch):
    from ml.predictor import predictor

    reason = "Transformer dependencies unavailable: ModuleNotFoundError: No module named 'transformers'"
    monkeypatch.setattr(predictor, "transformer_ready", False)
    monkeypatch.setattr(predictor, "transformer_unavailable_reason", reason)

    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["models"]["transformer"] is False
    assert health.json()["model_errors"]["transformer"] == reason

    response = client.post(
        "/api/predict",
        json={"smiles": "CC(=O)Oc1ccccc1C(=O)O", "model": "transformer"},
    )
    assert response.status_code == 503
    assert reason in response.json()["detail"]


def test_transformer_import_error_returns_503(monkeypatch):
    from ml.predictor import predictor

    def raise_missing_dependency(**kwargs):
        raise ModuleNotFoundError("No module named 'transformers'")

    monkeypatch.setattr(predictor, "predict", raise_missing_dependency)
    response = client.post(
        "/api/predict",
        json={"smiles": "CC(=O)Oc1ccccc1C(=O)O", "model": "transformer"},
    )
    assert response.status_code == 503
    assert "dependencies are unavailable" in response.json()["detail"]


def test_health_predictions_persistence_and_export():
    health = client.get("/api/health")
    assert health.status_code == 200
    assert set(health.json()["models"]) == {"rf", "xgboost", "transformer"}

    predictions = client.get("/api/predictions?page=1&limit=5")
    assert predictions.status_code == 200
    assert "items" in predictions.json()

    saved = client.post("/api/saved-queries", json={"name":"test-query","filters":{"tox_class":"Toxic"}})
    assert saved.status_code == 200
    assert client.get("/api/saved-queries").status_code == 200
    assert client.delete("/api/saved-queries/test-query").status_code == 200

    note = client.post("/api/notes", json={"title":"test-note","text":"real note"})
    assert note.status_code == 200
    assert client.get("/api/notes").status_code == 200
    assert client.put("/api/notes/test-note", json={"title":"test-note","text":"updated"}).status_code == 200
    assert client.delete("/api/notes/test-note").status_code == 200

    exported = client.get("/api/dataset/export")
    assert exported.status_code == 200
    assert exported.headers["content-type"].startswith("text/csv")


def test_variant_and_sdf():
    perf = client.get("/api/models/performance?split=test&variant=SMOTE")
    assert perf.status_code == 200
    sdf = client.post("/api/structure/sdf", json={"smiles":"CC(=O)Oc1ccccc1C(=O)O"})
    assert sdf.status_code == 200
    assert "V2000" in sdf.text


def test_batch_upload():
    csv_content = "drug_name,smiles\nAspirin,CC(=O)Oc1ccccc1C(=O)O\nBad,INVALID\n"
    res = client.post(
        "/api/batch",
        files={"file": ("test.csv", io.BytesIO(csv_content.encode()), "text/csv")},
    )
    assert res.status_code == 200
    assert res.json()["job_id"].startswith("BATCH-")
