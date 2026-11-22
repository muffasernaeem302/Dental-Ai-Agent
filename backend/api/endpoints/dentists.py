"""Dentist endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from database import get_db
from models import User, DentistProfile
from schemas import UserRole
from .auth import get_current_user

router = APIRouter()


@router.get("/")
async def list_dentists(db: AsyncSession = Depends(get_db)):
    """List all dentists in the clinic."""
    result = await db.execute(
        select(User)
        .where(User.role == UserRole.DENTIST.value)
        .options(selectinload(User.dentist_profile))
    )
    dentists = result.scalars().all()
    return [
        {
            "id": d.id,
            "full_name": d.full_name,
            "firstName": d.full_name.split(" ")[0] if d.full_name else "",
            "lastName": " ".join(d.full_name.split(" ")[1:]) if d.full_name else "",
            "email": d.email,
            "phone": d.phone,
            "role": d.role,
            "specialization": d.dentist_profile.specialization if d.dentist_profile else "General Dentistry",
            "licenseNumber": d.dentist_profile.license_reference if d.dentist_profile else "",
            "bio": f"{d.full_name} is a dental specialist focusing on comprehensive, compassionate dental care.",
        }
        for d in dentists
    ]


@router.get("/{dentist_id}")
async def get_dentist(dentist_id: str, db: AsyncSession = Depends(get_db)):
    """Get a specific dentist by ID."""
    result = await db.execute(
        select(User)
        .where(User.id == dentist_id, User.role == UserRole.DENTIST.value)
        .options(selectinload(User.dentist_profile))
    )
    dentist = result.scalar_one_or_none()
    if not dentist:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dentist not found")

    return {
        "id": dentist.id,
        "full_name": dentist.full_name,
        "firstName": dentist.full_name.split(" ")[0] if dentist.full_name else "",
        "lastName": " ".join(dentist.full_name.split(" ")[1:]) if dentist.full_name else "",
        "email": dentist.email,
        "phone": dentist.phone,
        "role": dentist.role,
        "specialization": dentist.dentist_profile.specialization if dentist.dentist_profile else "General Dentistry",
        "licenseNumber": dentist.dentist_profile.license_reference if dentist.dentist_profile else "",
        "bio": f"{dentist.full_name} is a dental specialist focusing on comprehensive, compassionate dental care.",
    }
