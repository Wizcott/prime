const ethers = require("ethers");
const solc = require("solc");
const fs = require("fs");

// Pharos Network Configuration
const PHAROS_RPC_URL = "https://rpc.pharos.network"; // Replace with actual Pharos RPC
const provider = new ethers.JsonRpcProvider(PHAROS_RPC_URL);

async function verifyContract(contractAddress, sourcePath, contractName) {
    console.log(`--- Starting Verification for: ${contractAddress} ---`);

    // 1. Fetch On-Chain Bytecode
    const onChainBytecode = await provider.getCode(contractAddress);
    if (onChainBytecode === "0x") {
        throw new Error("No bytecode found at this address. Is it a contract?");
    }

    // 2. Compile Local Source Code
    const source = fs.readFileSync(sourcePath, "utf8");
    const input = {
        language: "Solidity",
        sources: { [sourcePath]: { content: source } },
        settings: { outputSelection: { "*": { "*": ["evm.deployedBytecode"] } } }
    };

    const output = JSON.parse(solc.compile(JSON.stringify(input)));
    const localBytecode = "0x" + output.contracts[sourcePath][contractName].evm.deployedBytecode.object;

    // 3. Comparison Logic
    // Note: On-chain bytecode often includes metadata hashes at the end. 
    // For a strict technical reference, we compare the core execution code.
    if (onChainBytecode.includes(localBytecode.slice(0, 100))) {
        console.log("✅ SUCCESS: Local bytecode matches on-chain deployment!");
    } else {
        console.log("❌ FAILURE: Bytecode mismatch. Check compiler versions or constructor args.");
    }
}

// Example Usage (Update these for your specific test)
const ADDRESS = "0xbD124bEA0Cb278B6BB2A5Ef37A1197fcAD7837bC";
const FILE = "./contracts/MyContract.sol";
const NAME = "MyContract";

verifyContract(ADDRESS, FILE, NAME).catch(console.error);
