import os
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, text
from sqlalchemy.orm import Session
from typing import Annotated

from . import models, schemas
from .db import Base, engine, get_db

from . import auth
from .auth import get_current_user


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Simple bootstrap. Swap for Alembic migrations when the schema grows.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Capstone API", lifespan=lifespan)
app.include_router(auth.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

user_dependency = Annotated[dict, Depends(get_current_user)]

@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok"}


@app.get("/", status_code=status.HTTP_200_OK)
async def user(user: user_dependency, db: Session = Depends(get_db)):
    if user is None:
        raise HTTPException(status_code=401, detail='Authentication Failed')
    return {"User": user}


@app.get("/api/archived-trips", response_model=list[schemas.TripRead], dependencies=[Depends(get_current_user)])
def list_trips(db: Session = Depends(get_db)):
    """ Gets all trips and their data """
    return db.scalars(select(models.Trip).where(models.Trip.archived==True).order_by(models.Trip.id)).all()


@app.get("/api/active-trips", response_model=list[schemas.TripRead], dependencies=[Depends(get_current_user)])
def list_active_trips(db: Session = Depends(get_db)):
    """ Gets all trips and their data """
    return db.scalars(select(models.Trip).where(models.Trip.archived==False).order_by(models.Trip.id)).all()


@app.post("/api/trips", response_model=schemas.TripRead, status_code=201, dependencies=[Depends(get_current_user)])
def create_item(payload: schemas.TripCreate, db: Session = Depends(get_db)):
    """ Creates a trip and adds it to the database """
    trip = models.Trip(**payload.model_dump())
    db.add(trip)
    db.commit()
    return trip


@app.patch("/api/trips/{trip_id}", response_model=schemas.TripRead, dependencies=[Depends(get_current_user)])
def update_trip(trip_id: int, new_trip: schemas.TripUpdate, db: Session = Depends(get_db)):
    """ Updating an existing trip by id """
    trip = db.get(models.Trip, trip_id)
    if trip.id == trip_id:
        if new_trip.name is not None:
            trip.name = new_trip.name
        if new_trip.trip_type is not None:
            trip.trip_type = new_trip.trip_type
        if new_trip.location is not None:
            trip.location = new_trip.location
        if new_trip.start_date is not None:
            trip.start_date = new_trip.start_date
        if new_trip.end_date is not None:
            trip.end_date = new_trip.end_date
        if new_trip.cost is not None:
            trip.cost = new_trip.cost
        if new_trip.archived is not None:
            trip.archived = new_trip.archived
        db.commit()
        return trip
    else:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found")

    
@app.delete("/api/trips/{trip_id}", status_code=204, dependencies=[Depends(get_current_user)])
def delete_item(trip_id: int, db: Session = Depends(get_db)):
    """ Deleting a trip by id """
    trip = db.get(models.Trip, trip_id)
    if trip.id is not trip_id:
        raise HTTPException(status_code=404, detail="Trip not found")
    db.delete(trip)
    db.commit()
        
        

