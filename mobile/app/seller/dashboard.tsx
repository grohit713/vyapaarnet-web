import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert 
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../config/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { Colors, Spacing, Typography } from '../../constants/Theme';
import { LayoutDashboard, Package, TrendingUp, Wallet, Globe } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function SellerDashboardScreen() {
  const { user, userData } = useAuth();
  const [stats, setStats] = useState({ products: 0, orders: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!user?.uid) return;

    // Fetch products count
    const qProducts = query(collection(db, 'products'), where('manufacturerId', '==', user.uid));
    const unsubProducts = onSnapshot(qProducts, (snap) => {
      // revenue and products count
    });

    // Fetch orders count
    const qOrders = query(collection(db, 'orders'), where('manufacturerId', '==', user.uid));
    const unsubOrders = onSnapshot(qOrders, (snap) => {
        let revenue = 0;
        snap.docs.forEach(doc => {
            const data = doc.data();
            if (data.status !== 'declined') {
                revenue += (data.totalPrice || 0);
            }
        });
        setStats(prev => ({ ...prev, orders: snap.size, revenue }));
        setLoading(false);
    });

    return () => {
      unsubProducts();
      unsubOrders();
    };
  }, [user?.uid]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Seller Dashboard</Text>
        <Text style={styles.subtitle}>Manage your manufacturing business</Text>
      </View>

      <View style={styles.statsGrid}>
        <StatCard 
            title="Total Revenue" 
            value={`₹${stats.revenue.toLocaleString()}`} 
            icon={<TrendingUp size={20} color={Colors.success} />} 
        />
        <StatCard 
            title="Active Orders" 
            value={stats.orders.toString()} 
            icon={<Package size={20} color={Colors.primary} />} 
        />
      </View>

      <View style={styles.menuSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <MenuButton 
            title="My Products" 
            icon={<Package size={24} color={Colors.primary} />} 
            onPress={() => router.push('/seller/products')} 
        />
        <MenuButton 
            title="Orders & Inquiries" 
            icon={<TrendingUp size={24} color={Colors.primary} />} 
            onPress={() => router.push('/seller/orders')} 
        />
        <MenuButton 
            title="Wallet & Earnings" 
            icon={<Wallet size={24} color={Colors.primary} />} 
            onPress={() => router.push('/seller/wallet')} 
        />
        <MenuButton 
            title="AI Trade Intel" 
            icon={<Globe size={24} color={Colors.primary} />} 
            onPress={() => Alert.alert('AI Intel', 'Export Intel coming soon')} 
        />
      </View>
    </ScrollView>
  );
}

const StatCard = ({ title, value, icon }: any) => (
  <View style={styles.statCard}>
    <View style={styles.statIcon}>{icon}</View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statTitle}>{title}</Text>
  </View>
);

const MenuButton = ({ title, icon, onPress }: any) => (
  <TouchableOpacity style={styles.menuButton} onPress={onPress}>
    <View style={styles.menuIconBox}>{icon}</View>
    <Text style={styles.menuText}>{title}</Text>
    <LayoutDashboard size={20} color={Colors.gray300} />
  </TouchableOpacity>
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
  header: {
    padding: Spacing.xl,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  title: {
    ...Typography.h1,
    fontSize: 24,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.gray500,
  },
  statsGrid: {
    flexDirection: 'row',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },
  statIcon: {
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.gray900,
  },
  statTitle: {
    fontSize: 12,
    color: Colors.gray500,
    marginTop: 2,
  },
  menuSection: {
    padding: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h2,
    fontSize: 18,
    marginBottom: Spacing.md,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },
  menuIconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray800,
  },
});
