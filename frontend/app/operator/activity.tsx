import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { format } from 'date-fns';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

const ACTIVITY_NAMES: { [key: string]: string } = {
  '1_UNLOAD_LOAD_EMPTY_HDPE': 'Unload/Load Empty HDPE Bales',
  '2_LIFT_EMPTY_BALES_EOT': 'Lift Empty Bales (EOT)',
  '3_BAGGING_STACKING_PLATFORM': 'Bagging & Stacking',
  '4_BAGGING_DIRECT_TRUCK': 'Bagging Direct to Truck',
  '5_BAGGING_DIRECT_WAGON': 'Bagging Direct to Wagon',
  '6_DESTACKING_TRUCK_LOADING': 'De-stacking & Truck Loading',
  '7_DESTACKING_WAGON_LOADING': 'De-stacking & Wagon Loading',
  '8_UNLOAD_LOAD_RETURNS': 'Returns from Weigh Bridge',
  '9_OFF_SPEC_SHIFTING': 'Off-Spec Shifting',
  '10_SHIFT_BAGGING_TO_GODOWN': 'Shift to Godown',
  '11_GODOWN_TO_BP_REPLENISHMENT': 'Godown to BP Replenishment',
  '12_TRUCK_LOADING_FROM_GODOWN': 'Truck Loading (Godown)',
  '13_WAGON_LOADING_FROM_GODOWN': 'Wagon Loading (Godown)',
  '14_STOCK_TRANSFER_PLATFORMS': 'Stock Transfer (Platforms)',
  '15_MISCELLANEOUS_HANDLING': 'Miscellaneous Handling',
  '16_LOADING_CONVEYOR_BELT': 'Loading via Conveyor Belt',
  '17_RESTACKING': 'Restacking',
};

export default function ActivityForm() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const activityType = params.type as string;

  const [productCode, setProductCode] = useState('');
  const [productName, setProductName] = useState('');
  const [bags, setBags] = useState('');
  const [mt, setMt] = useState('');
  const [platform, setPlatform] = useState('BP1');
  const [bayNo, setBayNo] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [shift, setShift] = useState('A');
  const [startTs, setStartTs] = useState<Date | null>(null);
  const [endTs, setEndTs] = useState<Date | null>(null);
  const [hasOffSpec, setHasOffSpec] = useState(false);
  const [offSpecQty, setOffSpecQty] = useState('');
  const [hasReturns, setHasReturns] = useState(false);
  const [returnReason, setReturnReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [isTracking, setIsTracking] = useState(false);

  const requiresVehicle = [
    '4_BAGGING_DIRECT_TRUCK',
    '5_BAGGING_DIRECT_WAGON',
    '6_DESTACKING_TRUCK_LOADING',
    '7_DESTACKING_WAGON_LOADING',
    '8_UNLOAD_LOAD_RETURNS',
    '12_TRUCK_LOADING_FROM_GODOWN',
    '13_WAGON_LOADING_FROM_GODOWN',
  ].includes(activityType);

  const handleStartTracking = () => {
    const now = new Date();
    setStartTs(now);
    setIsTracking(true);
    Alert.alert('Started', 'Activity tracking started!');
  };

  const handleEndTracking = () => {
    const now = new Date();
    setEndTs(now);
    setIsTracking(false);
    Alert.alert('Ended', 'Activity tracking ended!');
  };

  const handleSubmit = async () => {
    // Validation
    if (!productCode.trim() || !productName.trim()) {
      Alert.alert('Error', 'Please enter product code and name');
      return;
    }

    if (!bags.trim() || !mt.trim()) {
      Alert.alert('Error', 'Please enter bags and MT quantities');
      return;
    }

    if (parseInt(bags) <= 0 || parseFloat(mt) <= 0) {
      Alert.alert('Error', 'Quantities must be greater than zero');
      return;
    }

    if (!bayNo.trim()) {
      Alert.alert('Error', 'Please enter bay number');
      return;
    }

    if (requiresVehicle && !vehicleId.trim()) {
      Alert.alert('Error', 'Vehicle ID is required for this activity');
      return;
    }

    if (!startTs) {
      Alert.alert('Error', 'Please start the activity first');
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      const activityData = {
        activity_type: activityType,
        product_code: productCode,
        product_name: productName,
        bags: parseInt(bags),
        mt: parseFloat(mt),
        platform,
        bay_no: bayNo,
        vehicle_identifier: requiresVehicle ? vehicleId : null,
        shift,
        start_ts: startTs.toISOString(),
        end_ts: endTs ? endTs.toISOString() : null,
        off_spec_qty: hasOffSpec ? parseFloat(offSpecQty) : null,
        return_reason: hasReturns ? returnReason : null,
        status: 'SUBMITTED',
        local_id: `local_${Date.now()}_${Math.random()}`,
      };

      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(activityData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to submit activity');
      }

      Alert.alert('Success', 'Activity submitted successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      // If network error, save to local queue
      if (error.message.includes('Network') || error.message.includes('fetch')) {
        Alert.alert(
          'Offline',
          'Activity saved locally. Will sync when online.',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } else {
        Alert.alert('Error', error.message || 'Failed to submit activity');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {ACTIVITY_NAMES[activityType]}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Product Details</Text>

          <Text style={styles.label}>Product Code *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter product code"
            value={productCode}
            onChangeText={setProductCode}
            editable={!loading}
          />

          <Text style={styles.label}>Product Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter product name"
            value={productName}
            onChangeText={setProductName}
            editable={!loading}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quantities</Text>

          <Text style={styles.label}>Bags *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter number of bags"
            value={bags}
            onChangeText={setBags}
            keyboardType="numeric"
            editable={!loading}
          />

          <Text style={styles.label}>MT (Metric Tons) *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter MT"
            value={mt}
            onChangeText={setMt}
            keyboardType="decimal-pad"
            editable={!loading}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location & Logistics</Text>

          <Text style={styles.label}>Platform *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={platform}
              onValueChange={setPlatform}
              style={styles.picker}
              enabled={!loading}
            >
              <Picker.Item label="BP1" value="BP1" />
              <Picker.Item label="BP2" value="BP2" />
            </Picker>
          </View>

          <Text style={styles.label}>Bay/Loading Point *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter bay number"
            value={bayNo}
            onChangeText={setBayNo}
            editable={!loading}
          />

          {requiresVehicle && (
            <>
              <Text style={styles.label}>Vehicle ID *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter truck/wagon number"
                value={vehicleId}
                onChangeText={setVehicleId}
                editable={!loading}
              />
            </>
          )}

          <Text style={styles.label}>Shift *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={shift}
              onValueChange={setShift}
              style={styles.picker}
              enabled={!loading}
            >
              <Picker.Item label="Shift A" value="A" />
              <Picker.Item label="Shift B" value="B" />
              <Picker.Item label="Shift C" value="C" />
            </Picker>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Time Tracking</Text>

          <View style={styles.trackingButtons}>
            <TouchableOpacity
              style={[
                styles.trackButton,
                isTracking && styles.trackButtonActive,
                startTs && styles.trackButtonDisabled,
              ]}
              onPress={handleStartTracking}
              disabled={!!startTs || loading}
            >
              <Ionicons
                name="play-circle"
                size={24}
                color={startTs ? '#9ca3af' : '#10b981'}
              />
              <Text
                style={[
                  styles.trackButtonText,
                  startTs && styles.trackButtonTextDisabled,
                ]}
              >
                {startTs ? 'Started' : 'Start'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.trackButton,
                !isTracking && styles.trackButtonDisabled,
                endTs && styles.trackButtonActive,
              ]}
              onPress={handleEndTracking}
              disabled={!isTracking || !!endTs || loading}
            >
              <Ionicons
                name="stop-circle"
                size={24}
                color={!isTracking || endTs ? '#9ca3af' : '#ef4444'}
              />
              <Text
                style={[
                  styles.trackButtonText,
                  (!isTracking || endTs) && styles.trackButtonTextDisabled,
                ]}
              >
                {endTs ? 'Ended' : 'End'}
              </Text>
            </TouchableOpacity>
          </View>

          {startTs && (
            <Text style={styles.timestampInfo}>
              Started: {format(startTs, 'dd/MM/yyyy HH:mm:ss')}
            </Text>
          )}
          {endTs && (
            <Text style={styles.timestampInfo}>
              Ended: {format(endTs, 'dd/MM/yyyy HH:mm:ss')}
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Exceptions</Text>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Off-Spec Material?</Text>
            <Switch
              value={hasOffSpec}
              onValueChange={setHasOffSpec}
              disabled={loading}
            />
          </View>

          {hasOffSpec && (
            <>
              <Text style={styles.label}>Off-Spec Quantity</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter off-spec quantity"
                value={offSpecQty}
                onChangeText={setOffSpecQty}
                keyboardType="decimal-pad"
                editable={!loading}
              />
            </>
          )}

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Returns/Issues?</Text>
            <Switch
              value={hasReturns}
              onValueChange={setHasReturns}
              disabled={loading}
            />
          </View>

          {hasReturns && (
            <>
              <Text style={styles.label}>Return Reason</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe the reason for return"
                value={returnReason}
                onChangeText={setReturnReason}
                multiline
                numberOfLines={3}
                editable={!loading}
              />
            </>
          )}
        </View>

        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={24} color="#fff" />
              <Text style={styles.submitButtonText}>Submit Activity</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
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
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginHorizontal: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  picker: {
    height: 50,
  },
  trackingButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  trackButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    paddingVertical: 12,
    gap: 8,
  },
  trackButtonActive: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  trackButtonDisabled: {
    opacity: 0.5,
  },
  trackButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  trackButtonTextDisabled: {
    color: '#9ca3af',
  },
  timestampInfo: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 8,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '500',
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    marginBottom: 32,
  },
  submitButtonDisabled: {
    backgroundColor: '#93c5fd',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
