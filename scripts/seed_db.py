import sys
import os
import asyncio
from datetime import datetime, timedelta
import random

# Add project root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend")))

from app.db.session import AsyncSessionLocal, engine
from app.db.base import Base
from app.db.models.department import Department
from app.db.models.user import User
from app.db.models.grievance import Grievance, GrievanceStatusHistory
from app.core.security import get_password_hash
from sqlalchemy.future import select

DEPARTMENTS_SEED = [
    {
        "code": "RAILWAYS",
        "name_en": "Ministry of Railways",
        "name_hi": "रेल मंत्रालय",
        "category": "Transport & Infrastructure",
        "nodal_officer_name": "Shri V. K. Sharma",
        "nodal_officer_email": "railways.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "railways.appellate@grievancegpt.gov.in",
        "keywords": "train,railway,pntr,ticket,irctc,station,coach,berth,cleanliness,pantry,delay,cancellation"
    },
    {
        "code": "MORTH",
        "name_en": "Ministry of Road Transport and Highways",
        "name_hi": "सड़क परिवहन और राजमार्ग मंत्रालय",
        "category": "Transport & Infrastructure",
        "nodal_officer_name": "Smt. Sunita Rao",
        "nodal_officer_email": "morth.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "morth.appellate@grievancegpt.gov.in",
        "keywords": "highway,road,pothole,fastag,toll,expressway,nhai,bridge,construction,traffic"
    },
    {
        "code": "DOT",
        "name_en": "Department of Telecommunications",
        "name_hi": "दूरसंचार विभाग",
        "category": "Communications",
        "nodal_officer_name": "Shri Amit Verma",
        "nodal_officer_email": "dot.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "dot.appellate@grievancegpt.gov.in",
        "keywords": "telecom,mobile,network,bsnl,5g,fiber,broadband,sim,tower,signal,trai"
    },
    {
        "code": "POSTS",
        "name_en": "Department of Posts",
        "name_hi": "डाक विभाग",
        "category": "Communications",
        "nodal_officer_name": "Shri R. P. Singh",
        "nodal_officer_email": "posts.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "posts.appellate@grievancegpt.gov.in",
        "keywords": "post,speedpost,parcel,mail,post office,courier,delivery,stamp,pension"
    },
    {
        "code": "BANKING",
        "name_en": "Department of Financial Services (Banking)",
        "name_hi": "वित्तीय सेवाएं विभाग (बैंकिंग)",
        "category": "Finance & Banking",
        "nodal_officer_name": "Shri K. S. Menon",
        "nodal_officer_email": "banking.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "banking.appellate@grievancegpt.gov.in",
        "keywords": "bank,sbi,atm,account,loan,credit card,upi,transaction,fraud,rbi,interest"
    },
    {
        "code": "INSURANCE",
        "name_en": "Department of Financial Services (Insurance)",
        "name_hi": "वित्तीय सेवाएं विभाग (बीमा)",
        "category": "Finance & Banking",
        "nodal_officer_name": "Smt. Meena Kapoor",
        "nodal_officer_email": "insurance.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "insurance.appellate@grievancegpt.gov.in",
        "keywords": "insurance,lic,claim,policy,health insurance,premium,reimbursement,claim delay"
    },
    {
        "code": "CONSUMER",
        "name_en": "Department of Consumer Affairs",
        "name_hi": "उपभोक्ता मामले विभाग",
        "category": "Commerce & Public Welfare",
        "nodal_officer_name": "Shri Arvind Joshi",
        "nodal_officer_email": "consumer.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "consumer.appellate@grievancegpt.gov.in",
        "keywords": "consumer,refund,warranty,adulteration,mrp,overcharging,defective,e-commerce"
    },
    {
        "code": "PDS",
        "name_en": "Department of Food and Public Distribution",
        "name_hi": "खाद्य और सार्वजनिक वितरण विभाग",
        "category": "Public Welfare",
        "nodal_officer_name": "Shri Suresh Patil",
        "nodal_officer_email": "pds.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "pds.appellate@grievancegpt.gov.in",
        "keywords": "ration,ration card,ration shop,pds,rice,wheat,grain,dealer,fair price shop"
    },
    {
        "code": "PETROLEUM",
        "name_en": "Ministry of Petroleum and Natural Gas",
        "name_hi": "पेट्रोलियम और प्राकृतिक गैस मंत्रालय",
        "category": "Energy & Power",
        "nodal_officer_name": "Shri Rajesh Gupta",
        "nodal_officer_email": "petroleum.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "petroleum.appellate@grievancegpt.gov.in",
        "keywords": "lpg,gas cylinder,indane,hp,bharat gas,petrol,diesel,subsidy,cylinder delay"
    },
    {
        "code": "PASSPORT",
        "name_en": "Ministry of External Affairs (Passport Seva)",
        "name_hi": "विदेश मंत्रालय (पासपोर्ट सेवा)",
        "category": "Public Services",
        "nodal_officer_name": "Smt. Priyanka Sen",
        "nodal_officer_email": "passport.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "passport.appellate@grievancegpt.gov.in",
        "keywords": "passport,visa,psk,police verification,reissue,tatkal,embassy,consular"
    },
    {
        "code": "RURAL_DEV",
        "name_en": "Ministry of Rural Development",
        "name_hi": "ग्रामीण विकास मंत्रालय",
        "category": "Rural Welfare",
        "nodal_officer_name": "Shri Ramesh Yadav",
        "nodal_officer_email": "rural.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "rural.appellate@grievancegpt.gov.in",
        "keywords": "mgnrega,wage,job card,pmay,gram panchayat,village road,pradhan mantri awas"
    },
    {
        "code": "HEALTH",
        "name_en": "Ministry of Health and Family Welfare",
        "name_hi": "स्वास्थ्य एवं परिवार कल्याण मंत्रालय",
        "category": "Healthcare",
        "nodal_officer_name": "Dr. Ananya Roy",
        "nodal_officer_email": "health.nodal@grievancegpt.gov.in",
        "appellate_authority_email": "health.appellate@grievancegpt.gov.in",
        "keywords": "hospital,ayushman bharat,aiims,doctor,medicine,phc,health card,treatment"
    }
]

async def seed_initial_data(session=None):
    close_session = False
    if session is None:
        session = AsyncSessionLocal()
        close_session = True

    try:
        # Check existing departments
        result = await session.execute(select(Department))
        existing_depts = result.scalars().all()
        
        dept_map = {}
        if not existing_depts:
            print("🌱 Seeding 12 Core Ministries & Departments...")
            for d_data in DEPARTMENTS_SEED:
                dept = Department(**d_data)
                session.add(dept)
                await session.flush()
                dept_map[dept.code] = dept.id
            print("✅ Departments seeded successfully.")
        else:
            for d in existing_depts:
                dept_map[d.code] = d.id

        # Seed Users
        result = await session.execute(select(User).where(User.mobile == "9876543210"))
        citizen_user = result.scalars().first()
        if not citizen_user:
            citizen_user = User(
                mobile="9876543210",
                password_hash=get_password_hash("Pass@1234"),
                name="Rajesh Kumar",
                email="rajesh.kumar@example.com",
                aadhaar_masked="XXXX-XXXX-4321",
                is_admin=False,
                preferred_language="hi"
            )
            session.add(citizen_user)
            await session.flush()

        result = await session.execute(select(User).where(User.email == "admin@grievancegpt.gov.in"))
        admin_user = result.scalars().first()
        if not admin_user:
            admin_user = User(
                mobile="9999999999",
                password_hash=get_password_hash("Admin@123"),
                name="CPGRAMS Admin Officer",
                email="admin@grievancegpt.gov.in",
                aadhaar_masked="XXXX-XXXX-9999",
                is_admin=True,
                preferred_language="en"
            )
            session.add(admin_user)
            await session.flush()

        # Seed Sample Grievances if none exist
        result = await session.execute(select(Grievance))
        existing_g = result.scalars().all()
        if not existing_g:
            print("🌱 Seeding sample grievances across various lifecycle statuses...")
            samples = [
                {
                    "reg": "CPGRAMS-2026-881920",
                    "subject": "Delayed Passport Verification for Tatkal Application",
                    "desc": "Applied for Tatkal Passport renewal at Regional Passport Office, New Delhi on August 5. Police verification was completed 10 days ago but passport status remains stuck at 'Verification Under Review'.",
                    "dept_code": "PASSPORT",
                    "status": "In Progress",
                    "days_ago": 10
                },
                {
                    "reg": "CPGRAMS-2026-441209",
                    "subject": "Dirty Coach and No Water in Train #12301 Howrah Rajdhani",
                    "desc": "Travelling in coach B3 berth 24. No water in washrooms since Kanpur Central station. Cleanliness is unacceptable.",
                    "dept_code": "RAILWAYS",
                    "status": "Resolved",
                    "days_ago": 25,
                    "resolved": True
                },
                {
                    "reg": "CPGRAMS-2026-901234",
                    "subject": "Delayed MGNREGA Wage Payment in District Bank",
                    "desc": "Gram Panchayat work completed 45 days ago. Wage amount ₹4,800 has not been credited to Direct Benefit Transfer account.",
                    "dept_code": "RURAL_DEV",
                    "status": "Escalated",
                    "days_ago": 20,
                    "escalated": True
                },
                {
                    "reg": "CPGRAMS-2026-112345",
                    "subject": "Potholes and Damaged Asphalt on NH-48 Expressway",
                    "desc": "Dangerous deep potholes between KM 42 and KM 48 causing severe traffic hazard and vehicle damage.",
                    "dept_code": "MORTH",
                    "status": "Pending",
                    "days_ago": 3
                }
            ]

            now = datetime.utcnow()
            for s in samples:
                filed = now - timedelta(days=s["days_ago"])
                dept_id = dept_map.get(s["dept_code"])
                
                g = Grievance(
                    registration_number=s["reg"],
                    user_id=citizen_user.id,
                    department_id=dept_id,
                    subject=s["subject"],
                    description=s["desc"],
                    formal_draft=f"To,\nThe Nodal Officer,\n\nSubject: {s['subject']}\n\nRespected Sir/Madam,\n\n{s['desc']}\n\nThanking you,\nYours faithfully,\nRajesh Kumar",
                    status=s["status"],
                    language="en",
                    filed_date=filed,
                    expected_resolution_date=filed + timedelta(days=21),
                    resolved_date=now - timedelta(days=2) if s.get("resolved") else None,
                    escalated_date=now - timedelta(days=5) if s.get("escalated") else None,
                    escalation_reason="No response received within 14-day service benchmark." if s.get("escalated") else None,
                    escalation_letter=f"OFFICIAL ESCALATION NOTICE for Grievance {s['reg']}\nDemanding urgent appellate intervention." if s.get("escalated") else None
                )
                session.add(g)
                await session.flush()

                hist = GrievanceStatusHistory(
                    grievance_id=g.id,
                    old_status=None,
                    new_status=s["status"],
                    changed_by=citizen_user.name,
                    notes=f"Grievance recorded with status '{s['status']}'"
                )
                session.add(hist)

            print("✅ Sample grievances seeded.")

        await session.commit()
    except Exception as e:
        await session.rollback()
        print(f"Error seeding database: {e}")
    finally:
        if close_session:
            await session.close()

if __name__ == "__main__":
    async def main():
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        await seed_initial_data()
    asyncio.run(main())
