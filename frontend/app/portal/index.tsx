import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
const screenWidth = Dimensions.get('window').width;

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

export default function PortalDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUser();
    fetchData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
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

  const fetchData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      // Fetch stats
      const statsResponse = await fetch(
        `${EXPO_PUBLIC_BACKEND_URL}/api/dashboard/stats`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }

      // Fetch recent activities
      const activitiesResponse = await fetch(
        `${EXPO_PUBLIC_BACKEND_URL}/api/activities?limit=10`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (activitiesResponse.ok) {
        const activitiesData = await activitiesResponse.json();
        setActivities(activitiesData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    router.replace('/login');
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: { borderRadius: 16 },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#2563eb',
    },
  };

  const baggingData = {
    labels: ['BP1', 'BP2'],
    datasets: [
      {
        data: [
          stats?.live_bagging_mt_bp1 || 0,
          stats?.live_bagging_mt_bp2 || 0,
        ],
      },
    ],
  };

  const stockData = [
    {
      name: 'BP1 Stock',
      population: stats?.stock_mt_bp1 || 0,
      color: '#10b981',
      legendFontColor: '#374151',
      legendFontSize: 12,
    },
    {
      name: 'BP2 Stock',
      population: stats?.stock_mt_bp2 || 0,
      color: '#f59e0b',
      legendFontColor: '#374151',
      legendFontSize: 12,
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoContainer}>
            <Ionicons name="business" size={32} color="#2563eb" />
          </View>
          <View>
            <Text style={styles.companyName}>Coromandel International</Text>
            <Text style={styles.plantName}>KKD Plant - Logistics Dashboard</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.display_name}</Text>
            <Text style={styles.userRole}>{user?.role}</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Ionicons name="log-out-outline" size={24} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Key Metrics Row */}
        <View style={styles.metricsRow}>
          <View style={[styles.metricCard, { backgroundColor: '#dbeafe' }]}>
            <Ionicons name="cube" size={40} color="#2563eb" />
            <Text style={styles.metricValue}>
              {((stats?.live_bagging_mt_bp1 || 0) + (stats?.live_bagging_mt_bp2 || 0)).toFixed(1)}
            </Text>
            <Text style={styles.metricLabel}>Total Bagging (MT)</Text>
            <Text style={styles.metricSubtext}>Last 24 hours</Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: '#d1fae5' }]}>
            <Ionicons name="layers" size={40} color="#10b981" />
            <Text style={styles.metricValue}>
              {((stats?.stock_bags_bp1 || 0) + (stats?.stock_bags_bp2 || 0)).toLocaleString()}
            </Text>
            <Text style={styles.metricLabel}>Total Stock (Bags)</Text>
            <Text style={styles.metricSubtext}>On both platforms</Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: '#fef3c7' }]}>
            <Ionicons name="time" size={40} color="#f59e0b" />
            <Text style={styles.metricValue}>{stats?.pending_approvals || 0}</Text>
            <Text style={styles.metricLabel}>Pending Approvals</Text>
            <Text style={styles.metricSubtext}>Requires action</Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: '#fee2e2' }]}>
            <Ionicons name="warning" size={40} color="#ef4444" />
            <Text style={styles.metricValue}>{stats?.exceptions_count || 0}</Text>
            <Text style={styles.metricLabel}>Exceptions</Text>
            <Text style={styles.metricSubtext}>Off-spec & returns</Text>
          </View>
        </View>

        {/* Charts Section */}
        <View style={styles.chartsRow}>
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Live Bagging by Platform (Last 24h)</Text>
            <BarChart
              data={baggingData}
              width={screenWidth > 768 ? (screenWidth - 96) / 2 : screenWidth - 64}
              height={220}
              chartConfig={chartConfig}
              style={styles.chart}
              yAxisSuffix=" MT"
              fromZero
            />
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Stock Distribution (MT)</Text>
            <PieChart
              data={stockData}
              width={screenWidth > 768 ? (screenWidth - 96) / 2 : screenWidth - 64}
              height={220}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              style={styles.chart}
            />
          </View>
        </View>

        {/* Platform Details */}
        <View style={styles.platformsRow}>
          <View style={styles.platformCard}>
            <View style={styles.platformHeader}>
              <Ionicons name="business-outline" size={28} color="#2563eb" />
              <Text style={styles.platformTitle}>BP1 Platform</Text>
            </View>
            <View style={styles.platformStats}>
              <View style={styles.platformStat}>
                <Text style={styles.platformStatValue}>
                  {stats?.live_bagging_mt_bp1.toFixed(2) || '0.00'}
                </Text>
                <Text style={styles.platformStatLabel}>Bagging (MT)</Text>
              </View>
              <View style={styles.platformStatDivider} />
              <View style={styles.platformStat}>
                <Text style={styles.platformStatValue}>{stats?.stock_bags_bp1 || 0}</Text>
                <Text style={styles.platformStatLabel}>Stock (Bags)</Text>
              </View>
              <View style={styles.platformStatDivider} />
              <View style={styles.platformStat}>
                <Text style={styles.platformStatValue}>
                  {stats?.stock_mt_bp1.toFixed(2) || '0.00'}
                </Text>
                <Text style={styles.platformStatLabel}>Stock (MT)</Text>
              </View>
            </View>
          </View>

          <View style={styles.platformCard}>
            <View style={styles.platformHeader}>
              <Ionicons name="business-outline" size={28} color="#7c3aed" />
              <Text style={styles.platformTitle}>BP2 Platform</Text>
            </View>
            <View style={styles.platformStats}>
              <View style={styles.platformStat}>
                <Text style={styles.platformStatValue}>
                  {stats?.live_bagging_mt_bp2.toFixed(2) || '0.00'}
                </Text>
                <Text style={styles.platformStatLabel}>Bagging (MT)</Text>
              </View>
              <View style={styles.platformStatDivider} />
              <View style={styles.platformStat}>
                <Text style={styles.platformStatValue}>{stats?.stock_bags_bp2 || 0}</Text>
                <Text style={styles.platformStatLabel}>Stock (Bags)</Text>
              </View>
              <View style={styles.platformStatDivider} />
              <View style={styles.platformStat}>
                <Text style={styles.platformStatValue}>
                  {stats?.stock_mt_bp2.toFixed(2) || '0.00'}
                </Text>
                <Text style={styles.platformStatLabel}>Stock (MT)</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Recent Activities Table */}
        <View style={styles.tableCard}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableTitle}>Recent Activities</Text>
            <TouchableOpacity
              style={styles.viewAllButton}
              onPress={() => router.push('/portal/activities')}
            >
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="arrow-forward" size={16} color="#2563eb" />
            </TouchableOpacity>
          </View>

          <View style={styles.table}>
            <View style={styles.tableRow}>
              <Text style={[styles.tableHeaderCell, { flex: 1.5 }]}>Activity Type</Text>
              <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Operator</Text>
              <Text style={[styles.tableHeaderCell, { flex: 0.8 }]}>Platform</Text>
              <Text style={[styles.tableHeaderCell, { flex: 0.8 }]}>Bags</Text>
              <Text style={[styles.tableHeaderCell, { flex: 0.8 }]}>MT</Text>
              <Text style={[styles.tableHeaderCell, { flex: 0.8 }]}>Status</Text>
            </View>

            {activities.slice(0, 8).map((activity, index) => (
              <View
                key={activity.id}
                style={[styles.tableRow, index % 2 === 0 && styles.tableRowAlt]}
              >
                <Text style={[styles.tableCell, { flex: 1.5 }]} numberOfLines={1}>
                  {activity.activity_type.split('_').slice(1).join(' ')}
                </Text>
                <Text style={[styles.tableCell, { flex: 1 }]} numberOfLines={1}>
                  {activity.operator_username}
                </Text>
                <Text style={[styles.tableCell, { flex: 0.8 }]}>{activity.platform}</Text>
                <Text style={[styles.tableCell, { flex: 0.8 }]}>{activity.bags}</Text>
                <Text style={[styles.tableCell, { flex: 0.8 }]}>
                  {activity.mt.toFixed(1)}
                </Text>
                <View style={[styles.tableCell, { flex: 0.8 }]}>
                  <View
                    style={[
                      styles.statusBadge,
                      activity.status === 'SYNCED' && styles.statusSynced,
                      activity.status === 'APPROVED' && styles.statusApproved,
                      activity.status === 'SUBMITTED' && styles.statusSubmitted,
                    ]}
                  >
                    <Text style={styles.statusText}>{activity.status}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/portal/activities')}
          >
            <Ionicons name="list" size={32} color="#2563eb" />
            <Text style={styles.actionText}>All Activities</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/portal/reports')}
          >
            <Ionicons name="bar-chart" size={32} color="#10b981" />
            <Text style={styles.actionText}>Reports</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/portal/products')}
          >
            <Ionicons name="cube-outline" size={32} color="#f59e0b" />
            <Text style={styles.actionText}>Products</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/portal/settings')}
          >
            <Ionicons name="settings" size={32} color="#6b7280" />
            <Text style={styles.actionText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    ...(Platform.OS === 'web' && {
      position: 'sticky' as any,
      top: 0,
      zIndex: 100,
    }),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  logoContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  plantName: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  userInfo: {
    alignItems: 'flex-end',
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  userRole: {
    fontSize: 12,
    color: '#2563eb',
    marginTop: 2,
  },
  logoutButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 32,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    marginBottom: 32,
  },
  metricCard: {
    flex: 1,
    minWidth: 200,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 12,
  },
  metricLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
  },
  metricSubtext: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  chartsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    marginBottom: 32,
  },
  chartCard: {
    flex: 1,
    minWidth: 300,
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  chart: {
    borderRadius: 12,
  },
  platformsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    marginBottom: 32,
  },
  platformCard: {
    flex: 1,
    minWidth: 300,
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  platformHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  platformTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  platformStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  platformStat: {
    alignItems: 'center',
  },
  platformStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  platformStatLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  platformStatDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
  },
  tableCard: {
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 16,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tableTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '500',
  },
  table: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tableRowAlt: {
    backgroundColor: '#f9fafb',
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    textTransform: 'uppercase',
  },
  tableCell: {
    fontSize: 13,
    color: '#111827',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusSynced: {
    backgroundColor: '#d1fae5',
  },
  statusApproved: {
    backgroundColor: '#dbeafe',
  },
  statusSubmitted: {
    backgroundColor: '#fef3c7',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  actionCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginTop: 12,
  },
});
