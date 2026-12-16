# CardioSense AI — Real Data & ML Documentation

## 1. Datasets Used
- **TDC `hERG_central` (`hERG_inhib`)**: 306,893 raw compounds (13,744 positives, 293,149 negatives). All 13,744 positives were retained and negatives were sampled to cap at 20,000 compounds.
- **TDC `hERG_Karim`**: 13,445 compounds (6,718 positives).
- **Combined & Deduplicated Dataset (`backend/data/processed.csv`)**: 33,419 unique valid canonical SMILES (20,443 toxic, 12,976 safe; class ratio 0.6117). Label conflicts were resolved conservatively by keeping label `1` (toxic).
- **ChEMBL `CHEMBL240` IC50 (`backend/data/herg_ic50.csv`)**: 3,000 real hERG IC50 records (`standard_type='IC50'`, `standard_units='nM'`, `standard_relation='='`), converted to `pIC50 = 9 - log10(IC50_nM)`.

## 2. Splitting & Imbalance Handling
- **Murcko Scaffold Split**: 70% train (23,393) / 15% val (5,012) / 15% test (5,014) grouped by RDKit Murcko scaffold so no scaffold leaks across splits.
- **Imbalance Handling**: `none`, `SMOTE`, `BorderlineSMOTE`, and `ADASYN` were applied **only** to the training split. Validation and test splits remain untouched.
- **Transformer Balancing**: Because SMOTE cannot interpolate discrete SMILES strings, `train_transformer.py` uses class-balanced oversampling with replacement on the training split.

## 3. Known Limitations & N/A Fields
- **`qt_prolongation_ms`**: Always `null`; the backend outputs `qt_risk_category` (`LOW` / `MODERATE` / `HIGH`) derived from hERG blockade probability rather than fabricating millisecond values.
- **`safety_margin`**: Computed only when the canonical SMILES matches a literature-cited entry in `backend/data/known_cmax.json`; otherwise `null` (rendered as `N/A`).
- **IC50 Regressor**: Trained on 3,000 ChEMBL `CHEMBL240` records using Morgan fingerprints (`R2 = 0.3753`, `RMSE = 0.7830` pIC50 units).

## 4. Verification Status
- Transformer test metrics are genuine: accuracy `0.7433`, ROC-AUC `0.8170`, F1 `0.7600`, precision `0.7529`, recall `0.7673`, MCC `0.4843`.
- SMOTE visualization reports `safe` as minority and `toxic` as majority. Synthetic points are safe oversampling points.
- MongoDB is required for Study History, saved queries, and lab notes. Database-unavailable endpoints return explicit empty or error states rather than fake records.
- hERG IC50 is joined to canonical SMILES from `backend/data/herg_ic50.csv`; unmatched records show `-`, not an empty unit string.
