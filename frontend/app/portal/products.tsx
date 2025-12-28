import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function ProductsScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [tab, setTab] = useState<'products' | 'vehicles'>('products');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Product form
  const [productCode, setProductCode] = useState('');
  const [productName, setProductName] = useState('');

  // Vehicle form
  const [vehicleType, setVehicleType] = useState('TRUCK');
  const [vehicleId, setVehicleId] = useState('');

  useEffect(() => {
    fetchData();
  }, [tab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      if (tab === 'products') {
        const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/products`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setProducts(data);
        }
      } else {
        const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/vehicles`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setVehicles(data);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async () => {
    if (!productCode.trim() || !productName.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: productCode,
          name: productName,
          is_active: true,
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Product added successfully');
        setProductCode('');
        setProductName('');
        setShowModal(false);
        fetchData();
      } else {
        const error = await response.json();
        Alert.alert('Error', error.detail || 'Failed to add product');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add product');
    }
  };

  const handleAddVehicle = async () => {
    if (!vehicleId.trim()) {
      Alert.alert('Error', 'Please enter vehicle identifier');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/vehicles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: vehicleType,
          identifier: vehicleId,
          metadata: {},
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Vehicle added successfully');
        setVehicleId('');
        setShowModal(false);
        fetchData();
      } else {
        const error = await response.json();
        Alert.alert('Error', error.detail || 'Failed to add vehicle');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add vehicle');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Products & Vehicles</Text>
        <TouchableOpacity onPress={() => setShowModal(true)} style={styles.addButton}>
          <Ionicons name="add-circle" size={24} color="#2563eb" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, tab === 'products' && styles.tabActive]}
          onPress={() => setTab('products')}
        >
          <Ionicons
            name="cube"
            size={20}
            color={tab === 'products' ? '#2563eb' : '#6b7280'}
          />
          <Text style={[styles.tabText, tab === 'products' && styles.tabTextActive]}>
            Products
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, tab === 'vehicles' && styles.tabActive]}
          onPress={() => setTab('vehicles')}
        >
          <Ionicons
            name="car"
            size={20}
            color={tab === 'vehicles' ? '#2563eb' : '#6b7280'}
          />
          <Text style={[styles.tabText, tab === 'vehicles' && styles.tabTextActive]}>
            Vehicles
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {tab === 'products' ? (
          products.map((product) => (
            <View key={product.id} style={styles.card}>
              <View style={styles.cardIcon}>
                <Ionicons name="cube-outline" size={32} color="#2563eb" />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{product.name}</Text>
                <Text style={styles.cardSubtitle}>Code: {product.code}</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  product.is_active ? styles.statusActive : styles.statusInactive,
                ]}
              >
                <Text style={styles.statusText}>
                  {product.is_active ? 'Active' : 'Inactive'}
                </Text>
              </View>
            </View>
          ))
        ) : (
          vehicles.map((vehicle) => (
            <View key={vehicle.id} style={styles.card}>
              <View style={styles.cardIcon}>
                <Ionicons
                  name={vehicle.type === 'TRUCK' ? 'car-outline' : 'train-outline'}
                  size={32}
                  color="#f59e0b"
                />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{vehicle.identifier}</Text>
                <Text style={styles.cardSubtitle}>Type: {vehicle.type}</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Add {tab === 'products' ? 'Product' : 'Vehicle'}
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {tab === 'products' ? (
              <View style={styles.modalBody}>
                <Text style={styles.label}>Product Code *</Text>
                <TextInput
                  style={styles.input}
                  value={productCode}
                  onChangeText={setProductCode}
                  placeholder="e.g., P001"
                />

                <Text style={styles.label}>Product Name *</Text>
                <TextInput
                  style={styles.input}
                  value={productName}
                  onChangeText={setProductName}
                  placeholder="e.g., Cement Bags"
                />

                <TouchableOpacity style={styles.submitButton} onPress={handleAddProduct}>
                  <Text style={styles.submitButtonText}>Add Product</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.modalBody}>
                <Text style={styles.label}>Vehicle Type *</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={vehicleType}
                    onValueChange={setVehicleType}
                    style={styles.picker}
                  >
                    <Picker.Item label="Truck" value="TRUCK" />
                    <Picker.Item label="Wagon" value="WAGON" />
                  </Picker>
                </View>

                <Text style={styles.label}>Vehicle Identifier *</Text>
                <TextInput
                  style={styles.input}
                  value={vehicleId}
                  onChangeText={setVehicleId}
                  placeholder="e.g., TRK-001 or WGN-001"
                />

                <TouchableOpacity style={styles.submitButton} onPress={handleAddVehicle}>
                  <Text style={styles.submitButtonText}>Add Vehicle</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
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
  addButton: {
    padding: 8,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#2563eb',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  tabTextActive: {
    color: '#2563eb',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusActive: {
    backgroundColor: '#d1fae5',
  },
  statusInactive: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: '100%',
    maxWidth: 500,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  modalBody: {
    padding: 20,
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
  submitButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
