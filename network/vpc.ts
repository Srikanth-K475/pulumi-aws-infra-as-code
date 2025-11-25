import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";
import { VpcConfig } from "../utils/types";

export class VPC extends pulumi.ComponentResource {
  public readonly vpc: aws.ec2.Vpc;

  constructor(name: string, config: VpcConfig, opts?: pulumi.ResourceOptions) {
    super("infra:aws:VPC", name, {}, opts);

    this.vpc = new aws.ec2.Vpc(name, {
      cidrBlock: config.cidrBlock,
      enableDnsHostnames: true,
      enableDnsSupport: true,
      tags: { Name: name },
    }, { parent: this });

    this.registerOutputs({
      vpcId: this.vpc.id,
    });
  }
}

