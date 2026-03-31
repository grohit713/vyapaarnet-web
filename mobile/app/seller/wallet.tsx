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
import { doc, query, collection, where, onSnapshot } from 'firebase/firestore';
import { Colors, Spacing, Typography } from '../../constants/Theme';
import { Wallet, ChevronLeft, ArrowUpRight, CheckCircle } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export default function SellerWalletScreen() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!user?.uid) return;

    // Balance
    const unsubUser = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      if (doc.exists()) {
        setBalance(doc.data().walletBalance || 0);
      }
    });

    // Recent Earning Transactions (completed orders)
    const q = query(collection(db, 'orders'), where('manufacturerId', '==', user.uid), where('status', '==', 'delivered')); // assuming delivered means paid to wallet
    const unsubOrders = onSnapshot(q, (snapshot) => {
        const txs = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        setTransactions(txs);
        setLoading(false);
    });

    return () => {
      unsubUser();
      unsubOrders();
    };
  }, [user?.uid]);

  const handleWithdraw = () => {
    if (!withdrawAmount) return;
    Alert.alert('Withdrawal', `Request for ₹${withdrawAmount} submitted.`);
    setWithdrawAmount('');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft size={24} color={Colors.gray900} />
        </TouchableOpacity>
        <Text style={styles.title}>Wallet & Earnings</Text>
      </View>

      <View style={styles.cardContainer}>
        <View style={styles.balanceCard}>
          <View style={styles.cardRow}>
            <View>
              <Text style={styles.balanceLabel}>Available Balance</Text>
              <Text style={styles.balanceValue}>₹{balance.toLocaleString()}</Text>
            </View>
            <View style={styles.walletIcon}>
              <Wallet size={32} color={Colors.white} />
            </View>
          </View>
          <View style={styles.cardFooter}>
            <ArrowUpRight size={16} color={Colors.white} />
            <Text style={styles.footerText}>After 10% platform commission</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Withdraw Funds</Text>
        <View style={styles.withdrawBox}>
          <Input 
            placeholder="Amount to withdraw" 
            value={withdrawAmount} 
            onChangeText={setWithdrawAmount}
            keyboardType="numeric"
          />
          <Button title="Withdraw Funds" onPress={handleWithdraw} />
          <Text style={styles.infoText}>
            Funds will be transferred to your registered bank account within 2-3 business days.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Earning Transactions</Text>
        {loading ? (
          <ActivityIndicator color={Colors.primary} />
        ) : transactions.length === 0 ? (
          <Text style={styles.emptyText}>No transactions yet.</Text>
        ) : (
          transactions.map(item => (
            <View key={item.id} style={styles.txItem}>
              <View style={styles.txInfo}>
                <Text style={styles.txProduct}>{item.productName}</Text>
                <Text style={styles.txDate}>Order ID: #{item.id.slice(-6).toUpperCase()}</Text>
              </View>
              <View style={styles.txAmounts}>
                <Text style={styles.txEarning}>+₹{(item.totalPrice * 0.9).toLocaleString()}</Text>
                <Text style={styles.txComm}>Comm: -₹{(item.totalPrice * 0.1).toLocaleString()}</Text>
              </View>
            </View>
          ))
        )}
      </View>
      
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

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
  cardContainer: {
    padding: Spacing.xl,
  },
  balanceCard: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: Spacing.xl,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.white,
  },
  walletIcon: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 12,
    borderRadius: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  section: {
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h2,
    fontSize: 18,
    marginBottom: Spacing.md,
  },
  withdrawBox: {
    backgroundColor: Colors.white,
    padding: Spacing.xl,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.gray100,
  },
  infoText: {
    fontSize: 12,
    color: Colors.gray500,
    marginTop: Spacing.md,
    textAlign: 'center',
    lineHeight: 18,
  },
  txItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  txInfo: {
    flex: 1,
  },
  txProduct: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.gray900,
  },
  txDate: {
    fontSize: 12,
    color: Colors.gray500,
    marginTop: 2,
  },
  txAmounts: {
    alignItems: 'flex-end',
  },
  txEarning: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.success,
  },
  txComm: {
    fontSize: 10,
    color: Colors.danger,
    marginTop: 2,
  },
  emptyText: {
    color: Colors.gray400,
    textAlign: 'center',
    padding: Spacing.xl,
  },
});
