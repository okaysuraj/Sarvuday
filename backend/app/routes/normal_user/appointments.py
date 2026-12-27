"""Appointments endpoints and access checks."""

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.postgres import get_db
from app.models import (
    Appointment,
    CounsellingSession,
    CounsellorAvailability,
    NormalUser,
)
from app.utils.constants import (
    AppointmentStatusEnum,
    CounsellorAvailabilityStatusEnum,
)
from app.schemas.appointments_schemas import (
    AppointmentBase,
    AppointmentListResponse,
    CancelAppointmentResponse,
    CreateAppointmentRequest,
    CreateAppointmentResponse,
)
from app.schemas.availability_schemas import AvailableSlotsResponse
from app.services.appointments.appointment_service import AppointmentService
from app.utils.oauth import ensure_normal_user

router = APIRouter(prefix="/appointments", tags=["Normal User Appointments"])


@router.get(
    "",
    response_model=AppointmentListResponse,
    status_code=status.HTTP_200_OK,
    summary="List all user appointments. Normal User Authentication required",
)
async def list_appointments(
    status: str = Query(None),
    upcoming: bool = Query(True),
    limit: int = Query(10, ge=1, le=100),
    current_user: NormalUser = Depends(ensure_normal_user),
    db: AsyncSession = Depends(get_db),
):
    return await AppointmentService(db).list_appointments(
        current_user.user_type, current_user.user_id, status, upcoming, limit
    )


@router.get(
    "/slots",
    response_model=AvailableSlotsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get available slots. Normal User Authentication required",
)
async def get_available_slots(
    counsellor_id: str = Query(None),
    date: datetime = Query(None),
    current_user: NormalUser = Depends(ensure_normal_user),
    db: AsyncSession = Depends(get_db),
):
    return await AppointmentService(db).get_available_slots(counsellor_id, date)


@router.post(
    "",
    response_model=CreateAppointmentResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Book appointment with counsellor. Normal User Authentication required",
)
async def book_appointment(
    booking_data: CreateAppointmentRequest,
    current_user: NormalUser = Depends(ensure_normal_user),
    db: AsyncSession = Depends(get_db),
):
    return await AppointmentService(db).book_appointment(
        current_user.user_id, booking_data
    )


@router.get(
    "/{appointment_id}",
    response_model=AppointmentBase,
    status_code=status.HTTP_200_OK,
    summary="Get appointment details by appointment ID. Normal User Authentication required",
)
async def get_appointment(
    appointment_id: str,
    current_user: NormalUser = Depends(ensure_normal_user),
    db: AsyncSession = Depends(get_db),
):
    return await AppointmentService(db).get_appointment_details(
        current_user, appointment_id
    )


@router.patch(
    "/cancel/{appointment_id}",
    response_model=CancelAppointmentResponse,
    status_code=status.HTTP_200_OK,
    summary="Cancel appointment by appointment ID. Normal User Authentication required",
)
async def cancel_appointment(
    appointment_id: str,
    reason: str = Query(None),
    current_user: NormalUser = Depends(ensure_normal_user),
    db: AsyncSession = Depends(get_db),
):
    return await AppointmentService(db).cancel_appointment(
        current_user.user_type, current_user.user_id, appointment_id, reason
    )


class RescheduleAppointmentRequest(BaseModel):
    new_slot_id: str = Field(min_length=1, max_length=20)


@router.patch(
    "/reschedule/{appointment_id}",
    status_code=status.HTTP_200_OK,
    summary="Reschedule an upcoming appointment to another open slot with the same counsellor.",
)
async def reschedule_appointment(
    appointment_id: str,
    payload: RescheduleAppointmentRequest,
    current_user: NormalUser = Depends(ensure_normal_user),
    db: AsyncSession = Depends(get_db),
):
    appointment = await db.scalar(
        select(Appointment)
        .where(
            Appointment.appointment_id == appointment_id,
            Appointment.user_id == current_user.user_id,
        )
        .with_for_update()
    )
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    if appointment.status not in (
        AppointmentStatusEnum.pending,
        AppointmentStatusEnum.confirmed,
    ):
        raise HTTPException(
            status_code=409,
            detail="Only pending or confirmed appointments can be rescheduled.",
        )
    if appointment.availability_slot_id == payload.new_slot_id:
        raise HTTPException(
            status_code=400, detail="Choose a different time slot to reschedule."
        )

    old_slot = await db.get(CounsellorAvailability, appointment.availability_slot_id)
    new_slot = await db.scalar(
        select(CounsellorAvailability)
        .where(
            CounsellorAvailability.availability_slot_id == payload.new_slot_id,
            CounsellorAvailability.counsellor_id == appointment.counsellor_id,
        )
        .with_for_update()
    )
    if not new_slot:
        raise HTTPException(
            status_code=404, detail="Selected slot was not found for this counsellor."
        )
    now_naive = datetime.now(timezone.utc).replace(tzinfo=None)
    if (
        new_slot.status != CounsellorAvailabilityStatusEnum.available
        or new_slot.start_time <= now_naive
    ):
        raise HTTPException(
            status_code=409, detail="Selected time slot is no longer available."
        )

    session = await db.get(CounsellingSession, appointment.session_id)
    if old_slot:
        old_slot.status = CounsellorAvailabilityStatusEnum.available
        old_slot.is_locked = False
        old_slot.locked_until = None

    new_slot.status = CounsellorAvailabilityStatusEnum.booked
    appointment.availability_slot_id = new_slot.availability_slot_id
    if session:
        session.session_scheduled_at = new_slot.start_time
        session.session_expires_at = new_slot.end_time

    await db.commit()
    return {
        "appointment_id": appointment.appointment_id,
        "new_slot_id": new_slot.availability_slot_id,
        "session_scheduled_at": new_slot.start_time.isoformat(),
        "status": appointment.status.value,
    }
