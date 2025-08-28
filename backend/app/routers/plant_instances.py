from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List
from uuid import UUID

from app.database import get_db
from app.models import PlantInstance, Garden, Plant
from app.schemas import (
    PlantInstanceCreate, 
    PlantInstanceUpdate, 
    PlantInstance as PlantInstanceSchema
)

router = APIRouter(prefix="/plant-instances", tags=["plant-instances"])


@router.post("/", response_model=PlantInstanceSchema)
async def create_plant_instance(
    plant_instance: PlantInstanceCreate, 
    db: AsyncSession = Depends(get_db)
):
    # Verify garden and plant exist
    garden_result = await db.execute(select(Garden).where(Garden.id == plant_instance.garden_id))
    if not garden_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Garden not found")
    
    plant_result = await db.execute(select(Plant).where(Plant.id == plant_instance.plant_id))
    if not plant_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Plant not found")
    
    db_instance = PlantInstance(**plant_instance.model_dump())
    db.add(db_instance)
    await db.commit()
    await db.refresh(db_instance, ["plant"])
    return db_instance


@router.get("/garden/{garden_id}", response_model=List[PlantInstanceSchema])
async def get_plant_instances_by_garden(
    garden_id: UUID, 
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(PlantInstance)
        .options(selectinload(PlantInstance.plant))
        .where(PlantInstance.garden_id == garden_id)
    )
    instances = result.scalars().all()
    return instances


@router.get("/{instance_id}", response_model=PlantInstanceSchema)
async def get_plant_instance(instance_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(PlantInstance)
        .options(selectinload(PlantInstance.plant))
        .where(PlantInstance.id == instance_id)
    )
    instance = result.scalar_one_or_none()
    
    if not instance:
        raise HTTPException(status_code=404, detail="Plant instance not found")
    
    return instance


@router.put("/{instance_id}", response_model=PlantInstanceSchema)
async def update_plant_instance(
    instance_id: UUID, 
    instance_update: PlantInstanceUpdate, 
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(PlantInstance)
        .options(selectinload(PlantInstance.plant))
        .where(PlantInstance.id == instance_id)
    )
    db_instance = result.scalar_one_or_none()
    
    if not db_instance:
        raise HTTPException(status_code=404, detail="Plant instance not found")
    
    update_data = instance_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_instance, field, value)
    
    await db.commit()
    await db.refresh(db_instance)
    return db_instance


@router.delete("/{instance_id}")
async def delete_plant_instance(instance_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PlantInstance).where(PlantInstance.id == instance_id))
    db_instance = result.scalar_one_or_none()
    
    if not db_instance:
        raise HTTPException(status_code=404, detail="Plant instance not found")
    
    await db.delete(db_instance)
    await db.commit()
    return {"message": "Plant instance deleted successfully"}
