const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("network:", hre.network.name);
  console.log("deployer:", deployer.address);

  const bal = await hre.ethers.provider.getBalance(deployer.address);
  console.log("balance:", hre.ethers.formatEther(bal), "ETH");

  const Registry = await hre.ethers.getContractFactory("CertificateRegistry");

  console.log("deploying CertificateRegistry...");
  const registry = await Registry.deploy(deployer.address);
  await registry.waitForDeployment();

  console.log("deployed at:", await registry.getAddress());

  const ISSUER_ROLE = await registry.ISSUER_ROLE();
  const adminRole = await registry.DEFAULT_ADMIN_ROLE();

  const isAdmin = await registry.hasRole(adminRole, deployer.address);
  const isIssuer = await registry.hasRole(ISSUER_ROLE, deployer.address);

  console.log("admin role ok:", isAdmin);
  console.log("issuer role ok:", isIssuer);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});