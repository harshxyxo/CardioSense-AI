"""
Phase 1: Prepare real hERG cardiotoxicity dataset from TDC (hERG_central, hERG_Karim)
and ChEMBL (CHEMBL240 IC50), compute RDKit descriptors & structural alerts,
perform Murcko scaffold split (70/15/15), save CSV/JSON, and populate MongoDB.
"""

import os
import json
import math
from pathlib import Path
from collections import defaultdict

import numpy as np
import pandas as pd
from dotenv import load_dotenv
from pymongo import MongoClient
from rdkit import Chem
from rdkit.Chem import Descriptors, Crippen, rdMolDescriptors
from rdkit.Chem.Scaffolds import MurckoScaffold

BASE_DIR = Path(__file__).resolve().parent.parent  # backend/
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

load_dotenv(BASE_DIR / ".env")

# SMARTS patterns for hERG-relevant structural alerts
ALERT_SMARTS = {
    "Basic Amine": "[NX3;H2,H1,H0;!$(NC=O);!$(NS=O);!$(N[a])]",
    "Piperidine": "C1CCNCC1",
    "Piperazine": "C1CNCCN1",
    "Indole": "c1ccc2[nH]ccc2c1",
    "Benzene Ring": "c1ccccc1",
    "Pyridine": "c1ccncc1",
}
COMPILED_ALERTS = {
    name: Chem.MolFromSmarts(smarts) for name, smarts in ALERT_SMARTS.items()
}


def canonicalize_smiles(smi: str):
    if not isinstance(smi, str) or not smi.strip():
        return None, None
    mol = Chem.MolFromSmiles(smi.strip())
    if mol is None:
        return None, None
    return Chem.MolToSmiles(mol, canonical=True), mol


def compute_descriptors(mol):
    mw = round(Descriptors.MolWt(mol), 2)
    logp = round(Crippen.MolLogP(mol), 2)
    hbd = int(rdMolDescriptors.CalcNumHBD(mol))
    hba = int(rdMolDescriptors.CalcNumHBA(mol))
    tpsa = round(rdMolDescriptors.CalcTPSA(mol), 2)
    rot_bonds = int(rdMolDescriptors.CalcNumRotatableBonds(mol))
    arom_rings = int(rdMolDescriptors.CalcNumAromaticRings(mol))

    try:
        core = MurckoScaffold.GetScaffoldForMol(mol)
        scaffold = Chem.MolToSmiles(core, canonical=True) if core else ""
    except Exception:
        scaffold = ""
    if not scaffold:
        scaffold = "acyclic"

    alerts = [
        name
        for name, pat in COMPILED_ALERTS.items()
        if pat is not None and mol.HasSubstructMatch(pat)
    ]

    return {
        "mw": mw,
        "logp": logp,
        "hbd": hbd,
        "hba": hba,
        "tpsa": tpsa,
        "rot_bonds": rot_bonds,
        "arom_rings": arom_rings,
        "scaffold": scaffold,
        "alerts": alerts,
    }


def scaffold_split(df: pd.DataFrame, train_frac=0.70, val_frac=0.15, seed=42):
    """Deterministic Murcko scaffold split (70/15/15)."""
    rng = np.random.RandomState(seed)
    scaffold_to_indices = defaultdict(list)
    for idx, scaf in enumerate(df["scaffold"]):
        scaffold_to_indices[scaf].append(idx)

    # Sort by size descending, shuffle ties deterministically
    scaffolds = list(scaffold_to_indices.keys())
    rng.shuffle(scaffolds)
    scaffolds.sort(key=lambda s: len(scaffold_to_indices[s]), reverse=True)

    n_total = len(df)
    n_train_target = int(train_frac * n_total)
    n_val_target = int(val_frac * n_total)

    train_idx, val_idx, test_idx = [], [], []
    for scaf in scaffolds:
        idxs = scaffold_to_indices[scaf]
        if len(train_idx) + len(idxs) <= n_train_target:
            train_idx.extend(idxs)
        elif len(val_idx) + len(idxs) <= n_val_target:
            val_idx.extend(idxs)
        else:
            test_idx.extend(idxs)

    splits = np.empty(n_total, dtype=object)
    splits[train_idx] = "train"
    splits[val_idx] = "val"
    splits[test_idx] = "test"
    return splits


def load_tdc_datasets():
    from tdc.single_pred import Tox

    print("Loading TDC hERG_central (hERG_inhib)...")
    data_central = Tox(name="hERG_central", label_name="hERG_inhib", path=str(DATA_DIR / "tdc_cache"))
    df_central = data_central.get_data()
    # Columns: Drug_ID, Drug, Y
    df_central = df_central.rename(columns={"Drug": "smiles", "Y": "label"})
    df_central["label"] = df_central["label"].astype(int)

    pos = df_central[df_central["label"] == 1]
    neg = df_central[df_central["label"] == 0]
    print(f"hERG_central raw: total={len(df_central)}, pos={len(pos)}, neg={len(neg)}")

    # Keep ALL positives; stratified-sample negatives if total > 20000
    max_total = 20000
    if len(df_central) > max_total:
        if len(pos) >= max_total:
            df_central_sampled = pos.copy()
        else:
            n_neg_keep = max_total - len(pos)
            neg_sampled = neg.sample(n=min(n_neg_keep, len(neg)), random_state=42)
            df_central_sampled = pd.concat([pos, neg_sampled], ignore_index=True)
    else:
        df_central_sampled = df_central.copy()

    df_central_sampled["source"] = "hERG_central"
    print(f"hERG_central sampled: total={len(df_central_sampled)}, pos={(df_central_sampled['label']==1).sum()}")

    print("Loading TDC hERG_Karim...")
    data_karim = Tox(name="hERG_Karim", path=str(DATA_DIR / "tdc_cache"))
    df_karim = data_karim.get_data()
    df_karim = df_karim.rename(columns={"Drug": "smiles", "Y": "label"})
    df_karim["label"] = df_karim["label"].astype(int)
    df_karim["source"] = "hERG_Karim"
    print(f"hERG_Karim raw: total={len(df_karim)}, pos={(df_karim['label']==1).sum()}")

    combined = pd.concat(
        [df_central_sampled[["smiles", "label", "source"]], df_karim[["smiles", "label", "source"]]],
        ignore_index=True,
    )
    return combined


def fetch_chembl_ic50(max_records=3000):
    import time
    import requests

    print("Fetching hERG IC50 data from ChEMBL (CHEMBL240)...")
    url = "https://www.ebi.ac.uk/chembl/api/data/activity.json"
    params = {
        "target_chembl_id": "CHEMBL240",
        "standard_type": "IC50",
        "standard_units": "nM",
        "standard_relation": "=",
        "limit": 500,
        "offset": 0,
    }
    rows = []
    seen = set()
    while len(rows) < max_records:
        resp = None
        for attempt in range(4):
            try:
                resp = requests.get(url, params=params, timeout=30)
                if resp.status_code == 200:
                    break
                print(f"ChEMBL HTTP {resp.status_code}, retrying...")
            except Exception as e:
                print(f"ChEMBL request error: {e}, retrying...")
            time.sleep(2 ** attempt)
        if resp is None or resp.status_code != 200:
            if rows:
                print(f"Stopping ChEMBL fetch early with {len(rows)} records.")
                break
            raise RuntimeError(f"ChEMBL API failed with status {resp.status_code if resp else 'None'}")

        data = resp.json()
        activities = data.get("activities", [])
        if not activities:
            break
        for item in activities:
            if len(rows) >= max_records:
                break
            smi = item.get("canonical_smiles")
            val = item.get("standard_value")
            if not smi or val is None:
                continue
            try:
                ic50_nm = float(val)
                if ic50_nm <= 0:
                    continue
            except (ValueError, TypeError):
                continue

            can_smi, _ = canonicalize_smiles(smi)
            if not can_smi or can_smi in seen:
                continue
            seen.add(can_smi)
            pic50 = 9.0 - math.log10(ic50_nm)
            rows.append({"smiles": can_smi, "ic50_nm": ic50_nm, "pic50": round(pic50, 4)})

        if not data.get("page_meta", {}).get("next"):
            break
        params["offset"] += params["limit"]

    df_ic50 = pd.DataFrame(rows)
    ic50_path = DATA_DIR / "herg_ic50.csv"
    df_ic50.to_csv(ic50_path, index=False)
    print(f"Saved {len(df_ic50)} ChEMBL IC50 records to {ic50_path}")
    return df_ic50


def main():
    processed_path = DATA_DIR / "processed.csv"
    if processed_path.exists():
        print(f"Loading existing {processed_path}...")
        df = pd.read_csv(processed_path)
        import ast
        if "alerts" in df.columns:
            df["alerts"] = df["alerts"].apply(lambda x: ast.literal_eval(x) if isinstance(x, str) else [])
    else:
        raw_df = load_tdc_datasets()

        # Canonicalize & deduplicate (if conflict, keep label=1)
        records = {}
        invalid_count = 0
        for _, row in raw_df.iterrows():
            can_smi, mol = canonicalize_smiles(row["smiles"])
            if can_smi is None:
                invalid_count += 1
                continue
            lbl = int(row["label"])
            src = row["source"]
            if can_smi in records:
                if lbl == 1:
                    records[can_smi]["label"] = 1
                if src not in records[can_smi]["sources"]:
                    records[can_smi]["sources"].append(src)
            else:
                records[can_smi] = {"mol": mol, "label": lbl, "sources": [src]}

        print(f"Canonicalized: {len(records)} unique valid compounds (dropped {invalid_count} invalid SMILES)")

        rows = []
        for idx, (smi, info) in enumerate(records.items(), start=1):
            desc = compute_descriptors(info["mol"])
            rows.append(
                {
                    "compound_id": f"CS-{idx:05d}",
                    "smiles": smi,
                    "source": info["sources"][0],
                    "label": info["label"],
                    **desc,
                }
            )

        df = pd.DataFrame(rows)
        df["split"] = scaffold_split(df, train_frac=0.70, val_frac=0.15, seed=42)

        df.to_csv(processed_path, index=False)
        print(f"Saved processed dataset to {processed_path}")

    # Stats
    total = int(len(df))
    toxic = int((df["label"] == 1).sum())
    safe = int((df["label"] == 0).sum())
    per_source = {str(k): int(v) for k, v in df["source"].value_counts().to_dict().items()}
    split_counts = {str(k): int(v) for k, v in df["split"].value_counts().to_dict().items()}
    stats = {
        "total": total,
        "toxic": toxic,
        "safe": safe,
        "class_ratio": round(toxic / total, 4) if total else 0.0,
        "per_source": per_source,
        "splits": split_counts,
    }
    stats_path = DATA_DIR / "dataset_stats.json"
    with open(stats_path, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)
    print("Dataset stats:", json.dumps(stats, indent=2))

    # Fetch ChEMBL IC50
    fetch_chembl_ic50(max_records=3000)

    # Insert into MongoDB
    mongo_uri = os.getenv("MONGODB_URI")
    if not mongo_uri:
        raise RuntimeError("MONGODB_URI not set in backend/.env")
    client = MongoClient(mongo_uri, serverSelectionTimeoutMS=10000)
    db = client["cardiosense_db"]
    col = db["drug_database"]
    col.drop()
    docs = df.to_dict(orient="records")
    # Insert in chunks of 2000
    for i in range(0, len(docs), 2000):
        col.insert_many(docs[i : i + 2000])
    col.create_index("compound_id")
    col.create_index("smiles")
    col.create_index("label")
    col.create_index("source")
    print(f"Inserted {len(docs)} documents into MongoDB cardiosense_db.drug_database")


if __name__ == "__main__":
    main()
