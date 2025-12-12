from sqlalchemy import Column, Integer, String, DateTime, JSON, ForeignKey
from sqlalchemy.orm import relationship
from database import Base
import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)

    licenses = relationship("License", back_populates="owner")

class License(Base):
    __tablename__ = "licenses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    provider = Column(String)
    expiration_date = Column(DateTime)
    status = Column(String, default="ACTIVE")
    image_url = Column(String, nullable=True)
    image_data = Column(String, nullable=True) # Base64 encoded image string
    notification_enabled = Column(Integer, default=1) # Boolean stored as 0/1 for SQLite compatibility check or just plain Boolean if supported
    
    owner_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="licenses")
