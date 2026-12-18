"""SQLAlchemy ORM models for the AI-Based Traffic Management and Accident Response System."""

from __future__ import annotations

from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    DateTime,
    Enum,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    false,
    func,
    true,
)
from sqlalchemy.orm import relationship

from database import Base


class User(Base):
    """Registered system users (Traffic Administrators and Emergency Operators)."""

    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(
        Enum(
            "Traffic Administrator",
            "Emergency Operator",
            name="user_role_enum",
        ),
        nullable=False,
        default="Emergency Operator",
    )
    is_active = Column(Boolean, nullable=False, default=True, server_default=true())
    created_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    videos = relationship(
        "VideoRecord",
        back_populates="uploader",
        cascade="all, delete-orphan",
    )
    notifications = relationship(
        "Notification",
        back_populates="user",
        cascade="all, delete-orphan",
    )
    settings = relationship(
        "UserSetting",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )


class VideoRecord(Base):
    """Metadata for traffic videos uploaded by users."""

    __tablename__ = "video_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    uploaded_by = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    original_filename = Column(String(255), nullable=False)
    stored_filename = Column(String(255), nullable=False, unique=True)
    file_path = Column(String(500), nullable=False)
    upload_status = Column(String(50), nullable=False, default="uploaded")
    processing_status = Column(
        String(50), nullable=False, default="pending", index=True
    )
    uploaded_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    uploader = relationship("User", back_populates="videos")
    traffic_records = relationship(
        "TrafficRecord",
        back_populates="video",
        cascade="all, delete-orphan",
    )
    accidents = relationship("Accident", back_populates="video")


class TrafficRecord(Base):
    """Traffic density, vehicle counts, and congestion analysis results per video."""

    __tablename__ = "traffic_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    video_id = Column(
        Integer,
        ForeignKey("video_records.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    total_vehicles = Column(Integer, nullable=False, default=0)
    car_count = Column(Integer, nullable=False, default=0)
    bus_count = Column(Integer, nullable=False, default=0)
    bike_count = Column(Integer, nullable=False, default=0)
    truck_count = Column(Integer, nullable=False, default=0)
    traffic_density = Column(
        Enum("Low", "Medium", "High", name="traffic_density_enum"),
        nullable=False,
    )
    average_speed = Column(Float, nullable=False, default=0.0)
    queue_length = Column(Float, nullable=False, default=0.0)
    congestion_level = Column(String(50), nullable=False)
    recorded_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), index=True
    )

    video = relationship("VideoRecord", back_populates="traffic_records")


class Accident(Base):
    """Detected or simulated road accident records."""

    __tablename__ = "accidents"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    video_id = Column(
        Integer,
        ForeignKey("video_records.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    location_name = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    severity = Column(
        Enum("Low", "Medium", "High", name="accident_severity_enum"),
        nullable=False,
    )
    confidence_score = Column(Float, nullable=True)
    road_blockage_status = Column(String(120), nullable=False)
    accident_status = Column(String(50), nullable=False, default="detected", index=True)
    traffic_impact = Column(JSON, nullable=True)
    is_simulated = Column(Boolean, nullable=False, default=False, server_default=false())
    created_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), index=True
    )
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    video = relationship("VideoRecord", back_populates="accidents")


class Junction(Base):
    """Monitored traffic junctions supporting the Live Map module."""

    __tablename__ = "junctions"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    junction_name = Column(String(150), nullable=False, unique=True)
    location_name = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    traffic_density = Column(Float, nullable=False, default=0.0)
    congestion_level = Column(String(50), nullable=False, default="Free Flow")
    is_active = Column(Boolean, nullable=False, default=True, server_default=true())
    created_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    signal_records = relationship(
        "SignalRecord",
        back_populates="junction",
        cascade="all, delete-orphan",
    )


class SignalRecord(Base):
    """Signal status and AI timing recommendations supporting Signal Control."""

    __tablename__ = "signal_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    junction_id = Column(
        Integer,
        ForeignKey("junctions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    current_signal_status = Column(String(30), nullable=False)
    recommended_green_time = Column(Integer, nullable=False)
    recommended_yellow_time = Column(Integer, nullable=False)
    recommended_red_time = Column(Integer, nullable=False)
    is_simulated = Column(Boolean, nullable=False, default=False, server_default=false())
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    junction = relationship("Junction", back_populates="signal_records")


class Notification(Base):
    """Traffic, accident, and high-priority incident notifications for users."""

    __tablename__ = "notifications"
    __table_args__ = (
        Index("ix_notifications_user_read", "user_id", "is_read"),
    )

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    notification_type = Column(String(50), nullable=False, index=True)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    priority = Column(String(30), nullable=False, default="normal")
    is_read = Column(
        Boolean, nullable=False, default=False, server_default=false(), index=True
    )
    created_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now(), index=True
    )

    user = relationship("User", back_populates="notifications")


class UserSetting(Base):
    """One-to-one user profile preferences and notification settings."""

    __tablename__ = "user_settings"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )
    email_notifications = Column(
        Boolean, nullable=False, default=True, server_default=true()
    )
    dashboard_preferences = Column(JSON, nullable=True)
    created_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )

    user = relationship("User", back_populates="settings")
