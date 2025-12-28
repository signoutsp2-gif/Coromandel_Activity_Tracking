import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { format } from 'date-fns';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function ReportsScreen() {
  const router = useRouter();
  const [reportType, setReportType] = useState('shift-summary');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedPlatform, setSelectedPlatform] = useState('ALL');
  const [selectedShift, setSelectedShift] = useState('ALL');
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const generateReport = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Please login again');
        return;
      }

      let url = `${EXPO_PUBLIC_BACKEND_URL}/api/reports/shift-summary?date=${selectedDate}`;
      if (selectedPlatform !== 'ALL') {
        url += `&platform=${selectedPlatform}`;
      }
      if (selectedShift !== 'ALL') {
        url += `&shift=${selectedShift}`;
      }

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setReportData(data);
      } else {
        Alert.alert('Error', 'Failed to generate report');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      Alert.alert('Error', 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = () => {
    Alert.alert('Export', 'Report export functionality coming soon!');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reports & Analytics</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.filtersContainer}>
        <Text style={styles.sectionTitle}>Report Configuration</Text>

        <View style={styles.filterRow}>
          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Report Type</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={reportType}
                onValueChange={setReportType}
                style={styles.picker}
              >
                <Picker.Item label="Shift Summary" value="shift-summary" />
                <Picker.Item label="Stock Ledger" value="stock-ledger" />
                <Picker.Item label="Dispatch Summary" value="dispatch-summary" />
                <Picker.Item label="Exceptions Report" value="exceptions" />
              </Picker>
            </View>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Date</Text>
            <TextInput
              style={styles.input}
              value={selectedDate}
              onChangeText={setSelectedDate}
              placeholder="YYYY-MM-DD"
            />
          </View>
        </View>

        <View style={styles.filterRow}>
          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Platform</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedPlatform}
                onValueChange={setSelectedPlatform}
                style={styles.picker}
              >
                <Picker.Item label="All Platforms" value="ALL" />
                <Picker.Item label="BP1" value="BP1" />
                <Picker.Item label="BP2" value="BP2" />
              </Picker>
            </View>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Shift</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedShift}
                onValueChange={setSelectedShift}
                style={styles.picker}
              >
                <Picker.Item label="All Shifts" value="ALL" />
                <Picker.Item label="Shift A" value="A" />
                <Picker.Item label="Shift B" value="B" />
                <Picker.Item label="Shift C" value="C" />
              </Picker>
            </View>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.generateButton, loading && styles.buttonDisabled]}
            onPress={generateReport}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="analytics" size={20} color="#fff" />
                <Text style={styles.buttonText}>Generate Report</Text>
              </>
            )}
          </TouchableOpacity>

          {reportData && (
            <TouchableOpacity style={styles.exportButton} onPress={exportReport}>
              <Ionicons name="download" size={20} color="#2563eb" />
              <Text style={styles.exportButtonText}>Export CSV</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {reportData && reportData.summary && reportData.summary.length > 0 ? (
          <View style={styles.reportCard}>
            <View style={styles.reportHeader}>
              <Text style={styles.reportTitle}>Shift Summary Report</Text>
              <Text style={styles.reportDate}>Date: {reportData.date}</Text>
            </View>

            <View style={styles.summaryGrid}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Total Activities</Text>
                <Text style={styles.summaryValue}>{reportData.summary.length}</Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Total Bags</Text>
                <Text style={styles.summaryValue}>
                  {reportData.summary
                    .reduce((sum: number, item: any) => sum + item.total_bags, 0)
                    .toLocaleString()}
                </Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Total MT</Text>
                <Text style={styles.summaryValue}>
                  {reportData.summary
                    .reduce((sum: number, item: any) => sum + item.total_mt, 0)
                    .toFixed(2)}
                </Text>
              </View>
            </View>

            <View style={styles.tableContainer}>
              <View style={styles.tableRow}>
                <Text style={[styles.tableHeaderCell, { flex: 0.8 }]}>Shift</Text>
                <Text style={[styles.tableHeaderCell, { flex: 0.8 }]}>Platform</Text>
                <Text style={[styles.tableHeaderCell, { flex: 1.5 }]}>Activity Type</Text>
                <Text style={[styles.tableHeaderCell, { flex: 0.8 }]}>Count</Text>
                <Text style={[styles.tableHeaderCell, { flex: 0.8 }]}>Bags</Text>
                <Text style={[styles.tableHeaderCell, { flex: 0.8 }]}>MT</Text>
              </View>

              {reportData.summary.map((item: any, index: number) => (
                <View
                  key={index}
                  style={[styles.tableRow, index % 2 === 0 && styles.tableRowAlt]}
                >
                  <Text style={[styles.tableCell, { flex: 0.8 }]}>{item.shift}</Text>
                  <Text style={[styles.tableCell, { flex: 0.8 }]}>{item.platform}</Text>
                  <Text style={[styles.tableCell, { flex: 1.5 }]} numberOfLines={1}>
                    {item.activity_type.split('_').slice(1).join(' ')}
                  </Text>
                  <Text style={[styles.tableCell, { flex: 0.8 }]}>{item.count}</Text>
                  <Text style={[styles.tableCell, { flex: 0.8 }]}>{item.total_bags}</Text>
                  <Text style={[styles.tableCell, { flex: 0.8 }]}>
                    {item.total_mt.toFixed(1)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : reportData ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>No data available for selected filters</Text>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="bar-chart-outline" size={64} color="#9ca3af" />
            <Text style={styles.emptyText}>Select filters and generate a report</Text>
          </View>
        )}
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
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  filterItem: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 6,
    fontWeight: '500',
  },
  pickerContainer: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  picker: {
    height: 44,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  generateButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  exportButton: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#2563eb',
  },
  buttonDisabled: {
    backgroundColor: '#93c5fd',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  exportButtonText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  reportCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },
  reportHeader: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  reportTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  reportDate: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  tableContainer: {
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
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 16,
    color: '#9ca3af',
    marginTop: 16,
  },
});
