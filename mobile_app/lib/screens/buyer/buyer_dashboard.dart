import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:hypersdkflutter/hypersdkflutter.dart';
import 'package:uuid/uuid.dart';
import 'home_tab.dart';
import 'products_tab.dart';
import 'orders_tab.dart';
import 'profile_tab.dart';

class BuyerDashboard extends StatefulWidget {
  final HyperSDK hyperSDK;
  const BuyerDashboard({super.key, required this.hyperSDK});

  @override
  State<BuyerDashboard> createState() => _BuyerDashboardState();
}

class _BuyerDashboardState extends State<BuyerDashboard> {
  int _currentIndex = 0;
  late final List<Widget> _tabs;

  @override
  void initState() {
    super.initState();
    _initiateHyperSDK();
    _tabs = [
      HomeTab(hyperSDK: widget.hyperSDK),
      ProductsTab(hyperSDK: widget.hyperSDK),
      const OrdersTab(),
      const ProfileTab(),
    ];
  }

  void _initiateHyperSDK() async {
    // Check whether hyperSDK is already initialised
    if (!await widget.hyperSDK.isInitialised()) {
      var initiatePayload = {
        "requestId": const Uuid().v4(),
        "service": "in.juspay.hyperpay",
        "payload": {
          "action": "initiate",
          "merchantId": "vyapaarnet",
          "clientId": "vyapaarnet",
          "environment": "production"
        }
      };
      await widget.hyperSDK.initiate(initiatePayload, (MethodCall methodCall) {
        if (methodCall.method == "initiate_result") {
          debugPrint("Juspay SDK Initiate Result: ${methodCall.arguments}");
        }
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    Color primaryColor = const Color(0xFF0D9488);

    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: _tabs,
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) => setState(() => _currentIndex = index),
        type: BottomNavigationBarType.fixed,
        selectedItemColor: primaryColor,
        unselectedItemColor: Colors.grey,
        showUnselectedLabels: true,
        selectedLabelStyle: GoogleFonts.outfit(fontWeight: FontWeight.bold),
        unselectedLabelStyle: GoogleFonts.outfit(),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.dashboard_outlined), activeIcon: Icon(Icons.dashboard), label: "Dashboard"),
          BottomNavigationBarItem(icon: Icon(Icons.search), activeIcon: Icon(Icons.search_rounded), label: "Products"),
          BottomNavigationBarItem(icon: Icon(Icons.local_shipping_outlined), activeIcon: Icon(Icons.local_shipping), label: "Orders"),
          BottomNavigationBarItem(icon: Icon(Icons.person_outline), activeIcon: Icon(Icons.person), label: "Profile"),
        ],
      ),
    );
  }
}
