import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_file_and_track_grievance(client: AsyncClient):
    # Register & Login
    reg_payload = {
        "mobile": "9876500003",
        "password": "Password123!",
        "name": "Grievance Tester"
    }
    await client.post("/api/v1/auth/register", json=reg_payload)
    login_res = await client.post("/api/v1/auth/login", json={"mobile": "9876500003", "password": "Password123!"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # File Grievance
    g_payload = {
        "subject": "Train #12345 delayed by 6 hours",
        "description": "The train was delayed extensively without food or water provided in coach.",
        "language": "en"
    }
    create_res = await client.post("/api/v1/grievances", json=g_payload, headers=headers)
    assert create_res.status_code == 201
    g_data = create_res.json()
    reg_num = g_data["registration_number"]
    assert reg_num.startswith("CPGRAMS-")
    assert g_data["status"] == "Pending"

    # Public Track Grievance
    track_res = await client.get(f"/api/v1/tracking/track?registration_number={reg_num}")
    assert track_res.status_code == 200
    assert track_res.json()["registration_number"] == reg_num
