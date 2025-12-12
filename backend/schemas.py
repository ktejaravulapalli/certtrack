from pydantic import BaseModel
from typing import Optional, Dict
from datetime import datetime

class LicenseBase(BaseModel):
    name: str
    provider: str
    expiration_date: datetime
    status: Optional[str] = "ACTIVE"
    image_url: Optional[str] = None
    image_data: Optional[str] = None
    notification_enabled: Optional[bool] = True

class LicenseCreate(LicenseBase):
    pass

class LicenseResponse(LicenseBase):
    id: int
    days_remaining: Optional[int] = None
    owner_id: Optional[int] = None

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    email: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
