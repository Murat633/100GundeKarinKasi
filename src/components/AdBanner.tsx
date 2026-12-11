import React, {useEffect, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import mobileAds, {
  AdsConsent,
  BannerAd as GoogleBannerAd,
  BannerAdSize,
  TestIds,
} from 'react-native-google-mobile-ads';
import {useAppTheme} from '../theme/ThemeContext';

const BANNER_AD_UNIT_ID = 'ca-app-pub-8001949155141347/8598757190';

interface AdBannerProps {
  visible: boolean;
}

export const AdBanner: React.FC<AdBannerProps> = ({visible}) => {
  const {theme} = useAppTheme();
  const [adsReady, setAdsReady] = useState(false);
  const [adFailed, setAdFailed] = useState(false);

  useEffect(() => {
    let active = true;

    const initializeAds = async () => {
      let canRequestAds = false;

      try {
        const updatedConsentInfo = await AdsConsent.requestInfoUpdate();
        const consentInfo = updatedConsentInfo.isConsentFormAvailable
          ? await AdsConsent.loadAndShowConsentFormIfRequired()
          : updatedConsentInfo;
        canRequestAds = consentInfo.canRequestAds;
      } catch (error) {
        try {
          const consentInfo = await AdsConsent.getConsentInfo();
          canRequestAds = consentInfo.canRequestAds;
          if (!canRequestAds) {
            console.warn(
              'Google Mobile Ads consent update failed; ads cannot be requested until consent is available:',
              error,
            );
          }
        } catch (consentError) {
          console.warn(
            'Google Mobile Ads consent update and status lookup failed:',
            {error, consentError},
          );
          return;
        }
      }

      if (!active || !canRequestAds) {
        return;
      }

      try {
        await mobileAds().initialize();
        if (active) {
          setAdsReady(true);
        }
      } catch (error) {
        console.warn('Google Mobile Ads initialization failed:', error);
      }
    };

    void initializeAds();

    return () => {
      active = false;
    };
  }, []);

  if (!visible || !adsReady || adFailed) {
    return null;
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background,
          borderBottomColor: theme.colors.border,
        },
      ]}>
      <GoogleBannerAd
        unitId={__DEV__ ? TestIds.ADAPTIVE_BANNER : BANNER_AD_UNIT_ID}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        onAdFailedToLoad={error => {
          console.warn('Google Mobile Ads banner failed to load:', error);
          setAdFailed(true);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
