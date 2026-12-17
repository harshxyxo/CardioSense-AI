"""
Real ML Predictor for CardioSense AI.
Replaces mock_predictor.py completely. Never falls back to fake data.
"""

import json
import math
from pathlib import Path
from typing import Optional

import joblib
import numpy as np
import shap
from rdkit import Chem
from rdkit.Chem import AllChem, Crippen, Descriptors, rdFingerprintGenerator, rdMolDescriptors
from rdkit.Chem.Draw import rdMolDraw2D

BASE_DIR = Path(__file__).resolve().parent.parent  # backend/
DATA_DIR = BASE_DIR / "data"
MODELS_DIR = BASE_DIR / "ml" / "models"
RESULTS_DIR = BASE_DIR / "ml" / "results"

DESC_COLS = ["mw", "logp", "hbd", "hba", "tpsa", "rot_bonds", "arom_rings"]
FP_GEN = rdFingerprintGenerator.GetMorganGenerator(radius=2, fpSize=2048)


class RealPredictor:
    def __init__(self):
        self.rf_model = self._load_joblib(MODELS_DIR / "rf_model.joblib")
        self.xgb_model = self._load_joblib(MODELS_DIR / "xgboost_model.joblib")
        self.scaler = self._load_joblib(MODELS_DIR / "descriptor_scaler.joblib")
        self.ic50_reg = self._load_joblib(MODELS_DIR / "ic50_regressor.joblib")

        cmax_path = DATA_DIR / "known_cmax.json"
        if cmax_path.exists():
            with open(cmax_path, "r", encoding="utf-8") as f:
                self.known_cmax = json.load(f)
        else:
            self.known_cmax = {}

        # Check transformer availability
        self.transformer_dir = MODELS_DIR / "chemberta_herg"
        self._tf_model = None
        self._tf_tokenizer = None
        self.transformer_ready, self.transformer_unavailable_reason = (
            self._check_transformer_availability()
        )

        # SHAP TreeExplainer (lazy or on init)
        self._xgb_explainer = shap.TreeExplainer(self.xgb_model) if self.xgb_model is not None else None
        self._rf_explainer = shap.TreeExplainer(self.rf_model) if self.rf_model is not None else None

    @staticmethod
    def _load_joblib(path: Path):
        if path.exists():
            return joblib.load(path)
        return None

    def _check_transformer_availability(self) -> tuple[bool, Optional[str]]:
        required_files = ["config.json"]
        missing_files = [name for name in required_files if not (self.transformer_dir / name).is_file()]
        weight_files = ("model.safetensors", "pytorch_model.bin")
        tokenizer_files = ("tokenizer.json", "vocab.json", "vocab.txt", "spiece.model")
        if not any((self.transformer_dir / name).is_file() for name in weight_files):
            missing_files.append("model.safetensors or pytorch_model.bin")
        if not any((self.transformer_dir / name).is_file() for name in tokenizer_files):
            missing_files.append("tokenizer files")
        if missing_files:
            return False, f"Transformer artifacts unavailable; missing: {', '.join(missing_files)}"

        try:
            import torch
            from transformers import AutoModelForSequenceClassification, AutoTokenizer
        except (ImportError, OSError, RuntimeError) as exc:
            return False, f"Transformer dependencies unavailable: {type(exc).__name__}: {exc}"
        return True, None

    def _load_transformer(self):
        if not self.transformer_ready:
            raise RuntimeError(
                self.transformer_unavailable_reason or "Transformer model is unavailable."
            )
        if self._tf_model is None:
            try:
                import torch
                from transformers import AutoModelForSequenceClassification, AutoTokenizer

                self._tf_tokenizer = AutoTokenizer.from_pretrained(self.transformer_dir)
                self._tf_model = AutoModelForSequenceClassification.from_pretrained(
                    self.transformer_dir, output_attentions=True
                )
                self._tf_model.eval()
            except (ImportError, OSError, RuntimeError) as exc:
                self.transformer_ready = False
                self.transformer_unavailable_reason = (
                    f"Transformer model could not be loaded: {type(exc).__name__}: {exc}"
                )
                raise RuntimeError(self.transformer_unavailable_reason) from exc
        return self._tf_model, self._tf_tokenizer

    @staticmethod
    def validate_smiles(smiles: str):
        if not isinstance(smiles, str) or not smiles.strip():
            raise ValueError("SMILES string is empty.")
        mol = Chem.MolFromSmiles(smiles.strip())
        if mol is None:
            raise ValueError(f"Invalid SMILES string: '{smiles}'")
        canon = Chem.MolToSmiles(mol, canonical=True)
        return canon, mol

    @staticmethod
    def compute_descriptors_dict(mol):
        return {
            "mw": round(float(Descriptors.MolWt(mol)), 2),
            "logp": round(float(Crippen.MolLogP(mol)), 2),
            "hbd": int(rdMolDescriptors.CalcNumHBD(mol)),
            "hba": int(rdMolDescriptors.CalcNumHBA(mol)),
            "tpsa": round(float(rdMolDescriptors.CalcTPSA(mol)), 2),
            "rot_bonds": int(rdMolDescriptors.CalcNumRotatableBonds(mol)),
            "arom_rings": int(rdMolDescriptors.CalcNumAromaticRings(mol)),
        }

    def featurize(self, mol):
        fp = FP_GEN.GetFingerprintAsNumPy(mol).astype(np.float32).reshape(1, -1)
        desc_dict = self.compute_descriptors_dict(mol)
        desc_arr = np.array([[desc_dict[c] for c in DESC_COLS]], dtype=np.float32)
        if self.scaler is not None:
            desc_scaled = self.scaler.transform(desc_arr)
        else:
            desc_scaled = desc_arr
        X = np.hstack([fp, desc_scaled])
        return X, fp, desc_dict

    def _compute_atom_scores(self, mol, model_name: str, canon_smiles: str) -> list[float]:
        n_atoms = mol.GetNumAtoms()
        if n_atoms == 0:
            return []

        if model_name == "transformer" and self.transformer_ready:
            try:
                import torch

                tf_model, tf_tok = self._load_transformer()
                inputs = tf_tok(canon_smiles, return_tensors="pt", truncation=True, max_length=128)
                with torch.no_grad():
                    out = tf_model(**inputs)
                # Average last layer attention heads for [CLS] token
                last_attn = out.attentions[-1][0].mean(dim=0)[0].cpu().numpy()
                # Map token attentions to atoms proportionally
                scores = np.interp(
                    np.linspace(0, len(last_attn) - 1, n_atoms),
                    np.arange(len(last_attn)),
                    last_attn,
                )
                if scores.max() > scores.min():
                    scores = (scores - scores.min()) / (scores.max() - scores.min())
                return [round(float(s), 4) for s in scores]
            except Exception:
                pass

        # Fallback: absolute RDKit Crippen logP atom contributions (lipophilicity proxy)
        contribs = Crippen._GetAtomContribs(mol)
        raw = np.array([abs(c[0]) for c in contribs], dtype=float)
        if raw.max() > raw.min():
            raw = (raw - raw.min()) / (raw.max() - raw.min())
        else:
            raw = np.zeros(n_atoms, dtype=float)
        return [round(float(s), 4) for s in raw]

    def predict(
        self,
        smiles: str,
        model_name: str = "xgboost",
        threshold: float = 0.5,
        include_heatmap: bool = True,
    ) -> dict:
        canon, mol = self.validate_smiles(smiles)
        X, fp, desc = self.featurize(mol)

        model_key = model_name.lower()
        uncertainty = None

        if model_key == "rf":
            if self.rf_model is None:
                raise RuntimeError("RandomForest model not trained/loaded.")
            p = float(self.rf_model.predict_proba(X)[0, 1])
            tree_probs = [float(t.predict_proba(X)[0, 1]) for t in self.rf_model.estimators_]
            uncertainty = round(float(np.std(tree_probs)), 4)
        elif model_key == "xgboost":
            if self.xgb_model is None:
                raise RuntimeError("XGBoost model not trained/loaded.")
            p = float(self.xgb_model.predict_proba(X)[0, 1])
        elif model_key == "transformer":
            import torch

            tf_model, tf_tok = self._load_transformer()
            inputs = tf_tok(canon, return_tensors="pt", truncation=True, max_length=128)
            # Monte Carlo Dropout (30 passes)
            tf_model.train()
            mc_probs = []
            with torch.no_grad():
                for _ in range(30):
                    out = tf_model(**inputs)
                    mc_probs.append(float(torch.softmax(out.logits, dim=-1)[0, 1].item()))
            tf_model.eval()
            p = float(np.mean(mc_probs))
            uncertainty = round(float(np.std(mc_probs)), 4)
        else:
            raise ValueError(f"Unknown model: {model_name}. Choose 'transformer', 'rf', or 'xgboost'.")

        toxicity_label = "CARDIOTOXIC" if p >= threshold else "SAFE"
        confidence_score = round(max(p, 1.0 - p), 4)
        herg_risk_score = round(p, 4)
        herg_risk_level = "HIGH" if p >= 0.7 else ("MEDIUM" if p >= 0.4 else "LOW")
        qt_risk_category = "HIGH" if p >= 0.7 else ("MODERATE" if p >= 0.4 else "LOW")

        # Real IC50 from regressor
        ic50_nm = None
        if self.ic50_reg is not None:
            pic50 = float(self.ic50_reg.predict(fp)[0])
            ic50_nm = round(float(10.0 ** (9.0 - pic50)), 2)

        # Safety margin only from curated known_cmax.json
        safety_margin = None
        cmax_entry = self.known_cmax.get(canon)
        if cmax_entry and ic50_nm is not None and cmax_entry.get("free_cmax_um", 0) > 0:
            ic50_um = ic50_nm / 1000.0
            safety_margin = round(ic50_um / float(cmax_entry["free_cmax_um"]), 2)

        # SHAP values on the 7 descriptor features
        shap_list = []
        shap_source = "unavailable"
        explainer = self._rf_explainer if model_key == "rf" else self._xgb_explainer
        if explainer is not None:
            try:
                sv = explainer.shap_values(X)
                if isinstance(sv, list):
                    sv_arr = sv[1][0]
                elif sv.ndim == 3:
                    sv_arr = sv[0, :, 1]
                else:
                    sv_arr = sv[0]
                desc_sv = sv_arr[-len(DESC_COLS) :]
                shap_list = sorted(
                    [{"feature": col, "value": round(float(val), 4)} for col, val in zip(DESC_COLS, desc_sv)],
                    key=lambda x: abs(x["value"]),
                    reverse=True,
                )
                shap_source = (
                    "rf_tree_explainer"
                    if model_key == "rf"
                    else ("xgboost_proxy_for_transformer" if model_key == "transformer" else "xgboost_tree_explainer")
                )
            except Exception:
                shap_list = []

        atom_scores = self._compute_atom_scores(mol, model_key, canon) if include_heatmap else []

        return {
            "smiles": canon,
            "model_used": model_key,
            "threshold": threshold,
            "toxicity_label": toxicity_label,
            "probability": round(p, 4),
            "confidence_score": confidence_score,
            "herg_risk_score": herg_risk_score,
            "herg_risk_level": herg_risk_level,
            "ic50_nm": ic50_nm,
            "qt_prolongation_ms": None,
            "qt_risk_category": qt_risk_category,
            "safety_margin": safety_margin,
            "uncertainty": uncertainty,
            "descriptors": desc,
            "shap_values": shap_list,
            "shap_source": shap_source,
            "attention_weights": atom_scores,
        }

    def render_2d_svg(self, smiles: str, atom_scores: Optional[list[float]] = None) -> str:
        _, mol = self.validate_smiles(smiles)
        drawer = rdMolDraw2D.MolDraw2DSVG(360, 260)
        opts = drawer.drawOptions()
        opts.clearBackground = False

        if atom_scores and len(atom_scores) == mol.GetNumAtoms():
            highlight_atoms = list(range(mol.GetNumAtoms()))
            highlight_colors = {}
            for idx, s in enumerate(atom_scores):
                s_clamped = max(0.0, min(1.0, float(s)))
                if s_clamped < 0.5:
                    # Teal (0, 0.83, 0.67) -> Amber (0.96, 0.62, 0.04)
                    t = s_clamped * 2.0
                    r = 0.0 + t * 0.96
                    g = 0.83 - t * 0.21
                    b = 0.67 - t * 0.63
                else:
                    # Amber -> Red (0.94, 0.27, 0.27)
                    t = (s_clamped - 0.5) * 2.0
                    r = 0.96 - t * 0.02
                    g = 0.62 - t * 0.35
                    b = 0.04 + t * 0.23
                highlight_colors[idx] = (r, g, b)
            drawer.DrawMolecule(
                mol,
                highlightAtoms=highlight_atoms,
                highlightAtomColors=highlight_colors,
            )
        else:
            drawer.DrawMolecule(mol)

        drawer.FinishDrawing()
        return drawer.GetDrawingText()

    def generate_3d_structure(self, smiles: str) -> dict:
        canon, mol = self.validate_smiles(smiles)
        desc = self.compute_descriptors_dict(mol)
        formula = rdMolDescriptors.CalcMolFormula(mol)

        mol_h = Chem.AddHs(mol)
        status = AllChem.EmbedMolecule(mol_h, randomSeed=42)
        if status == -1:
            AllChem.EmbedMolecule(mol_h, useRandomCoords=True, randomSeed=42)
        try:
            AllChem.MMFFOptimizeMolecule(mol_h)
        except Exception:
            pass
        try:
            AllChem.ComputeGasteigerCharges(mol_h)
        except Exception:
            pass

        conf = mol_h.GetConformer()
        heavy_scores = self._compute_atom_scores(mol, "xgboost", canon)

        atoms = []
        for idx, atom in enumerate(mol_h.GetAtoms()):
            pos = conf.GetAtomPosition(idx)
            charge = 0.0
            if atom.HasProp("_GasteigerCharge"):
                try:
                    c = float(atom.GetProp("_GasteigerCharge"))
                    charge = 0.0 if math.isnan(c) else round(c, 4)
                except ValueError:
                    charge = 0.0
            attn = heavy_scores[idx] if idx < len(heavy_scores) else 0.1
            atoms.append(
                {
                    "element": atom.GetSymbol(),
                    "x": round(float(pos.x), 4),
                    "y": round(float(pos.y), 4),
                    "z": round(float(pos.z), 4),
                    "attention": attn,
                    "charge": charge,
                }
            )

        bonds = []
        for bond in mol_h.GetBonds():
            bonds.append(
                {
                    "a": bond.GetBeginAtomIdx(),
                    "b": bond.GetEndAtomIdx(),
                    "order": int(round(bond.GetBondTypeAsDouble())),
                }
            )

        return {
            "smiles": canon,
            "formula": formula,
            "mol_weight": desc["mw"],
            "logp": desc["logp"],
            "hbd": desc["hbd"],
            "hba": desc["hba"],
            "atoms": atoms,
            "bonds": bonds,
        }


predictor = RealPredictor()
