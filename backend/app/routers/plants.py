from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from uuid import UUID

from app.database import get_db
from app.models import Plant
from app.schemas import PlantCreate, PlantUpdate, Plant as PlantSchema

router = APIRouter(prefix="/plants", tags=["plants"])


@router.post("/", response_model=PlantSchema)
async def create_plant(plant: PlantCreate, db: AsyncSession = Depends(get_db)):
    db_plant = Plant(**plant.model_dump())
    db.add(db_plant)
    try:
        await db.commit()
        await db.refresh(db_plant)
        return db_plant
    except Exception:
        await db.rollback()
        raise HTTPException(status_code=400, detail="Plant name already exists")


@router.get("/", response_model=List[PlantSchema])
async def get_plants(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Plant))
    plants = result.scalars().all()
    return plants


@router.get("/{plant_id}", response_model=PlantSchema)
async def get_plant(plant_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Plant).where(Plant.id == plant_id))
    plant = result.scalar_one_or_none()
    
    if not plant:
        raise HTTPException(status_code=404, detail="Plant not found")
    
    return plant


@router.put("/{plant_id}", response_model=PlantSchema)
async def update_plant(
    plant_id: UUID, 
    plant_update: PlantUpdate, 
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Plant).where(Plant.id == plant_id))
    db_plant = result.scalar_one_or_none()
    
    if not db_plant:
        raise HTTPException(status_code=404, detail="Plant not found")
    
    update_data = plant_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_plant, field, value)
    
    try:
        await db.commit()
        await db.refresh(db_plant)
        return db_plant
    except Exception:
        await db.rollback()
        raise HTTPException(status_code=400, detail="Plant name already exists")


@router.delete("/{plant_id}")
async def delete_plant(plant_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Plant).where(Plant.id == plant_id))
    db_plant = result.scalar_one_or_none()
    
    if not db_plant:
        raise HTTPException(status_code=404, detail="Plant not found")
    
    await db.delete(db_plant)
    await db.commit()
    return {"message": "Plant deleted successfully"}
