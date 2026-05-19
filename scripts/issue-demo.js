const hre = require("hardhat");
require("dotenv").config();

async function main() {
  const [issuer] = await hre.ethers.getSigners();

  const addr = process.env.REGISTRY_ADDRESS;
  if (!addr) throw new Error("missing REGISTRY_ADDRESS in .env");

  const registry = await hre.ethers.getContractAt("CertificateRegistry", addr);

  // example cert id and hash (you can replace later with real evidence hash)
  const certId = hre.ethers.id("CERT-DEMO-001");
  const subjectHash = hre.ethers.keccak256(hre.ethers.toUtf8Bytes("demo-evidence-v1"));

  console.log("issuing:", certId);
  const tx = await registry.issue(certId, subjectHash);
  console.log("tx:", tx.hash);
  await tx.wait();

  const res = await registry.verify(certId, subjectHash);
  console.log("verify valid:", res[0]);
  console.log("status:", Number(res[1])); // 1 = Active, 2 = Revoked
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});