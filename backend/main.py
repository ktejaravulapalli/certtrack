from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models
import schemas
from database import SessionLocal, engine


# Create the database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="CertTrack API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

from datetime import datetime

@app.get("/api/licenses", response_model=list[schemas.LicenseResponse])
def read_licenses(db: Session = Depends(get_db)):
    licenses = db.query(models.License).order_by(models.License.expiration_date.asc()).all()
    
    # Calculate days_remaining for each license
    today = datetime.utcnow()
    results = []
    for lic in licenses:
        days_remaining = (lic.expiration_date - today).days
        # Use Pydantic model to create response object and set computed field
        lic_response = schemas.LicenseResponse.from_orm(lic)
        lic_response.days_remaining = days_remaining
        results.append(lic_response)
        
    return results

@app.post("/api/licenses", response_model=schemas.LicenseResponse)
def create_license(license: schemas.LicenseCreate, db: Session = Depends(get_db)):
    db_license = models.License(
        name=license.name,
        provider=license.provider,
        expiration_date=license.expiration_date,
        status=license.status,
        image_url=license.image_url,
        notification_enabled=license.notification_enabled
    )
    db.add(db_license)
    db.commit()
    db.refresh(db_license)
    
    # Calculate days_remaining
    today = datetime.utcnow()
    days_remaining = (db_license.expiration_date - today).days
    
    response = schemas.LicenseResponse.from_orm(db_license)
    response.days_remaining = days_remaining
    
    return response
