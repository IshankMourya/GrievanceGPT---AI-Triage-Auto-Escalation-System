#!/bin/bash
set -e

echo "🚀 Starting Production Build & Kubernetes Deployment..."
docker build -t grievancegpt-backend:latest ./backend
docker build -t grievancegpt-frontend:latest ./frontend

kubectl apply -f infrastructure/k8s/configmap.yaml
kubectl apply -f infrastructure/k8s/deployment.yaml
kubectl apply -f infrastructure/k8s/service.yaml
kubectl apply -f infrastructure/k8s/ingress.yaml

echo "✅ Deployment Manifests Applied Successfully."
kubectl get pods -w
