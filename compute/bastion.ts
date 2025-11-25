import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";
import { EC2 } from "./vm";

const bastionUserData = `#!/bin/bash
sudo apt-get update -y
sudo apt-get install -y tinyproxy
echo 'Allow localhost' | sudo tee -a /etc/tinyproxy/tinyproxy.conf
sudo systemctl restart tinyproxy
`;

export interface BastionArgs {
  subnetId: pulumi.Input<string>;
  vpcId: pulumi.Input<string>;
  username: string;
  key?: string;
}

export class Bastion extends pulumi.ComponentResource {
  public readonly publicIp: pulumi.Output<string>;

  constructor(name: string, args: BastionArgs, opts?: pulumi.ResourceOptions) {
    super("infra:aws:Bastion", name, {}, opts);

    let keyName: pulumi.Input<string> | undefined;

    if (args.key) {
      const key = new aws.ec2.KeyPair(`${name}-key`, {
        publicKey: args.key,
      }, { parent: this });

      keyName = key.keyName;
    }

    // Wrap getAmi promise into a Pulumi output
    const ami = pulumi.output(aws.ec2.getAmi({
      mostRecent: true,
      owners: ["099720109477"], // Ubuntu
      filters: [{ name: "name", values: ["ubuntu/images/hvm-ssd/ubuntu-focal-20.04-amd64-server-*"] }],
    }));

    const instance = new EC2(`${name}-bastion`, {
      name: `${name}-bastion`,
      projectId: "bastion",
      ami: ami.id,
      subnetId: args.subnetId,
      vpcId: args.vpcId,
      instanceType: "t3.micro",
      userData: bastionUserData,
      keyName,
    }, { parent: this });

    this.publicIp = instance.instance.publicIp;

    this.registerOutputs({
      publicIp: this.publicIp,
    });
  }
}

