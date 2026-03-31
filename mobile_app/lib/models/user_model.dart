import 'package:cloud_firestore/cloud_firestore.dart';

class UserModel {
  final String id;
  final String email;
  final String name;
  final String role;
  final String? companyName;
  final String? gst;
  final String? address;
  final String? accountNumber;
  final String? ifscCode;
  final String? bankName;
  final double walletBalance;
  final String? phoneNumber;

  UserModel({
    required this.id,
    required this.email,
    required this.name,
    required this.role,
    this.companyName,
    this.gst,
    this.address,
    this.accountNumber,
    this.ifscCode,
    this.bankName,
    this.walletBalance = 0.0,
    this.phoneNumber,
  });

  factory UserModel.fromFirestore(DocumentSnapshot doc) {
    Map<String, dynamic> data = doc.data() as Map<String, dynamic>;
    return UserModel(
      id: doc.id,
      email: data['email'] ?? '',
      name: data['name'] ?? '',
      role: data['role'] ?? 'buyer',
      companyName: data['companyName'],
      gst: data['gst'],
      address: data['address'],
      accountNumber: data['accountNumber'],
      ifscCode: data['ifscCode'],
      bankName: data['bankName'],
      walletBalance: (data['walletBalance'] ?? 0.0).toDouble(),
      phoneNumber: data['phoneNumber'],
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'email': email,
      'name': name,
      'role': role,
      'companyName': companyName,
      'gst': gst,
      'address': address,
      'accountNumber': accountNumber,
      'ifscCode': ifscCode,
      'bankName': bankName,
      'walletBalance': walletBalance,
      'phoneNumber': phoneNumber,
    };
  }
}
