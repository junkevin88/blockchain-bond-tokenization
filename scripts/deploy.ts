const hre = require("hardhat");

async function main() {
  const [issuer, a, b] = await hre.ethers.getSigners();

  const now = Math.floor(Date.now() / 1000);
  const maturity = now + 30 * 24 * 60 * 60;       // +30 hari (demo)
  const totalSupply = hre.ethers.parseEther("1000"); // 1000 token
  const faceValuePerTokenWei = hre.ethers.parseEther("1"); // tiap token tebus pokok 1 ETH (DEMO)

  const Bond = await hre.ethers.getContractFactory("BondToken");
  const bond = await Bond.deploy(
    "IDN-BOND-2025",
    "IDNB25",
    totalSupply,
    maturity,
    faceValuePerTokenWei
  );
  await bond.waitForDeployment();

  console.log("Bond deployed at:", await bond.getAddress());
  console.log("Issuer:", issuer.address);
  console.log("A:", a.address);
  console.log("B:", b.address);

  // Simulasi alokasi awal (primary)
  await (await bond.transfer(a.address, hre.ethers.parseEther("300"))).wait();
  await (await bond.transfer(b.address, hre.ethers.parseEther("200"))).wait();
  // Sisanya tetap di issuer: 500

  console.log("Balances:",
    "issuer:", (await bond.balanceOf(issuer.address)).toString(),
    "A:", (await bond.balanceOf(a.address)).toString(),
    "B:", (await bond.balanceOf(b.address)).toString()
  );
}

main().catch((e) => { console.error(e); process.exit(1); });
