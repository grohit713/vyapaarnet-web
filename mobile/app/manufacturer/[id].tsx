import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  FlatList 
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Colors, Spacing, Typography } from '../../constants/Theme';
import { ProductCard } from '../../components/marketplace/ProductCard';
import { 
  ArrowLeft, 
  MapPin, 
  Star, 
  ShieldCheck, 
  Factory, 
  Globe, 
  Phone, 
  Mail, 
  Package 
} from 'lucide-react-native';

export default function ManufacturerProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [manufacturer, setManufacturer] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchManufacturerData = async () => {
      if (!id) return;
      try {
        const userDoc = await getDoc(doc(db, 'users', id));
        if (userDoc.exists()) {
          setManufacturer(userDoc.data());
        }

        const q = query(collection(db, 'products'), where('manufacturerId', '==', id));
        const productSnapshot = await getDocs(q);
        const productsData = productSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(productsData);
      } catch (error) {
        console.error("Error fetching manufacturer profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchManufacturerData();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!manufacturer) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Manufacturer not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.linkText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={Colors.gray900} />
        </TouchableOpacity>
        
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {manufacturer.companyName?.charAt(0) || manufacturer.name?.charAt(0)}
            </Text>
          </View>
          <Text style={styles.companyName}>{manufacturer.companyName || manufacturer.name}</Text>
          <View style={styles.verifiedBadge}>
            <ShieldCheck size={14} color="#166534" />
            <Text style={styles.verifiedText}>VERIFIED SELLER</Text>
          </View>
          
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <MapPin size={16} color={Colors.gray500} />
              <Text style={styles.statText}>{manufacturer.location || 'India'}</Text>
            </View>
            <View style={styles.stat}>
              <Star size={16} color="#f59e0b" />
              <Text style={styles.statText}>4.8</Text>
            </View>
            <View style={styles.stat}>
              <Package size={16} color={Colors.gray500} />
              <Text style={styles.statText}>{products.length} Products</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Product Catalog</Text>
        <View style={styles.productGrid}>
          {products.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onPress={() => router.push('/auth/login')} 
            />
          ))}
          {products.length === 0 && (
            <Text style={styles.emptyText}>No products listed yet.</Text>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <ContactItem icon={<Globe size={20} color={Colors.primary} />} label="Website" value="www.vyapaarnet.com" />
        <ContactItem icon={<Phone size={20} color={Colors.primary} />} label="Phone" value="+91 98XXX XXXXX" />
        <ContactItem icon={<Mail size={20} color={Colors.primary} />} label="Email" value={manufacturer.email} />
      </View>
      
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const ContactItem = ({ icon, label, value }: any) => (
  <View style={styles.contactItem}>
    <View style={styles.contactIcon}>{icon}</View>
    <View>
      <Text style={styles.contactLabel}>{label}</Text>
      <Text style={styles.contactValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.gray50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  errorText: {
    ...Typography.h2,
    marginBottom: Spacing.md,
  },
  linkText: {
    color: Colors.primary,
    fontWeight: '700',
  },
  header: {
    backgroundColor: Colors.white,
    padding: Spacing.xl,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  backButton: {
    marginBottom: Spacing.lg,
  },
  profileCard: {
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '800',
    color: Colors.primary,
  },
  companyName: {
    ...Typography.h1,
    fontSize: 24,
    textAlign: 'center',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    marginTop: 8,
    gap: 4,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#166534',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginTop: Spacing.lg,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: Colors.gray600,
    fontWeight: '600',
  },
  section: {
    padding: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h2,
    fontSize: 18,
    marginBottom: Spacing.lg,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  emptyText: {
    color: Colors.gray400,
    textAlign: 'center',
    width: '100%',
    padding: Spacing.xl,
    fontStyle: 'italic',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  contactLabel: {
    fontSize: 10,
    color: Colors.gray400,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  contactValue: {
    fontSize: 14,
    color: Colors.gray900,
    fontWeight: '600',
  },
});
