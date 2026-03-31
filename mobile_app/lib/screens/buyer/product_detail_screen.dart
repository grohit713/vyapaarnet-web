import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';
import 'package:hypersdkflutter/hypersdkflutter.dart';
import '../../models/product_model.dart';
import '../../providers/auth_provider.dart';

class ProductDetailScreen extends StatefulWidget {
  final ProductModel product;
  final HyperSDK hyperSDK;

  const ProductDetailScreen({super.key, required this.product, required this.hyperSDK});

  @override
  State<ProductDetailScreen> createState() => _ProductDetailScreenState();
}

class _ProductDetailScreenState extends State<ProductDetailScreen> {
  final _quantityController = TextEditingController();
  bool _isOrdering = false;

  @override
  void initState() {
    super.initState();
    _quantityController.text = widget.product.moq.toString();
  }

  @override
  void dispose() {
    _quantityController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    Color primaryColor = const Color(0xFF0D9488);

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(backgroundColor: Colors.white, elevation: 0, foregroundColor: primaryColor),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Container(
              height: 300,
              width: double.infinity,
              decoration: BoxDecoration(
                color: Colors.grey[100],
              ),
              child: const Icon(Icons.inventory_2_outlined, size: 80, color: Colors.grey),
            ),
            Padding(
              padding: const EdgeInsets.all(24.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Title and Price
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              widget.product.name,
                              style: GoogleFonts.outfit(fontSize: 28.0, fontWeight: FontWeight.bold),
                            ),
                            Text(
                              "by ${widget.product.manufacturerName}",
                              style: TextStyle(fontSize: 16.0, color: Colors.grey[600]),
                            ),
                          ],
                        ),
                      ),
                      Text(
                        "₹${widget.product.price}",
                        style: GoogleFonts.outfit(fontSize: 24.0, fontWeight: FontWeight.bold, color: primaryColor),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  // Category Badge
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(color: primaryColor.withOpacity(0.1), borderRadius: BorderRadius.circular(20)),
                    child: Text(
                      widget.product.category,
                      style: TextStyle(color: primaryColor, fontWeight: FontWeight.bold, fontSize: 12),
                    ),
                  ),
                  const SizedBox(height: 24),
                  // Description
                  Text("Description", style: GoogleFonts.outfit(fontSize: 18.0, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 8),
                  Text(
                    widget.product.description,
                    style: const TextStyle(fontSize: 16.0, color: Colors.black87, height: 1.5),
                  ),
                  const SizedBox(height: 32),
                  // Order Box
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF9FAFB),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: Colors.grey[200]!),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text("Order Details", style: GoogleFonts.outfit(fontWeight: FontWeight.bold)),
                        const SizedBox(height: 16),
                        Row(
                          children: [
                            Text("Quantity (Min: ${widget.product.moq})", style: const TextStyle(fontWeight: FontWeight.w500)),
                            const Spacer(),
                            SizedBox(
                              width: 100,
                              height: 40,
                              child: TextField(
                                controller: _quantityController,
                                keyboardType: TextInputType.number,
                                textAlign: TextAlign.center,
                                decoration: InputDecoration(
                                  contentPadding: EdgeInsets.zero,
                                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 24),
                        ElevatedButton(
                          onPressed: _isOrdering ? null : _placeOrder,
                          style: ElevatedButton.styleFrom(
                            backgroundColor: primaryColor,
                            foregroundColor: Colors.white,
                            fixedSize: const Size(double.maxFinite, 54),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                          ),
                          child: _isOrdering 
                              ? const CircularProgressIndicator(color: Colors.white) 
                              : const Text("Place Order & Pay", style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _placeOrder() async {
    final auth = Provider.of<AuthProvider>(context, listen: false);
    final user = auth.user;
    int qty = int.tryParse(_quantityController.text) ?? 0;
    
    if (qty < widget.product.moq) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text("Min order is ${widget.product.moq}")));
      return;
    }

    setState(() => _isOrdering = true);
    try {
      // Step 1: Initiate Juspay Session on Backend
      final response = await http.post(
        Uri.parse('http://10.0.2.2:5000/api/payments/juspay/initiate'), 
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'productId': widget.product.id,
          'quantity': qty,
          'buyerId': user?.id,
          'type': 'app'
        }),
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        final data = jsonDecode(response.body);
        final sdkPayload = data['sdk_payload'];
        final orderId = data['orderId'];

        // Step 2: Open Juspay HyperSDK
        await widget.hyperSDK.process(sdkPayload, (MethodCall methodCall) {
          if (methodCall.method == "process_result") {
            _handleJuspayResult(methodCall.arguments, orderId);
          }
        });
      } else {
        throw Exception("Failed to initiate payment: ${response.body}");
      }
    } catch (e) {
      debugPrint("Order Error: $e");
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      setState(() => _isOrdering = false);
    }
  }

  void _handleJuspayResult(dynamic arguments, String orderId) async {
    // Process result logic from Juspay
    final response = jsonDecode(arguments);
    final status = response['status'] ?? 'CANCELLED';

    if (status == 'CHARGED' || status == 'PENDING_VBV') {
      // Step 3: Verify on server
      try {
        final verifyRes = await http.post(
          Uri.parse('http://10.0.2.2:5000/api/payments/juspay/verify'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({
            'order_id': orderId,
          }),
        );
        
        if (verifyRes.statusCode == 200) {
           ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text("Payment Successful!"), backgroundColor: Colors.green));
           Navigator.pop(context);
        } else {
           ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text("Payment verification failed"), backgroundColor: Colors.orange));
        }
      } catch (e) {
        debugPrint("Verification Error: $e");
      }
    } else {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text("Payment $status"), backgroundColor: Colors.red));
    }
  }
}
