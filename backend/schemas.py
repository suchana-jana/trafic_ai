"""Pydantic schemas for health checks and ORM model serialization."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict


class HealthResponse(BaseModel):
    status: str
    service: str


class DatabaseHealthResponse(BaseModel):
    status: str
    database: str
    connected: bool
    detail: Optional[str] = None


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    role: Literal["Traffic Administrator", "Emergency Operator"]
    is_active: bool
    created_at: datetime
    updated_at: datetime


class VideoRecordRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    uploaded_by: int
    original_filename: str
    stored_filename: str
    file_path: str
    upload_status: str
    processing_status: str
    uploaded_at: datetime


class TrafficRecordRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    video_id: int
    total_vehicles: int
    car_count: int
    bus_count: int
    bike_count: int
    truck_count: int
    traffic_density: Literal["Low", "Medium", "High"]
    average_speed: float
    queue_length: float
    congestion_level: str
    recorded_at: datetime


class AccidentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    video_id: Optional[int] = None
    location_name: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    severity: Literal["Low", "Medium", "High"]
    confidence_score: Optional[float] = None
    road_blockage_status: str
    accident_status: str
    traffic_impact: Optional[dict[str, Any]] = None
    is_simulated: bool
    created_at: datetime
    updated_at: datetime


class JunctionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    junction_name: str
    location_name: str
    latitude: float
    longitude: float
    traffic_density: float
    congestion_level: str
    is_active: bool
    created_at: datetime


class SignalRecordRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    junction_id: int
    current_signal_status: str
    recommended_green_time: int
    recommended_yellow_time: int
    recommended_red_time: int
    is_simulated: bool
    updated_at: datetime


class NotificationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    notification_type: str
    title: str
    message: str
    priority: str
    is_read: bool
    created_at: datetime


class UserSettingRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    email_notifications: bool
    dashboard_preferences: Optional[dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime
