from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pymongo import MongoClient
import os
from typing import Optional
from dotenv import load_dotenv

from routes import predict, batch, interaction, dataset, models, persistence
from ml.predictor import predictor

load_dotenv()

app = FastAPI(title="CardioSense AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGODB_DB", "cardiosense_db")

try:
    client = MongoClient(MONGO_URI)
    db = client[MONGO_DB]
    print("Connected to MongoDB")
except Exception as e:
    print(f"Failed to connect to MongoDB: {e}")
    db = None

# Pass DB to routes (for simplicity in this mock, we can set app.state.db or inject)
app.state.db = db

# Include routers
app.include_router(predict.router, prefix="/api")
app.include_router(batch.router, prefix="/api")
app.include_router(interaction.router, prefix="/api")
app.include_router(dataset.router, prefix="/api")
app.include_router(models.router, prefix="/api")
app.include_router(persistence.router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "CardioSense AI Backend API V2.4.1 is running."}

class StructureImageRequest(BaseModel):
    smiles: str
    atom_scores: Optional[list[float]] = None


class Structure3DRequest(BaseModel):
    smiles: str


@app.post("/api/structure/image")
def get_structure_image(body: StructureImageRequest):
    try:
        svg = predictor.render_2d_svg(body.smiles, body.atom_scores)
        return {"svg": svg}
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))


@app.post("/api/structure/3d")
def get_structure_3d(body: Structure3DRequest):
    try:
        return predictor.generate_3d_structure(body.smiles)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))


class StructureSdfRequest(BaseModel):
    smiles: str


@app.post("/api/structure/sdf")
def get_structure_sdf(body: StructureSdfRequest):
    from fastapi.responses import Response
    from rdkit import Chem
    canon, mol = predictor.validate_smiles(body.smiles)
    mol = Chem.AddHs(mol)
    from rdkit.Chem import AllChem
    AllChem.EmbedMolecule(mol, randomSeed=42)
    block = Chem.MolToMolBlock(mol)
    return Response(content=block, media_type="chemical/x-mdl-molfile",
                    headers={"Content-Disposition": "attachment; filename=molecule.mol"})


@app.get("/api/health")
def health():
    from ml.predictor import predictor
    db_ok = False
    compounds = 0
    if app.state.db is not None:
        try:
            app.state.db.command("ping")
            db_ok = True
            compounds = app.state.db["drug_database"].count_documents({})
        except Exception:
            db_ok = False
    return {
        "models": {
            "rf": predictor.rf_model is not None,
            "xgboost": predictor.xgb_model is not None,
            "transformer": predictor.transformer_ready,
        },
        "model_errors": (
            {"transformer": predictor.transformer_unavailable_reason}
            if not predictor.transformer_ready
            else {}
        ),
        "db": db_ok,
        "compounds": compounds,
    }
