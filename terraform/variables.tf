variable "aws_region" { default = "ap-south-1" }
variable "instance_type" { default = "t3.medium" }
variable "key_name" { description = "Existing EC2 key pair name" }
variable "project_tag" { default = "nodejs-cicd-case-study" }
