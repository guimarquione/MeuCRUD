import { Feather } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

// ---------- Tipos ----------
type Contact = {
  id: string;
  name: string;
  phone: string;
  email: string;
};

type FormErrors = {
  name?: string;
  phone?: string;
  email?: string;
};

// ---------- Dados iniciais ----------
const SEED_CONTACTS: Contact[] = [
  { id: '1', name: 'Fulano de Tals', phone: '(24) 99811-2233', email: 'fulano.de.tal@email.com' },
  { id: '2', name: 'Ciclano da Silva', phone: '(24) 98822-4455', email: 'ciclano.da.silva@email.com' },
  { id: '3', name: 'Beltrano da Costa', phone: '(24) 99733-6677', email: 'beltrano.da.costa@email.com' },
  { id: '4', name: 'Mick Jagger', phone: '(24) 98744-8899', email: 'mick.jagger@email.com' },
];

const COLORS = {
  bg: '#0F1117',
  card: '#1A1D27',
  cardBorder: '#262A38',
  textPrimary: '#F5F4F8',
  textSecondary: '#8B8DA3',
  accent: '#5B5FEF',
  accentSoft: 'rgba(91,95,239,0.14)',
  danger: '#F0555B',
  dangerSoft: 'rgba(240,85,91,0.12)',
  white: '#FFFFFF',
};

const AVATAR_COLORS = ['#5B5FEF', '#33D6A6', '#F0555B', '#F5A623', '#EC6FBB', '#3FA9F5'];

function colorForName(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function initials(name: string) {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ---------- Tela ----------
export default function HomeScreen() {
  const [contacts, setContacts] = useState<Contact[]>(SEED_CONTACTS);
  const [query, setQuery] = useState('');

  const [formVisible, setFormVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [errors, setErrors] = useState<FormErrors>({});

  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return contacts
      .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [contacts, query]);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 1800);
  }

  // CREATE
  function openNewForm() {
    setForm({ name: '', phone: '', email: '' });
    setErrors({});
    setEditingId(null);
    setFormVisible(true);
  }

  // UPDATE (abre preenchido)
  function openEditForm(contact: Contact) {
    setForm({ name: contact.name, phone: contact.phone, email: contact.email });
    setErrors({});
    setEditingId(contact.id);
    setFormVisible(true);
  }

  function closeForm() {
    setFormVisible(false);
  }

  // DELETE
  function handleDelete(id: string) {
    const contact = contacts.find((c) => c.id === id);
    setContacts((prev) => prev.filter((c) => c.id !== id));
    if (contact) showToast(`${contact.name.split(' ')[0]} foi removido`);
  }

  function validate() {
    const nextErrors: FormErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Informe um nome';
    if (!form.phone.trim()) nextErrors.phone = 'Informe um telefone';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'E-mail inválido';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  // CREATE / UPDATE (salvar)
  function handleSave() {
    if (!validate()) return;

    if (editingId) {
      setContacts((prev) => prev.map((c) => (c.id === editingId ? { ...c, ...form } : c)));
      showToast('Contato atualizado');
    } else {
      const newContact: Contact = { id: String(Date.now()), ...form };
      setContacts((prev) => [...prev, newContact]);
      showToast('Contato adicionado');
    }
    setFormVisible(false);
  }

  return (
    <ThemedView style={styles.container}>
      {/* ---- Cabeçalho + busca ---- */}
      <View style={styles.header}>
        <ThemedText type="title">Meu primeiro CRUD</ThemedText>
            <ThemedText type="subtitle">Desenvolvido por Guilherme Marquione</ThemedText>
        <ThemedText style={styles.subtitle}>
          {contacts.length} {contacts.length === 1 ? 'contato salvo' : 'contatos salvos'}
        </ThemedText>

        <View style={styles.searchRow}>
          <Feather name="search" size={16} color={COLORS.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar contato"
            placeholderTextColor={COLORS.textSecondary}
            style={styles.searchInput}
          />
        </View>
      </View>

      {/* ---- READ ---- */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={[styles.avatar, { backgroundColor: colorForName(item.name) }]}>
              <ThemedText style={styles.avatarText}>{initials(item.name)}</ThemedText>
            </View>

            <View style={styles.info}>
              <ThemedText style={styles.name} numberOfLines={1}>
                {item.name}
              </ThemedText>
              <ThemedText style={styles.phone} numberOfLines={1}>
                {item.phone}
              </ThemedText>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.iconButton, { backgroundColor: COLORS.accentSoft }]}
                onPress={() => openEditForm(item)}>
                <Feather name="edit-2" size={14} color={COLORS.accent} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.iconButton, { backgroundColor: COLORS.dangerSoft }]}
                onPress={() => handleDelete(item.id)}>
                <Feather name="trash-2" size={14} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyTitle}>Nenhum contato encontrado</ThemedText>
            <ThemedText style={styles.emptySubtitle}>
              Tente outro termo ou adicione um novo contato.
            </ThemedText>
          </View>
        }
      />

      {/* ---- CREATE (botão flutuante) ---- */}
      <TouchableOpacity style={styles.fab} onPress={openNewForm} activeOpacity={0.85}>
        <Feather name="plus" size={24} color={COLORS.white} />
      </TouchableOpacity>

      {/* ---- Formulário CREATE/UPDATE em modal ---- */}
      <Modal visible={formVisible} animationType="slide" transparent onRequestClose={closeForm}>
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView
            style={styles.sheet}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <ThemedText style={styles.sheetTitle}>
                {editingId ? 'Editar contato' : 'Novo contato'}
              </ThemedText>
              <TouchableOpacity style={styles.closeButton} onPress={closeForm}>
                <Feather name="x" size={18} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
              <FormField
                label="Nome"
                icon="user"
                value={form.name}
                error={errors.name}
                placeholder="Nome completo"
                onChangeText={(v) => setForm((f) => ({ ...f, name: v }))}
              />
              <FormField
                label="Telefone"
                icon="phone"
                value={form.phone}
                error={errors.phone}
                placeholder="(00) 00000-0000"
                keyboardType="phone-pad"
                onChangeText={(v) => setForm((f) => ({ ...f, phone: v }))}
              />
              <FormField
                label="E-mail"
                icon="mail"
                value={form.email}
                error={errors.email}
                placeholder="nome@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={(v) => setForm((f) => ({ ...f, email: v }))}
              />
            </ScrollView>

            <View style={styles.sheetFooter}>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.9}>
                <ThemedText style={styles.saveButtonText}>
                  {editingId ? 'Salvar alterações' : 'Adicionar contato'}
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={closeForm}>
                <ThemedText style={styles.cancelButtonText}>Cancelar</ThemedText>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* ---- Toast ---- */}
      {toast && (
        <View style={styles.toast}>
          <ThemedText style={styles.toastText}>{toast}</ThemedText>
        </View>
      )}
    </ThemedView>
  );
}

// ---------- Campo de formulário reutilizável ----------
type FormFieldProps = {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  value: string;
  error?: string;
  placeholder: string;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  autoCapitalize?: 'none' | 'sentences';
  onChangeText: (v: string) => void;
};

function FormField({
  label,
  icon,
  value,
  error,
  placeholder,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  onChangeText,
}: FormFieldProps) {
  return (
    <View style={styles.fieldWrapper}>
      <ThemedText style={styles.fieldLabel}>{label}</ThemedText>
      <View style={[styles.fieldRow, error ? { borderColor: COLORS.danger } : null]}>
        <Feather name={icon} size={15} color={COLORS.textSecondary} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textSecondary}
          style={styles.fieldInput}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
        />
      </View>
      {error ? <ThemedText style={styles.fieldError}>{error}</ThemedText> : null}
    </View>
  );
}

// ---------- Estilos ----------
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 14, gap: 4 },
  subtitle: { color: COLORS.textSecondary, fontSize: 13 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, color: COLORS.textPrimary, fontSize: 14, padding: 0 },
  listContent: { paddingHorizontal: 22, paddingBottom: 110, flexGrow: 1 },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  avatar: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  info: { flex: 1 },
  name: { color: COLORS.textPrimary, fontSize: 14.5, fontWeight: '600' },
  phone: { color: COLORS.textSecondary, fontSize: 12, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 6 },
  iconButton: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },

  emptyState: { alignItems: 'center', marginTop: 64, gap: 4 },
  emptyTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '600' },
  emptySubtitle: { color: COLORS.textSecondary, fontSize: 12.5, textAlign: 'center' },

  fab: {
    position: 'absolute',
    right: 22,
    bottom: 26,
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: COLORS.accent,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
  },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(5,6,10,0.6)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    paddingTop: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  sheetHandle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 999, backgroundColor: COLORS.cardBorder, marginBottom: 8 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingBottom: 6 },
  sheetTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '700' },
  closeButton: { width: 30, height: 30, borderRadius: 10, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.cardBorder, alignItems: 'center', justifyContent: 'center' },

  form: { paddingHorizontal: 22, paddingTop: 10, gap: 16 },
  fieldWrapper: { gap: 6 },
  fieldLabel: { color: COLORS.textSecondary, fontSize: 12.5, fontWeight: '500' },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  fieldInput: { flex: 1, color: COLORS.textPrimary, fontSize: 14, padding: 0 },
  fieldError: { color: COLORS.danger, fontSize: 11.5 },

  sheetFooter: { paddingHorizontal: 22, paddingTop: 10, paddingBottom: 28, gap: 10 },
  saveButton: { backgroundColor: COLORS.accent, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  saveButtonText: { color: COLORS.white, fontSize: 14, fontWeight: '600' },
  cancelButton: { paddingVertical: 10, alignItems: 'center' },
  cancelButtonText: { color: COLORS.textSecondary, fontSize: 14 },

  toast: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  toastText: { color: COLORS.textPrimary, fontSize: 13 },
});