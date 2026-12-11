# 100 Günde Karın Kası

**"Her gün biraz daha güçlü."**

Antrenman verilerini yerel SQLite üzerinde tutan, 18 özgün Lottie egzersiz animasyonu, Android AlarmManager/NotificationManager yerel bildirimleri ve Jetpack Glance ana ekran widget'larına sahip React Native + TypeScript + Android Native Kotlin fitness uygulaması. Banner reklamları Google Mobile Ads SDK üzerinden sunulur ve internet bağlantısı gerektirir.

## Özellikler

- **Yerel Antrenman Verileri**: Program, ilerleme ve tercihler cihazda SQLite ve MMKV üzerinde saklanır. Reklamlar için Google Mobile Ads SDK internet bağlantısı ve reklam verisi işleme kullanır; kullanıcı izni gereken bölgelerde UMP onay akışı uygulanır.
- **AdMob Banner Reklamı**: Banner yalnızca ana sekmelerin üstünde görünür; onboarding ve antrenman ekranlarında gösterilmez. Debug derlemeleri Google test reklam birimini, release derlemeleri yapılandırılmış gerçek reklam birimini kullanır. Yayına çıkmadan önce AdMob konsolunda UMP onay mesajını yapılandırıp yayınlayın.
- **100 Günlük 5 Aşamalı Program**:
  - Gün 1-14: Temel ve Alışkanlık Kazanma
  - Gün 15-35: Dayanıklılık Geliştirme
  - Gün 36-60: Core Güçlendirme
  - Gün 61-80: Kontrol ve Performans
  - Gün 81-100: Gelişimi Pekiştirme
- **18 Özgün Yerel Lottie Animasyonu**: Her hareket için ayrı vektör animasyonu (`src/assets/animations/*.json`), adım adım form talimatları, yaygın hatalar ve kolaylaştırılmış alternatifler.
- **Tam Ekran Koyu Mod Antrenman Deneyimi**: Süreli sayaç, tekrar sayacı, ayrı dinlenme ekranı, yarıda bırakmada kısmi ilerleme kaydı ve kutlama ekranı.
- **Gerçek Android Jetpack Glance Widget'ları**:
  - `SmallProgressWidget`: Gün numarası, ilerleme yüzdesi ve çubuğu.
  - `LargeWorkoutWidget`: Günlük antrenman özeti, hareketler, süre ve doğrudan "Antrenmanı Başlat" butonu.
- **Çevrimdışı Bildirim Sistemi**: Android 13+ izin yönetimi, gün seçimi, dinlenme günü bildirimi, ses seçimi, cihaz yeniden başlatma (`BOOT_COMPLETED`) ve saat dilimi değişikliği desteği.
- **Yerel JSON Yedekleme & Geri Yükleme**: Verileri cihazın `Downloads` klasörüne JSON olarak dışa aktarma ve geri yükleme.

## Kurulum ve Çalıştırma

```bash
npm install
npx react-native run-android
```

Debug APK Metro geliştirme sunucusuna ihtiyaç duyar. Geliştirme sırasında Metro'yu ayrı bir terminalde başlatıp uygulamayı çalıştırın:

```bash
npm start
npx react-native run-android
```

Windows'ta debug APK'yı Gradle ile doğrudan derlemek için proje kök dizininden:

```powershell
.\android\gradlew.bat -p android assembleDebug
```

Komutu `android` klasörünün içinden çalıştırıyorsanız `.\gradlew.bat assembleDebug` kullanın. Wrapper gerekli Gradle sürümünü ilk çalıştırmada indirir.

Metro gerektirmeyen, cihaza tek başına kurulabilen APK için release sürümünü derleyin:

```powershell
.\android\gradlew.bat -p android assembleRelease
```

APK `android/app/build/outputs/apk/release/app-release.apk` konumuna oluşturulur.
