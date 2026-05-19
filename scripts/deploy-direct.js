// Standalone deploy script — no Hardhat compiler download needed.
// Uses the solc npm package + ethers directly.
const { ethers } = require("ethers");
const solc = require("solc");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const SOURCE = fs.readFileSync(
  path.join(__dirname, "../contracts/CertificateRegistry.sol"),
  "utf8"
);

// Inline OpenZeppelin sources that the contract imports.
// We resolve them from node_modules.
function findImport(importPath) {
  const base = path.join(__dirname, "../node_modules", importPath);
  if (fs.existsSync(base)) {
    return { contents: fs.readFileSync(base, "utf8") };
  }
  return { error: "File not found: " + importPath };
}

const input = {
  language: "Solidity",
  sources: {
    "CertificateRegistry.sol": { content: SOURCE },
  },
  settings: {
    outputSelection: {
      "*": { "*": ["abi", "evm.bytecode.object"] },
    },
  },
};

console.log("Compiling CertificateRegistry.sol ...");
const output = JSON.parse(solc.compile(JSON.stringify(input), { import: findImport }));

if (output.errors) {
  const fatal = output.errors.filter((e) => e.severity === "error");
  if (fatal.length) {
    fatal.forEach((e) => console.error(e.formattedMessage));
    process.exit(1);
  }
  output.errors.forEach((e) => console.warn(e.formattedMessage));
}

const contract = output.contracts["CertificateRegistry.sol"]["CertificateRegistry"];
const abi = contract.abi;
const bytecode = "0x" + contract.evm.bytecode.object;

console.log("Compiled OK.");

const provider = new ethers.JsonRpcProvider(
  `https://sepolia.infura.io/v3/${process.env.VITE_INFURA_KEY || process.env.INFURA_KEY}`
);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

async function main() {
  console.log("network: sepolia");
  console.log("deployer:", wallet.address);

  const bal = await provider.getBalance(wallet.address);
  console.log("balance:", ethers.formatEther(bal), "ETH");

  if (bal === 0n) {
    console.error("No ETH — get Sepolia test ETH from https://cloud.google.com/application/web3/faucet/ethereum/sepolia");
    process.exit(1);
  }

  const factory = new ethers.ContractFactory(abi, bytecode, wallet);
  console.log("Deploying CertificateRegistry...");
  const registry = await factory.deploy(wallet.address);
  await registry.waitForDeployment();

  const address = await registry.getAddress();
  console.log("\n✓ Deployed at:", address);
  console.log("\nAdd this to frontend/.env:");
  console.log(`VITE_CONTRACT_ADDRESS=${address}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
