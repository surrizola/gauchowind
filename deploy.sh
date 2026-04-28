#!/bin/bash
set -e

# ECR_URL debe ser seteada antes de ejecutar este script, o pasar como argumento
# Ejemplo: export ECR_URL="XXXXXXXX.dkr.ecr.us-east-1.amazonaws.com/gauchowin" && bash deploy.sh
# O: bash deploy.sh <ECR_URL> <REGION>

ECR_URL="${1:?Error: ECR_URL no seteada. Uso: bash deploy.sh <ECR_URL> <REGION>}"
REGION="${2:-us-east-1}"

echo "→ Login a ECR..."
aws ecr get-login-password --region $REGION \
  | docker login --username AWS --password-stdin $ECR_URL

echo "→ Crear/usar builder de buildx..."
docker buildx inspect multiarch-builder >/dev/null 2>&1 || docker buildx create --name multiarch-builder --use
docker buildx use multiarch-builder
docker buildx inspect --bootstrap

echo "→ Build para linux/amd64 y push..."
docker buildx build \
  --platform linux/amd64 \
  -t $ECR_URL:latest \
  --push \
  .

echo "✓ Imagen publicada: $ECR_URL:latest"
