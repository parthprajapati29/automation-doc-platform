/**
 * Documentation screen - list notes by category, search, add new.
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function DocsScreen({ navigation }) {
  const [notes, setNotes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { isDark } = useTheme();

  const fetchNotes = useCallback(async () => {
    try {
      const params = {};
      if (category) params.category = category;
      if (search.trim()) params.q = search.trim();
      const qs = new URLSearchParams(params).toString();
      const { data } = await api.get(`/notes?${qs}`);
      setNotes(data);
    } catch (e) {
      setNotes([]);
    }
  }, [category, search]);

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await api.get('/notes/categories');
      setCategories(data || []);
    } catch (e) {
      setCategories([]);
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchNotes(), fetchCategories()]);
    setLoading(false);
  }, [fetchNotes, fetchCategories]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNotes();
    await fetchCategories();
    setRefreshing(false);
  };

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const t = setTimeout(() => fetchNotes(), 300);
    return () => clearTimeout(t);
  }, [category, search, fetchNotes]);

  const bg = isDark ? '#0f172a' : '#f8fafc';
  const card = isDark ? '#1e293b' : '#ffffff';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';
  const inputBg = isDark ? '#334155' : '#f1f5f9';

  const openNote = (note) => {
    navigation.navigate('NoteEdit', { note });
  };

  const addNew = () => {
    navigation.navigate('NoteEdit', { note: null });
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: bg }]}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <View style={styles.toolbar}>
        <TextInput
          style={[styles.search, { backgroundColor: inputBg, color: text }]}
          placeholder="Search notes..."
          placeholderTextColor={muted}
          value={search}
          onChangeText={setSearch}
        />
        <TouchableOpacity style={styles.addBtn} onPress={addNew}>
          <Text style={styles.addBtnText}>+ New</Text>
        </TouchableOpacity>
      </View>
      {categories.length > 0 && (
        <View style={styles.categories}>
          <TouchableOpacity
            style={[styles.chip, category === '' && styles.chipActive]}
            onPress={() => setCategory('')}
          >
            <Text style={[styles.chipText, category === '' && styles.chipTextActive]}>All</Text>
          </TouchableOpacity>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, category === cat && styles.chipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <FlatList
        data={notes}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3b82f6" />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyText, { color: muted }]}>No notes yet. Tap + New to add.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.noteCard, { backgroundColor: card }]}
            onPress={() => openNote(item)}
            activeOpacity={0.7}
          >
            <Text style={[styles.noteTitle, { color: text }]} numberOfLines={1}>
              {item.title || 'Untitled'}
            </Text>
            <Text style={[styles.noteMeta, { color: muted }]}>{item.category}</Text>
            {item.content ? (
              <Text style={[styles.notePreview, { color: muted }]} numberOfLines={2}>
                {item.content}
              </Text>
            ) : null}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, padding: 16 },
  toolbar: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  search: {
    flex: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  addBtn: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  addBtnText: { color: '#fff', fontWeight: '600' },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#334155',
  },
  chipActive: { backgroundColor: '#3b82f6' },
  chipText: { color: '#94a3b8', fontSize: 14 },
  chipTextActive: { color: '#fff' },
  noteCard: {
    borderRadius: 10,
    padding: 16,
    marginBottom: 10,
  },
  noteTitle: { fontSize: 17, fontWeight: '600', marginBottom: 4 },
  noteMeta: { fontSize: 12, marginBottom: 4 },
  notePreview: { fontSize: 14 },
  empty: { padding: 24, alignItems: 'center' },
  emptyText: { fontSize: 16 },
});
