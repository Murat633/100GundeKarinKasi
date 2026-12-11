export interface PhaseInfo {
  phase: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
  dayRange: [number, number];
  description: string;
}

export const PROGRAM_PHASES: PhaseInfo[] = [
  {
    phase: 1,
    title: 'Temel ve Alışkanlık Kazanma',
    shortTitle: 'Aşama 1: Temel',
    dayRange: [1, 14],
    description:
      'Doğru nefes, omurga nötr pozisyonu ve günlük egzersiz alışkanlığı oluşturma dönemi.',
  },
  {
    phase: 2,
    title: 'Dayanıklılık Geliştirme',
    shortTitle: 'Aşama 2: Dayanıklılık',
    dayRange: [15, 35],
    description:
      'Core kaslarının yük altında kalma süresini artırma ve stabiliteyi güçlendirme.',
  },
  {
    phase: 3,
    title: 'Core Güçlendirme',
    shortTitle: 'Aşama 3: Güçlenme',
    dayRange: [36, 60],
    description:
      'Üst karın, alt karın, oblikler ve derin transversus abdominis kaslarını dengeli çalıştırma.',
  },
  {
    phase: 4,
    title: 'Kontrol ve Performans',
    shortTitle: 'Aşama 4: Kontrol',
    dayRange: [61, 80],
    description:
      'Yavaş eksantrik kontrol, yüksek koordinasyon ve dinamik core direnci.',
  },
  {
    phase: 5,
    title: 'Gelişimi Pekiştirme',
    shortTitle: 'Aşama 5: Pekiştirme',
    dayRange: [81, 100],
    description:
      '100 günlük yolculuğu güçlü bir core, sürdürülebilir kondisyon ve tam kontrol ile tamamlama.',
  },
];

export const getPhaseForDay = (dayNumber: number): PhaseInfo => {
  const found = PROGRAM_PHASES.find(
    p => dayNumber >= p.dayRange[0] && dayNumber <= p.dayRange[1],
  );
  return found ?? PROGRAM_PHASES[0];
};

export const APP_IDENTITY = {
  name: '100 Günde Karın Kası',
  slogan: 'Her gün biraz daha güçlü.',
  version: '1.0.0',
};

export const ONBOARDING_QUOTES = {
  primary: 'Eğer bugün başlarsan, 100 gün sonraki kendine teşekkür edeceksin.',
  secondary: 'Her gün küçük bir adım. Daha güçlü bir sen.',
};

export const SAFETY_DISCLAIMER_TEXT =
  'Bu uygulama genel egzersiz ve core güçlendirme rehberliği sunar; tıbbi tavsiye yerine geçmez. ' +
  'Antrenman sırasında keskin ağrı, baş dönmesi, mide bulantısı, göğüs sıkışması veya olağandışı bir rahatsızlık hissederseniz egzersizi hemen durdurun ve gerekirse bir sağlık uzmanına danışın.\n\n' +
  'Vücut yapısı, beslenme ve metabolizma kişiden kişiye farklılık gösterdiği için 100 gün sonunda kesin karın kası görünümü veya belirli bir yağ kaybı garantisi verilmez. Amacımız sürdürülebilir güç, duruş ve düzenli hareket alışkanlığı kazanmanızdır.';

export const MOTIVATIONAL_QUOTES: string[] = [
  'Harika gidiyorsun! Bugün hedefimize bir adım daha yaklaşıyoruz.',
  'İstikrar, yoğunluktan her zaman daha güçlüdür.',
  'Bugün ayıracağın birkaç dakika, yarınki enerjini belirler.',
  'Küçük adımlar büyük değişimlerin temelidir.',
  'Kendine verdiğin sözü bugün de tut.',
  'Core gücün arttıkça tüm hareketlerin daha sağlam olur.',
];

export const getDailyMotivation = (dayNumber: number): string => {
  return MOTIVATIONAL_QUOTES[(dayNumber - 1) % MOTIVATIONAL_QUOTES.length];
};
