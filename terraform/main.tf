provider "aws" {
  region = "us-east-1"
}

# --- SECRET MANAGEMENT (Priority 2) ---
resource "aws_kms_key" "devsec_key" {
  description             = "KMS key for DevSecAI log and secret encryption"
  deletion_window_in_days = 10
}

# --- VPC SETUP ---
module "vpc" {
  source = "terraform-aws-modules/vpc/aws"
  name   = "devsec-vpc"
  cidr   = "10.0.0.0/16"

  azs             = ["us-east-1a", "us-east-1b"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]

  enable_nat_gateway = true
  single_nat_gateway = true
}

# --- ECS CLUSTER FOR IMMUTABLE DEPLOYMENT ---
resource "aws_ecs_cluster" "devsec_cluster" {
  name = "devsec-production-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

# --- VAULT INTEGRATION ---
# Placeholder for Hashicorp Vault deployment via Terraform
resource "aws_instance" "vault_server" {
  ami           = "ami-0c55b159cbfafe1f0" # Placeholder Amazon Linux 2
  instance_type = "t3.medium"
  
  tags = {
    Name = "DevSec-Hashicorp-Vault"
  }
}
