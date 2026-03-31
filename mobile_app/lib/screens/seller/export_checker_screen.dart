import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class ExportEligibilityChecker extends StatefulWidget {
  const ExportEligibilityChecker({super.key});

  @override
  State<ExportEligibilityChecker> createState() => _ExportEligibilityCheckerState();
}

class _ExportEligibilityCheckerState extends State<ExportEligibilityChecker> {
  int _step = 1;
  final _productNameController = TextEditingController();
  final _descController = TextEditingController();
  String _importCountry = "USA";

  @override
  Widget build(BuildContext context) {
    Color primaryColor = const Color(0xFF0D9488);

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        title: Text("AI Trade Intelligence", style: GoogleFonts.outfit(fontWeight: FontWeight.bold, color: primaryColor)),
        backgroundColor: Colors.white,
        elevation: 0,
        foregroundColor: primaryColor,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (_step == 1) _buildStep1()
            else if (_step == 2) _buildStep2()
            else if (_step == 3) _buildStep3(),
          ],
        ),
      ),
    );
  }

  Widget _buildStep1() {
    Color primaryColor = const Color(0xFF0D9488);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text("Product Analysis", style: GoogleFonts.outfit(fontSize: 24, fontWeight: FontWeight.bold)),
        const SizedBox(height: 8),
        Text("Enter details for AI-powered export eligibility check.", style: TextStyle(color: Colors.grey[600])),
        const SizedBox(height: 32),
        _buildField("Product Name", _productNameController),
        const SizedBox(height: 16),
        _buildField("Detailed Description", _descController, maxLines: 4),
        const SizedBox(height: 16),
        const Text("Target Market", style: TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
        const SizedBox(height: 8),
        DropdownButtonFormField<String>(
          value: _importCountry,
          decoration: InputDecoration(
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
            contentPadding: const EdgeInsets.symmetric(horizontal: 12),
          ),
          items: ["USA", "UK", "Germany", "UAE", "Sri Lanka", "Singapore"].map((c) => DropdownMenuItem(value: c, child: Text(c))).toList(),
          onChanged: (val) => setState(() => _importCountry = val!),
        ),
        const SizedBox(height: 32),
        ElevatedButton(
          onPressed: () => setState(() => _step = 2),
          style: ElevatedButton.styleFrom(backgroundColor: primaryColor, foregroundColor: Colors.white, fixedSize: const Size(double.maxFinite, 54), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
          child: const Text("Next: HS Classification", style: TextStyle(fontWeight: FontWeight.bold)),
        ),
      ],
    );
  }

  Widget _buildStep2() {
    Color primaryColor = const Color(0xFF0D9488);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        IconButton(icon: const Icon(Icons.arrow_back), onPressed: () => setState(() => _step = 1)),
        Text("HS Code Classification", style: GoogleFonts.outfit(fontSize: 24, fontWeight: FontWeight.bold)),
        const SizedBox(height: 24),
        _buildHSCard("6109.10.00", "Cotton T-shirts, knitted", "98% Confidence"),
        const SizedBox(height: 12),
        _buildHSCard("6105.10.00", "Men's shirts, knitted", "85% Confidence"),
        const SizedBox(height: 32),
        ElevatedButton(
          onPressed: () => setState(() => _step = 3),
          style: ElevatedButton.styleFrom(backgroundColor: primaryColor, foregroundColor: Colors.white, fixedSize: const Size(double.maxFinite, 54), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
          child: const Text("Run Eligibility Analysis", style: TextStyle(fontWeight: FontWeight.bold)),
        ),
      ],
    );
  }

  Widget _buildStep3() {
    Color primaryColor = const Color(0xFF0D9488);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text("Eligibility Report", style: GoogleFonts.outfit(fontSize: 24, fontWeight: FontWeight.bold)),
        const SizedBox(height: 24),
        Container(
          padding: const EdgeInsets.all(24),
          decoration: BoxDecoration(color: primaryColor.withOpacity(0.1), borderRadius: BorderRadius.circular(16)),
          child: Column(
            children: [
              const Text("Readiness Score", style: TextStyle(fontWeight: FontWeight.w600)),
              const SizedBox(height: 8),
              Text("85 / 100", style: GoogleFonts.outfit(fontSize: 48, fontWeight: FontWeight.bold, color: primaryColor)),
              const Text("High Readiness", style: TextStyle(fontWeight: FontWeight.bold)),
            ],
          ),
        ),
        const SizedBox(height: 32),
        Text("Applicable Agreements", style: GoogleFonts.outfit(fontSize: 18, fontWeight: FontWeight.bold)),
        const SizedBox(height: 16),
        _buildAgreementCard("India-Sri Lanka (ISFTA)", "Eligible", "Duty: 0%"),
        const SizedBox(height: 12),
        _buildAgreementCard("SAFTA", "Eligible", "Duty: 0-5%"),
        const SizedBox(height: 32),
        ElevatedButton(
          onPressed: () => setState(() => _step = 1),
          style: ElevatedButton.styleFrom(backgroundColor: primaryColor, foregroundColor: Colors.white, fixedSize: const Size(double.maxFinite, 54), shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12))),
          child: const Text("Start New Check", style: TextStyle(fontWeight: FontWeight.bold)),
        ),
      ],
    );
  }

  Widget _buildHSCard(String code, String desc, String conf) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(border: Border.all(color: Colors.grey[200]!), borderRadius: BorderRadius.circular(12)),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(code, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
            Text(desc, style: TextStyle(color: Colors.grey[600], fontSize: 12)),
          ]),
          Container(padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4), decoration: BoxDecoration(color: Colors.green.withOpacity(0.1), borderRadius: BorderRadius.circular(4)), child: Text(conf, style: const TextStyle(color: Colors.green, fontSize: 10, fontWeight: FontWeight.bold))),
        ],
      ),
    );
  }

  Widget _buildAgreementCard(String name, String status, String duty) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(border: Border.all(color: Colors.grey[200]!), borderRadius: BorderRadius.circular(12)),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(name, style: const TextStyle(fontWeight: FontWeight.bold)),
            Text(status, style: const TextStyle(color: Colors.green, fontWeight: FontWeight.bold, fontSize: 12)),
          ]),
          Text(duty, style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF0D9488))),
        ],
      ),
    );
  }

  Widget _buildField(String label, TextEditingController controller, {int maxLines = 1}) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
        const SizedBox(height: 8),
        TextField(
          controller: controller,
          maxLines: maxLines,
          decoration: InputDecoration(
            border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
            contentPadding: const EdgeInsets.all(12),
          ),
        ),
      ],
    );
  }
}
