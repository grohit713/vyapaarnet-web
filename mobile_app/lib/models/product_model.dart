import 'package:cloud_firestore/cloud_firestore.dart';

class ProductModel {
  final String id;
  final String name;
  final String category;
  final double price;
  final int moq;
  final String unit;
  final String description;
  final String manufacturerId;
  final String manufacturerName;
  final DateTime createdAt;


  ProductModel({
    required this.id,
    required this.name,
    required this.category,
    required this.price,
    required this.moq,
    required this.unit,
    required this.description,
    required this.manufacturerId,
    required this.manufacturerName,
    required this.createdAt,

  });

  factory ProductModel.fromFirestore(DocumentSnapshot doc) {
    Map<String, dynamic> data = doc.data() as Map<String, dynamic>;
    return ProductModel(
      id: doc.id,
      name: data['name'] ?? '',
      category: data['category'] ?? '',
      price: (data['price'] ?? 0.0).toDouble(),
      moq: data['moq'] ?? 1,
      unit: data['unit'] ?? 'unit',
      description: data['description'] ?? '',
      manufacturerId: data['manufacturerId'] ?? '',
      manufacturerName: data['manufacturerName'] ?? '',
      createdAt: (data['createdAt'] as Timestamp?)?.toDate() ?? DateTime.now(),

    );
  }

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'category': category,
      'price': price,
      'moq': moq,
      'unit': unit,
      'description': description,
      'manufacturerId': manufacturerId,
      'manufacturerName': manufacturerName,
      'createdAt': Timestamp.fromDate(createdAt),

    };
  }
}
