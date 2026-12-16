from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from datetime import datetime, timezone
from typing import Optional

router = APIRouter()

class SavedQuery(BaseModel):
    name: str
    filters: dict

class Note(BaseModel):
    title: str
    text: str

@router.post("/saved-queries")
def save_query(body: SavedQuery, request: Request):
    db=request.app.state.db
    if db is None: raise HTTPException(503,"Database unavailable")
    doc={"name":body.name,"filters":body.filters,"timestamp":datetime.now(timezone.utc).isoformat()}
    result=db["saved_queries"].insert_one(doc)
    doc["id"]=str(result.inserted_id); doc.pop("_id",None)
    return doc

@router.get("/saved-queries")
def list_queries(request:Request):
    db=request.app.state.db
    if db is None: return []
    docs=list(db["saved_queries"].find({},{"_id":0}).sort("timestamp",-1))
    return {"items":docs}

@router.delete("/saved-queries/{name}")
def delete_query(name:str,request:Request):
    db=request.app.state.db
    if db is None: raise HTTPException(503,"Database unavailable")
    db["saved_queries"].delete_one({"name":name})
    return {"deleted":True}

@router.post("/notes")
def create_note(body:Note,request:Request):
    db=request.app.state.db
    if db is None: raise HTTPException(503,"Database unavailable")
    doc={"title":body.title,"text":body.text,"timestamp":datetime.now(timezone.utc).isoformat()}
    result=db["notes"].insert_one(doc)
    doc["id"]=str(result.inserted_id)
    doc.pop("_id",None)
    return doc

@router.get("/notes")
def list_notes(request:Request):
    db=request.app.state.db
    if db is None: return []
    return {"items":list(db["notes"].find({},{"_id":0}).sort("timestamp",-1))}

@router.put("/notes/{title}")
def update_note(title:str,body:Note,request:Request):
    db=request.app.state.db
    if db is None: raise HTTPException(503,"Database unavailable")
    result=db["notes"].update_one({"title":title},{"$set":{"title":body.title,"text":body.text,"timestamp":datetime.now(timezone.utc).isoformat()}})
    if not result.matched_count: raise HTTPException(404,"Note not found")
    return {"updated":True}

@router.delete("/notes/{title}")
def delete_note(title:str,request:Request):
    db=request.app.state.db
    if db is None: raise HTTPException(503,"Database unavailable")
    db["notes"].delete_one({"title":title})
    return {"deleted":True}
