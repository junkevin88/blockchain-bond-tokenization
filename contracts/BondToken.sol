// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Snapshot.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * BondToken MVP
 * - ERC20 mewakili unit obligasi (face value implicit per 1 token)
 * - Kupon & pokok dibayar dalam ETH sesuai balance snapshot
 * - Simple & lokal (Hardhat network)
 */
contract BondToken is ERC20Snapshot, Ownable, ReentrancyGuard {
    // ===== Bond params =====
    uint256 public immutable maturity;           // UNIX timestamp
    uint256 public immutable faceValuePerToken;  // dalam wei ETH (pokok per 1 token)
    bool    public maturitySnapCreated;
    uint256 public maturitySnapshotId;
    bool    public principalFunded;

    // ===== Coupons =====
    struct CouponInfo {
        uint256 snapshotId;        // snapshot pada record date
        uint256 amountPerTokenWei; // kupon per 1 token (wei)
        bool    funded;            // sudah didanai issuer?
        uint256 totalNeededWei;    // dana yang harus disetor utk kupon ini
    }
    mapping(uint256 => CouponInfo) public coupons; // couponId => info
    mapping(uint256 => mapping(address => bool)) public couponClaimed; // couponId => holder => claimed?
    mapping(address => bool) public principalClaimed;

    event CouponSnapshot(uint256 indexed couponId, uint256 snapshotId, uint256 amountPerTokenWei, uint256 totalNeededWei);
    event CouponFunded(uint256 indexed couponId, uint256 amountWei);
    event CouponClaimed(uint256 indexed couponId, address indexed holder, uint256 amountWei);

    event MaturitySnapshot(uint256 snapshotId, uint256 totalNeededWei);
    event PrincipalFunded(uint256 amountWei);
    event PrincipalClaimed(address indexed holder, uint256 amountWei);

    constructor(
        string memory name_,
        string memory symbol_,
        uint256 totalSupply_,         // dalam 18 desimal (token obligasi)
        uint256 maturity_,            // timestamp jatuh tempo
        uint256 faceValuePerTokenWei  // pokok per 1 token (ETH wei)
    ) ERC20(name_, symbol_) Ownable() {
        require(maturity_ > block.timestamp, "maturity must be future");
        maturity = maturity_;
        faceValuePerToken = faceValuePerTokenWei;
        _mint(msg.sender, totalSupply_);
    }

    // ====== COUPON FLOW ======

    // Buat snapshot untuk couponId dan tetapkan besaran kupon per token (wei).
    function createCouponSnapshot(uint256 couponId, uint256 amountPerTokenWei) external onlyOwner {
        require(coupons[couponId].snapshotId == 0, "coupon exists");
        require(amountPerTokenWei > 0, "amount=0");
        uint256 snapId = _snapshot();

        // Hitung kebutuhan dana: totalSupplyAt * kuponPerToken / 1e18 (karena token 18 desimal)
        uint256 supplyAt = totalSupplyAt(snapId);
        uint256 totalNeeded = supplyAt * amountPerTokenWei / 1e18;

        coupons[couponId] = CouponInfo({
            snapshotId: snapId,
            amountPerTokenWei: amountPerTokenWei,
            funded: false,
            totalNeededWei: totalNeeded
        });

        emit CouponSnapshot(couponId, snapId, amountPerTokenWei, totalNeeded);
    }

    // Issuer mendanai kupon dengan ETH sesuai totalNeededWei
    function fundCoupon(uint256 couponId) external payable onlyOwner {
        CouponInfo storage c = coupons[couponId];
        require(c.snapshotId != 0, "no coupon");
        require(!c.funded, "already funded");
        require(msg.value == c.totalNeededWei, "wrong amount");
        c.funded = true;
        emit CouponFunded(couponId, msg.value);
    }

    // Holder klaim kupon sesuai balance pada snapshot
    function claimCoupon(uint256 couponId) external nonReentrant {
        CouponInfo storage c = coupons[couponId];
        require(c.funded, "not funded");
        require(!couponClaimed[couponId][msg.sender], "already claimed");

        uint256 bal = balanceOfAt(msg.sender, c.snapshotId);
        require(bal > 0, "no balance at record");

        uint256 amount = bal * c.amountPerTokenWei / 1e18;
        couponClaimed[couponId][msg.sender] = true;

        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "eth transfer failed");

        emit CouponClaimed(couponId, msg.sender, amount);
    }

    // ====== MATURITY / PRINCIPAL ======

    function createMaturitySnapshot() external onlyOwner {
        require(block.timestamp >= maturity, "not matured");
        require(!maturitySnapCreated, "already snapshot");
        maturitySnapshotId = _snapshot();
        maturitySnapCreated = true;
        uint256 totalNeeded = totalSupplyAt(maturitySnapshotId) * faceValuePerToken / 1e18;
        emit MaturitySnapshot(maturitySnapshotId, totalNeeded);
    }

    function fundPrincipal() external payable onlyOwner {
        require(maturitySnapCreated, "no maturity snapshot");
        require(!principalFunded, "already funded");

        uint256 totalNeeded = totalSupplyAt(maturitySnapshotId) * faceValuePerToken / 1e18;
        require(msg.value == totalNeeded, "wrong amount");
        principalFunded = true;
        emit PrincipalFunded(msg.value);
    }

    function claimPrincipal() external nonReentrant {
        require(maturitySnapCreated && principalFunded, "not ready");
        require(!principalClaimed[msg.sender], "already claimed");

        uint256 bal = balanceOfAt(msg.sender, maturitySnapshotId);
        require(bal > 0, "no balance at maturity");

        uint256 amount = bal * faceValuePerToken / 1e18;
        principalClaimed[msg.sender] = true;

        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "eth transfer failed");

        emit PrincipalClaimed(msg.sender, amount);
    }

    // ===== Overridden hook agar snapshot berjalan normal saat transfer/mint/burn =====
    function _beforeTokenTransfer(address from, address to, uint256 amount) internal override {
        super._beforeTokenTransfer(from, to, amount);
    }

    // Terima ETH (mis. jika mau top-up salah kirim). Tidak digunakan otomatis.
    receive() external payable {}
}
