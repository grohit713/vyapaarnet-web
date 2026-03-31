import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:provider/provider.dart';
import '../../models/order_model.dart';
import '../../providers/auth_provider.dart';
import '../buyer/orders_tab.dart'; // To reuse StatusBadge

class OrdersTab extends StatelessWidget {
  const OrdersTab({super.key});

  @override
  Widget build(BuildContext context) {
    final user = Provider.of<AuthProvider>(context).user;
    Color primaryColor = const Color(0xFF0D9488);

    return Scaffold(
      backgroundColor: const Color(0xFFF9FAFB),
      appBar: AppBar(
        title: Text("Orders Received", style: GoogleFonts.outfit(fontWeight: FontWeight.bold, color: primaryColor)),
        backgroundColor: Colors.white,
        elevation: 0,
      ),
      body: user == null 
          ? const Center(child: CircularProgressIndicator())
          : StreamBuilder<QuerySnapshot>(
              stream: FirebaseFirestore.instance
                  .collection('orders')
                  .where('manufacturerId', isEqualTo: user.id)
                  .snapshots(),
              builder: (context, snapshot) {
                if (snapshot.hasError) return Center(child: Text("Error: ${snapshot.error}"));
                if (snapshot.connectionState == ConnectionState.waiting) return const Center(child: CircularProgressIndicator());
                
                final orders = snapshot.data!.docs
                    .map((doc) => OrderModel.fromFirestore(doc))
                    .toList();
                
                // Sort by date newest first
                orders.sort((a, b) => b.createdAt.compareTo(a.createdAt));

                if (orders.isEmpty) return const Center(child: Text("No orders found"));

                return ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: orders.length,
                  itemBuilder: (context, index) {
                    final order = orders[index];
                    return SellerOrderCard(order: order);
                  },
                );
              },
            ),
    );
  }
}

class SellerOrderCard extends StatelessWidget {
  final OrderModel order;
  const SellerOrderCard({super.key, required this.order});

  @override
  Widget build(BuildContext context) {
    Color primaryColor = const Color(0xFF0D9488);
    Color dangerColor = const Color(0xFFEF4444);

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.grey[200]!)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text("Order #${order.id.substring(order.id.length - 8).toUpperCase()}", style: GoogleFonts.outfit(fontWeight: FontWeight.bold, fontSize: 16)),
              StatusBadge(status: order.status),
            ],
          ),
          const Divider(height: 32),
          Text(order.productName, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
          const SizedBox(height: 4),
          Text("Buyer: ${order.buyerName}", style: TextStyle(color: Colors.grey[600], fontSize: 13)),
          const SizedBox(height: 8),
          Row(
            children: [
              Text("Qty: ${order.quantity} ${order.unit}", style: const TextStyle(fontWeight: FontWeight.w600)),
              const Spacer(),
              Text("₹${order.totalPrice.toStringAsFixed(2)}", style: GoogleFonts.outfit(fontWeight: FontWeight.bold, color: primaryColor, fontSize: 18)),
            ],
          ),
          const SizedBox(height: 16),
          if (order.status == 'pending')
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => _updateStatus(order.id, 'declined'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: dangerColor,
                      side: BorderSide(color: dangerColor),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                    ),
                    child: const Text("Decline"),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () => _updateStatus(order.id, 'confirmed'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: primaryColor,
                      foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                    ),
                    child: const Text("Accept"),
                  ),
                ),
              ],
            )
          else if (order.status == 'confirmed')
             ElevatedButton(
              onPressed: () => _updateStatus(order.id, 'shipped'),
              style: ElevatedButton.styleFrom(
                backgroundColor: primaryColor,
                foregroundColor: Colors.white,
                fixedSize: const Size(double.maxFinite, 40),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
              ),
              child: const Text("Mark Shipped"),
            )
          else if (order.status == 'shipped')
            ElevatedButton(
              onPressed: () => _updateStatus(order.id, 'delivered'),
              style: ElevatedButton.styleFrom(
                backgroundColor: primaryColor,
                foregroundColor: Colors.white,
                fixedSize: const Size(double.maxFinite, 40),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
              ),
              child: const Text("Mark Delivered"),
            ),
        ],
      ),
    );
  }

  Future<void> _updateStatus(String id, String status) async {
    await FirebaseFirestore.instance.collection('orders').doc(id).update({'status': status});
  }
}
