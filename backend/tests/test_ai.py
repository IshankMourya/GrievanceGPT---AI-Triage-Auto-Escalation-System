import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_ai_classification(client: AsyncClient):
    payload = {
        "text": "Potholes on main national highway road causing severe accidents",
        "language": "en"
    }
    res = await client.post("/api/v1/ai/classify", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "confidence_score" in data
    assert "department_code" in data
