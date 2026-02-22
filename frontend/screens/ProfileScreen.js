/**
 * Profile screen - user info, theme toggle, logout.
 */
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const bg = isDark ? '#0f172a' : '#f8fafc';
  const card = isDark ? '#1e293b' : '#ffffff';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={[styles.card, { backgroundColor: card }]}>
        <Text style={[styles.label, { color: muted }]}>Email</Text>
        <Text style={[styles.value, { color: text }]}>{user?.email}</Text>
        {user?.name ? (
          <>
            <Text style={[styles.label, { color: muted }]}>Name</Text>
            <Text style={[styles.value, { color: text }]}>{user.name}</Text>
          </>
        ) : null}
      </View>
      <TouchableOpacity style={[styles.button, { backgroundColor: card }]} onPress={toggleTheme}>
        <Text style={[styles.buttonText, { color: text }]}>
          {isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  card: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
  },
  buttonText: { fontSize: 16 },
  logoutButton: {
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    backgroundColor: '#dc2626',
    marginTop: 8,
  },
  logoutText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
