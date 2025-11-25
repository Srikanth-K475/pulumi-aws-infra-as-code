import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";

export class NatGateway extends pulumi.ComponentResource {
  public readonly nat: aws.ec2.NatGateway;

  constructor(
    name: string,
    subnetId: pulumi.Input<string>,
    opts?: pulumi.ResourceOptions
  ) {
    super("infra:aws:NatGateway", name, {}, opts);

    const eip = new aws.ec2.Eip(`${name}-eip`, {
      vpc: true,
    }, { parent: this });

    this.nat = new aws.ec2.NatGateway(name, {
      subnetId,
      allocationId: eip.id,
    }, { parent: this, dependsOn: [eip] });

    this.registerOutputs({
      natId: this.nat.id,
    });
  }
}

