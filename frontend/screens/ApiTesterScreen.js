/**
 * API Tester - URL, method, headers, body; execute via backend; show response and history.
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import api from '../services/api';
import { useTheme } from '../context/ThemeContext';

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

function buildCurl(url, method, headers, body) {
  if (!url || !url.trim()) return 'curl <enter URL>';
  const parts = ['curl -X ' + method, "'" + url.trim() + "'"];
  Object.entries(headers).forEach(([k, v]) => {
    parts.push("-H '" + k + ': ' + String(v).replace(/'/g, "'\\''") + "'");
  });
  if (body && body.trim() && ['POST', 'PUT', 'PATCH'].includes(method)) {
    const escaped = body.trim().replace(/'/g, "'\\''");
    parts.push("-d '" + escaped + "'");
  }
  return parts.join(' \\\n  ');
}

export default function ApiTesterScreen() {
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/posts/1');
  const [method, setMethod] = useState('GET');
  const [headersText, setHeadersText] = useState('Content-Type: application/json');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const { isDark } = useTheme();

  const parseHeaders = (text) => {
    const obj = {};
    (text || '')
      .split('\n')
      .filter(Boolean)
      .forEach((line) => {
        const idx = line.indexOf(':');
        if (idx > 0) {
          const k = line.slice(0, idx).trim();
          const v = line.slice(idx + 1).trim();
          if (k) obj[k] = v;
        }
      });
    return obj;
  };

  const fetchHistory = useCallback(async () => {
    try {
      const { data } = await api.get('/requests?limit=20');
      setHistory(data || []);
    } catch (e) {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const execute = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const headers = parseHeaders(headersText);
      const { data } = await api.post('/execute', {
        url: url.trim(),
        method,
        headers: Object.keys(headers).length ? headers : undefined,
        body: body.trim() || undefined,
        saveHistory: true,
      });
      setResult(data);
      await fetchHistory();
    } catch (e) {
      setResult({
        statusCode: 0,
        responseTimeMs: 0,
        data: { error: e.response?.data?.message || e.message || 'Request failed' },
        preview: '',
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteHistoryItem = async (id) => {
    try {
      await api.delete(`/requests/${id}`);
      await fetchHistory();
    } catch (e) {}
  };

  const bg = isDark ? '#0f172a' : '#f8fafc';
  const card = isDark ? '#1e293b' : '#ffffff';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';
  const inputBg = isDark ? '#334155' : '#f1f5f9';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: bg }]}
      refreshControl={
        <RefreshControl refreshing={historyLoading} onRefresh={fetchHistory} tintColor="#3b82f6" />
      }
    >
      <View style={[styles.card, { backgroundColor: card }]}>
        <Text style={[styles.label, { color: muted }]}>URL</Text>
        <TextInput
          style={[styles.input, { backgroundColor: inputBg, color: text }]}
          placeholder="https://api.example.com/..."
          placeholderTextColor={muted}
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
        />
        <Text style={[styles.label, { color: muted }]}>Method</Text>
        <View style={styles.methodRow}>
          {METHODS.map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.methodBtn, method === m && styles.methodBtnActive]}
              onPress={() => setMethod(m)}
            >
              <Text style={[styles.methodText, method === m && styles.methodTextActive]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={[styles.label, { color: muted }]}>Headers (one per line: Key: value)</Text>
        <TextInput
          style={[styles.textArea, { backgroundColor: inputBg, color: text }]}
          placeholder="Content-Type: application/json"
          placeholderTextColor={muted}
          value={headersText}
          onChangeText={setHeadersText}
          multiline
          numberOfLines={3}
        />
        {['POST', 'PUT', 'PATCH'].includes(method) && (
          <>
            <Text style={[styles.label, { color: muted }]}>Body (JSON or text)</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: inputBg, color: text }]}
              placeholder='{"key": "value"}'
              placeholderTextColor={muted}
              value={body}
              onChangeText={setBody}
              multiline
              numberOfLines={4}
            />
          </>
        )}
        {/* Equivalent curl command */}
        <Text style={[styles.label, { color: muted }]}>Equivalent curl</Text>
        <View style={[styles.curlWrap, { backgroundColor: isDark ? '#0f172a' : '#1e293b' }]}>
          <Text style={styles.curlText} selectable>
            {buildCurl(url, method, parseHeaders(headersText), body)}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.runBtn, loading && styles.buttonDisabled]}
          onPress={execute}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.runBtnText}>Execute</Text>
          )}
        </TouchableOpacity>
      </View>

      {result && (
        <View style={[styles.card, { backgroundColor: card }]}>
          <Text style={[styles.sectionTitle, { color: text }]}>Response</Text>
          <View style={styles.resultMeta}>
            <Text style={[styles.metaText, { color: result.statusCode >= 400 ? '#dc2626' : '#22c55e' }]}>
              Status: {result.statusCode}
            </Text>
            <Text style={[styles.metaText, { color: muted }]}>{result.responseTimeMs} ms</Text>
          </View>
          <ScrollView horizontal style={styles.previewWrap}>
            <Text style={[styles.preview, { color: muted }]} selectable>
              {typeof result.data === 'object'
                ? JSON.stringify(result.data, null, 2)
                : String(result.data)}
            </Text>
          </ScrollView>
        </View>
      )}

      <View style={[styles.card, { backgroundColor: card }]}>
        <Text style={[styles.sectionTitle, { color: text }]}>History</Text>
        {history.length === 0 ? (
          <Text style={[styles.empty, { color: muted }]}>No requests yet.</Text>
        ) : (
          history.map((item) => (
            <View key={item._id} style={[styles.historyItem, { borderColor: isDark ? '#334155' : '#e2e8f0' }]}>
              <View style={styles.historyRow}>
                <Text style={[styles.historyMethod, { color: '#3b82f6' }]}>{item.method}</Text>
                <Text style={[styles.historyUrl, { color: text }]} numberOfLines={1}>
                  {item.url}
                </Text>
                <TouchableOpacity onPress={() => deleteHistoryItem(item._id)}>
                  <Text style={styles.deleteLink}>Delete</Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.historyMeta, { color: muted }]}>
                {item.statusCode} · {item.responseTimeMs} ms
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { margin: 16, padding: 16, borderRadius: 12 },
  label: { fontSize: 12, marginBottom: 6 },
  input: { borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 12 },
  textArea: {
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  methodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  methodBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#334155',
  },
  methodBtnActive: { backgroundColor: '#3b82f6' },
  methodText: { color: '#94a3b8', fontWeight: '600' },
  methodTextActive: { color: '#fff' },
  runBtn: {
    backgroundColor: '#22c55e',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.7 },
  runBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  resultMeta: { flexDirection: 'row', gap: 16, marginBottom: 8 },
  metaText: { fontSize: 14 },
  previewWrap: { maxHeight: 200 },
  preview: { fontSize: 12, fontFamily: Platform?.select({ ios: 'Menlo', android: 'monospace' }) || 'monospace' },
  curlWrap: { borderRadius: 8, padding: 12, marginBottom: 12 },
  curlText: { fontSize: 11, color: '#94a3b8', fontFamily: Platform?.select({ ios: 'Menlo', android: 'monospace' }) || 'monospace' },
  empty: { padding: 12 },
  historyItem: { borderBottomWidth: 1, paddingVertical: 10 },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  historyMethod: { fontWeight: '700', width: 50 },
  historyUrl: { flex: 1, fontSize: 14 },
  deleteLink: { color: '#dc2626', fontSize: 14 },
  historyMeta: { fontSize: 12, marginTop: 4 },
});
