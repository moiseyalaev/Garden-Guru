from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List
from uuid import UUID
from datetime import datetime, timedelta

from app.database import get_db
from app.models import Garden, PlantInstance
from app.schemas import (
    GardenCreate, 
    GardenUpdate, 
    Garden as GardenSchema,
    GardenWithPlants,
    PlantInstanceWithHarvestDates
)

router = APIRouter(prefix="/gardens", tags=["gardens"])


@router.post("/", response_model=GardenSchema)
async def create_garden(garden: GardenCreate, db: AsyncSession = Depends(get_db)):
    db_garden = Garden(**garden.model_dump())
    db.add(db_garden)
    await db.commit()
    await db.refresh(db_garden)
    return db_garden


@router.get("/", response_model=List[GardenSchema])
async def get_gardens(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Garden))
    gardens = result.scalars().all()
    return gardens


@router.get("/{garden_id}", response_model=GardenWithPlants)
async def get_garden(garden_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Garden)
        .options(selectinload(Garden.plant_instances).selectinload(PlantInstance.plant))
        .where(Garden.id == garden_id)
    )
    garden = result.scalar_one_or_none()
    
    if not garden:
        raise HTTPException(status_code=404, detail="Garden not found")
    
    # Calculate harvest dates for each plant instance
    plant_instances_with_dates = []
    for instance in garden.plant_instances:
        first_harvest_date = instance.planted_date + timedelta(days=instance.plant.days_to_maturity)
        
        next_harvest_dates = []
        if instance.plant.is_continuous_harvest and instance.plant.harvest_frequency_days:
            # Calculate next 10 harvest dates for continuous producers
            for i in range(1, 11):
                next_date = first_harvest_date + timedelta(days=instance.plant.harvest_frequency_days * i)
                next_harvest_dates.append(next_date)
        
        plant_instance_with_dates = PlantInstanceWithHarvestDates(
            **instance.__dict__,
            plant=instance.plant,
            first_harvest_date=first_harvest_date,
            next_harvest_dates=next_harvest_dates
        )
        plant_instances_with_dates.append(plant_instance_with_dates)
    
    return GardenWithPlants(
        **garden.__dict__,
        plant_instances=plant_instances_with_dates
    )


@router.put("/{garden_id}", response_model=GardenSchema)
async def update_garden(
    garden_id: UUID, 
    garden_update: GardenUpdate, 
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Garden).where(Garden.id == garden_id))
    db_garden = result.scalar_one_or_none()
    
    if not db_garden:
        raise HTTPException(status_code=404, detail="Garden not found")
    
    update_data = garden_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_garden, field, value)
    
    await db.commit()
    await db.refresh(db_garden)
    return db_garden


@router.delete("/{garden_id}")
async def delete_garden(garden_id: UUID, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Garden).where(Garden.id == garden_id))
    db_garden = result.scalar_one_or_none()
    
    if not db_garden:
        raise HTTPException(status_code=404, detail="Garden not found")
    
    await db.delete(db_garden)
    await db.commit()
    return {"message": "Garden deleted successfully"}
