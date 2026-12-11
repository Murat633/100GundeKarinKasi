import React, {useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppTheme} from '../../theme/ThemeContext';
import {BrandColors} from '../../theme/colors';
import {SAFETY_DISCLAIMER_TEXT} from '../../constants/phases';
import {PrimaryButton} from '../../components/PrimaryButton';
import {OnboardingStackParamList} from '../../navigation/types';
import {useAppState} from '../../hooks/AppStateContext';
import {nativeBridge} from '../../services/nativeBridge';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'SafetyDisclaimer'>;

export const SafetyDisclaimerScreen: React.FC<Props> = ({route}) => {
  const {theme} = useAppTheme();
  const {completeOnboarding, updateNotifications} = useAppState();
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);

  const params = route.params;

  const handleFinish = async () => {
    if (!accepted || saving) {
      return;
    }
    setSaving(true);
    try {
      let notifGranted = true;
      if (params.reminderEnabled) {
        notifGranted = await nativeBridge.requestNotificationPermission();
        await updateNotifications({permissionAsked: true});
      }
      await completeOnboarding({
        ...params,
        reminderEnabled: params.reminderEnabled && notifGranted,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: theme.colors.background}]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View>
          <View style={[styles.badge, {backgroundColor: '#FFF0EA'}]}>
            <Text style={styles.badgeText}>SAĞLIK & GÜVENLİK BİLGİLENDİRMESİ</Text>
          </View>

          <Text style={[styles.title, {color: theme.colors.text}]}>
            Güvenliğin Önceliğimiz
          </Text>

          <View
            style={[
              styles.card,
              {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
            ]}>
            <Text style={[styles.body, {color: theme.colors.text}]}>
              {SAFETY_DISCLAIMER_TEXT}
            </Text>
          </View>

          {params.reminderEnabled && (
            <View
              style={[
                styles.notifNote,
                {backgroundColor: theme.colors.cardElevated, borderColor: theme.colors.border},
              ]}>
              <Text style={[styles.notifTitle, {color: theme.colors.text}]}>
                Bildirim İzni Hakkında
              </Text>
              <Text style={[styles.notifDesc, {color: theme.colors.textSecondary}]}>
                Günlük hatırlatmanı cihazında çevrimdışı planlayabilmemiz için Android bildirim izni isteyeceğiz. İzni reddedersen de uygulama eksiksiz çalışmaya devam eder.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity
            onPress={() => setAccepted(prev => !prev)}
            accessibilityRole="checkbox"
            accessibilityState={{checked: accepted}}
            style={[
              styles.checkRow,
              {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
            ]}>
            <View
              style={[
                styles.checkbox,
                {
                  borderColor: accepted ? BrandColors.primary : theme.colors.border,
                  backgroundColor: accepted ? BrandColors.energy : 'transparent',
                },
              ]}>
              {accepted && <Text style={styles.checkMark}>✓</Text>}
            </View>
            <Text style={[styles.checkLabel, {color: theme.colors.text}]}>
              Sağlık ve egzersiz güvenliği bilgilendirmesini okudum, kendi sorumluluğumda başlamaya hazırım.
            </Text>
          </TouchableOpacity>

          <PrimaryButton
            title="100 Günlük Programa Başla"
            disabled={!accepted}
            loading={saving}
            onPress={handleFinish}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1},
  scroll: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 12,
  },
  badgeText: {
    color: '#B84722',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 16,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
  },
  notifNote: {
    marginTop: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  notifDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  footer: {
    marginTop: 24,
    gap: 14,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#17231D',
    fontWeight: '900',
    fontSize: 14,
  },
  checkLabel: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },
});
