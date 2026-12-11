import React, {useMemo, useState} from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useAppTheme} from '../../theme/ThemeContext';
import {BrandColors} from '../../theme/colors';
import {useAppState} from '../../hooks/AppStateContext';
import {RootStackParamList} from '../../navigation/types';
import {Exercise, FitnessLevel, MuscleGroup} from '../../models/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const MUSCLE_FILTERS: {key: 'all' | MuscleGroup; label: string}[] = [
  {key: 'all', label: 'Tüm Kaslar'},
  {key: 'upper_abs', label: 'Üst Karın'},
  {key: 'lower_abs', label: 'Alt Karın'},
  {key: 'obliques', label: 'Oblik'},
  {key: 'deep_core', label: 'Derin Core'},
  {key: 'full_core', label: 'Tüm Core'},
  {key: 'mobility_recovery', label: 'Toparlanma'},
];

const DIFFICULTY_FILTERS: {key: 'all' | FitnessLevel; label: string}[] = [
  {key: 'all', label: 'Tüm Seviyeler'},
  {key: 'beginner', label: 'Başlangıç'},
  {key: 'intermediate', label: 'Orta'},
  {key: 'advanced', label: 'İleri'},
];

const DURATION_FILTERS: {key: 'all' | 'short' | 'medium' | 'long'; label: string}[] = [
  {key: 'all', label: 'Tüm Süreler'},
  {key: 'short', label: '≤ 30 sn'},
  {key: 'medium', label: '31-40 sn'},
  {key: 'long', label: '> 40 sn'},
];

const EQUIPMENT_FILTERS: {key: 'all' | 'none' | 'mat'; label: string}[] = [
  {key: 'all', label: 'Tümü'},
  {key: 'none', label: 'Ekipmansız'},
  {key: 'mat', label: 'Mat'},
];

export const ExerciseLibraryScreen: React.FC = () => {
  const {theme} = useAppTheme();
  const navigation = useNavigation<Nav>();
  const {exercises} = useAppState();

  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<'all' | MuscleGroup>('all');
  const [difficulty, setDifficulty] = useState<'all' | FitnessLevel>('all');
  const [durationFilter, setDurationFilter] = useState<'all' | 'short' | 'medium' | 'long'>('all');
  const [equipment, setEquipment] = useState<'all' | 'none' | 'mat'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter(ex => {
      if (q && !ex.name.toLowerCase().includes(q) && !ex.englishName.toLowerCase().includes(q)) {
        return false;
      }
      if (muscle !== 'all' && ex.muscleGroup !== muscle) {
        return false;
      }
      if (difficulty !== 'all' && ex.difficulty !== difficulty) {
        return false;
      }
      if (equipment !== 'all' && ex.equipmentRequired !== equipment) {
        return false;
      }
      if (durationFilter === 'short' && ex.defaultDurationSec > 30) {
        return false;
      }
      if (
        durationFilter === 'medium' &&
        (ex.defaultDurationSec <= 30 || ex.defaultDurationSec > 40)
      ) {
        return false;
      }
      if (durationFilter === 'long' && ex.defaultDurationSec <= 40) {
        return false;
      }
      return true;
    });
  }, [exercises, query, muscle, difficulty, durationFilter, equipment]);

  const diffLabel = (d: FitnessLevel) =>
    d === 'beginner' ? 'Başlangıç' : d === 'intermediate' ? 'Orta' : 'İleri';

  const renderExercise = ({item}: {item: Exercise}) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('ExerciseDetail', {exerciseId: item.id})}
      style={[
        styles.card,
        {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
      ]}>
      <View style={styles.cardTop}>
        <Text style={[styles.exName, {color: theme.colors.text}]}>{item.name}</Text>
        <View style={[styles.diffPill, {backgroundColor: theme.colors.cardElevated}]}>
          <Text style={[styles.diffText, {color: theme.colors.text}]}>
            {diffLabel(item.difficulty)}
          </Text>
        </View>
      </View>
      <Text style={[styles.exDesc, {color: theme.colors.textSecondary}]} numberOfLines={2}>
        {item.description}
      </Text>
      <View style={styles.metaRow}>
        <Text style={[styles.metaItem, {color: theme.colors.primary}]}>
          {item.muscleGroupLabel}
        </Text>
        <Text style={[styles.metaItem, {color: theme.colors.textSecondary}]}>
          {item.mode === 'timed'
            ? `${item.defaultDurationSec} sn`
            : `${item.defaultReps} tekrar`}{' '}
          • {item.equipmentRequired === 'none' ? 'Ekipmansız' : 'Mat'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: theme.colors.background}]}>
      <View style={styles.header}>
        <Text style={[styles.heading, {color: theme.colors.text}]}>
          Egzersiz Kütüphanesi
        </Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Hareket ara (ör. Plank, Crunch)..."
          placeholderTextColor={theme.colors.textMuted}
          style={[
            styles.searchInput,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            },
          ]}
        />
      </View>

      <View style={styles.filtersWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {MUSCLE_FILTERS.map(f => {
            const active = muscle === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                onPress={() => setMuscle(f.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? BrandColors.primary : theme.colors.card,
                    borderColor: active ? BrandColors.primary : theme.colors.border,
                  },
                ]}>
                <Text style={[styles.chipText, {color: active ? BrandColors.energy : theme.colors.text}]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {DIFFICULTY_FILTERS.map(f => {
            const active = difficulty === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                onPress={() => setDifficulty(f.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? BrandColors.primary : theme.colors.card,
                    borderColor: active ? BrandColors.primary : theme.colors.border,
                  },
                ]}>
                <Text style={[styles.chipText, {color: active ? BrandColors.energy : theme.colors.text}]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
          {DURATION_FILTERS.slice(1).map(f => {
            const active = durationFilter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                onPress={() => setDurationFilter(active ? 'all' : f.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? BrandColors.primary : theme.colors.card,
                    borderColor: active ? BrandColors.primary : theme.colors.border,
                  },
                ]}>
                <Text style={[styles.chipText, {color: active ? BrandColors.energy : theme.colors.text}]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
          {EQUIPMENT_FILTERS.slice(1).map(f => {
            const active = equipment === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                onPress={() => setEquipment(active ? 'all' : f.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? BrandColors.primary : theme.colors.card,
                    borderColor: active ? BrandColors.primary : theme.colors.border,
                  },
                ]}>
                <Text style={[styles.chipText, {color: active ? BrandColors.energy : theme.colors.text}]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderExercise}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={[styles.empty, {color: theme.colors.textSecondary}]}>
            Seçili filtrelere uygun egzersiz bulunamadı.
          </Text>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1},
  header: {padding: 16, paddingBottom: 8, gap: 10},
  heading: {fontSize: 22, fontWeight: '800'},
  searchInput: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  filtersWrap: {gap: 8, marginBottom: 6},
  chipRow: {paddingHorizontal: 16, gap: 8},
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipText: {fontSize: 12, fontWeight: '700'},
  listContent: {padding: 16, gap: 12, paddingBottom: 28},
  card: {borderRadius: 16, borderWidth: 1, padding: 14, gap: 6},
  cardTop: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  exName: {fontSize: 16, fontWeight: '800'},
  diffPill: {paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8},
  diffText: {fontSize: 11, fontWeight: '700'},
  exDesc: {fontSize: 13, lineHeight: 19},
  metaRow: {flexDirection: 'row', justifyContent: 'space-between', marginTop: 4},
  metaItem: {fontSize: 12, fontWeight: '700'},
  empty: {textAlign: 'center', marginTop: 32, fontSize: 14},
});
