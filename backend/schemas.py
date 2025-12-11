from pydantic import BaseModel
from typing import Optional, Dict
from datetime import datetime

class LicenseBase(BaseModel):
    name: str
    provider: str
    expiration_date: datetime
    status: Optional[str] = "ACTIVE"
    image_url: Optional[str] = None
    notification_enabled: Optional[bool] = True

class LicenseCreate(LicenseBase):
    pass

class LicenseResponse(LicenseBase):
    id: int
    days_remaining: Optional[int] = None

    class Config:
        from_attributes = True
