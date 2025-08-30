# Node.js CI/CD Case Study (GitHub Actions + SonarQube + Docker + K8s on Minikube via Terraform)

This repo demonstrates an end‑to‑end CI/CD pipeline for a Node.js app hosted on GitHub.

## What you get
- Simple Express API with health probe
- GitHub Actions pipeline:
  - Checkout
  - Build & unit test (matrix: Node 18/20)
  - SonarQube / SonarCloud static analysis
  - Docker build & push to Docker Hub
  - SSH-based deploy to a Minikube cluster running on an AWS EC2 instance
  - Notifications (optional Slack webhook)
- Kubernetes manifests: Deployment (3 replicas) + NodePort Service (30080)
- Terraform to provision an EC2 instance and bootstrap Docker, kubectl, and Minikube

---

## 1) Fork/clone and configure secrets
Create these GitHub repository secrets:

```
SONAR_HOST_URL    # e.g. https://sonarcloud.io or your SonarQube URL
SONAR_TOKEN       # Token with 'analyze' permission
DOCKERHUB_USERNAME
DOCKERHUB_TOKEN   # Docker Hub access token
EC2_HOST          # Public IP or DNS of the EC2 created by Terraform
EC2_USER          # 'ubuntu' (for Ubuntu AMI)
EC2_KEY           # Private key contents for the EC2 key pair (paste PEM)
SLACK_WEBHOOK_URL # optional
```

---

## 2) Provision EC2 + Minikube with Terraform
```
cd terraform
terraform init
terraform apply -var='key_name=YOUR_EC2_KEYPAIR'
```
Grab the `public_ip` output and set it as `EC2_HOST` secret.

> The instance boots, installs Docker, kubectl, and Minikube, and starts a cluster (Docker driver). Security group opens SSH, NodePort range, and the API server (8443) if needed.

---

## 3) First pipeline run
Push to `main` or use **Actions → Run workflow**. Stages:

1. **test-and-scan** – installs deps, runs tests, executes Sonar scan, npm audit.
2. **docker** – logs into Docker Hub, builds the image, and pushes it.
3. **deploy** – rewrites the Docker image in `k8s/deployment.yaml` and applies to the EC2 Minikube via SSH. It waits for rollout to finish and prints the service info.

---

## 4) Access the app
After deploy:
```
curl http://EC2_PUBLIC_IP:30080/
curl http://EC2_PUBLIC_IP:30080/healthz
```

---

## 5) Local dev
```
npm ci
npm start
```

---

## Notes & Hardening
- Store all secrets in GitHub **Actions secrets** only.
- Use branch protection + required checks.
- Consider OPA / Conftest for policy checks, Trivy for image scans.
- For production, replace NodePort with a LoadBalancer (on EKS) or Ingress.
# nodejs-cicd-case-study
