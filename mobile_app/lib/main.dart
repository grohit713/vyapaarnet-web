import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import 'providers/auth_provider.dart';
import 'screens/auth/login_screen.dart';
import 'screens/auth/register_screen.dart';
import 'screens/buyer/buyer_dashboard.dart';
import 'screens/seller/seller_dashboard.dart';
import 'screens/splash_screen.dart';

import 'package:hypersdkflutter/hypersdkflutter.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize Juspay HyperSDK instance
  final hyperSDK = HyperSDK();
  
  await Firebase.initializeApp(
    options: const FirebaseOptions(
      apiKey: "AIzaSyDLvzsuODrbFVt-9iVu9gQ6C7XK4wYx0Vg",
      appId: "1:29096385423:web:cf12f310609b29f10f09fa",
      messagingSenderId: "29096385423",
      projectId: "vyapaarnet-d7ea1",
      authDomain: "vyapaarnet-d7ea1.firebaseapp.com",
      storageBucket: "vyapaarnet-d7ea1.firebasestorage.app",
      measurementId: "G-GVQ8MEVDV2",
    ),
  );
  runApp(MyApp(hyperSDK: hyperSDK));
}

class MyApp extends StatelessWidget {
  final HyperSDK hyperSDK;
  const MyApp({super.key, required this.hyperSDK});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
      ],
      child: MaterialApp(
        title: 'VyapaarNet',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          primarySwatch: Colors.teal,
          textTheme: GoogleFonts.outfitTextTheme(),
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF0D9488),
            primary: const Color(0xFF0D9488),
            surface: Colors.white,
          ),
          useMaterial3: true,
          scaffoldBackgroundColor: const Color(0xFFF9FAFB),
        ),
        home: AuthWrapper(hyperSDK: hyperSDK),
        routes: {
          '/login': (context) => const LoginScreen(),
          '/register': (context) => const RegisterScreen(),
        },
      ),
    );
  }
}

class AuthWrapper extends StatelessWidget {
  final HyperSDK hyperSDK;
  const AuthWrapper({super.key, required this.hyperSDK});

  @override
  Widget build(BuildContext context) {
    return Consumer<AuthProvider>(
      builder: (context, auth, _) {
        if (auth.isLoading) {
          return const SplashScreen();
        }
        
        if (auth.isAuthenticated) {
          if (auth.user?.role == 'seller') {
            return const SellerDashboard();
          }
          return BuyerDashboard(hyperSDK: hyperSDK);
        }
        
        return const LoginScreen();
      },
    );
  }
}
