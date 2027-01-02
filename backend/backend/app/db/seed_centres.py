"""
Seed data — owned by Role 1.

Run with: python -m app.db.seed_centres

Populates centres + services demo data per master spec §42.
Also sets Centre.geom from lat/lng so PostGIS distance queries work.
"""
from datetime import time

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.centre import Centre
from app.models.service import Service

CENTRES = [
    dict(
        centre_id="centre_001",
        name="Aadhaar Centre - Sector 18",
        centre_type="AADHAAR",
        address="Sector 18, Noida",
        latitude=28.5672,
        longitude=77.3219,
        geofence_radius_m=500,
        opening_time=time(9, 0),
        closing_time=time(17, 0),
        is_active=True,
    ),
    dict(
        centre_id="centre_002",
        name="Passport Seva Kendra - Sector 62",
        centre_type="PASSPORT",
        address="Sector 62, Noida",
        latitude=28.6280,
        longitude=77.3649,
        geofence_radius_m=500,
        opening_time=time(9, 0),
        closing_time=time(17, 0),
        is_active=True,
    ),
    dict(
        centre_id="centre_003",
        name="RTO Office - Sector 50",
        centre_type="RTO",
        address="Sector 50, Noida",
        latitude=28.5714,
        longitude=77.3600,
        geofence_radius_m=500,
        opening_time=time(9, 30),
        closing_time=time(16, 30),
        is_active=True,
    ),
    # --- Added 2026-08-23: a second centre of each type, so Compare
    # Centres (master spec §24/§26) has more than one real candidate to
    # rank instead of always trivially returning its own single centre.
    # See app/services/lookups.py for the matching-logic change this
    # relies on (services are now compared by `name`, not `service_id`,
    # since service_id is a per-centre primary key).
    dict(
        centre_id="centre_004",
        name="Aadhaar Seva Kendra - Indirapuram",
        centre_type="AADHAAR",
        address="Indirapuram, Ghaziabad",
        latitude=28.6461,
        longitude=77.3733,
        geofence_radius_m=500,
        opening_time=time(9, 0),
        closing_time=time(17, 0),
        is_active=True,
    ),
    dict(
        centre_id="centre_005",
        name="Passport Seva Kendra - Vasundhara",
        centre_type="PASSPORT",
        address="Vasundhara, Ghaziabad",
        latitude=28.6692,
        longitude=77.3576,
        geofence_radius_m=500,
        opening_time=time(9, 0),
        closing_time=time(17, 0),
        is_active=True,
    ),
    dict(
        centre_id="centre_006",
        name="RTO Office - Kaushambi",
        centre_type="RTO",
        address="Kaushambi, Ghaziabad",
        latitude=28.6469,
        longitude=77.3288,
        geofence_radius_m=500,
        opening_time=time(9, 30),
        closing_time=time(16, 30),
        is_active=True,
    ),
]

SERVICES = [
    # Aadhaar Centre
    dict(
        service_id="aadhaar_new",
        centre_id="centre_001",
        name="New Aadhaar",
        service_type="NEW_APPLICATION",
        description="Application for new Aadhaar enrolment",
        required_documents=["Proof of Identity", "Proof of Address"],
        estimated_processing_time_min=20,
        estimated_processing_time_max=40,
        is_active=True,
    ),
    dict(
        service_id="aadhaar_demographic_update",
        centre_id="centre_001",
        name="Demographic Update",
        service_type="UPDATE",
        description="Update name, address, DOB, or gender",
        required_documents=["Proof of Address", "Original Aadhaar"],
        estimated_processing_time_min=15,
        estimated_processing_time_max=30,
        is_active=True,
    ),
    dict(
        service_id="aadhaar_biometric_update",
        centre_id="centre_001",
        name="Biometric Update",
        service_type="UPDATE",
        description="Update fingerprints, iris scan, or photograph",
        required_documents=["Original Aadhaar"],
        estimated_processing_time_min=15,
        estimated_processing_time_max=25,
        is_active=True,
    ),
    # Passport Office
    dict(
        service_id="passport_new",
        centre_id="centre_002",
        name="New Passport",
        service_type="NEW_APPLICATION",
        description="Application for a new passport",
        required_documents=["Proof of Identity", "Proof of Address", "Birth Certificate"],
        estimated_processing_time_min=30,
        estimated_processing_time_max=50,
        is_active=True,
    ),
    dict(
        service_id="passport_renewal",
        centre_id="centre_002",
        name="Passport Renewal",
        service_type="RENEWAL",
        description="Renewal of an expiring or expired passport",
        required_documents=["Old Passport", "Proof of Address"],
        estimated_processing_time_min=20,
        estimated_processing_time_max=35,
        is_active=True,
    ),
    dict(
        service_id="passport_reissue",
        centre_id="centre_002",
        name="Passport Reissue",
        service_type="REISSUE",
        description="Reissue for lost, damaged, or changed-details passport",
        required_documents=["Police Report (if lost)", "Proof of Address"],
        estimated_processing_time_min=25,
        estimated_processing_time_max=45,
        is_active=True,
    ),
    # RTO
    dict(
        service_id="rto_learner_license",
        centre_id="centre_003",
        name="Learner's License",
        service_type="LEARNER_LICENSE",
        description="Application for a learner's driving license",
        required_documents=["Proof of Identity", "Proof of Address", "Passport Photo"],
        estimated_processing_time_min=20,
        estimated_processing_time_max=35,
        is_active=True,
    ),
    dict(
        service_id="rto_driving_license",
        centre_id="centre_003",
        name="Driving License",
        service_type="DRIVING_LICENSE",
        description="Application for a permanent driving license",
        required_documents=["Learner's License", "Proof of Address"],
        estimated_processing_time_min=30,
        estimated_processing_time_max=50,
        is_active=True,
    ),
    dict(
        service_id="rto_vehicle_registration",
        centre_id="centre_003",
        name="Vehicle Registration",
        service_type="VEHICLE_REGISTRATION",
        description="New vehicle registration",
        required_documents=["Sale Certificate", "Proof of Address", "Insurance"],
        estimated_processing_time_min=25,
        estimated_processing_time_max=45,
        is_active=True,
    ),
    # --- Added 2026-08-23: services at the three new centres above.
    # `name` is deliberately identical to the matching original service
    # (e.g. "New Aadhaar" at both centre_001 and centre_004) — that
    # shared name is what get_centres_offering_service() now matches on
    # for Compare Centres. service_id must still be unique per row (it
    # is the table's primary key), so each gets its own "_c4"/"_c5"/"_c6"
    # suffix rather than reusing the original ID.
    # Aadhaar Seva Kendra - Indirapuram (centre_004)
    dict(
        service_id="aadhaar_new_c4",
        centre_id="centre_004",
        name="New Aadhaar",
        service_type="NEW_APPLICATION",
        description="Application for new Aadhaar enrolment",
        required_documents=["Proof of Identity", "Proof of Address"],
        estimated_processing_time_min=18,
        estimated_processing_time_max=35,
        is_active=True,
    ),
    dict(
        service_id="aadhaar_demographic_update_c4",
        centre_id="centre_004",
        name="Demographic Update",
        service_type="UPDATE",
        description="Update name, address, DOB, or gender",
        required_documents=["Proof of Address", "Original Aadhaar"],
        estimated_processing_time_min=15,
        estimated_processing_time_max=28,
        is_active=True,
    ),
    dict(
        service_id="aadhaar_biometric_update_c4",
        centre_id="centre_004",
        name="Biometric Update",
        service_type="UPDATE",
        description="Update fingerprints, iris scan, or photograph",
        required_documents=["Original Aadhaar"],
        estimated_processing_time_min=12,
        estimated_processing_time_max=22,
        is_active=True,
    ),
    # Passport Seva Kendra - Vasundhara (centre_005)
    dict(
        service_id="passport_new_c5",
        centre_id="centre_005",
        name="New Passport",
        service_type="NEW_APPLICATION",
        description="Application for a new passport",
        required_documents=["Proof of Identity", "Proof of Address", "Birth Certificate"],
        estimated_processing_time_min=28,
        estimated_processing_time_max=48,
        is_active=True,
    ),
    dict(
        service_id="passport_renewal_c5",
        centre_id="centre_005",
        name="Passport Renewal",
        service_type="RENEWAL",
        description="Renewal of an expiring or expired passport",
        required_documents=["Old Passport", "Proof of Address"],
        estimated_processing_time_min=18,
        estimated_processing_time_max=32,
        is_active=True,
    ),
    dict(
        service_id="passport_reissue_c5",
        centre_id="centre_005",
        name="Passport Reissue",
        service_type="REISSUE",
        description="Reissue for lost, damaged, or changed-details passport",
        required_documents=["Police Report (if lost)", "Proof of Address"],
        estimated_processing_time_min=22,
        estimated_processing_time_max=40,
        is_active=True,
    ),
    # RTO Office - Kaushambi (centre_006)
    dict(
        service_id="rto_learner_license_c6",
        centre_id="centre_006",
        name="Learner's License",
        service_type="LEARNER_LICENSE",
        description="Application for a learner's driving license",
        required_documents=["Proof of Identity", "Proof of Address", "Passport Photo"],
        estimated_processing_time_min=18,
        estimated_processing_time_max=32,
        is_active=True,
    ),
    dict(
        service_id="rto_driving_license_c6",
        centre_id="centre_006",
        name="Driving License",
        service_type="DRIVING_LICENSE",
        description="Application for a permanent driving license",
        required_documents=["Learner's License", "Proof of Address"],
        estimated_processing_time_min=28,
        estimated_processing_time_max=45,
        is_active=True,
    ),
    dict(
        service_id="rto_vehicle_registration_c6",
        centre_id="centre_006",
        name="Vehicle Registration",
        service_type="VEHICLE_REGISTRATION",
        description="New vehicle registration",
        required_documents=["Sale Certificate", "Proof of Address", "Insurance"],
        estimated_processing_time_min=22,
        estimated_processing_time_max=40,
        is_active=True,
    ),
]


def seed(db: Session):
    is_postgres = db.bind.dialect.name == "postgresql"

    for c in CENTRES:
        if db.query(Centre).filter_by(centre_id=c["centre_id"]).first():
            continue
        centre = Centre(**c)
        db.add(centre)
        db.flush()
        if is_postgres:
            centre.geom = func.ST_SetSRID(
                func.ST_MakePoint(c["longitude"], c["latitude"]), 4326
            )
        # INTEGRATION NOTE: the `is_postgres` guard is new — Role 1's
        # original seed script always ran the ST_SetSRID assignment.
        # This environment has no real PostGIS instance available for
        # automated testing, so on SQLite we skip populating `geom` and
        # rely on the haversine fallback already built into
        # app/services/distance.py. Against a real Postgres/PostGIS
        # database this behaves exactly as Role 1 wrote it.

    for s in SERVICES:
        if db.query(Service).filter_by(service_id=s["service_id"]).first():
            continue
        db.add(Service(**s))

    db.commit()


if __name__ == "__main__":
    session = SessionLocal()
    try:
        seed(session)
        print(f"Seeded {len(CENTRES)} centres and {len(SERVICES)} services.")
    finally:
        session.close()
