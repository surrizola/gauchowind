# Load .env file if it exists (for deploy ECR credentials)
ifneq (,$(wildcard .env))
	include .env
	export ECR_URL
	export REGION
endif

.PHONY: setup dev backend frontend build clean docker-build docker-run docker-up deploy

# ─── Development Setup ───────────────────────────────────────

setup: ## Install all dependencies (Python venv + pip + npm)
	@echo "==> Setting up backend..."
	cd backend && python3 -m venv venv && . venv/bin/activate && pip install -r requirements.txt
	@echo "==> Setting up frontend..."
	cd frontend && npm install --legacy-peer-deps
	@echo "==> Done! Run 'make dev' to start."

# ─── Development Servers ──────────────────────────────────���──

dev: ## Start backend + frontend in parallel
	@echo "==> Starting backend on :8000 and frontend on :5173"
	@trap 'kill 0' EXIT; \
	(cd $(CURDIR) && . backend/venv/bin/activate && uvicorn backend.main:app --reload --port 8000) & \
	(cd frontend && npm run dev -- --port 5173) & \
	wait

backend: ## Start only the backend (port 8000)
	cd $(CURDIR) && . backend/venv/bin/activate && uvicorn backend.main:app --reload --port 8000

frontend: ## Start only the frontend dev server (port 5173)
	cd frontend && npm run dev -- --port 5173

# ─── Build ───────────────────────────────────────────────────

build: ## Build frontend for production
	cd frontend && npm run build

# ─── Docker ──────────────────────────────────────────────────

docker-build: ## Build Docker image
	docker build -t gauchowind .

docker-run: ## Run Docker container (port 8000)
	docker run --rm -p 8000:8000 gauchowind

docker-up: ## Start with docker-compose
	docker compose up --build

deploy: ## Build multi-arch Docker image and push to ECR
	@if [ ! -f .env ]; then \
		echo "❌ Error: .env no existe"; \
		echo "   Copiar .env.example a .env y llenar ECR_URL y REGION:"; \
		echo "   cp .env.example .env"; \
		exit 1; \
	fi
	@if [ -z "$(ECR_URL)" ]; then \
		echo "❌ Error: ECR_URL no seteada en .env"; \
		exit 1; \
	fi
	@echo "→ Deployando a ECR: $(ECR_URL)"; \
	bash deploy.sh $(ECR_URL) $(REGION)

# ─── Helpers ─────────────────────────────────────────────────

clean: ## Remove build artifacts and caches
	rm -rf backend/venv backend/__pycache__ backend/scrapers/__pycache__
	rm -rf frontend/node_modules frontend/dist
	rm -rf coverage

env-setup: ## Create .env from .env.example (edit before deploy)
	@if [ -f .env ]; then \
		echo "✓ .env ya existe"; \
	else \
		cp .env.example .env; \
		echo "✓ .env creado desde .env.example"; \
		echo "⚠️  IMPORTANTE: Editar .env y setear ECR_URL y REGION con tus valores de AWS"; \
	fi

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'
