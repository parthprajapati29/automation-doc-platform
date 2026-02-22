/**
 * Create or edit a single note (markdown content).
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function NoteEditScreen({ route, navigation }) {
  const { note } = route.params || {};
  const isNew = !note?._id;
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [category, setCategory] = useState(note?.category || 'General');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { isDark } = useTheme();

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content || '');
      setCategory(note.category || 'General');
    }
  }, [note?._id]);

  const bg = isDark ? '#0f172a' : '#f8fafc';
  const card = isDark ? '#1e293b' : '#ffffff';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';
  const inputBg = isDark ? '#334155' : '#f1f5f9';

  const save = async () => {
    setSaving(true);
    try {
      if (isNew) {
        await api.post('/notes', { title: title || 'Untitled', content, category });
        Alert.alert('Saved', 'Note created.');
      } else {
        await api.put(`/notes/${note._id}`, { title: title || 'Untitled', content, category });
        Alert.alert('Saved', 'Note updated.');
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || e.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const remove = () => {
    Alert.alert('Delete note', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await api.delete(`/notes/${note._id}`);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Error', e.response?.data?.message || 'Failed to delete');
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: bg }]} keyboardShouldPersistTaps="handled">
      <View style={[styles.card, { backgroundColor: card }]}>
        <Text style={[styles.label, { color: muted }]}>Title</Text>
        <TextInput
          style={[styles.input, { backgroundColor: inputBg, color: text }]}
          placeholder="Title"
          placeholderTextColor={muted}
          value={title}
          onChangeText={setTitle}
          editable={!saving}
        />
        <Text style={[styles.label, { color: muted }]}>Category</Text>
        <TextInput
          style={[styles.input, { backgroundColor: inputBg, color: text }]}
          placeholder="General"
          placeholderTextColor={muted}
          value={category}
          onChangeText={setCategory}
          editable={!saving}
        />
        <Text style={[styles.label, { color: muted }]}>Content (Markdown)</Text>
        <TextInput
          style={[styles.textArea, { backgroundColor: inputBg, color: text }]}
          placeholder="Write your note in Markdown..."
          placeholderTextColor={muted}
          value={content}
          onChangeText={setContent}
          multiline
          numberOfLines={10}
          editable={!saving}
        />
        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={save}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{isNew ? 'Create' : 'Save'}</Text>
          )}
        </TouchableOpacity>
        {!isNew && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={remove}
            disabled={deleting}
          >
            <Text style={styles.deleteText}>{deleting ? 'Deleting...' : 'Delete note'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { margin: 16, padding: 16, borderRadius: 12 },
  label: { fontSize: 12, marginBottom: 6 },
  input: { borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 16 },
  textArea: {
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 160,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  deleteBtn: { marginTop: 12, padding: 14, alignItems: 'center' },
  deleteText: { color: '#dc2626', fontSize: 16 },
});
