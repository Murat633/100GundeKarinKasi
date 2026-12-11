import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Svg, {Circle, Path} from 'react-native-svg';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useAppTheme} from '../../theme/ThemeContext';
import {BrandColors} from '../../theme/colors';
import {APP_IDENTITY, ONBOARDING_QUOTES} from '../../constants/phases';
import {PrimaryButton} from '../../components/PrimaryButton';
import {OnboardingStackParamList} from '../../navigation/types';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC<Props> = ({navigation}) => {
  const {theme} = useAppTheme();

  return (
    <SafeAreaView style={[styles.safe, {backgroundColor: theme.colors.background}]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={[styles.logoBox, {backgroundColor: BrandColors.primary}]}>
            <Svg width={56} height={56} viewBox="0 0 64 64">
              <Circle cx={32} cy={32} r={28} stroke={BrandColors.energy} strokeWidth={3} fill="none" />
              <Path
                d="M22 24 H42 M20 32 H44 M24 40 H40"
                stroke={BrandColors.energy}
                strokeWidth={4}
                strokeLinecap="round"
              />
              <Circle cx={32} cy={16} r={3.5} fill={BrandColors.orange} />
            </Svg>
          </View>

          <View style={[styles.offlineBadge, {backgroundColor: theme.colors.cardElevated}]}>
            <Text style={[styles.offlineText, {color: theme.colors.primary}]}>
              %100 ÇEVRİMDIŞI • ÜYELİK GEREKTİRMEZ
            </Text>
          </View>

          <Text style={[styles.title, {color: theme.colors.text}]}>
            {APP_IDENTITY.name}
          </Text>
          <Text style={[styles.slogan, {color: BrandColors.orange}]}>
            {APP_IDENTITY.slogan}
          </Text>
        </View>

        <View
          style={[
            styles.quoteCard,
            {backgroundColor: theme.colors.card, borderColor: theme.colors.border},
          ]}>
          <Text style={[styles.quotePrimary, {color: theme.colors.text}]}>
            "{ONBOARDING_QUOTES.primary}"
          </Text>
          <View style={[styles.divider, {backgroundColor: theme.colors.border}]} />
          <Text style={[styles.quoteSecondary, {color: theme.colors.textSecondary}]}>
            "{ONBOARDING_QUOTES.secondary}"
          </Text>
        </View>

        <View style={styles.features}>
          {[
            '100 günlük kademeli ve güvenli core programı',
            'Her hareket için yerel animasyon ve adım adım form rehberi',
            'Cihazında saklanan ilerleme, bildirimler ve ana ekran widget’ları',
          ].map((item, idx) => (
            <View key={idx} style={styles.featureRow}>
              <View style={styles.dot} />
              <Text style={[styles.featureText, {color: theme.colors.textSecondary}]}>
                {item}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <PrimaryButton
            title="Hadi Başlayalım"
            onPress={() => navigation.navigate('ProfileSetup')}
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
    paddingHorizontal: 20,
    paddingVertical: 24,
    justifyContent: 'space-between',
  },
  hero: {
    alignItems: 'center',
    marginTop: 12,
  },
  logoBox: {
    width: 92,
    height: 92,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  offlineBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 14,
  },
  offlineText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  slogan: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },
  quoteCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginVertical: 20,
  },
  quotePrimary: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  quoteSecondary: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    textAlign: 'center',
  },
  features: {
    gap: 10,
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: BrandColors.energy,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    paddingBottom: 8,
  },
});
