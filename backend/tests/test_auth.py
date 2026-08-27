import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_register_and_login(client: AsyncClient):
    # 1. Register User
    reg_payload = {
        "mobile": "9876500001",
        "password": "Password123!",
        "name": "Test Citizen",
        "email": "test.citizen@example.com"
    }
    response = await client.post("/api/v1/auth/register", json=reg_payload)
    assert response.status_code == 201
    data = response.json()
    assert data["mobile"] == "9876500001"
    assert data["name"] == "Test Citizen"

    # 2. Login User
    login_payload = {
        "mobile": "9876500001",
        "password": "Password123!"
    }
    response = await client.post("/api/v1/auth/login", json=login_payload)
    assert response.status_code == 200
    token_data = response.json()
    assert "access_token" in token_data
    assert token_data["token_type"] == "bearer"

@pytest.mark.asyncio
async def test_otp_flow(client: AsyncClient):
    # Send OTP
    send_res = await client.post("/api/v1/auth/send-otp", json={"mobile": "9876500002"})
    assert send_res.status_code == 200
    otp = send_res.json()["mock_otp"]

    # Verify OTP
    verify_res = await client.post("/api/v1/auth/verify-otp", json={"mobile": "9876500002", "otp": otp})
    assert verify_res.status_code == 200
    assert "access_token" in verify_res.json()
