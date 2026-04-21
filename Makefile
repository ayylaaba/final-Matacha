# Variables
DOCKER_COMPOSE = docker-compose
DEVELOPMENT_DOCKER_COMPOSE_FILE = docker-compose.dev.yml

# Start development environment
dev:
	$(DOCKER_COMPOSE) -f $(DEVELOPMENT_DOCKER_COMPOSE_FILE) up -d
	$(DOCKER_COMPOSE) -f $(DEVELOPMENT_DOCKER_COMPOSE_FILE) logs -f backend frontend peerjs
prod:
	$(DOCKER_COMPOSE) -f $(PRODUCTION_DOCKER_COMPOSE_FILE) up -d --build

# Build all services
build:
	$(DOCKER_COMPOSE) -f $(DEVELOPMENT_DOCKER_COMPOSE_FILE) build

# Run all services (foreground)
up:
	$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) up

upd:
	$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) up -d

# Stop all services
down:
	$(DOCKER_COMPOSE) -f $(DEVELOPMENT_DOCKER_COMPOSE_FILE) down

# View logs of all services
logs:
	$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) logs -f

# View logs for specific service
logs-app:
	$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) logs

logs-db:
	$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) logs -f db

# Restart services (down + up -d)
restart: down upd

# Rebuild services (down + build + up -d)
rebuild: down build upd

# Clean up dangling resources
clean:
	docker system prune -f

# Show running containers
ps:
	$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) ps

# Execute command in app container
exec-app:
	$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec app sh

# Execute command in database container
exec-db:
	$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec db sh

# Run database migrations
migrate:
	$(DOCKER_COMPOSE) -f $(DOCKER_COMPOSE_FILE) exec app npm run migrate
