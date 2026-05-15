# DevSecAI: Docker & Terraform Implementation

## 1. Docker (The Containerization Engine)
In this project, Docker is used to implement **Priority 9 (Docker and Containerization)** of the DevSecAI blueprint. It transforms the source code into "Containers"—isolated, self-contained packages.

### Key Uses in DevSecAI:
*   **Environment Consistency**: Ensures the Mistral-7B AI engine and the React frontend run exactly the same way on your local RTX 3050 as they would on a production server.
*   **Security Hardening**:
    *   **Non-Root Execution**: The `Dockerfile` in the backend is configured with `USER devsec`. This ensures that even if an attacker breaks into the container, they do not have root access to the system.
    *   **Alpine Base Images**: Uses `node:20-alpine`, which is a ultra-small, security-hardened Linux distribution that contains only the bare minimum tools, reducing the "Attack Surface."
    *   **Layered Security**: Multi-stage builds are used to separate the build environment from the final production container, ensuring that development tools (like compilers) are not present in the final product.

---

## 2. Terraform (Infrastructure as Code - IaC)
Terraform is used to implement **Priority 7 (DevOps and Organization)**. It allows us to define the entire cloud infrastructure as a set of configuration files (`main.tf`).

### Key Uses in DevSecAI:
*   **Automated Cloud Provisioning**: Instead of manually clicking in the AWS Console, Terraform automatically creates the **Virtual Private Cloud (VPC)**, subnets, and networking rules required for the project.
*   **Secure Secret Management**:
    *   **AWS KMS Integration**: Terraform provisions the **Key Management Service (KMS)** keys used to encrypt the project's logs and sensitive database fields.
    *   **Hashicorp Vault**: The project includes Terraform configurations for deploying a Vault server, which is the industry standard for managing passwords and API keys without hardcoding them in the software.
*   **Elastic Scalability**: The `aws_ecs_cluster` resource defined in Terraform allows the DevSecAI engine to automatically scale up or down based on the number of users requesting architectural blueprints.

---

## 3. The Relationship
*   **Docker** packages the **Applications** (The code).
*   **Terraform** builds the **Servers & Networks** (The home for the code).
*   Together, they create a **DevSecOps Pipeline** where security is built directly into the infrastructure and the packaging, satisfying the highest standards of the thesis requirements.
