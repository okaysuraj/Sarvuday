"""Admin review queue for user refund and account deletion requests."""

from datetime import datetime, timezone
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.postgres import get_db
from app.models import Admin, SupportRequest
from app.utils.oauth import ensure_admin_user

router = APIRouter(prefix="/requests", tags=["Admin Support Requests"])


class SupportRequestDecision(BaseModel):
    status: Literal["approved", "rejected", "resolved"]
    admin_note: str = Field(default="", max_length=2000)


@router.get("")
async def list_requests(
    request_type: Optional[Literal["refund", "account_deletion"]] = Query(None),
    status_filter: Optional[Literal["open", "approved", "rejected", "resolved"]] = Query(
        None, alias="status"
    ),
    current_admin: Admin = Depends(ensure_admin_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(SupportRequest)
    if request_type:
        stmt = stmt.where(SupportRequest.request_type == request_type)
    if status_filter:
        stmt = stmt.where(SupportRequest.status == status_filter)
    stmt = stmt.order_by(SupportRequest.created_at.desc()).limit(100)
    rows = await db.scalars(stmt)
    return {
        "requests": [
            {
                "id": r.id,
                "user_id": r.user_id,
                "request_type": r.request_type,
                "reference_id": r.reference_id,
                "reason": r.reason,
                "status": r.status,
                "admin_note": r.admin_note,
                "resolved_by": r.resolved_by,
                "created_at": r.created_at.isoformat() if r.created_at else None,
                "resolved_at": r.resolved_at.isoformat() if r.resolved_at else None,
            }
            for r in rows
        ]
    }


@router.patch("/{request_id}")
async def resolve_request(
    request_id: str,
    payload: SupportRequestDecision,
    current_admin: Admin = Depends(ensure_admin_user),
    db: AsyncSession = Depends(get_db),
):
    row = await db.get(SupportRequest, request_id)
    if not row:
        raise HTTPException(status_code=404, detail="Support request not found")
    row.status = payload.status
    row.admin_note = payload.admin_note.strip()
    row.resolved_by = current_admin.user_id
    row.resolved_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(row)
    return {
        "id": row.id,
        "status": row.status,
        "admin_note": row.admin_note,
        "resolved_at": row.resolved_at.isoformat() if row.resolved_at else None,
    }
