import asyncio
from app.tasks.celery_app import celery_app
from app.db.session import AsyncSessionLocal
from app.services.escalation_service import EscalationService

@celery_app.task(name="check_auto_escalations")
def check_auto_escalations_task():
    """Background task running periodically to auto-escalate stale complaints."""
    async def run():
        async with AsyncSessionLocal() as session:
            service = EscalationService(session)
            escalated = await service.check_and_escalate_overdue_grievances(threshold_days=14)
            await session.commit()
            return f"Auto-escalated {len(escalated)} grievances."

    return asyncio.run(run())
