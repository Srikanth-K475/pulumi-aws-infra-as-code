import * as pulumi from "@pulumi/pulumi";
import * as aws from "@pulumi/aws";
import { SubnetConfig } from "../utils/types";

export interface CreatedSubnet {
  subnet: aws.ec2.Subnet;
  routeTable: aws.ec2.RouteTable;
}

export class SubnetGroup extends pulumi.ComponentResource {
  public readonly subnets: CreatedSubnet[] = [];

  constructor(
    name: string,
    vpcId: pulumi.Input<string>,
    cfg: SubnetConfig,
    opts?: pulumi.ResourceOptions
  ) {
    super("infra:aws:SubnetGroup", name, {}, opts);

    cfg.cidrBlocks.forEach((cidr, index) => {
      const subnetName = `${name}-${index}`;

      const subnet = new aws.ec2.Subnet(subnetName, {
        vpcId,
        cidrBlock: cidr,
        mapPublicIpOnLaunch: cfg.public || false,
        tags: { Name: subnetName, ...cfg.tags },
      }, { parent: this });

      const routeTable = new aws.ec2.RouteTable(`${subnetName}-rt`, {
        vpcId,
      }, { parent: this });

      new aws.ec2.RouteTableAssociation(`${subnetName}-rta`, {
        subnetId: subnet.id,
        routeTableId: routeTable.id,
      }, { parent: this });

      this.subnets.push({ subnet, routeTable });
    });

    this.registerOutputs({
      subnets: this.subnets,
    });
  }
}

