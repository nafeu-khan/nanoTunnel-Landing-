PROD := docker compose -f docker-compose.prod.yml
DEV  := docker compose -f docker-compose.dev.yml

.PHONY: env dev dev-down prod prod-down logs restart

env:            ## create .env from the example (once)
	@test -f .env || cp .env.example .env

dev: env        ## hot-reload stack on 127.0.0.1:$$DEV_WEB_PORT
	$(DEV) up

dev-down:
	$(DEV) down

prod: env       ## build and start production on $$WEB_BIND:$$WEB_PORT
	$(PROD) up -d --build

restart: env    ## apply .env changes (e.g. a new SITE_NAME) without rebuilding
	$(PROD) up -d

prod-down:
	$(PROD) down

logs:
	$(PROD) logs -f --tail=100
