import React, {useState} from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
} from 'react-native-google-mobile-ads';
import {useAppTheme} from '../../theme/ThemeContext';
import {BrandColors} from '../../theme/colors';
import {useAppState} from '../../hooks/AppStateContext';
import {FitnessLevel, NotificationSoundKey} from '../../models/types';
import {APP_IDENTITY, SAFETY_DISCLAIMER_TEXT} from '../../constants/phases';
import {backupService} from '../../services/backupService';
import {nativeBridge} from '../../services/nativeBridge';

const DAY_LABELS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

const SOUND_OPTIONS: {key: NotificationSoundKey; label: string}[] = [
  {key: 'default', label: 'Varsayılan'},
  {key: 'soft_chime', label: 'Yumuşak Çan'},
  {key: 'energetic', label: 'Enerjik'},
  {key: 'silent', label: 'Sessiz'},
];

export const SettingsScreen: React.FC = () => {
  const {theme, themeMode} = useAppTheme();
  const {
    userProfile,
    programSettings,
    notificationSettings,
    updateTheme,
    updateLevelAndDuration,
    updateNotifications,
    togglePauseProgram,
    restartProgram,
    deleteAllData,
    refreshAll,
  } = useAppState();

  const [restoreModalVisible, setRestoreModalVisible] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const [infoModal, setInfoModal] = useState<'privacy' | 'about' | null>(null);

  const hour = notificationSettings?.hour ?? 19;
  const minute = notificationSettings?.minute ?? 0;
  const daysMask = notificationSettings?.daysMask ?? 127;

  const adjustTime = (deltaMin: number) => {
    const total = (hour * 60 + minute + deltaMin + 1440) % 1440;
    updateNotifications({
      hour: Math.floor(total / 60),
      minute: total % 60,
    });
  };

  const toggleDayBit = (bitIndex: number) => {
    const nextMask = daysMask ^ (1 << bitIndex);
    updateNotifications({daysMask: nextMask === 0 ? 127 : nextMask});
  };

  const handleToggleNotifications = async (enabled: boolean) => {
    if (enabled) {
      const hasPerm = await nativeBridge.hasNotificationPermission();
      if (!hasPerm) {
        const granted = await nativeBridge.requestNotificationPermission();
        await updateNotifications({permissionAsked: true, enabled: granted});
        if (!granted) {
          Alert.alert(
            'Bildirim İzni Verilmedi',
            'Bildirim izni olmadan da uygulamayı tam olarak kullanabilirsin. İstersen cihaz ayarlarından daha sonra açabilirsin.',
          );
        }
        return;
      }
    }
    await updateNotifications({enabled});
  };

  const handleExport = async () => {
    try {
      const {filePath} = await backupService.exportToDevice();
      Alert.alert(
        'Yedek Kaydedildi',
        `Tüm verilerin yerel JSON dosyası olarak kaydedildi:\n${filePath}`,
      );
    } catch (err: unknown) {
      const payload = await backupService.createBackupPayload();
      const preview = JSON.stringify(payload);
      Alert.alert(
        'Yedek Hazır',
        `Dosya yazılamadı, ancak yedek JSON verin oluşturuldu (${preview.length} karakter).`,
      );
    }
  };

  const handleRestore = async () => {
    try {
      await backupService.restoreFromJson(restoreText);
      await refreshAll();
      setRestoreModalVisible(false);
      setRestoreText('');
      Alert.alert('Başarılı', 'Verilerin yedekten başarıyla geri yüklendi.');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Geri yükleme başarısız.';
      Alert.alert('Hata', msg);
    }
  };

  const handleAdPrivacyOptions = async () => {
    try {
      const consentInfo = await AdsConsent.requestInfoUpdate();
      if (
        consentInfo.privacyOptionsRequirementStatus !==
        AdsConsentPrivacyOptionsRequirementStatus.REQUIRED
      ) {
        Alert.alert(
          'Reklam Gizliliği',
          'Bölgen için ek reklam gizliliği seçenekleri şu anda gerekmiyor.',
        );
        return;
      }
      await AdsConsent.showPrivacyOptionsForm();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Gizlilik seçenekleri açılamadı.';
      Alert.alert('Reklam Gizliliği', message);
    }
  };

  const handleRestart = () => {
    Alert.alert(
      'Programı Yeniden Başlat',
      '100 günlük ilerlemen 1. güne sıfırlanacak. Emin misin?',
      [
        {text: 'Vazgeç', style: 'cancel'},
        {text: 'Yeniden Başlat', style: 'destructive', onPress: restartProgram},
      ],
    );
  };

  const handleDeleteAll = () => {
    Alert.alert(
      'Bütün Verileri Sil',
      'Tüm antrenman geçmişin, rozetlerin ve ayarların kalıcı olarak silinecek. Bu işlem geri alınamaz.',
      [
        {text: 'İptal', style: 'cancel'},
        {
          text: 'Evet, Sil',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Son Onay', 'Tüm yerel veriler silinsin mi?', [
              {text: 'Vazgeç', style: 'cancel'},
              {text: 'Kalıcı Olarak Sil', style: 'destructive', onPress: deleteAllData},
            ]);
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: theme.colors.background}]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.heading, {color: theme.colors.text}]}>Ayarlar</Text>

        {/* Theme */}
        <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.cardTitle, {color: theme.colors.text}]}>Koyu Tema</Text>
              <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>
                Antrenman modu her zaman koyu temada çalışır
              </Text>
            </View>
            <Switch
              value={themeMode === 'dark'}
              onValueChange={val => updateTheme(val ? 'dark' : 'light')}
              trackColor={{false: '#C5CDC4', true: BrandColors.primary}}
              thumbColor={themeMode === 'dark' ? BrandColors.energy : '#F4F4F4'}
            />
          </View>
        </View>

        {/* Notifications */}
        <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
          <View style={styles.rowBetween}>
            <View style={{flex: 1}}>
              <Text style={[styles.cardTitle, {color: theme.colors.text}]}>
                Günlük Hatırlatma
              </Text>
              <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>
                Cihaz içi çevrimdışı bildirim sistemi
              </Text>
            </View>
            <Switch
              value={notificationSettings?.enabled ?? false}
              onValueChange={handleToggleNotifications}
              trackColor={{false: '#C5CDC4', true: BrandColors.primary}}
              thumbColor={notificationSettings?.enabled ? BrandColors.energy : '#F4F4F4'}
            />
          </View>

          {notificationSettings?.enabled && (
            <>
              <View style={styles.timeRow}>
                <TouchableOpacity
                  onPress={() => adjustTime(-15)}
                  style={[styles.smallBtn, {borderColor: theme.colors.border}]}>
                  <Text style={{color: theme.colors.text, fontWeight: '700'}}>-15 dk</Text>
                </TouchableOpacity>
                <Text style={[styles.timeVal, {color: theme.colors.text}]}>
                  {String(hour).padStart(2, '0')}:{String(minute).padStart(2, '0')}
                </Text>
                <TouchableOpacity
                  onPress={() => adjustTime(15)}
                  style={[styles.smallBtn, {borderColor: theme.colors.border}]}>
                  <Text style={{color: theme.colors.text, fontWeight: '700'}}>+15 dk</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.subLabel, {color: theme.colors.textSecondary}]}>
                Hatırlatma Günleri
              </Text>
              <View style={styles.daysRow}>
                {DAY_LABELS.map((lbl, idx) => {
                  const active = (daysMask & (1 << idx)) !== 0;
                  return (
                    <TouchableOpacity
                      key={lbl}
                      onPress={() => toggleDayBit(idx)}
                      style={[
                        styles.dayChip,
                        {
                          backgroundColor: active ? BrandColors.primary : theme.colors.cardElevated,
                        },
                      ]}>
                      <Text
                        style={{
                          color: active ? BrandColors.energy : theme.colors.textSecondary,
                          fontSize: 11,
                          fontWeight: '800',
                        }}>
                        {lbl}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={[styles.rowBetween, {marginTop: 6}]}>
                <Text style={[styles.cardSub, {color: theme.colors.text}]}>
                  Dinlenme günlerinde özel hatırlatma
                </Text>
                <Switch
                  value={notificationSettings.restDayEnabled}
                  onValueChange={val => updateNotifications({restDayEnabled: val})}
                />
              </View>

              <Text style={[styles.subLabel, {color: theme.colors.textSecondary}]}>
                Bildirim Sesi
              </Text>
              <View style={styles.chipWrap}>
                {SOUND_OPTIONS.map(opt => {
                  const active = notificationSettings.soundKey === opt.key;
                  return (
                    <TouchableOpacity
                      key={opt.key}
                      onPress={() => updateNotifications({soundKey: opt.key})}
                      style={[
                        styles.optionChip,
                        {
                          backgroundColor: active ? BrandColors.primary : theme.colors.cardElevated,
                        },
                      ]}>
                      <Text
                        style={{
                          color: active ? BrandColors.energy : theme.colors.text,
                          fontSize: 12,
                          fontWeight: '700',
                        }}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}
        </View>

        {/* Workout Level & Duration */}
        <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
          <Text style={[styles.cardTitle, {color: theme.colors.text}]}>
            Antrenman Seviyesi & Süre
          </Text>
          <View style={styles.chipWrap}>
            {(
              [
                {key: 'beginner', label: 'Başlangıç'},
                {key: 'intermediate', label: 'Orta'},
                {key: 'advanced', label: 'İleri'},
              ] as {key: FitnessLevel; label: string}[]
            ).map(lv => {
              const active = userProfile?.fitnessLevel === lv.key;
              return (
                <TouchableOpacity
                  key={lv.key}
                  onPress={() =>
                    updateLevelAndDuration(lv.key, userProfile?.dailyDurationMinutes ?? 15)
                  }
                  style={[
                    styles.optionChip,
                    {backgroundColor: active ? BrandColors.primary : theme.colors.cardElevated},
                  ]}>
                  <Text
                    style={{
                      color: active ? BrandColors.energy : theme.colors.text,
                      fontSize: 13,
                      fontWeight: '700',
                    }}>
                    {lv.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.chipWrap}>
            {[10, 15, 20, 30].map(min => {
              const active = userProfile?.dailyDurationMinutes === min;
              return (
                <TouchableOpacity
                  key={min}
                  onPress={() =>
                    updateLevelAndDuration(userProfile?.fitnessLevel ?? 'beginner', min)
                  }
                  style={[
                    styles.optionChip,
                    {backgroundColor: active ? BrandColors.primary : theme.colors.cardElevated},
                  ]}>
                  <Text
                    style={{
                      color: active ? BrandColors.energy : theme.colors.text,
                      fontSize: 13,
                      fontWeight: '700',
                    }}>
                    {min} dk
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Program Controls */}
        <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
          <Text style={[styles.cardTitle, {color: theme.colors.text}]}>Program Yönetimi</Text>
          <TouchableOpacity
            onPress={togglePauseProgram}
            style={[styles.actionRow, {borderColor: theme.colors.border}]}>
            <Text style={[styles.actionText, {color: theme.colors.text}]}>
              {programSettings?.isPaused ? 'Programı Devam Ettir' : 'Programı Duraklat'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleRestart}
            style={[styles.actionRow, {borderColor: theme.colors.border}]}>
            <Text style={[styles.actionText, {color: BrandColors.orange}]}>
              Programı Yeniden Başlat
            </Text>
          </TouchableOpacity>
        </View>

        {/* Backup & Data */}
        <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
          <Text style={[styles.cardTitle, {color: theme.colors.text}]}>
            Yerel Yedekleme & Veri
          </Text>
          <TouchableOpacity
            onPress={handleExport}
            style={[styles.actionRow, {borderColor: theme.colors.border}]}>
            <Text style={[styles.actionText, {color: theme.colors.text}]}>
              Verileri JSON Olarak Dışa Aktar
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setRestoreModalVisible(true)}
            style={[styles.actionRow, {borderColor: theme.colors.border}]}>
            <Text style={[styles.actionText, {color: theme.colors.text}]}>
              Verileri JSON Yedeğinden Geri Yükle
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDeleteAll}
            style={[styles.actionRow, {borderColor: theme.colors.border}]}>
            <Text style={[styles.actionText, {color: theme.colors.danger}]}>
              Bütün Verileri Sil
            </Text>
          </TouchableOpacity>
        </View>

        {/* Privacy & About */}
        <View style={[styles.card, {backgroundColor: theme.colors.card, borderColor: theme.colors.border}]}>
          <TouchableOpacity
            onPress={handleAdPrivacyOptions}
            style={[styles.actionRow, {borderColor: theme.colors.border}]}>
            <Text style={[styles.actionText, {color: theme.colors.text}]}>
              Reklam Gizliliği Seçenekleri
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setInfoModal('privacy')}
            style={[styles.actionRow, {borderColor: theme.colors.border}]}>
            <Text style={[styles.actionText, {color: theme.colors.text}]}>
              Gizlilik Politikası
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setInfoModal('about')}
            style={[styles.actionRow, {borderColor: theme.colors.border}]}>
            <Text style={[styles.actionText, {color: theme.colors.text}]}>
              Uygulama Hakkında
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Restore JSON Modal */}
      <Modal visible={restoreModalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, {backgroundColor: theme.colors.card}]}>
            <Text style={[styles.cardTitle, {color: theme.colors.text}]}>
              JSON Yedeğini Geri Yükle
            </Text>
            <Text style={[styles.cardSub, {color: theme.colors.textSecondary}]}>
              Daha önce dışa aktardığın yedek JSON içeriğini aşağıya yapıştır.
            </Text>
            <TextInput
              value={restoreText}
              onChangeText={setRestoreText}
              multiline
              placeholder='{"schemaVersion":1,...}'
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.jsonInput,
                {color: theme.colors.text, borderColor: theme.colors.border},
              ]}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                onPress={() => setRestoreModalVisible(false)}
                style={[styles.smallBtn, {borderColor: theme.colors.border}]}>
                <Text style={{color: theme.colors.text, fontWeight: '700'}}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleRestore}
                style={[styles.smallBtn, {backgroundColor: BrandColors.primary, borderColor: BrandColors.primary}]}>
                <Text style={{color: BrandColors.energy, fontWeight: '800'}}>Geri Yükle</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Privacy / About Modal */}
      <Modal visible={infoModal !== null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, {backgroundColor: theme.colors.card}]}>
            <Text style={[styles.cardTitle, {color: theme.colors.text}]}>
              {infoModal === 'privacy' ? 'Gizlilik Politikası' : `${APP_IDENTITY.name} v${APP_IDENTITY.version}`}
            </Text>
            <ScrollView style={{maxHeight: 320}}>
              <Text style={[styles.modalBody, {color: theme.colors.textSecondary}]}>
                {infoModal === 'privacy'
                  ? 'Antrenman profilin, ilerlemen ve yedeklerin cihazındaki SQLite veritabanı ve yerel tercihlerde saklanır. Banner reklamlar Google Mobile Ads SDK ile sunulur; reklam isteği için internet gerekir ve Google reklam sunumu için cihaz veya reklam etkileşimi verilerini işleyebilir. Bölgen için gereken reklam izni UMP formu ile istenir. Uygulamadaki “Reklam Gizliliği Seçenekleri” bölümünden sunuluyorsa tercihlerini değiştirebilirsin.'
                  : `${APP_IDENTITY.slogan}\n\nAntrenman özellikleri ve veriler cihazda çalışır. Banner reklamlar için Google Mobile Ads SDK internet bağlantısı kullanır.\n\n${SAFETY_DISCLAIMER_TEXT}`}
              </Text>
            </ScrollView>
            <TouchableOpacity
              onPress={() => setInfoModal(null)}
              style={[styles.smallBtn, {backgroundColor: BrandColors.primary, alignSelf: 'flex-end'}]}>
              <Text style={{color: BrandColors.energy, fontWeight: '800'}}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1},
  scroll: {padding: 16, paddingBottom: 32, gap: 14},
  heading: {fontSize: 22, fontWeight: '800'},
  card: {borderRadius: 18, borderWidth: 1, padding: 16, gap: 10},
  rowBetween: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12},
  cardTitle: {fontSize: 16, fontWeight: '800'},
  cardSub: {fontSize: 12, marginTop: 2},
  timeRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6},
  smallBtn: {borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8},
  timeVal: {fontSize: 22, fontWeight: '800'},
  subLabel: {fontSize: 12, fontWeight: '700', marginTop: 4},
  daysRow: {flexDirection: 'row', justifyContent: 'space-between', gap: 4},
  dayChip: {flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center'},
  chipWrap: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  optionChip: {borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8},
  actionRow: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  actionText: {fontSize: 14, fontWeight: '700'},
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {borderRadius: 20, padding: 18, gap: 12},
  jsonInput: {
    borderWidth: 1,
    borderRadius: 12,
    minHeight: 130,
    maxHeight: 200,
    padding: 10,
    fontSize: 12,
    textAlignVertical: 'top',
  },
  modalBtns: {flexDirection: 'row', justifyContent: 'flex-end', gap: 10},
  modalBody: {fontSize: 14, lineHeight: 21},
});
