from sqlalchemy import Column, Integer, String, DateTime, JSON
from database import Base
import datetime

class License(Base):
    __tablename__ = "licenses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    provider = Column(String)
    expiration_date = Column(DateTime)
    status = Column(String, default="ACTIVE")
    image_url = Column(String, nullable=True)
    notification_enabled = Column(Integer, default=1) # Boolean stored as 0/1 for SQLite compatibility check or just plain Boolean if supported
