# k8s manifests — not used in production

Production runs on **Coolify** with [`docker-compose.coolify.yml`](../docker-compose.coolify.yml).
These Kubernetes manifests are kept only as a reference and are **not deployed**. They may lag
behind the app (new env vars, migrations, health checks). Do not edit them expecting a deploy;
change `docker-compose.coolify.yml` instead, or delete this directory once it is no longer useful.
