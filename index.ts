import * as pulumi from "@pulumi/pulumi";
import { VPC } from "./network/vpc";
import { SubnetGroup } from "./network/subnet";
import { NatGateway } from "./network/nat";
import { Bastion } from "./compute/bastion";
import { InfraConfig } from "./utils/types";

const config = new pulumi.Config("infra");
const infra = config.requireObject<InfraConfig>("config");
const bastionUsername = config.require("bastionUsername");
const bastionKey = config.get("bastionKey");

const vpcOutputs: any[] = [];
let bastionOutput = pulumi.output("");

infra.network.forEach(vpcCfg => {
    const vpc = new VPC(vpcCfg.name, vpcCfg);

    // Subnets
    const subnetGroups = vpcCfg.subnets.map(s =>
        new SubnetGroup(`${vpcCfg.name}-${s.name}`, vpc.vpc.id, s, { parent: vpc })
    );

    // NAT subnet selection (NO Output comparison)
    const natSubnetCfg = vpcCfg.subnets.find(s => s.natSubnet);
    let natGw;

    if (natSubnetCfg) {
        // The NAT subnet is chosen by index in YAML config
        const natSubnetIndex = vpcCfg.subnets.indexOf(natSubnetCfg);
        const natSubnetGroup = subnetGroups[natSubnetIndex];

        natGw = new NatGateway(
            `${vpcCfg.name}-nat`,
            natSubnetGroup.subnets[0].subnet.id,
            { parent: vpc }
        );
    }

    // Public subnets
    const publicGroup = subnetGroups.find(g =>
        g.subnets.some(sn => sn.subnet.mapPublicIpOnLaunch)
    );

    if (publicGroup) {
        const bastion = new Bastion(`${vpcCfg.name}-bastion`, {
            subnetId: publicGroup.subnets[0].subnet.id,
            vpcId: vpc.vpc.id,
            username: bastionUsername,
            key: bastionKey,
        });

        bastionOutput = bastion.publicIp;
    }

    vpcOutputs.push({ name: vpcCfg.name, vpcId: vpc.vpc.id });
});

// Stack outputs
export const vpcs = vpcOutputs;
export const bastionPublicIp = bastionOutput;

