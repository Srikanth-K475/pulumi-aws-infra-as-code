import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";

export interface EC2Args {
  projectId: string;
  name: string;
  ami: pulumi.Input<string>;       // <-- allow Output<string> or Promise<string>
  subnetId: pulumi.Input<string>;  // <-- same for subnet
  vpcId: pulumi.Input<string>;
  instanceType?: pulumi.Input<string>;
  userData?: pulumi.Input<string>;
  keyName?: pulumi.Input<string>;
}

export class EC2 extends pulumi.ComponentResource {
  public readonly instance: aws.ec2.Instance;

  constructor(name: string, args: EC2Args, opts?: pulumi.ResourceOptions) {
    super("infra:aws:EC2", name, {}, opts);

    const instance = new aws.ec2.Instance(`${name}-instance`, {
      ami: args.ami,
      subnetId: args.subnetId,
      instanceType: args.instanceType ?? "t3.micro",
      userData: args.userData,
      keyName: args.keyName,
      tags: {
        Name: args.name,
        projectId: args.projectId,
      },
    }, { parent: this });

    this.instance = instance;

    this.registerOutputs({
      instanceId: instance.id,
      publicIp: instance.publicIp,
    });
  }
}

