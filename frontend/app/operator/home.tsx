import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const ACTIVITY_TYPES = [
  { id: '1_UNLOAD_LOAD_EMPTY_HDPE', name: 'Unload/Load Empty HDPE Bales', icon: 'cube-outline' },
  { id: '2_LIFT_EMPTY_BALES_EOT', name: 'Lift Empty Bales (EOT)', icon: 'arrow-up-outline' },
  { id: '3_BAGGING_STACKING_PLATFORM', name: 'Bagging & Stacking', icon: 'layers-outline' },
  { id: '4_BAGGING_DIRECT_TRUCK', name: 'Bagging Direct to Truck', icon: 'car-outline' },
  { id: '5_BAGGING_DIRECT_WAGON', name: 'Bagging Direct to Wagon', icon: 'train-outline' },
  { id: '6_DESTACKING_TRUCK_LOADING', name: 'De-stacking & Truck Loading', icon: 'remove-circle-outline' },
  { id: '7_DESTACKING_WAGON_LOADING', name: 'De-stacking & Wagon Loading', icon: 'list-outline' },
  { id: '8_UNLOAD_LOAD_RETURNS', name: 'Returns from Weigh Bridge', icon: 'return-up-back-outline' },
  { id: '9_OFF_SPEC_SHIFTING', name: 'Off-Spec Shifting', icon: 'warning-outline' },
  { id: '10_SHIFT_BAGGING_TO_GODOWN', name: 'Shift to Godown', icon: 'home-outline' },
  { id: '11_GODOWN_TO_BP_REPLENISHMENT', name: 'Godown to BP Replenishment', icon: 'arrow-forward-outline' },
  { id: '12_TRUCK_LOADING_FROM_GODOWN', name: 'Truck Loading (Godown)', icon: 'car-sport-outline' },
  { id: '13_WAGON_LOADING_FROM_GODOWN', name: 'Wagon Loading (Godown)', icon: 'subway-outline' },
  { id: '14_STOCK_TRANSFER_PLATFORMS', name: 'Stock Transfer (Platforms)', icon: 'swap-horizontal-outline' },
  { id: '15_MISCELLANEOUS_HANDLING', name: 'Miscellaneous Handling', icon: 'ellipsis-horizontal-outline' },
  { id: '16_LOADING_CONVEYOR_BELT', name: 'Loading via Conveyor Belt', icon: 'link-outline' },
  { id: '17_RESTACKING', name: 'Restacking', icon: 'repeat-outline' },
];

export default function OperatorHome() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    loadUser();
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

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.clear();
          router.replace('/login');
        },
      },
    ]);
  };

  const handleActivitySelect = (activityId: string) => {
    router.push(`/operator/activity?type=${activityId}`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.display_name || 'Operator'}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <Ionicons name="time-outline" size={32} color="#2563eb" />
          <Text style={styles.statLabel}>Quick Entry</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Ionicons name="checkmark-circle-outline" size={32} color="#10b981" />
          <Text style={styles.statLabel}>Offline Ready</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Select Activity Type</Text>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {ACTIVITY_TYPES.map((activity) => (
          <TouchableOpacity
            key={activity.id}
            style={styles.activityCard}
            onPress={() => handleActivitySelect(activity.id)}
          >
            <View style={styles.activityIcon}>
              <Ionicons name={activity.icon as any} size={28} color="#2563eb" />
            </View>
            <Text style={styles.activityName}>{activity.name}</Text>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>
        ))}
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
  logoutButton: {
    padding: 8,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 24,
    marginTop: 24,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 16,
  },
  statLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 8,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 32,
    marginHorizontal: 24,
    marginBottom: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  activityName: {
    flex: 1,
    fontSize: 15,
    color: '#111827',
    fontWeight: '500',
  },
});
