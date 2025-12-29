import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart } from 'react-native-chart-kit';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;
const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen() {
  const [stats, setStats] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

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

      // Fetch activities
      const activitiesResponse = await fetch(
        `${EXPO_PUBLIC_BACKEND_URL}/api/activities?limit=100`,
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

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: { borderRadius: 16 },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#2563eb',
    },
  };

  // Calculate shift-wise data
  const shiftData = {
    labels: ['Shift A', 'Shift B', 'Shift C'],
    datasets: [
      {
        data: [
          activities.filter((a) => a.shift === 'A').length,
          activities.filter((a) => a.shift === 'B').length,
          activities.filter((a) => a.shift === 'C').length,
        ],
      },
    ],
  };

  // Calculate platform efficiency
  const platformData = {
    labels: ['BP1', 'BP2'],
    datasets: [
      {
        data: [
          activities.filter((a) => a.platform === 'BP1').reduce((sum, a) => sum + a.mt, 0),
          activities.filter((a) => a.platform === 'BP2').reduce((sum, a) => sum + a.mt, 0),
        ],
      },
    ],
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Advanced Analytics</Text>
          <Text style={styles.headerSubtitle}>Performance metrics and insights</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* KPI Cards */}
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { backgroundColor: '#dbeafe' }]}>
            <Ionicons name="speedometer" size={32} color="#2563eb" />
            <Text style={styles.kpiValue}>
              {stats ? ((stats.live_bagging_mt_bp1 + stats.live_bagging_mt_bp2) / 24).toFixed(1) : '0'}
            </Text>
            <Text style={styles.kpiLabel}>MT/Hour</Text>
            <Text style={styles.kpiSubtext}>Average throughput</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: '#d1fae5' }]}>
            <Ionicons name="checkmark-done-circle" size={32} color="#10b981" />
            <Text style={styles.kpiValue}>
              {stats ? ((activities.filter((a) => a.status === 'SYNCED').length / activities.length) * 100).toFixed(0) : '0'}%
            </Text>
            <Text style={styles.kpiLabel}>Sync Rate</Text>
            <Text style={styles.kpiSubtext}>Activities synced</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: '#fef3c7' }]}>
            <Ionicons name="people" size={32} color="#f59e0b" />
            <Text style={styles.kpiValue}>
              {activities.length > 0
                ? (activities.length / new Set(activities.map((a) => a.operator_username)).size).toFixed(1)
                : '0'}
            </Text>
            <Text style={styles.kpiLabel}>Activities/Operator</Text>
            <Text style={styles.kpiSubtext}>Productivity metric</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: '#fee2e2' }]}>
            <Ionicons name="warning" size={32} color="#ef4444" />
            <Text style={styles.kpiValue}>
              {stats
                ? ((stats.exceptions_count / (activities.length || 1)) * 100).toFixed(1)
                : '0'}%
            </Text>
            <Text style={styles.kpiLabel}>Exception Rate</Text>
            <Text style={styles.kpiSubtext}>Quality indicator</Text>
          </View>
        </View>

        {/* Charts Row */}
        <View style={styles.chartsRow}>
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Activity Distribution by Shift</Text>
            <BarChart
              data={shiftData}
              width={screenWidth > 1024 ? (screenWidth - 360) / 2 - 60 : screenWidth - 100}
              height={220}
              chartConfig={chartConfig}
              style={styles.chart}
              yAxisLabel=""
              yAxisSuffix=""
              fromZero
            />
          </View>

          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Platform Production (MT)</Text>
            <BarChart
              data={platformData}
              width={screenWidth > 1024 ? (screenWidth - 360) / 2 - 60 : screenWidth - 100}
              height={220}
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
              }}
              style={styles.chart}
              yAxisLabel=""
              yAxisSuffix=" MT"
              fromZero
            />
          </View>
        </View>

        {/* Performance Insights */}
        <View style={styles.insightsSection}>
          <Text style={styles.sectionTitle}>Performance Insights</Text>
          
          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <Ionicons name="trending-up" size={24} color="#10b981" />
              <Text style={styles.insightTitle}>Top Performing Platform</Text>
            </View>
            <Text style={styles.insightText}>
              BP1 is leading with {stats?.live_bagging_mt_bp1.toFixed(1)} MT in the last 24 hours.
              This represents {stats ? ((stats.live_bagging_mt_bp1 / (stats.live_bagging_mt_bp1 + stats.live_bagging_mt_bp2)) * 100).toFixed(0) : 0}% of total production.
            </Text>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <Ionicons name="alert-circle" size={24} color="#f59e0b" />
              <Text style={styles.insightTitle}>Exception Analysis</Text>
            </View>
            <Text style={styles.insightText}>
              {stats?.exceptions_count} exceptions detected. Most common: off-spec materials and
              returns from weigh bridge. Consider quality control improvements.
            </Text>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <Ionicons name="time" size={24} color="#2563eb" />
              <Text style={styles.insightTitle}>Pending Approvals</Text>
            </View>
            <Text style={styles.insightText}>
              {stats?.pending_approvals} activities awaiting supervisor approval. Average approval time
              should be less than 2 hours for optimal workflow.
            </Text>
          </View>
        </View>

        {/* Recommendations */}
        <View style={styles.recommendationsSection}>
          <Text style={styles.sectionTitle}>Recommendations</Text>
          
          <View style={styles.recommendationItem}>
            <View style={styles.recommendationIcon}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
            </View>
            <View style={styles.recommendationContent}>
              <Text style={styles.recommendationTitle}>Optimize Shift B</Text>
              <Text style={styles.recommendationText}>
                Shift B has lower activity count. Consider resource reallocation or training.
              </Text>
            </View>
          </View>

          <View style={styles.recommendationItem}>
            <View style={styles.recommendationIcon}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
            </View>
            <View style={styles.recommendationContent}>
              <Text style={styles.recommendationTitle}>Reduce Exceptions</Text>
              <Text style={styles.recommendationText}>
                Focus on quality control during bagging to reduce off-spec materials.
              </Text>
            </View>
          </View>

          <View style={styles.recommendationItem}>
            <View style={styles.recommendationIcon}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
            </View>
            <View style={styles.recommendationContent}>
              <Text style={styles.recommendationTitle}>Speed Up Approvals</Text>
              <Text style={styles.recommendationText}>
                Implement auto-approval for routine activities to improve workflow efficiency.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  kpiCard: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  kpiValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 12,
  },
  kpiLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginTop: 8,
  },
  kpiSubtext: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  chartsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  chartCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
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
  insightsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  insightCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  insightText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  recommendationsSection: {
    marginBottom: 24,
  },
  recommendationItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  recommendationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#d1fae5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  recommendationText: {
    fontSize: 13,
    color: '#6b7280',
    lineHeight: 18,
  },
});
