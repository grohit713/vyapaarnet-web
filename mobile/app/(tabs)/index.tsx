import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, 
  FlatList, 
  View, 
  Text, 
  ActivityIndicator, 
  ScrollView, 
  TouchableOpacity,
  Alert 
} from 'react-native';
import { collection, query, limit, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { Colors, Spacing, Typography } from '../../constants/Theme';
import { ProductCard } from '../../components/marketplace/ProductCard';
import { useRouter } from 'expo-router';
import { Search, ArrowRight, TrendingUp, ShieldCheck } from 'lucide-react-native';

export default function HomeScreen() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = query(collection(db, 'products'), limit(10));
        const snapshot = await getDocs(q);
        const productsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(productsData);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.heroSection}>
        <Text style={styles.heroTitle}>
          Connect Directly.{"\n"}
          <Text style={{ color: Colors.primary }}>Trade Directly.</Text>
        </Text>
        <Text style={styles.heroSubtitle}>
          India's premier B2B marketplace connecting shopkeepers with manufacturers.
        </Text>
        <TouchableOpacity 
          style={styles.searchBar} 
          onPress={() => Alert.alert('Search', 'Search feature coming soon')}
        >
          <Search size={20} color={Colors.gray400} />
          <Text style={styles.searchPlaceholder}>Search manufacturers or products...</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.featureGrid}>
        <FeatureItem icon={<TrendingUp size={24} color={Colors.primary} />} title="Grow Faster" />
        <FeatureItem icon={<ShieldCheck size={24} color={Colors.primary} />} title="Secure Trading" />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Products</Text>
        <TouchableOpacity style={styles.seeAll}>
          <Text style={styles.seeAllText}>See All</Text>
          <ArrowRight size={16} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ProductCard 
              product={item} 
              onPress={() => router.push('/auth/login')} 
            />
          )}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const FeatureItem = ({ icon, title }: { icon: any, title: string }) => (
  <View style={styles.featureItem}>
    <View style={styles.featureIcon}>{icon}</View>
    <Text style={styles.featureTitle}>{title}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: Spacing.xl,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  header: {
    paddingBottom: Spacing.lg,
  },
  heroSection: {
    padding: Spacing.xl,
    backgroundColor: Colors.primaryLight,
    paddingBottom: Spacing.xxl,
  },
  heroTitle: {
    ...Typography.h1,
    fontSize: 28,
    marginBottom: Spacing.sm,
  },
  heroSubtitle: {
    ...Typography.body,
    color: Colors.gray600,
    marginBottom: Spacing.xl,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  searchPlaceholder: {
    marginLeft: Spacing.sm,
    color: Colors.gray400,
    fontSize: 14,
  },
  featureGrid: {
    flexDirection: 'row',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  featureItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.gray50,
    padding: Spacing.md,
    borderRadius: 12,
    gap: Spacing.sm,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.gray800,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h2,
    fontSize: 20,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
});

