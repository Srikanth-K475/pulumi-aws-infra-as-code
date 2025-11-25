export interface InfraConfig {
  network: VpcConfig[];
}

export interface VpcConfig {
  name: string;
  cidrBlock: string;
  subnets: SubnetConfig[];
}

export interface SubnetConfig {
  name: string;
  cidrBlocks: string[];
  public?: boolean;
  natSubnet?: string;
  tags?: { [key: string]: string };
}

