import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Dimensions, ActivityIndicator, TouchableOpacity, Modal, TextInput, Alert, Platform } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { Picker } from '@react-native-picker/picker';
import api from '../api';

const screenWidth = Dimensions.get('window').width;

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getCategoryColor = (category) => {
  switch (category) {
    case 'Food': return '#FF8A65'; // Soft orange
    case 'Transport': return '#4DA8DA'; // Soft blue
    case 'Rent': return '#9D84B7'; // Soft purple
    case 'Entertainment': return '#F6D365'; // Soft yellow
    case 'Savings': return '#28a745'; // Soft green
    case 'Others': return '#4bc0c0'; // Soft teal
    default: return '#c9cbcf';
  }
};

export default function DashboardScreen({ navigation }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [chartData, setChartData] = useState({ labels: ['No Data'], datasets: [{ data: [0] }] });
  const [isLoading, setIsLoading] = useState(true);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [isLoadingExpenses, setIsLoadingExpenses] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newExpense, setNewExpense] = useState({ amount: '', description: '', category: 'Food' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchMonthlyTrend = async () => {
    setIsLoading(true);
    try {
      const params = selectedCategory !== 'All' ? { category: selectedCategory } : { exclude_category: 'Savings' };
      const response = await api.get('/expense/analytics/monthly-trend', { params });
      
      if (response.data && response.data.length > 0) {
        const labels = response.data.map(item => monthNames[item.month - 1]);
        const data = response.data.map(item => item.total);
        setChartData({ labels, datasets: [{ data }] });
      } else {
        setChartData({ labels: ['No Data'], datasets: [{ data: [0] }] });
      }
    } catch (error) {
      console.error('Failed to fetch monthly trend:', error);
      setChartData({ labels: ['Error'], datasets: [{ data: [0] }] });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRecentExpenses = async () => {
    setIsLoadingExpenses(true);
    try {
      const response = await api.get('/expense');
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const filtered = response.data.filter(exp => {
        const expDate = new Date(exp.created_at);
        return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear && exp.category !== 'Savings';
      });
      
      filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setRecentExpenses(filtered);
    } catch (error) {
      console.error('Failed to fetch recent expenses:', error);
    } finally {
      setIsLoadingExpenses(false);
    }
  };

  useEffect(() => {
    fetchMonthlyTrend();
  }, [selectedCategory]);

  useEffect(() => {
    fetchRecentExpenses();
  }, []);

  const handleAddExpense = async () => {
    if (!newExpense.amount || !newExpense.description) {
      Alert.alert('Error', 'Please fill out all required fields.');
      return;
    }
    
    setIsSubmitting(true);
    try {
      await api.post('/expense', {
        amount: parseFloat(newExpense.amount),
        description: newExpense.description,
        category: newExpense.category,
      });
      setIsModalVisible(false);
      setNewExpense({ amount: '', description: '', category: 'Food' });
      
      // Refresh data
      fetchMonthlyTrend();
      fetchRecentExpenses();
    } catch (error) {
      console.error('Failed to add expense:', error);
      Alert.alert('Error', 'Could not add expense. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderHeader = () => (
    <>
      <View style={styles.chartContainer}>
        {/* Decorative background blobs */}
        <View style={styles.blob1} />
        <View style={styles.blob2} />

        <Text style={styles.sectionTitle}>Monthly Expense Trend</Text>
        
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedCategory}
            onValueChange={(itemValue) => setSelectedCategory(itemValue)}
            style={styles.picker}
            dropdownIconColor="#ffffff"
          >
            <Picker.Item label="All Categories" value="All" color={Platform.OS === 'ios' ? '#ffffff' : '#000000'} />
            <Picker.Item label="Food" value="Food" color={Platform.OS === 'ios' ? '#ffffff' : '#000000'} />
            <Picker.Item label="Transport" value="Transport" color={Platform.OS === 'ios' ? '#ffffff' : '#000000'} />
            <Picker.Item label="Rent" value="Rent" color={Platform.OS === 'ios' ? '#ffffff' : '#000000'} />
            <Picker.Item label="Entertainment" value="Entertainment" color={Platform.OS === 'ios' ? '#ffffff' : '#000000'} />
            <Picker.Item label="Others" value="Others" color={Platform.OS === 'ios' ? '#ffffff' : '#000000'} />
          </Picker>
        </View>

        {isLoading ? (
          <ActivityIndicator size="large" color="#FF8A65" style={{ height: 220 }} />
        ) : (
          <BarChart
            data={chartData}
            width={screenWidth - 80} // precise padding fitting for card
            height={220}
            yAxisLabel="$"
            chartConfig={{
              backgroundColor: 'transparent',
              backgroundGradientFrom: '#4B2C5E',
              backgroundGradientTo: '#4B2C5E', // Match container for seamless look
              backgroundGradientFromOpacity: 0,
              backgroundGradientToOpacity: 0,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(238, 136, 105, 1)`, // opaque #ee8869 bars
              labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity * 0.7})`,
              barPercentage: 0.5,
              fillShadowGradient: '#ee8869',
              fillShadowGradientOpacity: 1,
              propsForLabels: {
                fontSize: 12,
                fontWeight: '500',
              },
            }}
            style={styles.chart}
            withInnerLines={false}
            showBarTops={false}
            flatColor={true}
          />
        )}
      </View>
      <Text style={styles.historyTitle}>Recent Expenses</Text>
    </>
  );

  const renderExpenseItem = ({ item }) => {
    const dateObj = new Date(item.created_at);
    const dateStr = !isNaN(dateObj) ? dateObj.toISOString().split('T')[0] : 'Unknown Date';
    const categoryInitial = item.category ? item.category.charAt(0) : '?';

    return (
      <View style={styles.expenseItem}>
        <View style={[styles.categoryIconContainer, { backgroundColor: getCategoryColor(item.category) + '20' }]}>
          <Text style={{ color: getCategoryColor(item.category), fontSize: 18, fontWeight: '700' }}>{categoryInitial}</Text>
        </View>
        <View style={styles.expenseDetails}>
          <Text style={styles.expenseDescription}>{item.description}</Text>
          <Text style={styles.expenseCategoryDate}>{item.category} • {dateStr}</Text>
        </View>
        <Text style={styles.expenseAmount}>-${item.amount.toFixed(2)}</Text>
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={recentExpenses}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        renderItem={renderExpenseItem}
        ListEmptyComponent={
          isLoadingExpenses ? (
            <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 20 }} />
          ) : (
            <Text style={styles.emptyText}>No expenses found for this month.</Text>
          )
        }
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity style={styles.fab} onPress={() => setIsModalVisible(true)} activeOpacity={0.8}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Add New Expense</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Amount"
              keyboardType="numeric"
              value={newExpense.amount}
              onChangeText={(text) => setNewExpense({ ...newExpense, amount: text })}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Description"
              value={newExpense.description}
              onChangeText={(text) => setNewExpense({ ...newExpense, description: text })}
            />
            
            <View style={styles.modalPickerContainer}>
              <Picker
                selectedValue={newExpense.category}
                onValueChange={(itemValue) => setNewExpense({ ...newExpense, category: itemValue })}
              >
                <Picker.Item label="Food" value="Food" />
                <Picker.Item label="Transport" value="Transport" />
                <Picker.Item label="Rent" value="Rent" />
                <Picker.Item label="Entertainment" value="Entertainment" />
                <Picker.Item label="Savings" value="Savings" />
                <Picker.Item label="Others" value="Others" />
              </Picker>
            </View>

            <View style={styles.modalButtonContainer}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setIsModalVisible(false)} activeOpacity={0.7}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.saveButton, isSubmitting && { opacity: 0.7 }]} 
                onPress={handleAddExpense} 
                disabled={isSubmitting} 
                activeOpacity={0.8}
              >
                <Text style={styles.saveButtonText}>{isSubmitting ? "Saving..." : "Save"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flexGrow: 1, 
    padding: 20, 
    paddingBottom: 100, 
    backgroundColor: '#F8F8FB' 
  },
  chartContainer: { 
    width: '100%', 
    backgroundColor: '#4B2C5E', 
    borderRadius: 28, 
    padding: 20, 
    marginBottom: 24, 
    shadowColor: '#4B2C5E', 
    shadowOffset: { width: 0, height: 8 }, 
    shadowOpacity: 0.25, 
    shadowRadius: 16, 
    elevation: 8, 
    overflow: 'hidden' 
  },
  blob1: {
    position: 'absolute',
    top: -30,
    right: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  blob2: {
    position: 'absolute',
    bottom: -40,
    left: -20,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 16, textAlign: 'center', color: '#ffffff' },
  pickerContainer: { borderWidth: 0, borderRadius: 16, marginBottom: 20, backgroundColor: 'rgba(255, 255, 255, 0.1)', overflow: 'hidden' },
  picker: { height: 50, width: '100%', color: '#ffffff' },
  chart: { borderRadius: 8, marginVertical: 8, alignSelf: 'center' },
  historyTitle: { fontSize: 22, fontWeight: '700', marginBottom: 16, color: '#1A1A1A' },
  expenseItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#ffffff', 
    padding: 16, 
    borderRadius: 20, 
    marginBottom: 12, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.03, 
    shadowRadius: 8, 
    elevation: 2 
  },
  categoryIconContainer: { width: 48, height: 48, borderRadius: 24, marginRight: 16, justifyContent: 'center', alignItems: 'center' },
  expenseDetails: { flex: 1, justifyContent: 'center' },
  expenseDescription: { fontSize: 16, fontWeight: '600', color: '#1A1A1A', marginBottom: 4 },
  expenseCategoryDate: { fontSize: 13, color: '#8A8A8A', fontWeight: '400' },
  expenseAmount: { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  emptyText: { textAlign: 'center', marginTop: 20, color: '#8A8A8A' },
  fab: { 
    position: 'absolute', 
    width: 64, 
    height: 64, 
    alignItems: 'center', 
    justifyContent: 'center', 
    left: screenWidth / 2 - 32, // Centered horizontally
    bottom: 30, 
    backgroundColor: '#FF8A65', 
    borderRadius: 32, 
    elevation: 6, 
    shadowColor: '#FF8A65', 
    shadowOffset: { width: 0, height: 6 }, 
    shadowOpacity: 0.4, 
    shadowRadius: 10 
  },
  fabText: { fontSize: 32, color: 'white', lineHeight: 36, fontWeight: '300' },
  
  // Modal Styling
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContainer: { 
    width: '100%', 
    backgroundColor: '#ffffff', 
    borderTopLeftRadius: 32, 
    borderTopRightRadius: 32, 
    padding: 24, 
    paddingBottom: 40, 
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12
  },
  modalTitle: { fontSize: 22, fontWeight: '700', marginBottom: 20, textAlign: 'center', color: '#1A1A1A' },
  input: { borderWidth: 1, borderColor: '#F0F0F0', backgroundColor: '#F8F8FB', borderRadius: 16, padding: 16, marginBottom: 16, fontSize: 16, color: '#1A1A1A' },
  modalPickerContainer: { borderWidth: 1, borderColor: '#F0F0F0', backgroundColor: '#F8F8FB', borderRadius: 16, marginBottom: 24, overflow: 'hidden' },
  modalButtonContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cancelButton: { flex: 1, backgroundColor: '#F5F6FA', paddingVertical: 16, borderRadius: 16, marginRight: 10, alignItems: 'center' },
  cancelButtonText: { color: '#8A8A8A', fontSize: 16, fontWeight: '600' },
  saveButton: { 
    flex: 1, backgroundColor: '#6C3FA4', paddingVertical: 16, borderRadius: 16, marginLeft: 10, alignItems: 'center',
    shadowColor: '#6C3FA4', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 4
  },
  saveButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' }
});
