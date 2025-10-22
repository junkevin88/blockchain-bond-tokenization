const hre = require("hardhat");

async function main() {
  const [issuer, a, b] = await hre.ethers.getSigners();

  // Deploy a fresh contract for testing
  console.log("Deploying fresh contract...");
  const now = Math.floor(Date.now() / 1000);
  const maturity = now + 30 * 24 * 60 * 60;
  const totalSupply = hre.ethers.parseEther("1000");
  const faceValuePerTokenWei = hre.ethers.parseEther("1");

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

  // 0) Distribute tokens to addresses A and B
  console.log("Distributing tokens...");
  await (await bond.transfer(a.address, hre.ethers.parseEther("300"))).wait();
  await (await bond.transfer(b.address, hre.ethers.parseEther("200"))).wait();
  
  console.log("Balances after distribution:",
    "issuer:", (await bond.balanceOf(issuer.address)).toString(),
    "A:", (await bond.balanceOf(a.address)).toString(),
    "B:", (await bond.balanceOf(b.address)).toString()
  );

  // 1) Buat snapshot kupon #1: 0.02 ETH per token (DEMO)
  const couponPerToken = hre.ethers.parseEther("0.02");
  console.log("Creating coupon snapshot...");
  console.log("Coupon per token:", couponPerToken.toString());
  
  try {
    const tx1 = await bond.connect(issuer).createCouponSnapshot(1, couponPerToken);
    console.log("Transaction sent:", tx1.hash);
    const receipt1 = await tx1.wait();
    console.log("Transaction confirmed:", receipt1.status === 1 ? "SUCCESS" : "FAILED");
    console.log("Gas used:", receipt1.gasUsed.toString());
  } catch (error) {
    console.error("Error creating coupon snapshot:", error);
    return;
  }
  
  // Check if coupon was created successfully
  let c1;
  try {
    c1 = await bond.coupons(1);
    console.log("Coupon#1 snapshot:", c1);
  } catch (error) {
    console.error("Error reading coupon:", error);
    return;
  }

  // 2) Danai kupon #1
  const fundTx = await bond.connect(issuer).fundCoupon(1, { value: c1.totalNeededWei });
  await fundTx.wait();
  console.log("Coupon#1 funded with:", c1.totalNeededWei.toString(), "wei");

  // 3) Klaim oleh A dan B
  const beforeA = await hre.ethers.provider.getBalance(a.address);
  const claimA = await bond.connect(a).claimCoupon(1);
  await claimA.wait();
  const afterA = await hre.ethers.provider.getBalance(a.address);
  console.log("A received ~", (afterA - beforeA).toString(), "wei");

  const beforeB = await hre.ethers.provider.getBalance(b.address);
  const claimB = await bond.connect(b).claimCoupon(1);
  await claimB.wait();
  const afterB = await hre.ethers.provider.getBalance(b.address);
  console.log("B received ~", (afterB - beforeB).toString(), "wei");
}

main().catch((e) => { console.error(e); process.exit(1); });
