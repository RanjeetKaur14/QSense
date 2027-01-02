"""
Centre API routes — owned by Role 1.

Routes:
    GET /api/v1/centres
    GET /api/v1/centres/nearby?latitude=..&longitude=..
    GET /api/v1/centres/{centre_id}

Error codes used: CENTRE_NOT_FOUND (master spec §29).
"""
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.centre import Centre
from app.schemas.centre import CentreOut, CentreDetailOut, NearbyCentreOut
from app.services.distance import distance_km

router = APIRouter(prefix="/api/v1/centres", tags=["centres"])


def _error(code: str, message: str, status_code: int = 404):
    raise HTTPException(status_code=status_code, detail={"error": {"code": code, "message": message}})


@router.get("", response_model=List[CentreOut])
def list_centres(db: Session = Depends(get_db)):
    centres = db.query(Centre).filter(Centre.is_active.is_(True)).all()
    return centres


@router.get("/nearby", response_model=List[NearbyCentreOut])
def nearby_centres(
    latitude: float = Query(...),
    longitude: float = Query(...),
    radius_km: Optional[float] = Query(default=10.0, description="Search radius in km"),
    db: Session = Depends(get_db),
):
    centres = db.query(Centre).filter(Centre.is_active.is_(True)).all()

    results = []
    for centre in centres:
        d_km = distance_km(db, centre, latitude, longitude)
        if d_km <= radius_km:
            results.append(
                NearbyCentreOut(
                    **CentreOut.model_validate(centre).model_dump(),
                    distance_km=d_km,
                )
            )

    results.sort(key=lambda c: c.distance_km)
    return results


@router.get("/{centre_id}", response_model=CentreDetailOut)
def get_centre(centre_id: str, db: Session = Depends(get_db)):
    centre = db.query(Centre).filter(Centre.centre_id == centre_id).first()
    if centre is None:
        _error("CENTRE_NOT_FOUND", f"No centre found with centre_id '{centre_id}'.")
    return centre
