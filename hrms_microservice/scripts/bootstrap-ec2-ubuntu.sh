#!/usr/bin/env bash
set -Eeuo pipefail

REPO_URL="https://github.com/AdityaMani-2003/hcl-0491.git"
APP_DIR="/opt/hrms-repository"
APP_PATH="$APP_DIR/hrms_microservice"

if [[ "${HRMS_PUBLIC_TRAINING_DEMO:-0}" == 1 ]]; then
  export HRMS_WEB_BIND=0.0.0.0 HRMS_WEB_PORT=80
fi

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run this script with sudo."
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl git openssl

install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" > /etc/apt/sources.list.d/docker.list
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
systemctl enable --now docker

if [[ ! -d "$APP_DIR/.git" ]]; then
  git clone --depth 1 --branch main "$REPO_URL" "$APP_DIR"
fi

cd "$APP_PATH"
if [[ ! -f .env ]]; then
  umask 077
  HRMS_MYSQL_ROOT_PASSWORD="$(openssl rand -hex 32)"
  HRMS_DB_PASSWORD="$(openssl rand -hex 32)"
  printf 'HRMS_MYSQL_ROOT_PASSWORD=%s\nHRMS_DB_PASSWORD=%s\n' "$HRMS_MYSQL_ROOT_PASSWORD" "$HRMS_DB_PASSWORD" > .env
fi
chmod 600 .env

COMPOSE_PARALLEL_LIMIT=1 docker compose -f compose.aws.yaml build
docker compose -f compose.aws.yaml up -d --wait --wait-timeout 180
docker compose -f compose.aws.yaml ps
