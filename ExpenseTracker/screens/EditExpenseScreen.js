import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ScrollView
} from 'react-native';
import api from '../api';

const CATEGORIES = [
  { name: 'Food', icon: '🍔' },
  { name: 'Transport', icon: '🚗' },
  { name: 'Bills', icon: '💡' },
  { name: 'Shopping', icon: '🛍️' },
  { name: 'Health', icon: '💊' },
  { name: 'Others', icon: '📦' },
];

export default function EditExpenseScreen({ route, navigation }) {
  const { expense } = route.params;

  const [title, setTitle] = useState(expense.title);
  const [amount, setAmount] = useState(
    expense.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  );
  const [category, setCategory] = useState(expense.category);
  const [date, setDate] = useState(() => {
  if (expense.date && expense.date.includes('-')) {
    const parts = expense.date.split('-');
    if (parts[0].length === 4) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
  }
  return expense.date;
});
  const [description, setDescription] = useState(expense.description || '');
  const [loading, setLoading] = useState(false);

  const formatAmount = (value) => {
    let cleaned = value.replace(/[^0-9.]/g, '');// Removes that is not a number including dots and dash
    const parts = cleaned.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); // Regular expression which is a pattern every 3 digits from the right replaces that position with a comma
    return parts.join('.');
  };

  const handleAmountChange = (value) => {
    const formatted = formatAmount(value);
    setAmount(formatted);
  };

  const handleUpdate = async () => {
    if (!title || !amount || !date) {
      Alert.alert('Missing Fields', 'Please fill in Title, Amount, and Date.');
      return;
    }
    setLoading(true);
    try {
      const parts = date.split('-');
      const formattedDate = parts.length === 3
        ? `${parts[2]}-${parts[1]}-${parts[0]}`
        : date;

      await api.put(`/expenses/${expense.id}`, {
        title: title,
        amount: parseFloat(amount.replace(/,/g, '')),
        category: category,
        date: formattedDate,
        description: description,
      });
      Alert.alert('Updated! ✅', 'Expense updated successfully!');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Connection Error', 'Could not update. Make sure Laravel is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/expenses/${expense.id}`);
            Alert.alert('Deleted', 'Expense deleted successfully.');
            navigation.goBack();
          } catch (error) {
            Alert.alert('Error', 'Could not delete expense.');
          }
        }
      }
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.amountCard}>
        <Text style={styles.amountLabel}>Amount (₱)</Text>
        <TextInput
          style={styles.amountInput}
          value={amount}
          onChangeText={handleAmountChange}
          keyboardType="decimal-pad"
          placeholderTextColor="#95D5B2"
        />
      </View>

      <View style={styles.formCard}>
        <Text style={styles.label}>Expense Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholderTextColor="#9CA3AF"
        />

        <Text style={styles.label}>Category</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.name}
              style={[styles.catBtn, category === cat.name && styles.catBtnActive]}
              onPress={() => setCategory(cat.name)}
            >
              <Text style={styles.catIcon}>{cat.icon}</Text>
              <Text style={[styles.catText, category === cat.name && styles.catTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Date</Text>
        <TextInput
          style={styles.input}
          placeholder="DD-MM-YYYY (e.g. 22-05-2026)"
          placeholderTextColor="#9CA3AF"
          value={date}
          onChangeText={(value) => {
            let cleaned = value.replace(/[^0-9]/g, '');
            if (cleaned.length >= 3 && cleaned.length <= 4) {
              cleaned = cleaned.slice(0, 2) + '-' + cleaned.slice(2);
            } else if (cleaned.length >= 5) {
              cleaned = cleaned.slice(0, 2) + '-' + cleaned.slice(2, 4) + '-' + cleaned.slice(4, 8);
            }
            setDate(cleaned);
          }}
          keyboardType="numeric"
          maxLength={10}
        />

        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <TouchableOpacity
        style={[styles.submitBtn, loading && { opacity: 0.6 }]}
        onPress={handleUpdate}
        disabled={loading}
      >
        <Text style={styles.submitText}>
          {loading ? 'Updating...' : ' Save Changes'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}> Delete Expense</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  amountCard: {
    backgroundColor: '#1B4332', padding: 30, alignItems: 'center',
  },
  amountLabel: { color: '#95D5B2', fontSize: 13, letterSpacing: 1, marginBottom: 8 },
  amountInput: {
    color: '#F8F9FA', fontSize: 42, fontWeight: 'bold',
    textAlign: 'center', minWidth: 150,
  },
  formCard: {
    backgroundColor: '#fff', margin: 16, borderRadius: 20, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  label: {
    fontSize: 13, fontWeight: '600', color: '#1B4332',
    marginBottom: 8, marginTop: 16,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#F8F9FA', borderRadius: 12, padding: 14,
    fontSize: 15, borderWidth: 1, borderColor: '#E5E7EB', color: '#212529',
  },
  textArea: { height: 90, textAlignVertical: 'top' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingVertical: 8, paddingHorizontal: 12,
    borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB',
    backgroundColor: '#F8F9FA',
  },
  catBtnActive: { backgroundColor: '#1B4332', borderColor: '#1B4332' },
  catIcon: { fontSize: 14 },
  catText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  catTextActive: { color: '#fff', fontWeight: '700' },
  submitBtn: {
    backgroundColor: '#2E8B57', marginHorizontal: 16,
    padding: 16, borderRadius: 16, alignItems: 'center',
    shadowColor: '#2E8B57', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  submitText: { color: '#F8F9FA', fontSize: 16, fontWeight: '700' },
  deleteBtn: {
    backgroundColor: '#FEF2F2', marginHorizontal: 16,
    marginTop: 12, padding: 16, borderRadius: 16,
    alignItems: 'center', borderWidth: 1, borderColor: '#FECACA',
  },
  deleteBtnText: { color: '#EF4444', fontSize: 15, fontWeight: '600' },
});