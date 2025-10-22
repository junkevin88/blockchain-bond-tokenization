# 🔧 Troubleshooting Guide

## Common Issues and Solutions

### ❌ Error: "ethers is not defined"

**Problem**: JavaScript error when trying to use ethers library functions.

**Solution**: 
- The demo now uses native JavaScript for number conversions instead of ethers library
- ETH to Wei conversion: `parseFloat(amount) * 1e18`
- This eliminates dependency on external ethers library for basic operations

**Fixed in**: `public/app-blockchain.js`

### 🚀 Server Not Starting

**Problem**: `npm start` command not working.

**Solutions**:
1. Make sure you're in the correct directory:
   ```bash
   cd bond-mvp
   ```

2. Install dependencies first:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

### 🌐 Demo Not Loading

**Problem**: Demo interface not loading in browser.

**Solutions**:
1. Check if server is running on port 3001
2. Try accessing: `http://localhost:3001`
3. Check browser console for JavaScript errors
4. Make sure all files are in the correct locations

### 🔗 Blockchain Simulation Issues

**Problem**: Blockchain transactions not showing properly.

**Solutions**:
1. Refresh the page to reset the simulation
2. Check the transaction log for error messages
3. Make sure you're following the correct workflow order:
   - Deploy Bond → Distribute Tokens → Create Coupon → Fund Coupon → Claim Coupons

### 👥 Role Permission Errors

**Problem**: Getting permission denied errors.

**Solutions**:
1. Make sure you're using the correct role for each action:
   - **Issuer (Government Treasury)**: Can deploy, distribute, create coupons, fund coupons
   - **Investors**: Can only claim coupons
2. Click on the participant cards to switch perspectives
3. Check the "Currently Viewing as" indicator

## 🎯 Demo Workflow Checklist

### ✅ Proper Demo Sequence:
1. **Switch to Issuer** - Click Government Treasury card
2. **Deploy Bond** - Click "Deploy New Bond"
3. **Distribute Tokens** - Click "Distribute Tokens"
4. **Create Coupon** - Enter amount, click "Create Coupon Snapshot"
5. **Fund Coupon** - Click "Fund Coupon"
6. **Switch to Investors** - Click investor cards
7. **Claim Coupons** - Click claim buttons for each investor

### 🔍 Debugging Tips:
- Check the transaction log for detailed error messages
- Look at the blockchain transactions section for transaction details
- Verify you're using the correct role for each action
- Make sure all steps are completed in order

## 📞 Getting Help

If you encounter issues not covered here:
1. Check the browser console for JavaScript errors
2. Look at the transaction log for detailed error messages
3. Verify all files are present and properly formatted
4. Make sure the server is running correctly

---
**Happy Demo-ing!** 🚀
