import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
  Animated
} from 'react-native';
import api from '../api';

const CATEGORY_ICONS = {
  Food: '🍔', Transport: '🚗', Bills: '💡',
  Shopping: '🛍️', Health: '💊', Others: '📦',
};

export default function HomeScreen({ navigation }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const fetchExpenses = async () => {
  try {
    setLoading(true);

    const response = await api.get("/expenses");

    setExpenses(response.data);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  } catch (error) {
    console.log("API ERROR:", error.message);
    console.log("FULL ERROR:", error);

    Alert.alert(
      "Connection Error",
      "Could not load expenses. Make sure Laravel is running."
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchExpenses);
    return unsubscribe;
  }, [navigation]);

  const deleteExpense = async (id) => {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/expenses/${id}`);
            fetchExpenses();
          } catch (error) {
            Alert.alert('Error', 'Could not delete expense.');
          }
        }
      }
    ]);
  };

  const totalAmount = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthlyExpenses = expenses
    .filter(e => e.date && e.date.startsWith(thisMonth))
    .reduce((sum, e) => sum + parseFloat(e.amount), 0);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E8B57" />
        <Text style={styles.loadingText}>Loading expenses...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good day! 👋 </Text>
            <Text style={styles.headerTitle}>My Expenses</Text>
          </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => {
              Alert.alert('Logout', 'Are you sure you want to logout?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Logout', onPress: () => navigation.replace('Login') }
             ]);
            }}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Animated.ScrollView
        style={{ opacity: fadeAnim }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.totalCard}>
          <View style={styles.totalCardInner}>
            <Text style={styles.totalLabel}>Total Spending</Text>
            <Text style={styles.totalAmount}>₱{totalAmount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
            <View style={styles.totalDivider} />
            <View style={styles.totalRow}>
              <View style={styles.totalSubItem}>
                <Text style={styles.totalSubLabel}>This Month</Text>
                <Text style={styles.totalSubAmount}>₱{monthlyExpenses.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
              </View>
              <View style={styles.totalSubDivider} />
              <View style={styles.totalSubItem}>
                <Text style={styles.totalSubLabel}>Transactions</Text>
                <Text style={styles.totalSubAmount}>{expenses.length}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <Text style={styles.sectionCount}>{expenses.length} items</Text>
        </View>

        {expenses.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💸</Text>
            <Text style={styles.emptyTitle}>No expenses yet</Text>
            <Text style={styles.emptySubtitle}>Tap the button below to add your first expense</Text>
          </View>
        ) : (
          expenses.map((item) => (
            <View key={item.id.toString()} style={styles.card}>
              <View style={styles.cardLeft}>
                <View style={styles.iconBox}>
                  <Text style={styles.iconText}>
                    {CATEGORY_ICONS[item.category] || '📦'}
                  </Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardCategory}>{item.category}</Text>
                  <Text style={styles.cardDate}>Date: {item.date ? (() => {
                    const parts = item.date.split('-');
                    return parts.length === 3 && parts[0].length === 4
                      ? `${parts[2]}-${parts[1]}-${parts[0]}`
                      : item.date;
                  })() : ''}</Text>
                  {item.description ? (
                    <Text style={styles.cardDesc} numberOfLines={1}>
                      {item.description}
                    </Text>
                  ) : null}
                </View>
              </View>
              <View style={styles.cardRight}>
                <Text style={styles.cardAmount}>
                  ₱{parseFloat(item.amount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => navigation.navigate('EditExpense', { expense: item })}
                  >
                    <Text style={styles.editBtnText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => deleteExpense(item.id)}
                  >
                    <Text style={styles.deleteBtnText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 100 }} />
      </Animated.ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddExpense')}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+ Add Expense</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  loadingContainer: {
    flex: 1, justifyContent: 'center',
    alignItems: 'center', backgroundColor: '#F8F9FA',
  },
  loadingText: { color: '#2E8B57', marginTop: 12, fontSize: 14 },
  header: {
    backgroundColor: '#1B4332', paddingTop: 56,
    paddingBottom: 24, paddingHorizontal: 20,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  greeting: { color: '#95D5B2', fontSize: 13, marginBottom: 2 },
  headerTitle: { color: '#F8F9FA', fontSize: 24, fontWeight: 'bold' },
  headerBadge: {
    backgroundColor: '#2E8B57', borderRadius: 12,
    padding: 10, alignItems: 'center', minWidth: 56,
  },
  totalCard: { margin: 16, borderRadius: 20, overflow: 'hidden' },
  totalCardInner: {
    backgroundColor: '#2E8B57', padding: 24,
    borderRadius: 20, overflow: 'hidden',
  },
  
  totalLabel: { color: '#eef1ef', fontSize: 13, letterSpacing: 1 },
  totalAmount: {
    color: '#F8F9FA', fontSize: 38,
    fontWeight: 'bold', marginTop: 6, marginBottom: 16,
  },
  totalDivider: {
    height: 0.5, backgroundColor: '#95D5B2',
    opacity: 0.4, marginBottom: 16,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-around' },
  totalSubItem: { alignItems: 'center' },
  totalSubLabel: { color: '#95D5B2', fontSize: 11, marginBottom: 4 },
  totalSubAmount: { color: '#F8F9FA', fontSize: 16, fontWeight: '700' },
  totalSubDivider: { width: 0.5, backgroundColor: '#95D5B2', opacity: 0.4 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 16, marginBottom: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#212529' },
  sectionCount: { fontSize: 13, color: '#2E8B57', fontWeight: '600' },
  emptyContainer: { alignItems: 'center', padding: 40, marginTop: 20 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#212529', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 20 },
  card: {
    backgroundColor: '#fff', marginHorizontal: 16,
    marginBottom: 10, borderRadius: 16, padding: 14,
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconBox: {
    width: 46, height: 46, borderRadius: 14,
    backgroundColor: '#F0FDF4', justifyContent: 'center',
    alignItems: 'center', marginRight: 12,
  },
  iconText: { fontSize: 22 },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#212529', marginBottom: 2 },
  cardCategory: { fontSize: 11, color: '#2E8B57', fontWeight: '600', marginBottom: 2 },
  cardDate: { fontSize: 13, color: '#9CA3AF' },
  cardDesc: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  cardRight: { alignItems: 'flex-end', marginLeft: 8 },
  cardAmount: { fontSize: 15, fontWeight: '800', color: '#1B4332', marginBottom: 8 },
  cardActions: { flexDirection: 'row', gap: 6 },
  editBtn: { backgroundColor: '#F0FDF4', padding: 6, borderRadius: 8 },
  editBtnText: { fontSize: 14 },
  deleteBtn: { backgroundColor: '#FEF2F2', padding: 6, borderRadius: 8 },
  deleteBtnText: { fontSize: 14 },
  fab: {
    position: 'absolute', bottom: 24,
    alignSelf: 'center', backgroundColor: '#2e368b',
    paddingVertical: 14, paddingHorizontal: 32,
    borderRadius: 30,
    shadowColor: '#2E8B57', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  fabText: { color: '#F8F9FA', fontSize: 15, fontWeight: '700', letterSpacing: 0.5 },

   logoutBtn: {
  backgroundColor: '#2E8B57',
  paddingVertical: 8,
  paddingHorizontal: 16,
  borderRadius: 20,
  borderWidth: 1,
  borderColor: '#95D5B2',
},
logoutText: {
  color: '#F8F9FA',
  fontSize: 13,
  fontWeight: '600',
},
});
