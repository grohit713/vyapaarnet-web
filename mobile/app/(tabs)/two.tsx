import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Alert 
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Colors, Spacing, Typography } from '../../constants/Theme';
import { useRouter } from 'expo-router';
import { 
  LayoutDashboard,
  User, 
  Settings, 
  LogOut, 
  ChevronRight, 
  Package, 
  ShoppingBag, 
  Factory 
} from 'lucide-react-native';
import { auth } from '../../config/firebase';
import { signOut } from 'firebase/auth';

export default function ProfileScreen() {
  const { user, userData, loading } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/auth/login');
    } catch (error) {
      Alert.alert('Logout Error', 'Could not sign out.');
    }
  };

  if (loading) return null;

  if (!user) {
    return (
      <View style={styles.guestContainer}>
        <User size={64} color={Colors.gray300} />
        <Text style={styles.guestTitle}>Welcome back!</Text>
        <Text style={styles.guestSubtitle}>Sign in to access your dashboard and manage trades.</Text>
        <TouchableOpacity 
          style={styles.loginButton}
          onPress={() => router.push('/auth/login')}
        >
          <Text style={styles.loginButtonText}>Sign In / Register</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{userData?.name?.[0].toUpperCase() || 'U'}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.userName}>{userData?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>
              {userData?.role === 'seller' ? 'Manufacturer' : 'Shopkeeper'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dashboard</Text>
        {userData?.role === 'seller' ? (
          <>
            <MenuItem 
                icon={<LayoutDashboard size={20} color={Colors.primary} />} 
                title="Overview" 
                subtitle="Your business at a glance"
                onPress={() => router.push('/seller/dashboard')} 
            />
            <MenuItem 
                icon={<Package size={20} color={Colors.primary} />} 
                title="My Products" 
                subtitle="Manage your catalog"
                onPress={() => router.push('/seller/products')} 
            />
          </>
        ) : (
          <MenuItem 
            icon={<ShoppingBag size={20} color={Colors.primary} />} 
            title="My Orders" 
            subtitle="Track your purchases"
            onPress={() => Alert.alert('Coming Soon', 'Order tracking coming soon.')} 
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Settings</Text>
        <MenuItem 
          icon={<User size={20} color={Colors.gray500} />} 
          title="Edit Profile" 
          onPress={() => {}} 
        />
        <MenuItem 
          icon={<Settings size={20} color={Colors.gray500} />} 
          title="Notifications" 
          onPress={() => {}} 
        />
        <MenuItem 
          icon={<LogOut size={20} color={Colors.danger} />} 
          title="Logout" 
          onPress={handleLogout} 
          hideChevron
        />
      </View>
    </ScrollView>
  );
}

const MenuItem = ({ icon, title, subtitle, onPress, hideChevron }: any) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={styles.menuIcon}>{icon}</View>
    <View style={styles.menuContent}>
      <Text style={[styles.menuTitle, title === 'Logout' && { color: Colors.danger }]}>{title}</Text>
      {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
    </View>
    {!hideChevron && <ChevronRight size={20} color={Colors.gray300} />}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.gray50,
  },
  guestContainer: {
    flex: 1,
    padding: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  guestTitle: {
    ...Typography.h2,
    marginTop: Spacing.lg,
    color: Colors.gray900,
  },
  guestSubtitle: {
    ...Typography.body,
    textAlign: 'center',
    marginTop: Spacing.sm,
    color: Colors.gray500,
    marginBottom: Spacing.xl,
  },
  loginButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  loginButtonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  profileHeader: {
    flexDirection: 'row',
    padding: Spacing.xl,
    backgroundColor: Colors.white,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.primary,
  },
  headerInfo: {
    flex: 1,
  },
  userName: {
    ...Typography.h2,
    fontSize: 22,
  },
  userEmail: {
    fontSize: 14,
    color: Colors.gray500,
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 8,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
    textTransform: 'uppercase',
  },
  section: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.gray100,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.gray400,
    textTransform: 'uppercase',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    letterSpacing: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: Colors.gray50,
  },
  menuIcon: {
    marginRight: Spacing.md,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray800,
  },
  menuSubtitle: {
    fontSize: 12,
    color: Colors.gray500,
    marginTop: 2,
  },
});

