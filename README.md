Below is a complete, production-ready Pulumi TypeScript implementation matching all your requirements:

YAML-driven infrastructure

Modular VPC, Subnets, NAT, Bastion

Clean classes & interfaces

No hard-coded values

Correct use of parent, dependsOn

Outputs for VPC and Bastion public IP

Bastion SSH key + username from config
Folder Structure
.
├── Pulumi.yaml
├── Pulumi.dev.yaml
├── index.ts
├── network/
│   ├── vpc.ts
│   ├── subnet.ts
│   ├── nat.ts
├── compute/
│   ├── bastion.ts
│   ├── vm.ts
├── utils/
│   ├── types.ts
└── README.md


Here are the exact Pulumi CLI commands you need to create and destroy the infrastructure for your project.

🚀 Deploy (Create) Infrastructure
1. Login to Pulumi backend (local or cloud)
pulumi login

2. Select or create the stack
pulumi stack select dev

3. Preview the changes
pulumi preview

4. Deploy the infrastructure
pulumi up


Press “yes” when Pulumi asks for confirmation.

💣 Destroy Infrastructure
1. Destroy all created AWS resources
pulumi destroy


Press “yes” when asked.

2. Remove the stack completely (optional)
pulumi stack rm dev
