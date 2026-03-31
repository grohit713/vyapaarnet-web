const admin = require('firebase-admin');
const path = require('path');
const serviceAccount = require('./serviceAccount.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function backfill() {
  console.log("Starting backfill...");
  const ordersSnapshot = await db.collection('orders').get();
  console.log(`Found ${ordersSnapshot.size} orders.`);

  for (const orderDoc of ordersSnapshot.docs) {
    const orderData = orderDoc.data();
    if (!orderData.buyerName || !orderData.buyerCompany) {
      console.log(`Updating order ${orderDoc.id} (BuyerID: ${orderData.buyerId})...`);
      
      const buyerDoc = await db.collection('users').doc(orderData.buyerId).get();
      if (buyerDoc.exists) {
        const buyer = buyerDoc.data();
        await orderDoc.ref.update({
          buyerName: buyer.name || 'Unknown Buyer',
          buyerCompany: buyer.companyName || buyer.businessName || 'N/A'
        });
        console.log(`Updated order ${orderDoc.id} with ${buyer.name} / ${buyer.companyName || buyer.businessName}`);
      } else {
        console.log(`Buyer ${orderData.buyerId} not found for order ${orderDoc.id}`);
      }
    }
  }
  console.log("Backfill complete.");
  process.exit(0);
}

backfill().catch(console.error);
