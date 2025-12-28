import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

interface DashboardStats {
  live_bagging_mt_bp1: number;
  live_bagging_mt_bp2: number;
  stock_bags_bp1: number;
  stock_bags_bp2: number;
  stock_mt_bp1: number;
  stock_mt_bp2: number;
  exceptions_count: number;
  pending_approvals: number;
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    checkAndRedirect();
  }, []);

  const checkAndRedirect = async () => {
    const userData = await AsyncStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      if (user.role !== 'OPERATOR') {
        // Redirect to portal dashboard for non-operators
        router.replace('/portal');
        return;
      }
    }
    loadUser();
    fetchStats();
  };
  
  checkAndRedirect();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const fetchStats = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/dashboard/stats`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    router.replace('/login');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Dashboard</Text>
          <Text style={styles.userName}>{user?.display_name || 'User'}</Text>
          <Text style={styles.role}>{user?.role || ''}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Text style={styles.sectionTitle}>Live Bagging (Last 24h)</Text>
        <View style={styles.row}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="business-outline" size={32} color="#2563eb" />
            </View>
            <Text style={styles.statLabel}>BP1</Text>
            <Text style={styles.statValue}>{stats?.live_bagging_mt_bp1.toFixed(2) || '0.00'} MT</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="business-outline" size={32} color="#7c3aed" />
            </View>
            <Text style={styles.statLabel}>BP2</Text>
            <Text style={styles.statValue}>{stats?.live_bagging_mt_bp2.toFixed(2) || '0.00'} MT</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Stock on Platform</Text>
        <View style={styles.row}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="cube-outline" size={32} color="#10b981" />
            </View>
            <Text style={styles.statLabel}>BP1 Stock</Text>
            <Text style={styles.statValue}>{stats?.stock_bags_bp1 || 0} Bags</Text>
            <Text style={styles.statSubValue}>{stats?.stock_mt_bp1.toFixed(2) || '0.00'} MT</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="cube-outline" size={32} color="#f59e0b" />
            </View>
            <Text style={styles.statLabel}>BP2 Stock</Text>
            <Text style={styles.statValue}>{stats?.stock_bags_bp2 || 0} Bags</Text>
            <Text style={styles.statSubValue}>{stats?.stock_mt_bp2.toFixed(2) || '0.00'} MT</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Pending Items</Text>
        <View style={styles.row}>
          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="warning-outline" size={32} color="#ef4444" />
            </View>
            <Text style={styles.statLabel}>Exceptions</Text>
            <Text style={styles.statValue}>{stats?.exceptions_count || 0}</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIcon}>
              <Ionicons name="time-outline" size={32} color="#f59e0b" />
            </View>
            <Text style={styles.statLabel}>Approvals</Text>
            <Text style={styles.statValue}>{stats?.pending_approvals || 0}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 24,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  greeting: {
    fontSize: 14,
    color: '#6b7280',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 4,
  },
  role: {
    fontSize: 13,
    color: '#2563eb',
    marginTop: 2,
    fontWeight: '500',
  },
  logoutButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 8,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statSubValue: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
});
