# CardioSense AI

A Transformer-based drug cardiac toxicity prediction platform. Built with React (Vite, TailwindCSS) and FastAPI.

## Prerequisites
- Node.js (v18+)
- Python 3.10+
- MongoDB instance (Atlas or local via Docker)

## Setup
1. Copy `.env.example` to `.env` in both the root directory and the `backend` directory, filling in appropriate values.
2. Install frontend dependencies: `npm run install:all`
3. Install backend dependencies: `npm run setup:backend`

## Running Locally
- **Frontend Only:** `npm run dev:frontend`
- **Backend Only:** `npm run dev:backend`

The web application runs on port `5173`. The backend runs on `8000`.

## Features
- Molecule drawing and SMILES String input for toxicity prediction (hERG blockade)
- Data balancing visualizations utilizing SMOTE
- Transformer Model Performance comparisons
- Interactive 3D molecular viewer 
- Scalable Batch CSV predictions and PDF reporting
