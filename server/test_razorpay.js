const Razorpay = require('razorpay');
require('dotenv').config({ path: 'd:/vyapaarnet (2) (1)/vyapaarnet/server/.env' });

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

async function test() {
  try {
    const options = {
      amount: 10000, // INR 100.00
      currency: "INR",
      receipt: "test_receipt"
    };
    const order = await razorpay.orders.create(options);
    console.log("SUCCESS:", order);
  } catch (error) {
    console.error("FAILURE:", error);
  }
}

test();
