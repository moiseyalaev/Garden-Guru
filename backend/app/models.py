from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import uuid
from sqlalchemy.dialects.postgresql import UUID


class Garden(Base):
    __tablename__ = "gardens"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    length = Column(Float, nullable=False)  # in feet or meters
    width = Column(Float, nullable=False)   # in feet or meters
    unit = Column(String, default="feet")   # "feet" or "meters"
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    plant_instances = relationship("PlantInstance", back_populates="garden")


class Plant(Base):
    __tablename__ = "plants"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False, unique=True)
    days_to_maturity = Column(Integer, nullable=False)
    harvest_frequency_days = Column(Integer, nullable=True)  # How often to harvest (for continuous producers)
    is_continuous_harvest = Column(Boolean, default=False)   # True for tomatoes, cucumbers, etc.
    description = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    plant_instances = relationship("PlantInstance", back_populates="plant")


class PlantInstance(Base):
    __tablename__ = "plant_instances"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    garden_id = Column(UUID(as_uuid=True), ForeignKey("gardens.id"))
    plant_id = Column(UUID(as_uuid=True), ForeignKey("plants.id"))
    
    planted_date = Column(DateTime(timezone=True), nullable=False)
    x_position = Column(Float, nullable=True)  # Position in garden
    y_position = Column(Float, nullable=True)  # Position in garden
    notes = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    garden = relationship("Garden", back_populates="plant_instances")
    plant = relationship("Plant", back_populates="plant_instances")
