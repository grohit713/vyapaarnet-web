const express = require('express');
const path = require('path');
const axios = require('axios');
const admin = require('firebase-admin');
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Firebase Admin
const fs = require('fs');
const serviceAccountPath = path.join(__dirname, 'serviceAccount.json');

if (!fs.existsSync(serviceAccountPath)) {
  console.error("CRITICAL ERROR: 'serviceAccount.json' is missing in the server directory.");
  console.log("Please download your Firebase Service Account key from Firebase Console -> Project Settings -> Service Accounts and save it as 'serviceAccount.json' in '/server'.");
  process.exit(1);
}

const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// Razorpay Configuration
const Razorpay = require('razorpay');
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Health Check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// 1. Create Order API
app.post('/api/orders/create', async (req, res) => {
  const { productId, quantity, buyerId } = req.body;

  try {
    console.log("Creating order for request:", req.body);
    // Get product details
    const productDoc = await db.collection('products').doc(productId).get();
    if (!productDoc.exists) {
      console.warn("Product NOT FOUND:", productId);
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = productDoc.data();
    console.log("Product data found:", JSON.stringify(product, null, 2));

    const price = Number(product.price);
    const qty = Number(quantity);

    if (isNaN(price) || isNaN(qty) || price <= 0 || qty <= 0) {
      console.warn("INVALID ORDER DATA:", { price, qty, productId, quantity });
      return res.status(400).json({ message: 'Invalid product price or quantity' });
    }

    const totalPrice = price * qty;
    console.log("Calculated totalPrice:", totalPrice);

    // Get Manufacturer details for contact info
    const manufacturerDoc = await db.collection('users').doc(product.manufacturerId).get();
    const manufacturer = manufacturerDoc.exists ? manufacturerDoc.data() : {};

    // Calculation Logic
    const advance = totalPrice * 0.10;
    const platformFee = advance * 0.02;
    const commissionFee = advance * 0.02;
    const gstOnPlatformFee = platformFee * 0.18;
    const amountToPayNow = advance + platformFee + commissionFee + gstOnPlatformFee;

    console.log("Calculation breakdown:", {
        advance,
        platformFee,
        commissionFee,
        gstOnPlatformFee,
        amountToPayNow
    });

    // Create Razorpay Order
    const options = {
      amount: Math.round(amountToPayNow * 100), // amount in the smallest currency unit (paise)
      currency: "INR",
      receipt: `receipt_${Date.now()}`
    };

    console.log("Creating Razorpay Order with options:", options);

    if (options.amount < 100) {
      console.warn("AMOUNT TOO LOW for Razorpay:", options.amount);
      return res.status(400).json({ message: 'The calculated advance payment is too low (minimum ₹1 required). Please increase quantity.' });
    }

    const razorpayOrder = await razorpay.orders.create(options);
    console.log("Razorpay Order Created:", razorpayOrder.id);

    // Get buyer details
    const buyerDoc = await db.collection('users').doc(buyerId).get();
    const buyer = buyerDoc.exists ? buyerDoc.data() : {};

    // Create Order in Firestore
    const orderData = {
      productId,
      productName: product.name,
      manufacturerId: product.manufacturerId,
      manufacturerName: product.manufacturerName,
      manufacturerPhone: manufacturer.phoneNumber || 'Not provided',
      manufacturerSecondaryPhone: manufacturer.secondaryPhone || '',
      quantity: qty,
      unit: product.unit || 'units',
      pricePerUnit: price,
      totalPrice, // Total Order Value
      advanceAmount: advance,
      platformFee,
      commissionFee,
      gstOnPlatformFee,
      amountToPayNow,
      status: 'pending',
      paymentStatus: 'unpaid',
      buyerId,
      buyerName: buyer.name || 'Unknown Buyer',
      buyerCompany: buyer.companyName || buyer.businessName || 'N/A',
      razorpayOrderId: razorpayOrder.id,
      displayId: `#ORD-${Date.now().toString().slice(-6)}`, // Short readable ID
      createdAt: admin.firestore.Timestamp.now(),
    };

    const orderRef = await db.collection('orders').add(orderData);
    console.log("Firestore Order Created:", orderRef.id);

    res.json({
      orderId: orderRef.id,
      razorpayOrderId: razorpayOrder.id,
      amount: amountToPayNow,
      totalOrderAmount: totalPrice,
      currency: 'INR',
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    if (error.error && error.error.description) {
      console.error('RAZORPAY ERROR DESCRIPTION:', error.error.description);
    }
    console.error('CRITICAL ERROR creating order:', error);
    res.status(500).json({ 
        message: 'Could not create order with payment gateway.', 
        error: error.message,
        details: error.error || error.response?.data || error
    });
  }
});

// 2. Verify Payment API (for Razorpay verification)
app.post('/api/payments/verify', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

  try {
    // 1. Verify Razorpay Signature
    const crypto = require('crypto');
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generated_signature = hmac.digest('hex');

    if (generated_signature !== razorpay_signature) {
      console.error('Signature mismatch');
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    // 2. Resolve Firestore Order
    const orderRef = db.collection('orders').doc(orderId);
    const orderDoc = await orderRef.get();
    if (!orderDoc.exists) {
      return res.status(404).json({ message: 'Order not found' });
    }
    const orderData = orderDoc.data();

    // 3. Update Order Status
    await orderRef.update({
      status: 'confirmed',
      paymentStatus: 'advance_paid',
      razorpayPaymentId: razorpay_payment_id,
      paymentVerifiedAt: admin.firestore.Timestamp.now(),
    });

    // 4. Create Separate Payment Document
    const paymentData = {
      orderId: orderId,
      displayOrderId: orderData.displayId,
      buyerId: orderData.buyerId,
      manufacturerId: orderData.manufacturerId,
      amount: orderData.amountToPayNow,
      currency: 'INR',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      type: 'ADVANCE_PAYMENT',
      paymentDetails: {
        advance: orderData.advanceAmount,
        platformFee: orderData.platformFee,
        commissionFee: orderData.commissionFee,
        gstOnPlatformFee: orderData.gstOnPlatformFee
      },
      status: 'SUCCESS',
      createdAt: admin.firestore.Timestamp.now()
    };

    const paymentRef = await db.collection('payments').add(paymentData);

    res.json({ 
      success: true, 
      message: 'Payment verified and recorded',
      paymentId: paymentRef.id
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// 3. Webhook Integration
app.post('/api/payment/webhook', async (req, res) => {
  try {
    const event = req.body.event;
    const payload = req.body.payload;

    // Verify webhook signature (implement based on Juspay documentation)
    // const signature = req.headers['x-juspay-signature'];
    // Verify signature here...

    if (event === 'ORDER_SUCCEEDED') {
      const orderId = payload.order_id;
      const paymentId = payload.payment_id;

      // Find order by juspayOrderId
      const ordersRef = db.collection('orders');
      const q = ordersRef.where('juspayOrderId', '==', orderId);
      const querySnapshot = await q.get();

      if (!querySnapshot.empty) {
        const orderDoc = querySnapshot.docs[0];
        const orderData = orderDoc.data();

        // Commission Logic (10%)
        const commission = orderData.totalPrice * 0.10;
        const sellerAmount = orderData.totalPrice - commission;

        // Update Order Status
        await orderDoc.ref.update({
          status: 'paid',
          paymentStatus: 'paid',
          paymentId: paymentId,
          platformCommission: commission,
          sellerAmount: sellerAmount,
        });

        // Update Seller Wallet
        const sellerRef = db.collection('users').doc(orderData.manufacturerId);
        await db.runTransaction(async (t) => {
          const sellerDoc = await t.get(sellerRef);
          const currentBalance = sellerDoc.data().walletBalance || 0;
          t.update(sellerRef, { walletBalance: currentBalance + sellerAmount });
        });
      }
    }

    res.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// 4. Seller Withdrawal API
app.post('/api/seller/withdraw', async (req, res) => {
  const { sellerId, amount, bankDetails } = req.body;

  try {
    const sellerRef = db.collection('users').doc(sellerId);
    await db.runTransaction(async (t) => {
      const sellerDoc = await t.get(sellerRef);
      const balance = sellerDoc.data().walletBalance || 0;

      if (balance < amount) {
        throw new Error('Insufficient balance');
      }

      t.update(sellerRef, { walletBalance: balance - amount });

      const withdrawalRef = db.collection('withdrawRequests').doc();
      t.set(withdrawalRef, {
        sellerId,
        amount,
        bankDetails,
        status: 'pending',
        createdAt: admin.firestore.Timestamp.now(),
      });
    });

    res.json({ message: "Withdrawal request submitted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 7. Wallet Top-up (RAZORPAY)
app.post('/api/wallet/razorpay/initiate', async (req, res) => {
  console.log("Wallet Top-up Initiation Request:", req.body);
  const { amount, userId } = req.body;
  try {
    const options = {
      amount: Math.round(amount * 100), // paise
      currency: "INR",
      receipt: `wallet_${Date.now()}`
    };

    const razorpayOrder = await razorpay.orders.create(options);
    
    // Store pending transaction
    await db.collection('transactions').doc(razorpayOrder.id).set({
      userId,
      amount: parseFloat(amount),
      type: 'CREDIT',
      description: 'Wallet Top-up',
      status: 'pending',
      razorpayOrderId: razorpayOrder.id,
      createdAt: admin.firestore.Timestamp.now()
    });

    res.json({
      order_id: razorpayOrder.id,
      amount: options.amount,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Wallet Initiate Error:', error);
    res.status(500).json({ message: 'Error initiating wallet top-up' });
  }
});

app.post('/api/wallet/razorpay/verify', async (req, res) => {
  console.log("Wallet Verification Request:", req.body);
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  try {
    const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generated_signature = hmac.digest('hex');

    if (generated_signature !== razorpay_signature) {
      return res.status(400).json({ message: 'Invalid signature' });
    }

    const txsRef = db.collection('transactions');
    const q = txsRef.where('razorpayOrderId', '==', razorpay_order_id);
    const snapshot = await q.get();

    if (snapshot.empty) return res.status(404).json({ message: 'Transaction not found' });
    const txDoc = snapshot.docs[0];
    const txData = txDoc.data();

    if (txData.status === 'success') return res.json({ success: true });

    await db.runTransaction(async (t) => {
      const userRef = db.collection('users').doc(txData.userId);
      const userDoc = await t.get(userRef);
      const currentBalance = userDoc.data().walletBalance || 0;
      
      t.update(userRef, { walletBalance: currentBalance + txData.amount });
      t.update(txDoc.ref, { 
        status: 'success', 
        razorpayPaymentId: razorpay_payment_id,
        completedAt: admin.firestore.Timestamp.now() 
      });
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Wallet Verification Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

app.post('/api/orders/pay-wallet', async (req, res) => {
  const { orderId } = req.body;
  try {
    const orderRef = db.collection('orders').doc(orderId);
    const orderDoc = await orderRef.get();
    if (!orderDoc.exists) return res.status(404).json({ message: 'Order not found' });
    const orderData = orderDoc.data();

    if (orderData.paymentStatus === 'paid') return res.status(400).json({ message: 'Order already paid' });

    const buyerRef = db.collection('users').doc(orderData.buyerId);
    const sellerRef = db.collection('users').doc(orderData.manufacturerId);

    await db.runTransaction(async (t) => {
      const buyerDoc = await t.get(buyerRef);
      const balance = buyerDoc.data().walletBalance || 0;
      
      if (balance < orderData.totalPrice) {
        throw new Error('Insufficient wallet balance');
      }

      const commission = orderData.totalPrice * 0.10;
      const sellerAmount = orderData.totalPrice - commission;

      // Deduct from buyer
      t.update(buyerRef, { walletBalance: balance - orderData.totalPrice });
      
      // Add to seller
      const sellerDoc = await t.get(sellerRef);
      const sellerBalance = sellerDoc.data().walletBalance || 0;
      t.update(sellerRef, { walletBalance: sellerBalance + sellerAmount });

      // Update order
      t.update(orderRef, {
        status: 'confirmed',
        paymentStatus: 'paid',
        paymentProvider: 'wallet',
        platformCommission: commission,
        sellerAmount: sellerAmount,
        paidAt: admin.firestore.Timestamp.now()
      });

      // Record transaction for buyer
      const buyerTxRef = db.collection('transactions').doc();
      t.set(buyerTxRef, {
        userId: orderData.buyerId,
        amount: orderData.totalPrice,
        type: 'DEBIT',
        description: `Payment for Order ${orderData.displayId}`,
        createdAt: admin.firestore.Timestamp.now(),
        orderId: orderId
      });

      // Record transaction for seller
      const sellerTxRef = db.collection('transactions').doc();
      t.set(sellerTxRef, {
        userId: orderData.manufacturerId,
        amount: sellerAmount,
        type: 'CREDIT',
        description: `Earning from Order ${orderData.displayId}`,
        createdAt: admin.firestore.Timestamp.now(),
        orderId: orderId
      });
    });

    res.json({ success: true, message: 'Payment successful using wallet' });
  } catch (error) {
    console.error('Wallet Payment Error:', error.message);
    res.status(400).json({ message: error.message });
  }
});

app.post('/api/orders/pay-wallet-full', async (req, res) => {
  const { productId, quantity, buyerId } = req.body;
  try {
    const productDoc = await db.collection('products').doc(productId).get();
    if (!productDoc.exists) return res.status(404).json({ message: 'Product not found' });
    const product = productDoc.data();
    
    const qty = Number(quantity);
    const totalPrice = product.price * qty;

    const buyerRef = db.collection('users').doc(buyerId);
    const sellerRef = db.collection('users').doc(product.manufacturerId);

    const result = await db.runTransaction(async (t) => {
      const buyerDoc = await t.get(buyerRef);
      const balance = buyerDoc.data().walletBalance || 0;
      
      if (balance < totalPrice) {
        throw new Error('Insufficient wallet balance');
      }

      const commission = totalPrice * 0.10;
      const sellerAmount = totalPrice - commission;

      // Get buyer details
      const buyer = buyerDoc.exists ? buyerDoc.data() : {};

      // Create Order
      const orderId = `order_${Date.now()}`;
      const orderData = {
        orderId,
        productId,
        productName: product.name,
        manufacturerId: product.manufacturerId,
        manufacturerName: product.manufacturerName,
        quantity: qty,
        unit: product.unit || 'units',
        pricePerUnit: product.price,
        totalPrice,
        status: 'confirmed',
        paymentStatus: 'paid',
        paymentProvider: 'wallet',
        platformCommission: commission,
        sellerAmount: sellerAmount,
        buyerId,
        buyerName: buyer.name || 'Unknown Buyer',
        buyerCompany: buyer.companyName || buyer.businessName || 'N/A',
        displayId: `#ORD-${Date.now().toString().slice(-6)}`,
        createdAt: admin.firestore.Timestamp.now(),
        paidAt: admin.firestore.Timestamp.now()
      };

      t.set(db.collection('orders').doc(orderId), orderData);

      // Deduct from buyer
      t.update(buyerRef, { walletBalance: balance - totalPrice });
      
      // Add to seller
      const sellerDoc = await t.get(sellerRef);
      const sellerBalance = sellerDoc.data().walletBalance || 0;
      t.update(sellerRef, { walletBalance: sellerBalance + sellerAmount });

      // Record transaction for buyer
      const buyerTxRef = db.collection('transactions').doc();
      t.set(buyerTxRef, {
        userId: buyerId,
        amount: totalPrice,
        type: 'DEBIT',
        description: `Payment for Order ${orderData.displayId}`,
        createdAt: admin.firestore.Timestamp.now(),
        orderId: orderId
      });

      // Record transaction for seller
      const sellerTxRef = db.collection('transactions').doc();
      t.set(sellerTxRef, {
        userId: product.manufacturerId,
        amount: sellerAmount,
        type: 'CREDIT',
        description: `Earning from Order ${orderData.displayId}`,
        createdAt: admin.firestore.Timestamp.now(),
        orderId: orderId
      });

      return { orderId };
    });

    res.json({ success: true, orderId: result.orderId });
  } catch (error) {
    console.error('Wallet Full Payment Error:', error.message);
    res.status(400).json({ message: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
