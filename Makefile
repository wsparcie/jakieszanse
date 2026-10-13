.PHONY: install test

install:
	cd backend && pnpm install

test:
	cd backend && pnpm test
