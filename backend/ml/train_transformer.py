"""
Phase 2: Train ChemBERTa transformer for hERG cardiotoxicity classification
and RandomForestRegressor on ChEMBL IC50 data (herg_ic50.csv).

Note on imbalance handling for Transformer:
SMOTE cannot interpolate discrete SMILES strings in token space, so we use
class-balanced oversampling with replacement on the training split.
"""

import argparse
import json
import math
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from rdkit import Chem
from rdkit.Chem import rdFingerprintGenerator
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    matthews_corrcoef,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import train_test_split

BASE_DIR = Path(__file__).resolve().parent.parent  # backend/
DATA_DIR = BASE_DIR / "data"
ML_DIR = BASE_DIR / "ml"
MODELS_DIR = ML_DIR / "models"
RESULTS_DIR = ML_DIR / "results"
MODELS_DIR.mkdir(parents=True, exist_ok=True)
RESULTS_DIR.mkdir(parents=True, exist_ok=True)


def compute_metrics(y_true, y_prob, threshold=0.5):
    y_pred = (y_prob >= threshold).astype(int)
    fpr, tpr, _ = roc_curve(y_true, y_prob)
    if len(fpr) > 100:
        idx = np.linspace(0, len(fpr) - 1, 100, dtype=int)
        fpr = fpr[idx]
        tpr = tpr[idx]
    cm = confusion_matrix(y_true, y_pred, labels=[0, 1]).tolist()
    return {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "roc_auc": round(float(roc_auc_score(y_true, y_prob)), 4),
        "f1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
        "precision": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
        "mcc": round(float(matthews_corrcoef(y_true, y_pred)), 4),
        "confusion_matrix": cm,
        "roc_curve": {
            "fpr": [round(float(x), 4) for x in fpr],
            "tpr": [round(float(x), 4) for x in tpr],
        },
    }


def train_ic50_regressor():
    ic50_path = DATA_DIR / "herg_ic50.csv"
    if not ic50_path.exists():
        print("herg_ic50.csv not found, skipping IC50 regressor.")
        return None
    df = pd.read_csv(ic50_path)
    fp_gen = rdFingerprintGenerator.GetMorganGenerator(radius=2, fpSize=2048)
    X = np.zeros((len(df), 2048), dtype=np.float32)
    valid = []
    for i, smi in enumerate(df["smiles"]):
        mol = Chem.MolFromSmiles(smi)
        if mol is not None:
            X[i] = fp_gen.GetFingerprintAsNumPy(mol)
            valid.append(i)
    X = X[valid]
    y = df["pic50"].values[valid].astype(np.float32)

    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.15, random_state=42)
    reg = RandomForestRegressor(n_estimators=150, max_depth=20, n_jobs=-1, random_state=42)
    reg.fit(X_tr, y_tr)
    preds = reg.predict(X_te)
    r2 = r2_score(y_te, preds)
    rmse = math.sqrt(mean_squared_error(y_te, preds))
    print(f"IC50 Regressor (pIC50) -> R2={r2:.4f}, RMSE={rmse:.4f}")
    joblib.dump(reg, MODELS_DIR / "ic50_regressor.joblib")
    return {"r2": round(float(r2), 4), "rmse": round(float(rmse), 4)}


def train_chemberta(max_train=8000, epochs=3, device_arg="auto", batch_size=16, lr=2e-5):
    import torch
    from torch.utils.data import Dataset, DataLoader
    from transformers import AutoModelForSequenceClassification, AutoTokenizer

    device = (
        torch.device("cuda" if torch.cuda.is_available() else "cpu")
        if device_arg == "auto"
        else torch.device(device_arg)
    )
    print(f"Using device: {device}")

    df = pd.read_csv(DATA_DIR / "processed.csv")
    train_df = df[df["split"] == "train"].reset_index(drop=True)
    val_df = df[df["split"] == "val"].reset_index(drop=True)
    test_df = df[df["split"] == "test"].reset_index(drop=True)

    # Class-balanced oversampling with replacement on training set
    pos = train_df[train_df["label"] == 1]
    neg = train_df[train_df["label"] == 0]
    target_per_class = min(max(len(pos), len(neg)), max_train // 2)
    pos_bal = pos.sample(n=target_per_class, replace=len(pos) < target_per_class, random_state=42)
    neg_bal = neg.sample(n=target_per_class, replace=len(neg) < target_per_class, random_state=42)
    train_bal = pd.concat([pos_bal, neg_bal], ignore_index=True).sample(frac=1.0, random_state=42)

    model_name = "DeepChem/ChemBERTa-77M-MTR"
    try:
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)
    except Exception as e:
        print(f"Failed to load {model_name} ({e}), falling back to seyonec/ChemBERTa-zinc-base-v1")
        model_name = "seyonec/ChemBERTa-zinc-base-v1"
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForSequenceClassification.from_pretrained(model_name, num_labels=2)

    model.to(device)

    class SmilesDataset(Dataset):
        def __init__(self, smiles, labels):
            self.encodings = tokenizer(
                list(smiles), truncation=True, padding=True, max_length=128, return_tensors="pt"
            )
            self.labels = torch.tensor(list(labels), dtype=torch.long)

        def __len__(self):
            return len(self.labels)

        def __getitem__(self, idx):
            item = {k: v[idx] for k, v in self.encodings.items()}
            item["labels"] = self.labels[idx]
            return item

    train_loader = DataLoader(SmilesDataset(train_bal["smiles"], train_bal["label"]), batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(SmilesDataset(val_df["smiles"], val_df["label"]), batch_size=batch_size * 2)
    test_loader = DataLoader(SmilesDataset(test_df["smiles"], test_df["label"]), batch_size=batch_size * 2)

    optimizer = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=0.01)

    def predict_probs(loader):
        model.eval()
        probs = []
        with torch.no_grad():
            for batch in loader:
                input_ids = batch["input_ids"].to(device)
                attention_mask = batch["attention_mask"].to(device)
                out = model(input_ids=input_ids, attention_mask=attention_mask)
                p = torch.softmax(out.logits, dim=-1)[:, 1].cpu().numpy()
                probs.extend(p.tolist())
        return np.array(probs)

    best_val_auc = -1.0
    save_dir = MODELS_DIR / "chemberta_herg"
    save_dir.mkdir(parents=True, exist_ok=True)

    for epoch in range(1, epochs + 1):
        model.train()
        total_loss = 0.0
        for batch in train_loader:
            optimizer.zero_grad()
            input_ids = batch["input_ids"].to(device)
            attention_mask = batch["attention_mask"].to(device)
            labels = batch["labels"].to(device)
            out = model(input_ids=input_ids, attention_mask=attention_mask, labels=labels)
            out.loss.backward()
            optimizer.step()
            total_loss += out.loss.item()

        val_probs = predict_probs(val_loader)
        val_auc = roc_auc_score(val_df["label"].values, val_probs)
        print(f"Epoch {epoch}/{epochs} | loss={total_loss/len(train_loader):.4f} | val_roc_auc={val_auc:.4f}")
        if val_auc > best_val_auc:
            best_val_auc = val_auc
            model.save_pretrained(save_dir)
            tokenizer.save_pretrained(save_dir)

    # Load best checkpoint and evaluate on test + train
    best_model = AutoModelForSequenceClassification.from_pretrained(save_dir).to(device)
    model = best_model
    test_probs = predict_probs(test_loader)
    train_eval_loader = DataLoader(SmilesDataset(train_bal["smiles"], train_bal["label"]), batch_size=batch_size * 2)
    train_probs = predict_probs(train_eval_loader)

    metrics_path = RESULTS_DIR / "metrics.json"
    existing = {}
    if metrics_path.exists():
        with open(metrics_path, "r", encoding="utf-8") as f:
            existing = json.load(f)

    existing["transformer"] = {
        "model_name": model_name,
        "best_val_roc_auc": round(float(best_val_auc), 4),
        "test": compute_metrics(test_df["label"].values, test_probs),
        "train": compute_metrics(train_bal["label"].values, train_probs),
    }
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(existing, f, indent=2)
    print(f"Saved transformer metrics to {metrics_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--max_train", type=int, default=8000)
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--device", type=str, default="auto")
    args = parser.parse_args()

    train_ic50_regressor()
    train_chemberta(max_train=args.max_train, epochs=args.epochs, device_arg=args.device)
