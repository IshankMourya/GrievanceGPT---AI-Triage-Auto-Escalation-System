.PHONY: help install dev test seed docker-up docker-down clean

help:
	@echo "GrievanceGPT Management Commands:"
	@echo "  make install    Install backend & frontend dependencies"
	@echo "  make dev        Run local dev servers (Backend + Frontend)"
	@echo "  make test       Run backend and frontend tests"
	@echo "  make seed       Seed PostgreSQL database with 50+ departments"
	@echo "  make docker-up  Start full stack using Docker Compose"
	@echo "  make docker-down Stop Docker containers"

install:
	cd backend && pip install -r requirements.txt
	cd frontend && npm install

dev-backend:
	cd backend && uvicorn app.main:app --reload --port 8000

dev-frontend:
	cd frontend && npm run dev

test:
	cd backend && pytest tests/ -v
	cd frontend && npm test -- --run

seed:
	python scripts/seed_db.py

docker-up:
	docker-compose -f infrastructure/docker-compose.yml up -d --build

docker-down:
	docker-compose -f infrastructure/docker-compose.yml down

clean:
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type d -name ".pytest_cache" -exec rm -rf {} +
	rm -rf frontend/dist
