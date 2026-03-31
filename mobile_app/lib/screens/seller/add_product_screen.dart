import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:provider/provider.dart';
import '../../models/product_model.dart';
import '../../providers/auth_provider.dart';

class AddProductScreen extends StatefulWidget {
  final ProductModel? editProduct;

  const AddProductScreen({super.key, this.editProduct});

  @override
  State<AddProductScreen> createState() => _AddProductScreenState();
}

class _AddProductScreenState extends State<AddProductScreen> {
  final _nameController = TextEditingController();
  final _categoryController = TextEditingController();
  final _priceController = TextEditingController();
  final _moqController = TextEditingController();
  final _unitController = TextEditingController();
  final _descController = TextEditingController();
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    if (widget.editProduct != null) {
      _nameController.text = widget.editProduct!.name;
      _categoryController.text = widget.editProduct!.category;
      _priceController.text = widget.editProduct!.price.toString();
      _moqController.text = widget.editProduct!.moq.toString();
      _unitController.text = widget.editProduct!.unit;
      _descController.text = widget.editProduct!.description;
    } else {
      _unitController.text = 'unit';
      _moqController.text = '1';
    }
  }

  @override
  Widget build(BuildContext context) {
    Color primaryColor = const Color(0xFF0D9488);

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: Text(widget.editProduct == null ? "Add Product" : "Edit Product", style: GoogleFonts.outfit(fontWeight: FontWeight.bold, color: primaryColor)),
        backgroundColor: Colors.white,
        elevation: 0,
        foregroundColor: primaryColor,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          children: [
            const SizedBox(height: 16),
            _buildField("Product Name", _nameController),
            const SizedBox(height: 16),
            _buildField("Category", _categoryController, hint: "e.g. FMCG, Textiles"),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(child: _buildField("Price (₹)", _priceController, keyType: TextInputType.number)),
                const SizedBox(width: 16),
                Expanded(child: _buildField("Unit", _unitController, hint: "kg, pcs")),
              ],
            ),
            const SizedBox(height: 16),
            _buildField("Minimum Order Qty (MOQ)", _moqController, keyType: TextInputType.number),
            const SizedBox(height: 16),
            _buildField("Description", _descController, maxLines: 4),
            const SizedBox(height: 48),
            ElevatedButton(
              onPressed: _isLoading ? null : _saveProduct,
              style: ElevatedButton.styleFrom(
                backgroundColor: primaryColor,
                foregroundColor: Colors.white,
                fixedSize: const Size(double.maxFinite, 54),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              child: _isLoading ? const CircularProgressIndicator(color: Colors.white) : Text(widget.editProduct == null ? "Add Product" : "Update Product", style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            ),
            const SizedBox(height: 48),
          ],
        ),
      ),
    );
  }

  Widget _buildField(String label, TextEditingController controller, {String? hint, int maxLines = 1, TextInputType keyType = TextInputType.text}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13, color: Colors.black)),
        const SizedBox(height: 8),
        TextField(
          controller: controller,
          maxLines: maxLines,
          keyboardType: keyType,
          style: GoogleFonts.outfit(fontSize: 16),
          decoration: InputDecoration(
            hintText: hint,
            hintStyle: TextStyle(color: Colors.grey[400], fontSize: 14),
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(8), borderSide: BorderSide(color: Colors.grey[300]!)),
            contentPadding: const EdgeInsets.all(12),
          ),
        ),
      ],
    );
  }

  Future<void> _saveProduct() async {
    final user = Provider.of<AuthProvider>(context, listen: false).user;
    if (user == null) return;
    
    setState(() => _isLoading = true);
    try {
      final data = {
        'name': _nameController.text,
        'category': _categoryController.text,
        'price': double.tryParse(_priceController.text) ?? 0.0,
        'moq': int.tryParse(_moqController.text) ?? 1,
        'unit': _unitController.text,
        'description': _descController.text,
        'manufacturerId': user.id,
        'manufacturerName': user.name,
        'createdAt': FieldValue.serverTimestamp(),
      };

      if (widget.editProduct == null) {
        await FirebaseFirestore.instance.collection('products').add(data);
      } else {
        await FirebaseFirestore.instance.collection('products').doc(widget.editProduct!.id).update(data);
      }
      Navigator.pop(context);
    } catch (e) {
      debugPrint("Add product error: $e");
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      setState(() => _isLoading = false);
    }
  }
}
