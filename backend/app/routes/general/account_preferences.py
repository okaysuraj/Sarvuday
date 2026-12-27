"""Account preferences, reminder schedules, support requests and data export."""

from datetime import datetime, timezone
from typing import List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.postgres import get_db
from app.models import (
    Appointment,
    CounsellorAvailability,
    JournalEntry,
    MoodTracking,
    Prescription,
    ReminderSchedule,
    SharedSessionNote,
    SleepTracking,
    SupportRequest,
    UserGoal,
    UserMedication,
    UserPreference,
)
from app.utils.constants import UserTypeEnum
from app.utils.oauth import get_current_user

router = APIRouter(prefix="/account", tags=["Account Preferences & Requests"])


class PreferenceResponse(BaseModel):
    user_id: str
    language: str
    share_journal_with_counsellor: bool
    show_in_community: bool
    anonymous_posting: bool
    ai_history_enabled: bool
    ai_tone: str
    ai_response_length: str
    ai_focus_area: str
    research_opt_in: bool
    research_consented_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class PreferenceUpdate(BaseModel):
    language: Optional[Literal["en", "hi", "ta", "te", "mr", "bn", "kn"]] = None
    share_journal_with_counsellor: Optional[bool] = None
    show_in_community: Optional[bool] = None
    anonymous_posting: Optional[bool] = None
    ai_history_enabled: Optional[bool] = None
    ai_tone: Optional[Literal["warm", "practical", "reflective", "brief"]] = None
    ai_response_length: Optional[Literal["concise", "balanced", "detailed"]] = None
    ai_focus_area: Optional[str] = Field(default=None, max_length=80)
    research_opt_in: Optional[bool] = None


class ReminderCreate(BaseModel):
    category: Literal["mood", "journal", "medication", "appointment", "breathing"]
    label: str = Field(min_length=1, max_length=120)
    time_of_day: str = Field(pattern=r"^\d{2}:\d{2}$")
    days_of_week: List[str] = Field(default_factory=list, max_length=7)
    enabled: bool = True


class ReminderUpdate(BaseModel):
    category: Optional[
        Literal["mood", "journal", "medication", "appointment", "breathing"]
    ] = None
    label: Optional[str] = Field(default=None, min_length=1, max_length=120)
    time_of_day: Optional[str] = Field(default=None, pattern=r"^\d{2}:\d{2}$")
    days_of_week: Optional[List[str]] = Field(default=None, max_length=7)
    enabled: Optional[bool] = None


class SupportRequestCreate(BaseModel):
    request_type: Literal["refund", "account_deletion"]
    reference_id: Optional[str] = Field(default=None, max_length=64)
    reason: str = Field(min_length=5, max_length=2000)


def _serialize_pref(pref: UserPreference) -> PreferenceResponse:
    return PreferenceResponse(
        user_id=pref.user_id,
        language=pref.language,
        share_journal_with_counsellor=pref.share_journal_with_counsellor,
        show_in_community=pref.show_in_community,
        anonymous_posting=pref.anonymous_posting,
        ai_history_enabled=pref.ai_history_enabled,
        ai_tone=pref.ai_tone,
        ai_response_length=pref.ai_response_length,
        ai_focus_area=pref.ai_focus_area,
        research_opt_in=pref.research_opt_in,
        research_consented_at=pref.research_consented_at,
        updated_at=pref.updated_at,
    )


def _serialize_reminder(row: ReminderSchedule) -> dict:
    return {
        "id": row.id,
        "category": row.category,
        "label": row.label,
        "time_of_day": row.time_of_day,
        "days_of_week": list(row.days_of_week or []),
        "enabled": row.enabled,
        "created_at": row.created_at.isoformat() if row.created_at else None,
    }


def _serialize_request(row: SupportRequest) -> dict:
    return {
        "id": row.id,
        "user_id": row.user_id,
        "request_type": row.request_type,
        "reference_id": row.reference_id,
        "reason": row.reason,
        "status": row.status,
        "admin_note": row.admin_note,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "resolved_at": row.resolved_at.isoformat() if row.resolved_at else None,
    }


async def _get_or_create_pref(db: AsyncSession, user_id: str) -> UserPreference:
    pref = await db.get(UserPreference, user_id)
    if pref is None:
        pref = UserPreference(user_id=user_id)
        db.add(pref)
        await db.commit()
        await db.refresh(pref)
    return pref


@router.get("/preferences", response_model=PreferenceResponse)
async def get_preferences(
    current_user=Depends(get_current_user), db: AsyncSession = Depends(get_db)
):
    return _serialize_pref(await _get_or_create_pref(db, current_user.user_id))


@router.patch("/preferences", response_model=PreferenceResponse)
async def update_preferences(
    payload: PreferenceUpdate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    pref = await _get_or_create_pref(db, current_user.user_id)
    changes = payload.model_dump(exclude_unset=True)
    for key, value in changes.items():
        if key == "research_opt_in" and value != pref.research_opt_in:
            pref.research_consented_at = datetime.now(timezone.utc) if value else None
        setattr(pref, key, value)
    pref.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(pref)
    return _serialize_pref(pref)


@router.get("/reminders")
async def list_reminders(
    current_user=Depends(get_current_user), db: AsyncSession = Depends(get_db)
):
    rows = await db.scalars(
        select(ReminderSchedule)
        .where(ReminderSchedule.user_id == current_user.user_id)
        .order_by(ReminderSchedule.time_of_day.asc(), ReminderSchedule.created_at.asc())
    )
    return {"reminders": [_serialize_reminder(r) for r in rows]}


@router.post("/reminders", status_code=status.HTTP_201_CREATED)
async def create_reminder(
    payload: ReminderCreate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    hour, minute = (int(x) for x in payload.time_of_day.split(":"))
    if hour > 23 or minute > 59:
        raise HTTPException(status_code=422, detail="Invalid time_of_day")
    row = ReminderSchedule(
        user_id=current_user.user_id,
        category=payload.category,
        label=payload.label.strip(),
        time_of_day=payload.time_of_day,
        days_of_week=payload.days_of_week,
        enabled=payload.enabled,
    )
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return _serialize_reminder(row)


@router.patch("/reminders/{reminder_id}")
async def update_reminder(
    reminder_id: str,
    payload: ReminderUpdate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    row = await db.scalar(
        select(ReminderSchedule).where(
            ReminderSchedule.id == reminder_id,
            ReminderSchedule.user_id == current_user.user_id,
        )
    )
    if row is None:
        raise HTTPException(status_code=404, detail="Reminder not found")
    changes = payload.model_dump(exclude_unset=True)
    if "time_of_day" in changes and changes["time_of_day"] is not None:
        hour, minute = (int(x) for x in changes["time_of_day"].split(":"))
        if hour > 23 or minute > 59:
            raise HTTPException(status_code=422, detail="Invalid time_of_day")
    for key, value in changes.items():
        if key == "label" and value is not None:
            value = value.strip()
        setattr(row, key, value)
    await db.commit()
    await db.refresh(row)
    return _serialize_reminder(row)


@router.delete("/reminders/{reminder_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_reminder(
    reminder_id: str,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    row = await db.scalar(
        select(ReminderSchedule).where(
            ReminderSchedule.id == reminder_id,
            ReminderSchedule.user_id == current_user.user_id,
        )
    )
    if row is None:
        raise HTTPException(status_code=404, detail="Reminder not found")
    await db.delete(row)
    await db.commit()


@router.get("/requests")
async def list_support_requests(
    request_type: Optional[Literal["refund", "account_deletion"]] = Query(None),
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(SupportRequest).where(SupportRequest.user_id == current_user.user_id)
    if request_type:
        stmt = stmt.where(SupportRequest.request_type == request_type)
    stmt = stmt.order_by(SupportRequest.created_at.desc())
    rows = await db.scalars(stmt)
    return {"requests": [_serialize_request(r) for r in rows]}


@router.post("/requests", status_code=status.HTTP_201_CREATED)
async def create_support_request(
    payload: SupportRequestCreate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if payload.request_type == "account_deletion":
        existing_open = await db.scalar(
            select(SupportRequest).where(
                SupportRequest.user_id == current_user.user_id,
                SupportRequest.request_type == "account_deletion",
                SupportRequest.status == "open",
            )
        )
        if existing_open:
            raise HTTPException(
                status_code=409,
                detail="An open account deletion request already exists.",
            )
    row = SupportRequest(
        user_id=current_user.user_id,
        request_type=payload.request_type,
        reference_id=payload.reference_id.strip() if payload.reference_id else None,
        reason=payload.reason.strip(),
        status="open",
    )
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return _serialize_request(row)


@router.get("/export")
async def export_account_data(
    current_user=Depends(get_current_user), db: AsyncSession = Depends(get_db)
):
    """Export the authenticated user's own Postgres records as JSON."""
    uid = current_user.user_id
    role = current_user.user_type.value
    pref = await db.get(UserPreference, uid)
    reminders = await db.scalars(
        select(ReminderSchedule).where(ReminderSchedule.user_id == uid)
    )
    requests = await db.scalars(
        select(SupportRequest).where(SupportRequest.user_id == uid)
    )

    bundle: dict = {
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "profile": {
            "user_id": uid,
            "user_type": role,
            "name": current_user.name,
            "email": current_user.email,
            "phone_number": current_user.phone_number,
        },
        "preferences": _serialize_pref(pref).model_dump(mode="json") if pref else None,
        "reminders": [_serialize_reminder(r) for r in reminders],
        "support_requests": [_serialize_request(r) for r in requests],
    }

    if current_user.user_type == UserTypeEnum.normal_user:
        moods = await db.scalars(
            select(MoodTracking)
            .where(MoodTracking.user_id == uid)
            .order_by(MoodTracking.created_at.desc())
            .limit(500)
        )
        sleep = await db.scalars(
            select(SleepTracking)
            .where(SleepTracking.user_id == uid)
            .order_by(SleepTracking.date.desc())
            .limit(500)
        )
        journal = await db.scalars(
            select(JournalEntry)
            .where(JournalEntry.user_id == uid)
            .order_by(JournalEntry.created_at.desc())
            .limit(500)
        )
        goals = await db.scalars(
            select(UserGoal).where(UserGoal.user_id == uid).limit(200)
        )
        meds = await db.scalars(
            select(UserMedication).where(UserMedication.user_id == uid).limit(200)
        )
        appts = await db.scalars(
            select(Appointment).where(Appointment.user_id == uid).limit(200)
        )
        prescriptions = await db.scalars(
            select(Prescription).where(Prescription.user_id == uid).limit(200)
        )
        notes = await db.scalars(
            select(SharedSessionNote).where(
                SharedSessionNote.user_id == uid,
                SharedSessionNote.is_shared.is_(True),
            )
        )
        bundle.update(
            {
                "mood_checkins": [
                    {
                        "id": m.id,
                        "mood": m.mood,
                        "energy_level": m.energy_level,
                        "anxiety_level": m.anxiety_level,
                        "emotions": m.emotions,
                        "notes": m.notes,
                        "created_at": m.created_at.isoformat() if m.created_at else None,
                    }
                    for m in moods
                ],
                "sleep_records": [
                    {
                        "id": s.id,
                        "date": str(s.date),
                        "duration_hours": s.duration_hours,
                        "quality": s.quality,
                    }
                    for s in sleep
                ],
                "journal_entries": [
                    {
                        "id": j.id,
                        "content": j.content,
                        "entry_type": j.entry_type,
                        "created_at": j.created_at.isoformat() if j.created_at else None,
                    }
                    for j in journal
                ],
                "goals": [
                    {
                        "id": g.id,
                        "title": g.title,
                        "frequency": g.frequency,
                        "progress_current": g.progress_current,
                        "progress_total": g.progress_total,
                    }
                    for g in goals
                ],
                "medications": [
                    {
                        "id": m.id,
                        "name": m.name,
                        "dosage": m.dosage,
                        "schedule": m.schedule,
                    }
                    for m in meds
                ],
                "appointments": [
                    {
                        "appointment_id": a.appointment_id,
                        "counsellor_id": a.counsellor_id,
                        "status": a.status.value if a.status else None,
                    }
                    for a in appts
                ],
                "prescriptions": [
                    {
                        "prescription_id": p.prescription_id,
                        "diagnosis": p.diagnosis,
                        "medications": p.medications,
                        "recommendations": p.recommendations,
                    }
                    for p in prescriptions
                ],
                "shared_therapist_notes": [
                    {
                        "id": n.id,
                        "title": n.title,
                        "content": n.content,
                        "created_at": n.created_at.isoformat() if n.created_at else None,
                    }
                    for n in notes
                ],
            }
        )
    elif current_user.user_type == UserTypeEnum.counsellor:
        appts = await db.scalars(
            select(Appointment).where(Appointment.counsellor_id == uid).limit(200)
        )
        slots = await db.scalars(
            select(CounsellorAvailability)
            .where(CounsellorAvailability.counsellor_id == uid)
            .limit(300)
        )
        notes = await db.scalars(
            select(SharedSessionNote).where(SharedSessionNote.counsellor_id == uid)
        )
        bundle.update(
            {
                "appointments": [
                    {
                        "appointment_id": a.appointment_id,
                        "user_id": a.user_id,
                        "status": a.status.value if a.status else None,
                    }
                    for a in appts
                ],
                "availability_slots": [
                    {
                        "availability_slot_id": s.availability_slot_id,
                        "start_time": s.start_time.isoformat() if s.start_time else None,
                        "end_time": s.end_time.isoformat() if s.end_time else None,
                        "status": s.status.value if s.status else None,
                    }
                    for s in slots
                ],
                "session_notes": [
                    {
                        "id": n.id,
                        "user_id": n.user_id,
                        "title": n.title,
                        "content": n.content,
                        "is_shared": n.is_shared,
                    }
                    for n in notes
                ],
            }
        )

    return bundle
