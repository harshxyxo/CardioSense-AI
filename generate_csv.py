import random
import csv

def generate_mock_csv():
    headers = ["compound_id", "drug_name", "smiles", "herg_ic50_um", "toxicity_label", "source", "mw", "logp", "hbd", "hba", "psa"]
    
    specific_drugs = [
        ["CHEMBL1", "Dofetilide", "CN(C)CCc1ccc(NS(=O)(=O)c2ccc(NC(=O)c3cnccn3)cc2)cc1", 0.01, 1, "CardioTox DB", 441.5, 2.04, 4, 8],
        ["CHEMBL2", "Terfenadine", "C(C)(C)(C)c1ccc(C(O)CCCN2CCC(C(O)(c3ccccc3)c3ccccc3)CC2)cc1", 0.2, 1, "CardioTox DB", 471.7, 3.16, 2, 3],
        ["CHEMBL3", "Amiodarone", "CCCCc1oc2c(I)c(=O)c(I)c(c2c1=O)CCN(CC)CC...", 0.1, 1, "ChEMBL", 645.3, 7.57, 0, 3],
        ["CHEMBL4", "Sotalol", "CC(NS(=O)(=O)c1ccc(N)cc1)Cc1ccccc1", 0.5, 1, "ToxCast", 272.4, 0.48, 3, 4],
        ["CHEMBL5", "Astemizole", "Fc1ccc(CCN2CCC(Nc3nc4ccc(OC)cc4n3)CC2)cc1", 0.9, 1, "ChEMBL", 458.6, 4.25, 1, 5],
        ["CHEMBL6", "Aspirin", "CC(=O)Oc1ccccc1C(=O)O", 105.0, 0, "ChEMBL", 180.2, 1.19, 1, 3],
        ["CHEMBL7", "Metformin", "CN(C)C(=N)NC(=N)N", 1100.0, 0, "ToxCast", 129.2, -1.43, 4, 3],
        ["CHEMBL8", "Atorvastatin", "CC(C)c1n(CC...)...", 150.0, 0, "ChEMBL", 558.6, 4.46, 2, 6],
        ["CHEMBL9", "Ibuprofen", "CC(C)Cc1ccc(CC(C)C(=O)O)cc1", 200.0, 0, "CardioTox DB", 206.3, 3.97, 1, 1],
        ["CHEMBL10", "Metoprolol", "COCCC...", 300.0, 0, "ChEMBL", 267.4, 1.88, 2, 3]
    ]
    
    rows = specific_drugs.copy()
    sources = ["ChEMBL", "ToxCast", "CardioTox DB"]
    
    # Generate remaining 490 rows
    for i in range(11, 501):
        compound_id = f"CHEMBL{i}"
        drug_name = f"Drug_{i}"
        smiles = f"C(C{random.randint(1,10)})(N{random.randint(1,5)})"
        
        # Determine toxicity based on some heuristic for realism
        mw = round(random.uniform(150, 700), 1)
        logp = round(random.uniform(-2, 7), 2)
        hbd = random.randint(0, 6)
        hba = random.randint(1, 10)
        psa = round(random.uniform(20, 150), 1)
        
        is_toxic = mw > 400 and logp > 3.5 and random.random() > 0.3
        if is_toxic:
            toxicity_label = 1
            herg_ic50_um = round(random.uniform(0.01, 5.0), 2)
        else:
            toxicity_label = 0
            herg_ic50_um = round(random.uniform(10.0, 200.0), 2)
            
        source = random.choice(sources)
        
        rows.append([compound_id, drug_name, smiles, herg_ic50_um, toxicity_label, source, mw, logp, hbd, hba, psa])
    
    with open("backend/data/cardiotox_db.csv", "w", newline='') as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(rows)

if __name__ == "__main__":
    generate_mock_csv()
