"""
Phase 2: Train classical ML models (RandomForest, XGBoost) on Morgan fingerprints
(radius 2, 2048 bits) + scaled RDKit descriptors, with imbalance handling
(none, SMOTE, BorderlineSMOTE, ADASYN) applied ONLY on the training split.
Also generates SMOTE PCA visualization data (smote_viz.json).
"""

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from imblearn.over_sampling import ADASYN, BorderlineSMOTE, SMOTE
from rdkit import Chem
from rdkit.Chem import rdFingerprintGenerator
from sklearn.decomposition import PCA
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    matthews_corrcoef,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import StratifiedKFold
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier

BASE_DIR = Path(__file__).resolve().parent.parent  # backend/
DATA_DIR = BASE_DIR / "data"
ML_DIR = BASE_DIR / "ml"
MODELS_DIR = ML_DIR / "models"
RESULTS_DIR = ML_DIR / "results"
MODELS_DIR.mkdir(parents=True, exist_ok=True)
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

DESC_COLS = ["mw", "logp", "hbd", "hba", "tpsa", "rot_bonds", "arom_rings"]
FP_GEN = rdFingerprintGenerator.GetMorganGenerator(radius=2, fpSize=2048)


def featurize_smiles_list(smiles_list):
    fps = np.zeros((len(smiles_list), 2048), dtype=np.float32)
    for i, smi in enumerate(smiles_list):
        mol = Chem.MolFromSmiles(smi)
        if mol is not None:
            fps[i] = FP_GEN.GetFingerprintAsNumPy(mol)
    return fps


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


def get_sampler(name):
    if name == "none":
        return None
    if name == "SMOTE":
        return SMOTE(random_state=42)
    if name == "BorderlineSMOTE":
        return BorderlineSMOTE(random_state=42)
    if name == "ADASYN":
        return ADASYN(random_state=42)
    raise ValueError(f"Unknown sampler: {name}")


def main():
    df = pd.read_csv(DATA_DIR / "processed.csv")
    print(f"Loaded {len(df)} compounds from processed.csv")

    train_df = df[df["split"] == "train"].reset_index(drop=True)
    val_df = df[df["split"] == "val"].reset_index(drop=True)
    test_df = df[df["split"] == "test"].reset_index(drop=True)
    print(f"Splits -> train: {len(train_df)}, val: {len(val_df)}, test: {len(test_df)}")

    print("Computing Morgan fingerprints (2048 bits)...")
    fp_train = featurize_smiles_list(train_df["smiles"].tolist())
    fp_val = featurize_smiles_list(val_df["smiles"].tolist())
    fp_test = featurize_smiles_list(test_df["smiles"].tolist())

    scaler = StandardScaler()
    desc_train = scaler.fit_transform(train_df[DESC_COLS].values.astype(np.float32))
    desc_val = scaler.transform(val_df[DESC_COLS].values.astype(np.float32))
    desc_test = scaler.transform(test_df[DESC_COLS].values.astype(np.float32))
    joblib.dump(scaler, MODELS_DIR / "descriptor_scaler.joblib")

    X_train = np.hstack([fp_train, desc_train])
    X_val = np.hstack([fp_val, desc_val])
    X_test = np.hstack([fp_test, desc_test])

    y_train = train_df["label"].values.astype(int)
    y_val = val_df["label"].values.astype(int)
    y_test = test_df["label"].values.astype(int)

    # PCA(2) on training fingerprints for SMOTE visualization
    print("Fitting PCA(2) on training fingerprints for smote_viz.json...")
    pca = PCA(n_components=2, random_state=42)
    pca.fit(fp_train)

    rng = np.random.RandomState(42)
    safe_idx = np.where(y_train == 0)[0]
    tox_idx = np.where(y_train == 1)[0]
    safe_sample = rng.choice(safe_idx, size=min(300, len(safe_idx)), replace=False)
    tox_sample = rng.choice(tox_idx, size=min(150, len(tox_idx)), replace=False)

    orig_safe_pts = pca.transform(fp_train[safe_sample]).round(4).tolist()
    orig_tox_pts = pca.transform(fp_train[tox_sample]).round(4).tolist()

    smote_viz = {}
    variants = ["none", "SMOTE", "BorderlineSMOTE", "ADASYN"]

    results = {"rf": {"variants": {}}, "xgboost": {"variants": {}}}
    best_models = {}

    for var in variants:
        print(f"\n--- Variant: {var} ---")
        sampler = get_sampler(var)
        if sampler is not None:
            X_res, y_res = sampler.fit_resample(X_train, y_train)
            if var in ("SMOTE", "BorderlineSMOTE", "ADASYN"):
                n_orig = len(X_train)
                synth_fp = X_res[n_orig:, :2048]
                if len(synth_fp) > 300:
                    s_idx = rng.choice(len(synth_fp), size=300, replace=False)
                    synth_fp = synth_fp[s_idx]
                synth_pts = pca.transform(synth_fp).round(4).tolist() if len(synth_fp) > 0 else []
                smote_viz[var] = {
                    "original_safe": orig_safe_pts,
                    "original_toxic": orig_tox_pts,
                    "synthetic_toxic": synth_pts,
                    "before_counts": {
                        "safe": int((y_train == 0).sum()),
                        "toxic": int((y_train == 1).sum()),
                    },
                    "after_counts": {
                        "safe": int((y_res == 0).sum()),
                        "toxic": int((y_res == 1).sum()),
                    },
                }
        else:
            X_res, y_res = X_train, y_train

        # Train RandomForest
        rf = RandomForestClassifier(
            n_estimators=200, max_depth=20, n_jobs=-1, random_state=42
        )
        rf.fit(X_res, y_res)
        val_prob_rf = rf.predict_proba(X_val)[:, 1]
        val_auc_rf = roc_auc_score(y_val, val_prob_rf)
        test_prob_rf = rf.predict_proba(X_test)[:, 1]
        train_prob_rf = rf.predict_proba(X_train)[:, 1]

        results["rf"]["variants"][var] = {
            "val_roc_auc": round(float(val_auc_rf), 4),
            "test": compute_metrics(y_test, test_prob_rf),
            "train": compute_metrics(y_train, train_prob_rf),
        }
        print(f"RF [{var}] val_roc_auc={val_auc_rf:.4f}, test_roc_auc={results['rf']['variants'][var]['test']['roc_auc']}")

        if "rf" not in best_models or val_auc_rf > best_models["rf"][0]:
            best_models["rf"] = (val_auc_rf, var, rf)

        # Train XGBoost
        xgb = XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            n_jobs=-1,
            random_state=42,
            eval_metric="logloss",
        )
        xgb.fit(X_res, y_res)
        val_prob_xgb = xgb.predict_proba(X_val)[:, 1]
        val_auc_xgb = roc_auc_score(y_val, val_prob_xgb)
        test_prob_xgb = xgb.predict_proba(X_test)[:, 1]
        train_prob_xgb = xgb.predict_proba(X_train)[:, 1]

        results["xgboost"]["variants"][var] = {
            "val_roc_auc": round(float(val_auc_xgb), 4),
            "test": compute_metrics(y_test, test_prob_xgb),
            "train": compute_metrics(y_train, train_prob_xgb),
        }
        print(f"XGBoost [{var}] val_roc_auc={val_auc_xgb:.4f}, test_roc_auc={results['xgboost']['variants'][var]['test']['roc_auc']}")

        if "xgboost" not in best_models or val_auc_xgb > best_models["xgboost"][0]:
            best_models["xgboost"] = (val_auc_xgb, var, xgb)

    # Save best models & 5-fold CV for best variants
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    for model_key, (_, best_var, model_obj) in best_models.items():
        joblib.dump(model_obj, MODELS_DIR / f"{model_key}_model.joblib")
        results[model_key]["best_variant"] = best_var
        results[model_key]["test"] = results[model_key]["variants"][best_var]["test"]
        results[model_key]["train"] = results[model_key]["variants"][best_var]["train"]

        # 5-fold CV on training set
        oof_probs = np.zeros(len(y_train), dtype=np.float32)
        for tr_idx, va_idx in skf.split(X_train, y_train):
            clone_model = (
                RandomForestClassifier(n_estimators=100, max_depth=20, n_jobs=-1, random_state=42)
                if model_key == "rf"
                else XGBClassifier(
                    n_estimators=100, max_depth=6, learning_rate=0.1, n_jobs=-1, random_state=42, eval_metric="logloss"
                )
            )
            clone_model.fit(X_train[tr_idx], y_train[tr_idx])
            oof_probs[va_idx] = clone_model.predict_proba(X_train[va_idx])[:, 1]
        results[model_key]["cv"] = compute_metrics(y_train, oof_probs)
        print(f"{model_key} best_variant={best_var}, 5-fold CV roc_auc={results[model_key]['cv']['roc_auc']}")

    with open(RESULTS_DIR / "smote_viz.json", "w", encoding="utf-8") as f:
        json.dump(smote_viz, f)
    print(f"Saved SMOTE viz to {RESULTS_DIR / 'smote_viz.json'}")

    metrics_path = RESULTS_DIR / "metrics.json"
    existing = {}
    if metrics_path.exists():
        with open(metrics_path, "r", encoding="utf-8") as f:
            existing = json.load(f)
    existing.update(results)
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(existing, f, indent=2)
    print(f"Saved metrics to {metrics_path}")


if __name__ == "__main__":
    main()
