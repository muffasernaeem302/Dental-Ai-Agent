"""Seed script to create comprehensive demo data for DentalAI."""
import asyncio
import uuid
import json
from datetime import datetime, date, timedelta
from sqlalchemy import select
from database import async_session_maker, engine, Base
from models import User, PatientProfile, DentistProfile, Appointment, PatientIntake, PatientConversation, ConversationMessage
from core.security import create_password_hash
from schemas import UserRole, AppointmentStatus
from services import alert_service


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with async_session_maker() as db:
        # Check if dentist exists
        existing_dentist = await db.execute(select(User).where(User.email == "dentist@demo.com"))
        if existing_dentist.scalar_one_or_none():
            print("Database already contains demo users. Re-seeding appointments and profiles...")
        
        # Helper to get or create user
        async def get_or_create_user(email, full_name, phone, role):
            res = await db.execute(select(User).where(User.email == email))
            u = res.scalar_one_or_none()
            if not u:
                u = User(
                    id=str(uuid.uuid4()),
                    full_name=full_name,
                    email=email,
                    phone=phone,
                    role=role,
                    password_hash=create_password_hash("demo123")
                )
                db.add(u)
                await db.flush()
            return u

        # 1. Create Core Users
        patient_user = await get_or_create_user("patient@demo.com", "Sarah Johnson", "+1 (555) 123-4567", UserRole.PATIENT.value)
        dentist_user = await get_or_create_user("dentist@demo.com", "Dr. Sarah Chen", "+1 (555) 987-6543", UserRole.DENTIST.value)
        admin_user = await get_or_create_user("admin@demo.com", "Admin User", "+1 (555) 000-0000", UserRole.ADMIN.value)

        # Additional Patients
        p_michael = await get_or_create_user("michael.brown@email.com", "Michael Brown", "+1 (555) 234-5678", UserRole.PATIENT.value)
        p_jennifer = await get_or_create_user("jennifer.davis@email.com", "Jennifer Davis", "+1 (555) 345-6789", UserRole.PATIENT.value)
        p_robert = await get_or_create_user("robert.wilson@email.com", "Robert Wilson", "+1 (555) 456-7890", UserRole.PATIENT.value)
        p_emma = await get_or_create_user("emma.thompson@email.com", "Emma Thompson", "+1 (555) 567-8901", UserRole.PATIENT.value)

        # 2. Dentist Profile
        res_dp = await db.execute(select(DentistProfile).where(DentistProfile.user_id == dentist_user.id))
        if not res_dp.scalar_one_or_none():
            dentist_profile = DentistProfile(
                id=str(uuid.uuid4()),
                user_id=dentist_user.id,
                specialization="General & Restorative Dentistry",
                license_reference="DDS-12345"
            )
            db.add(dentist_profile)

        # 3. Patient Profiles
        profiles_to_create = [
            (patient_user.id, "1992-06-15", "David Johnson: +1 (555) 999-1111"),
            (p_michael.id, "1985-03-22", "Mary Brown: +1 (555) 999-2222"),
            (p_jennifer.id, "1990-11-08", "Mark Davis: +1 (555) 999-3333"),
            (p_robert.id, "1978-08-14", "Alice Wilson: +1 (555) 999-4444"),
            (p_emma.id, "1995-01-25", "Thomas Thompson: +1 (555) 999-5555"),
        ]
        for uid, dob, emerg in profiles_to_create:
            res_p = await db.execute(select(PatientProfile).where(PatientProfile.user_id == uid))
            if not res_p.scalar_one_or_none():
                db.add(PatientProfile(
                    id=str(uuid.uuid4()),
                    user_id=uid,
                    date_of_birth=datetime.fromisoformat(dob),
                    emergency_contact=emerg
                ))

        # 4. Appointments
        now = datetime.now()
        today = now.date()
        yesterday = today - timedelta(days=1)
        tomorrow = today + timedelta(days=1)
        day_after = today + timedelta(days=3)
        last_week = today - timedelta(days=7)

        sample_appointments = [
            # Today's appointments
            (patient_user.id, dentist_user.id, today, "09:00", "09:30", "checkup", "in_progress", "Regular annual check-up and oral cancer screening"),
            (p_michael.id, dentist_user.id, today, "10:30", "11:15", "emergency", "scheduled", "Urgent toothache on lower right side"),
            (p_jennifer.id, dentist_user.id, today, "14:00", "15:00", "cleaning", "confirmed", "Bi-annual teeth cleaning & polish"),
            # Upcoming
            (p_robert.id, dentist_user.id, tomorrow, "11:00", "12:00", "consultation", "scheduled", "Crown consultation for cracked upper premolar"),
            (patient_user.id, dentist_user.id, day_after, "15:30", "16:00", "follow_up", "scheduled", "Follow-up check on gum sensitivity"),
            (p_emma.id, dentist_user.id, day_after, "09:30", "10:30", "cleaning", "scheduled", "Deep scaling and root planing"),
            # Past
            (patient_user.id, dentist_user.id, last_week, "09:00", "10:00", "checkup", "completed", "Patient in good dental health, minor tartar removed"),
            (p_michael.id, dentist_user.id, yesterday, "16:00", "17:00", "consultation", "completed", "Initial consultation and digital X-rays taken"),
        ]

        # Check existing appointments count
        res_apts = await db.execute(select(Appointment))
        if len(res_apts.scalars().all()) == 0:
            for pid, did, apt_d, st, et, atype, astatus, notes in sample_appointments:
                apt_datetime = datetime.combine(apt_d, datetime.min.time())
                db.add(Appointment(
                    id=str(uuid.uuid4()),
                    patient_id=pid,
                    dentist_id=did,
                    appointment_date=apt_datetime,
                    start_time=st,
                    end_time=et,
                    appointment_type=atype,
                    status=astatus,
                    notes=notes
                ))

        # 5. Patient Intake
        res_intake = await db.execute(select(PatientIntake))
        if len(res_intake.scalars().all()) == 0:
            intake1 = PatientIntake(
                id=str(uuid.uuid4()),
                patient_id=patient_user.id,
                chief_complaint="Toothache and mild swelling in lower right jaw",
                location="Lower right first molar (Tooth #30)",
                duration="4 days",
                reported_pain_score=6,
                swelling_reported=True,
                bleeding_reported=False,
                sensitivity_reported=True,
                difficulty_chewing_reported=True,
                fever_reported=False,
                recent_procedure="None in last 6 months",
                additional_notes="Pain worsens when drinking cold liquids or chewing tough foods.",
                flags_for_dentist=json.dumps(["PULPAL_SENSITIVITY", "MILD_LOCAL_SWELLING"]),
                is_complete=True,
                structured_data=json.dumps({
                    "chief_complaint": "Toothache and mild swelling",
                    "location": "Lower right molar",
                    "duration": "4 days",
                    "pain_level": 6,
                    "swelling": True,
                    "sensitivity": True
                })
            )
            db.add(intake1)

            intake2 = PatientIntake(
                id=str(uuid.uuid4()),
                patient_id=p_michael.id,
                chief_complaint="Sharp pain when biting down after eating hard nuts",
                location="Upper left second premolar",
                duration="1 day",
                reported_pain_score=7,
                swelling_reported=False,
                bleeding_reported=False,
                sensitivity_reported=True,
                difficulty_chewing_reported=True,
                fever_reported=False,
                recent_procedure="Composite filling 1 year ago",
                additional_notes="Suspected crack or damaged filling.",
                flags_for_dentist=json.dumps(["POSSIBLE_TOOTH_FRACTURE", "HIGH_PAIN"]),
                is_complete=True,
                structured_data=json.dumps({
                    "chief_complaint": "Sharp pain on biting",
                    "location": "Upper left premolar",
                    "duration": "1 day",
                    "pain_level": 7,
                    "swelling": False,
                    "sensitivity": True
                })
            )
            db.add(intake2)

        # 6. Sample Chat Conversation
        res_conv = await db.execute(select(PatientConversation).where(PatientConversation.user_id == patient_user.id))
        if len(res_conv.scalars().all()) == 0:
            conv = PatientConversation(
                id=str(uuid.uuid4()),
                user_id=patient_user.id,
                title="Symptom Check: Tooth sensitivity",
                status="active"
            )
            db.add(conv)
            await db.flush()

            db.add(ConversationMessage(
                id=str(uuid.uuid4()),
                conversation_id=conv.id,
                role="user",
                content="Hi, I've been feeling pain in my lower right molar when drinking cold water."
            ))
            db.add(ConversationMessage(
                id=str(uuid.uuid4()),
                conversation_id=conv.id,
                role="assistant",
                content="Hello Sarah! Cold sensitivity in a specific molar can indicate tooth decay, gum recession, or an issue with an existing filling. How long has this sensitivity been happening, and does the pain linger after the cold liquid is gone?"
            ))

        await db.commit()

        # Seed memory alerts
        alert_service.create_alert(
            patient_id=patient_user.id,
            patient_name=patient_user.full_name,
            escalation_level="PRIORITY",
            reason_codes=["MILD_LOCAL_SWELLING", "PROLONGED_PAIN"],
            intake_data={"chief_complaint": "Lower right molar pain with mild swelling", "pain_level": 6, "swelling": True, "bleeding": False, "fever": False},
            action="Schedule patient within 24-48 hours for clinical evaluation and periapical X-ray."
        )

        alert_service.create_alert(
            patient_id=p_michael.id,
            patient_name=p_michael.full_name,
            escalation_level="ESCALATE",
            reason_codes=["SEVERE_PAIN", "POSSIBLE_FRACTURE"],
            intake_data={"chief_complaint": "Severe sharp biting pain, suspected cracked tooth", "pain_level": 8, "swelling": False, "bleeding": False, "fever": False},
            action="Emergency same-day appointment recommended for tooth preservation."
        )

        print("Comprehensive demo data successfully seeded!")
        print("Demo Credentials:")
        print("  - Patient:  patient@demo.com / demo123 (Sarah Johnson)")
        print("  - Dentist:  dentist@demo.com / demo123 (Dr. Sarah Chen)")
        print("  - Admin:    admin@demo.com / demo123 (Admin User)")


if __name__ == "__main__":
    asyncio.run(seed())
