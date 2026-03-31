import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../config/firebase';
import { collection, query, where, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import { Colors, Spacing, Typography } from '../../constants/Theme';
import { ShoppingBag, ChevronLeft, CheckCircle, XCircle, Truck } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function SellerOrdersScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!user?.uid) return;

    const q = query(collection(db, 'orders'), where('manufacturerId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setOrders(ordersData.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.uid]);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
    } catch (error) {
      Alert.alert('Error', 'Could not update order status');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft size={24} color={Colors.gray900} />
        </TouchableOpacity>
        <Text style={styles.title}>Orders & Inquiries</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.orderItem}>
              <View style={styles.orderHeader}>
                <Text style={styles.productName}>{item.productName}</Text>
                <StatusBadge status={item.status} />
              </View>
              
              <View style={styles.orderBody}>
                <Text style={styles.orderDetail}>Buyer: {item.buyerName}</Text>
                <Text style={styles.orderDetail}>Quantity: {item.quantity} {item.unit}</Text>
                <Text style={styles.orderTotal}>Total: ₹{item.totalPrice}</Text>
              </View>

              <View style={styles.actions}>
                {item.status === 'pending' && (
                  <>
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.declineButton]}
                      onPress={() => handleUpdateStatus(item.id, 'declined')}
                    >
                      <XCircle size={16} color={Colors.danger} />
                      <Text style={styles.declineText}>Decline</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.actionButton, styles.acceptButton]}
                      onPress={() => handleUpdateStatus(item.id, 'confirmed')}
                    >
                      <CheckCircle size={16} color={Colors.white} />
                      <Text style={styles.acceptText}>Accept</Text>
                    </TouchableOpacity>
                  </>
                )}
                {item.status === 'confirmed' && (
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.acceptButton]}
                    onPress={() => handleUpdateStatus(item.id, 'shipped')}
                  >
                    <Truck size={16} color={Colors.white} />
                    <Text style={styles.acceptText}>Mark Shipped</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <ShoppingBag size={48} color={Colors.gray300} />
              <Text style={styles.emptyText}>No orders found.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const StatusBadge = ({ status }: { status: string }) => {
    let bg = Colors.gray100;
    let color = Colors.gray600;

    switch (status) {
        case 'pending': bg = '#fff7ed'; color = '#c2410c'; break;
        case 'confirmed': bg = '#dcfce7'; color = '#15803d'; break;
        case 'shipped': bg = '#e0f2fe'; color = '#0369a1'; break;
        case 'delivered': bg = '#f0fdf4'; color = '#166534'; break;
        case 'declined': bg = '#fef2f2'; color = '#b91c1c'; break;
    }

    return (
        <View style={[styles.badge, { backgroundColor: bg }]}>
            <Text style={[styles.badgeText, { color }]}>{status.toUpperCase()}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.gray50,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: Spacing.xl,
  },
  orderItem: {
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.gray900,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  orderBody: {
    marginBottom: Spacing.md,
  },
  orderDetail: {
    fontSize: 13,
    color: Colors.gray600,
    marginBottom: 2,
  },
  orderTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.gray900,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.gray50,
    paddingTop: Spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  declineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  declineText: {
    color: Colors.danger,
    fontWeight: '600',
  },
  acceptButton: {
    backgroundColor: Colors.primary,
  },
  acceptText: {
    color: Colors.white,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.gray400,
    marginTop: Spacing.md,
  },
});
