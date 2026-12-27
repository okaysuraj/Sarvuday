"""Shared session notes between counsellors and their patients."""

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.postgres import get_db
from app.models import Appointment, Counsellor, NormalUser, SharedSessionNote
from app.utils.oauth import ensure_counsellor_user, ensure_normal_user

router = APIRouter(prefix="/notes", tags=["Shared Session Notes"])


class SessionNoteCreate(BaseModel):
    user_id: str = Field(min_length=1, max_length=20)
    session_id: Optional[str] = Field(default=None, max_length=20)
    appointment_id: Optional[str] = Field(default=None, max_length=20)
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1, max_length=10000)
    is_shared: bool = True


class SessionNoteUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    content: Optional[str] = Field(default=None, min_length=1, max_length=10000)
    is_shared: Optional[bool] = None


def _serialize(note: SharedSessionNote, counsellor_name: Optional[str] = None) -> dict:
    return {
        "id": note.id,
        "user_id": note.user_id,
        "counsellor_id": note.counsellor_id,
        "counsellor_name": counsellor_name,
        "session_id": note.session_id,
        "appointment_id": note.appointment_id,
        "title": note.title,
        "content": note.content,
        "is_shared": note.is_shared,
        "created_at": note.created_at.isoformat() if note.created_at else None,
        "updated_at": note.updated_at.isoformat() if note.updated_at else None,
    }


@router.get("/shared")
async def list_shared_notes(
    current_user: NormalUser = Depends(ensure_normal_user),
    db: AsyncSession = Depends(get_db),
):
    rows = await db.execute(
        select(SharedSessionNote, Counsellor.name)
        .join(Counsellor, Counsellor.user_id == SharedSessionNote.counsellor_id)
        .where(
            SharedSessionNote.user_id == current_user.user_id,
            SharedSessionNote.is_shared.is_(True),
        )
        .order_by(SharedSessionNote.created_at.desc())
    )
    return {"notes": [_serialize(note, name) for note, name in rows.all()]}


@router.get("/counsellor")
async def list_counsellor_notes(
    user_id: Optional[str] = Query(None),
    current_counsellor: Counsellor = Depends(ensure_counsellor_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(SharedSessionNote).where(
        SharedSessionNote.counsellor_id == current_counsellor.user_id
    )
    if user_id:
        stmt = stmt.where(SharedSessionNote.user_id == user_id)
    stmt = stmt.order_by(SharedSessionNote.created_at.desc())
    rows = await db.scalars(stmt)
    return {"notes": [_serialize(note, current_counsellor.name) for note in rows]}


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_note(
    payload: SessionNoteCreate,
    current_counsellor: Counsellor = Depends(ensure_counsellor_user),
    db: AsyncSession = Depends(get_db),
):
    has_relationship = await db.scalar(
        select(Appointment.appointment_id).where(
            Appointment.counsellor_id == current_counsellor.user_id,
            Appointment.user_id == payload.user_id.strip(),
        )
    )
    if not has_relationship:
        raise HTTPException(
            status_code=403,
            detail="You can only write notes for patients in your appointment history.",
        )
    note = SharedSessionNote(
        counsellor_id=current_counsellor.user_id,
        user_id=payload.user_id.strip(),
        session_id=payload.session_id.strip() if payload.session_id else None,
        appointment_id=payload.appointment_id.strip() if payload.appointment_id else None,
        title=payload.title.strip(),
        content=payload.content.strip(),
        is_shared=payload.is_shared,
        updated_at=datetime.now(timezone.utc),
    )
    db.add(note)
    await db.commit()
    await db.refresh(note)
    return _serialize(note, current_counsellor.name)


@router.patch("/{note_id}")
async def update_note(
    note_id: str,
    payload: SessionNoteUpdate,
    current_counsellor: Counsellor = Depends(ensure_counsellor_user),
    db: AsyncSession = Depends(get_db),
):
    note = await db.scalar(
        select(SharedSessionNote).where(
            SharedSessionNote.id == note_id,
            SharedSessionNote.counsellor_id == current_counsellor.user_id,
        )
    )
    if not note:
        raise HTTPException(status_code=404, detail="Session note not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        if isinstance(value, str):
            value = value.strip()
        setattr(note, key, value)
    note.updated_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(note)
    return _serialize(note, current_counsellor.name)


@router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_note(
    note_id: str,
    current_counsellor: Counsellor = Depends(ensure_counsellor_user),
    db: AsyncSession = Depends(get_db),
):
    note = await db.scalar(
        select(SharedSessionNote).where(
            SharedSessionNote.id == note_id,
            SharedSessionNote.counsellor_id == current_counsellor.user_id,
        )
    )
    if not note:
        raise HTTPException(status_code=404, detail="Session note not found")
    await db.delete(note)
    await db.commit()
