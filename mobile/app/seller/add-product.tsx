import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  ActivityIndicator 
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../config/firebase';
import { collection, doc, setDoc, Timestamp } from 'firebase/firestore';
import { Colors, Spacing, Typography } from '../../constants/Theme';
import { ChevronLeft, UploadCloud } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export default function AddProductScreen() {
  const { user, userData } = useAuth();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [form, setForm] = useState({
    name: '',
    category: '',
    price: '',
    moq: '',
    unit: 'Units',
    description: '',
  });

  const handleSave = async () => {
    if (!form.name || !form.price || !form.moq) {
      Alert.alert('Error', 'Please fill in required fields');
      return;
    }

    setLoading(true);
    try {
      // Create a local reference with a generated ID
      const productsRef = collection(db, 'products');
      const newProductDoc = doc(productsRef);
      
      const productData = {
        id: newProductDoc.id,
        ...form,
        price: parseFloat(form.price),
        moq: parseInt(form.moq),
        manufacturerId: user?.uid,
        manufacturerName: userData?.name || 'Manufacturer',
        createdAt: Timestamp.now(), // Use local timestamp for immediate local cache availability
      };

      // Start the write operation without awaiting full server confirmation
      // This makes the transition feel instant while Firestore handles the sync in background
      setDoc(newProductDoc, productData).catch(error => {
        console.error("Firestore background sync failed:", error);
        // Optional: Notify user if background sync fails eventually
      });

      // Provide immediate feedback
      Alert.alert('Success', 'Product added successfully');
      router.back();
    } catch (error) {
      console.error("Initial save error:", error);
      Alert.alert('Error', 'Could not initiate product save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft size={24} color={Colors.gray900} />
        </TouchableOpacity>
        <Text style={styles.title}>Add New Product</Text>
      </View>

      <View style={styles.form}>
        <TouchableOpacity style={styles.imageUpload}>
          <UploadCloud size={32} color={Colors.primary} />
          <Text style={styles.uploadText}>Upload Product Image</Text>
        </TouchableOpacity>

        <Input 
          label="Product Name *" 
          placeholder="e.g. Cotton T-Shirts"
          value={form.name}
          onChangeText={(v) => setForm({...form, name: v})}
        />

        <Input 
          label="Category *" 
          placeholder="e.g. Textiles, FMCG"
          value={form.category}
          onChangeText={(v) => setForm({...form, category: v})}
        />

        <View style={styles.row}>
          <Input 
            label="Price (₹) *" 
            placeholder="0.00"
            value={form.price}
            onChangeText={(v) => setForm({...form, price: v})}
            keyboardType="numeric"
            containerStyle={{ flex: 1 }}
          />
          <View style={{ width: Spacing.md }} />
          <Input 
            label="Unit" 
            placeholder="Units, Kg, etc."
            value={form.unit}
            onChangeText={(v) => setForm({...form, unit: v})}
            containerStyle={{ flex: 1 }}
          />
        </View>

        <Input 
          label="Minimum Order Qty (MOQ) *" 
          placeholder="100"
          value={form.moq}
          onChangeText={(v) => setForm({...form, moq: v})}
          keyboardType="numeric"
        />

        <Input 
          label="Description" 
          placeholder="Describe your product materials, quality, etc."
          value={form.description}
          onChangeText={(v) => setForm({...form, description: v})}
          multiline
          numberOfLines={4}
        />

        <Button 
          title="Save Product" 
          onPress={handleSave} 
          loading={loading}
          style={styles.saveButton}
        />
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xl,
    paddingTop: 50,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  backButton: {
    marginRight: Spacing.md,
  },
  title: {
    ...Typography.h2,
    flex: 1,
  },
  form: {
    padding: Spacing.xl,
  },
  imageUpload: {
    height: 150,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderStyle: 'dashed',
    borderRadius: 12,
    backgroundColor: Colors.gray50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    gap: 8,
  },
  uploadText: {
    color: Colors.gray500,
    fontSize: 14,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
  },
  saveButton: {
    marginTop: Spacing.lg,
  },
});
