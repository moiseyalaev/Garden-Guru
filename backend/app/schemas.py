from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional
from uuid import UUID


class GardenBase(BaseModel):
    name: str
    length: float = Field(gt=0, description="Garden length must be positive")
    width: float = Field(gt=0, description="Garden width must be positive")
    unit: str = Field(default="feet", pattern="^(feet|meters)$")


class GardenCreate(GardenBase):
    pass


class GardenUpdate(BaseModel):
    name: Optional[str] = None
    length: Optional[float] = Field(None, gt=0)
    width: Optional[float] = Field(None, gt=0)
    unit: Optional[str] = Field(None, pattern="^(feet|meters)$")


class Garden(GardenBase):
    id: UUID
    created_at: datetime

    model_config = {"from_attributes": True}


class PlantBase(BaseModel):
    name: str
    days_to_maturity: int = Field(gt=0, description="Days to maturity must be positive")
    harvest_frequency_days: Optional[int] = Field(None, gt=0)
    is_continuous_harvest: bool = False
    description: Optional[str] = None


class PlantCreate(PlantBase):
    pass


class PlantUpdate(BaseModel):
    name: Optional[str] = None
    days_to_maturity: Optional[int] = Field(None, gt=0)
    harvest_frequency_days: Optional[int] = Field(None, gt=0)
    is_continuous_harvest: Optional[bool] = None
    description: Optional[str] = None


class Plant(PlantBase):
    id: UUID
    created_at: datetime

    model_config = {"from_attributes": True}


class PlantInstanceBase(BaseModel):
    garden_id: UUID
    plant_id: UUID
    planted_date: datetime
    x_position: Optional[float] = None
    y_position: Optional[float] = None
    notes: Optional[str] = None


class PlantInstanceCreate(PlantInstanceBase):
    pass


class PlantInstanceUpdate(BaseModel):
    planted_date: Optional[datetime] = None
    x_position: Optional[float] = None
    y_position: Optional[float] = None
    notes: Optional[str] = None


class PlantInstance(PlantInstanceBase):
    id: UUID
    created_at: datetime
    plant: Plant
    
    model_config = {"from_attributes": True}


class PlantInstanceWithHarvestDates(PlantInstance):
    first_harvest_date: datetime
    next_harvest_dates: List[datetime] = []


class GardenWithPlants(Garden):
    plant_instances: List[PlantInstanceWithHarvestDates] = []
