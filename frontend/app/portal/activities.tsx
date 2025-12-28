import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { format } from 'date-fns';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function ActivitiesScreen() {
  const router = useRouter();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterPlatform, setFilterPlatform] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchActivities();
  }, [filterPlatform, filterStatus]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      let url = `${EXPO_PUBLIC_BACKEND_URL}/api/activities?limit=100`;
      if (filterPlatform !== 'ALL') {
        url += `&platform=${filterPlatform}`;
      }
      if (filterStatus !== 'ALL') {
        url += `&status=${filterStatus}`;
      }

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setActivities(data);
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredActivities = activities.filter((activity) =>
    searchQuery
      ? activity.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.operator_username.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Activities</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.filtersContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#6b7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by product or operator"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.filtersRow}>
          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Platform</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={filterPlatform}
                onValueChange={setFilterPlatform}
                style={styles.picker}
              >
                <Picker.Item label="All Platforms" value="ALL" />
                <Picker.Item label="BP1" value="BP1" />
                <Picker.Item label="BP2" value="BP2" />
              </Picker>
            </View>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Status</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={filterStatus}
                onValueChange={setFilterStatus}
                style={styles.picker}
              >
                <Picker.Item label="All Status" value="ALL" />
                <Picker.Item label="Submitted" value="SUBMITTED" />
                <Picker.Item label="Synced" value="SYNCED" />
                <Picker.Item label="Approved" value="APPROVED" />
              </Picker>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{filteredActivities.length}</Text>
          <Text style={styles.statLabel}>Total Activities</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {filteredActivities.reduce((sum, a) => sum + a.bags, 0).toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Total Bags</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {filteredActivities.reduce((sum, a) => sum + a.mt, 0).toFixed(2)}
          </Text>
          <Text style={styles.statLabel}>Total MT</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {filteredActivities.map((activity) => (
          <View key={activity.id} style={styles.activityCard}>
            <View style={styles.activityHeader}>
              <View style={styles.activityHeaderLeft}>
                <Text style={styles.activityType}>
                  {activity.activity_type.split('_').slice(1).join(' ')}
                </Text>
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
              <View style={styles.activityHeaderRight}>
                <Ionicons name="business-outline" size={16} color="#6b7280" />
                <Text style={styles.platformText}>{activity.platform}</Text>
              </View>
            </View>

            <View style={styles.activityBody}>
              <View style={styles.activityRow}>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityLabel}>Product</Text>
                  <Text style={styles.activityValue}>{activity.product_name}</Text>
                  <Text style={styles.activitySubValue}>{activity.product_code}</Text>
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityLabel}>Operator</Text>
                  <Text style={styles.activityValue}>{activity.operator_username}</Text>
                </View>
              </View>

              <View style={styles.activityRow}>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityLabel}>Quantity</Text>
                  <Text style={styles.activityValue}>
                    {activity.bags} Bags • {activity.mt.toFixed(2)} MT
                  </Text>
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityLabel}>Bay</Text>
                  <Text style={styles.activityValue}>{activity.bay_no}</Text>
                </View>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityLabel}>Shift</Text>
                  <Text style={styles.activityValue}>{activity.shift}</Text>
                </View>
              </View>

              {activity.vehicle_identifier && (
                <View style={styles.activityRow}>
                  <View style={styles.activityInfo}>
                    <Text style={styles.activityLabel}>Vehicle</Text>
                    <Text style={styles.activityValue}>{activity.vehicle_identifier}</Text>
                  </View>
                </View>
              )}

              <View style={styles.activityRow}>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityLabel}>Time</Text>
                  <Text style={styles.activityValue}>
                    {format(new Date(activity.start_ts), 'dd/MM/yyyy HH:mm')}
                  </Text>
                </View>
              </View>

              {(activity.off_spec_qty > 0 || activity.return_reason) && (
                <View style={styles.exceptionBanner}>
                  <Ionicons name="warning" size={16} color="#ef4444" />
                  <Text style={styles.exceptionText}>
                    {activity.off_spec_qty > 0 && `Off-spec: ${activity.off_spec_qty} MT`}
                    {activity.return_reason && ` • ${activity.return_reason}`}
                  </Text>
                </View>
              )}
            </View>
          </View>
        ))}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  filtersContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 12,
  },
  filterItem: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
    fontWeight: '500',
  },
  pickerContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  picker: {
    height: 40,
  },
  statsRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  activityCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  activityHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  activityType: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  activityHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  platformText: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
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
  activityBody: {
    padding: 16,
  },
  activityRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  activityInfo: {
    flex: 1,
  },
  activityLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  activityValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  activitySubValue: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  exceptionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fee2e2',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  exceptionText: {
    fontSize: 13,
    color: '#991b1b',
    flex: 1,
  },
});
