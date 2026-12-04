"""Pydantic schemas and validation rules for the food redistribution API."""

from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator

DonationStatus = Literal[
    "Available",
    "Accepted",
    "Pickup Assigned",
    "Food Collected",
    "Delivered",
    "Completed",
]

DietaryType = Literal["Vegetarian", "Non-Vegetarian", "Mixed"]


class DonationCreate(BaseModel):
    """Payload to create a new surplus food donation."""

    food_name: str = Field(..., min_length=2, max_length=120)
    food_category: str = Field(..., min_length=2, max_length=80)
    quantity: float = Field(..., gt=0, le=100000)
    quantity_unit: str = Field(..., min_length=1, max_length=30)
    dietary_type: DietaryType
    donor_name: str = Field(..., min_length=2, max_length=120)
    pickup_location: str = Field(..., min_length=3, max_length=240)
    preparation_time: str = Field(..., min_length=2, max_length=80)
    pickup_deadline: str = Field(..., min_length=2, max_length=80)
    contact_info: str = Field(..., min_length=5, max_length=120)
    description: str = Field(default="", max_length=500)

    @field_validator(
        "food_name",
        "food_category",
        "quantity_unit",
        "donor_name",
        "pickup_location",
        "preparation_time",
        "pickup_deadline",
        "contact_info",
        "description",
    )
    @classmethod
    def strip_text(cls, value: str) -> str:
        cleaned = value.strip()
        return cleaned


class DonationUpdate(BaseModel):
    """Payload to update an existing donation."""

    food_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    food_category: Optional[str] = Field(default=None, min_length=2, max_length=80)
    quantity: Optional[float] = Field(default=None, gt=0, le=100000)
    quantity_unit: Optional[str] = Field(default=None, min_length=1, max_length=30)
    dietary_type: Optional[DietaryType] = None
    pickup_location: Optional[str] = Field(default=None, min_length=3, max_length=240)
    preparation_time: Optional[str] = Field(default=None, min_length=2, max_length=80)
    pickup_deadline: Optional[str] = Field(default=None, min_length=2, max_length=80)
    contact_info: Optional[str] = Field(default=None, min_length=5, max_length=120)
    description: Optional[str] = Field(default=None, max_length=500)


class AcceptDonationRequest(BaseModel):
    """Payload when an NGO accepts an available donation."""

    ngo_id: int = Field(..., ge=1)


class AssignVolunteerRequest(BaseModel):
    """Payload when a volunteer accepts a pickup request."""

    volunteer_id: int = Field(..., ge=1)
