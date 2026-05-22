import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, ActivityIndicator, FlatList } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import api from '../api';

const screenWidth = Dimensions.get('window').width;

export default function ProfileScreen() {
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [recentSavings, setRecentSavings] = useState([]);
  const [isLoadingSavings, setIsLoadingSavings] = useState(true);

  useEffect(() => {
    const fetchCategorySummary = async () => {
      try {
        const response = await api.get('/expense/analytics/category-summary');
        let savingsTotal = 0;
        let expensesTotal = 0;

        response.data.forEach(item => {
          if (item.category === 'Savings') {
            savingsTotal += item.total;
          } else {
            expensesTotal += item.total;
          }
        });

        const data = [
          {
            name: 'Savings',
            population: savingsTotal,
            color: '#FF8A65', // Main soft orange
            legendFontColor: '#ffffff',
            legendFontSize: 14,
          },
          {
            name: 'Expenses',
            population: expensesTotal,
            color: '#FFB89A', // Lighter soft orange
            legendFontColor: '#ffffff',
            legendFontSize: 14,
          }
        ];

        setChartData(data);
      } catch (error) {
        console.error('Failed to fetch category summary:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategorySummary();
  }, []);

  useEffect(() => {
    const fetchRecentSavings = async () => {
      setIsLoadingSavings(true);
      try {
        const response = await api.get('/expense');
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const filtered = response.data.filter(exp => {
          const expDate = new Date(exp.created_at);
          return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear && exp.category === 'Savings';
        });
        
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setRecentSavings(filtered);
      } catch (error) {
        console.error('Failed to fetch recent savings:', error);
      } finally {
        setIsLoadingSavings(false);
      }
    };

    fetchRecentSavings();
  }, []);

  const renderHeader = () => (
    <>
      <View style={styles.chartContainer}>
        {/* Decorative background blobs */}
        <View style={styles.blob1} />
        <View style={styles.blob2} />

        <Text style={styles.sectionTitle}>Savings vs Expenses</Text>
        {isLoading ? (
          <ActivityIndicator size="large" color="#FF8A65" style={{ height: 220 }} />
        ) : chartData.length > 0 && (chartData[0].population > 0 || chartData[1].population > 0) ? (
          <PieChart
            data={chartData}
            width={screenWidth - 80} // precise padding fitting for card
            height={220}
            chartConfig={{ color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})` }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
          />
        ) : (
          <Text style={styles.emptyTextChart}>No data available yet.</Text>
        )}
      </View>

      <Text style={styles.historyTitle}>Recent Savings</Text>
    </>
  );

  const renderSavingItem = ({ item }) => {
    const dateObj = new Date(item.created_at);
    const dateStr = !isNaN(dateObj) ? dateObj.toISOString().split('T')[0] : 'Unknown Date';
    const categoryInitial = item.category ? item.category.charAt(0) : 'S';

    return (
      <View style={styles.expenseItem}>
        <View style={[styles.categoryIconContainer, { backgroundColor: '#FF8A6520' }]}>
          <Text style={{ color: '#FF8A65', fontSize: 18, fontWeight: '700' }}>{categoryInitial}</Text>
        </View>
        <View style={styles.expenseDetails}>
          <Text style={styles.expenseDescription}>{item.description}</Text>
          <Text style={styles.expenseCategoryDate}>{item.category} • {dateStr}</Text>
        </View>
        <Text style={styles.expenseAmount}>+${item.amount.toFixed(2)}</Text>
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={recentSavings}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        renderItem={renderSavingItem}
        ListEmptyComponent={
          isLoadingSavings ? (
            <ActivityIndicator size="large" color="#FF8A65" style={{ marginTop: 20 }} />
          ) : (
            <Text style={styles.emptyText}>No savings found for this month.</Text>
          )
        }
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      />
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
  emptyText: { textAlign: 'center', color: '#8A8A8A', marginTop: 20 },
  emptyTextChart: { textAlign: 'center', color: 'rgba(255,255,255,0.7)', marginTop: 20, marginBottom: 20 },
});
