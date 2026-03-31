const axios = require('axios');
const testJuspay = async () => {
    try {
        const res = await axios.post('http://localhost:5000/api/payments/juspay/initiate', {
            productId: 'test_product',
            quantity: 1,
            buyerId: 'test_buyer'
        });
        console.log("Juspay Initiate Success:", res.data);
    } catch (err) {
        console.error("Juspay Initiate Error:", err.response?.data || err.message);
    }
};
testJuspay();
