import 'package:cloud_firestore/cloud_firestore.dart';

class OrderModel {
  final String id;
  final String productId;
  final String productName;
  final String manufacturerId;
  final String manufacturerName;
  final int quantity;
  final String unit;
  final double pricePerUnit;
  final double totalPrice;
  final String status;
  final String paymentStatus;
  final String? paymentId;
  final String? razorpayOrderId;
  final String buyerId;
  final String buyerName;
  final DateTime createdAt;
  final DateTime? deliveryDate;

  OrderModel({
    required this.id,
    required this.productId,
    required this.productName,
    required this.manufacturerId,
    required this.manufacturerName,
    required this.quantity,
    required this.unit,
    required this.pricePerUnit,
    required this.totalPrice,
    required this.status,
    required this.paymentStatus,
    this.paymentId,
    this.razorpayOrderId,
    required this.buyerId,
    required this.buyerName,
    required this.createdAt,
    this.deliveryDate,
  });

  factory OrderModel.fromFirestore(DocumentSnapshot doc) {
    Map<String, dynamic> data = doc.data() as Map<String, dynamic>;
    return OrderModel(
      id: doc.id,
      productId: data['productId'] ?? '',
      productName: data['productName'] ?? '',
      manufacturerId: data['manufacturerId'] ?? '',
      manufacturerName: data['manufacturerName'] ?? '',
      quantity: data['quantity'] ?? 0,
      unit: data['unit'] ?? '',
      pricePerUnit: (data['pricePerUnit'] ?? 0.0).toDouble(),
      totalPrice: (data['totalPrice'] ?? 0.0).toDouble(),
      status: data['status'] ?? 'pending',
      paymentStatus: data['paymentStatus'] ?? 'unpaid',
      paymentId: data['paymentId'],
      razorpayOrderId: data['razorpayOrderId'],
      buyerId: data['buyerId'] ?? '',
      buyerName: data['buyerName'] ?? '',
      createdAt: (data['createdAt'] as Timestamp?)?.toDate() ?? DateTime.now(),
      deliveryDate: (data['deliveryDate'] as Timestamp?)?.toDate(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'productId': productId,
      'productName': productName,
      'manufacturerId': manufacturerId,
      'manufacturerName': manufacturerName,
      'quantity': quantity,
      'unit': unit,
      'pricePerUnit': pricePerUnit,
      'totalPrice': totalPrice,
      'status': status,
      'paymentStatus': paymentStatus,
      'paymentId': paymentId,
      'razorpayOrderId': razorpayOrderId,
      'buyerId': buyerId,
      'buyerName': buyerName,
      'createdAt': Timestamp.fromDate(createdAt),
      'deliveryDate': deliveryDate != null ? Timestamp.fromDate(deliveryDate!) : null,
    };
  }
}
