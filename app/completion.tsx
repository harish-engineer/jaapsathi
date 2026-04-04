import { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, ActivityIndicator, Alert, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useSessionStore } from '../store/sessionStore';
import { usePreferencesStore } from '../store/preferencesStore';
import { useSankalpaStore } from '../store/sankalpaStore';
import { openDatabase, Mantra } from '../db/database';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Share2 } from 'lucide-react-native';
import Svg, { Circle, Path } from 'react-native-svg';

// Floating decorative dots
const DOTS = [
  { top: '8%', left: '25%' }, { top: '12%', left: '80%' },
  { top: '18%', left: '10%' }, { top: '22%', left: '62%' },
  { top: '30%', left: '88%' }, { top: '34%', left: '5%' },
];

export default function CompletionScreen() {
  const router = useRouter();
  const session = useSessionStore();
  const preferences = usePreferencesStore();
  const sankalpa = useSankalpaStore();
  const { width } = useWindowDimensions();

  const [mantra, setMantra] = useState<Mantra | null>(null);
  const [isSaving, setIsSaving] = useState(true);
  const [isLongestStreak, setIsLongestStreak] = useState(false);
  const viewShotRef = useRef<ViewShot>(null);
  const hasSaved = useRef(false);                    // prevent double-save

  // Snapshot duration at mount time before startTime can be cleared
  const durationSecs = useRef(
    session.startTime ? Math.floor((Date.now() - session.startTime) / 1000) : 0
  ).current;

  useEffect(() => {
    async function saveSession() {
      if (hasSaved.current) return;            // StrictMode / remount guard
      if (!session.mantraId || session.count === 0) {
        setIsSaving(false);
        return;
      }
      hasSaved.current = true;

      const db = await openDatabase();
      const safeMantraId = String(session.mantraId || 'om');
      const m = await db.getFirstAsync<Mantra>('SELECT * FROM mantras WHERE id = ?', safeMantraId);
      if (m) setMantra(m);

      const id = Date.now().toString();
      const nowIso = new Date().toISOString();
      const todayString = nowIso.split('T')[0];

      try {
        await db.runAsync(
          'INSERT INTO sessions (id, mantra_id, count, duration_seconds, completed_at) VALUES (?, ?, ?, ?, ?)',
          String(id), safeMantraId, Number(session.count || 0), Number(durationSecs || 0), String(nowIso)
        );

        const existingStat = await db.getFirstAsync<{ total_count: number, session_count: number }>(
          'SELECT total_count, session_count FROM daily_stats WHERE date = ?',
          String(todayString)
        );

        if (existingStat) {
          await db.runAsync(
            'UPDATE daily_stats SET total_count = ?, session_count = ? WHERE date = ?',
            Number(existingStat.total_count + session.count), Number(existingStat.session_count + 1), String(todayString)
          );
        } else {
          await db.runAsync(
            'INSERT INTO daily_stats (date, total_count, session_count) VALUES (?, ?, ?)',
            String(todayString), Number(session.count || 0), 1
          );
        }

        const prevBest = preferences.bestStreak;
        preferences.updateStreak(todayString);
        setIsLongestStreak(preferences.currentStreak >= prevBest);

        // Contribute to active Sankalpa — only if this session's mantra matches
        const matchingSankalpa = sankalpa.getSankalpaForMantra(safeMantraId);
        if (matchingSankalpa) {
          await sankalpa.addProgress(safeMantraId, Number(session.count || 0));
        }

      } catch (err) {
        console.warn('Error saving session:', err);
      } finally {
        setIsSaving(false);
      }
    }
    saveSession();
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  const malaCount = session.malaRounds;
  const shareCardWidth = Math.min(width - 68, 420);
  const shareDateLabel = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const shareName = preferences.userName?.trim() || 'Sadhak';
  const shareStreakLabel = preferences.currentStreak > 0
    ? `${preferences.currentStreak} day streak`
    : 'Fresh start today';

  const handleShare = async () => {
    if (viewShotRef.current?.capture) {
      try {
        const uri = await viewShotRef.current.capture();
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(uri);
        } else {
          Alert.alert('Sharing not available on this device');
        }
      } catch (err) {
        console.warn('Share error:', err);
      }
    }
  };

  const handleFinish = () => {
    session.resetSession();
    router.replace('/(tabs)/counter');
  };

  const handleViewStats = () => {
    session.resetSession();
    router.replace('/(tabs)/stats');
  };

  if (isSaving) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#D47C2A" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Floating decorative dots */}
      {DOTS.map((dot, i) => (
        <View key={i} style={[styles.dot, { top: dot.top as any, left: dot.left as any }]} />
      ))}

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Avatar + Title */}
        <View style={styles.headerSection}>
          <View style={styles.avatarOuter}>
            <View style={styles.avatarInner}>
              <Text style={styles.avatarEmoji}>📿</Text>
            </View>
          </View>
          <Text style={styles.title}>Jaap Sampann!</Text>
          <Text style={styles.subtitle}>Session complete - well done, {shareName}</Text>
        </View>

        {/* 2x2 Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={[styles.statsCell, styles.statsCellRight]}>
              <Text style={styles.statLabel}>MANTRA</Text>
              <Text style={styles.mantraText} numberOfLines={1}>{mantra?.sanskrit || 'ॐ'}</Text>
            </View>
            <View style={styles.statsCell}>
              <Text style={styles.statLabel}>COUNT</Text>
              <Text style={styles.statCountBig}>{session.count}</Text>
            </View>
          </View>

          <View style={styles.statsHDivider} />

          <View style={styles.statsRow}>
            <View style={[styles.statsCell, styles.statsCellRight]}>
              <Text style={styles.statLabel}>MALAS</Text>
              <Text style={styles.statValue}>{malaCount} mala{malaCount !== 1 ? 's' : ''}</Text>
            </View>
            <View style={styles.statsCell}>
              <Text style={styles.statLabel}>TIME</Text>
              <Text style={styles.statValue}>{formatTime(durationSecs)}</Text>
            </View>
          </View>
        </View>

        {/* Streak Banner */}
        {preferences.currentStreak > 0 && (
          <View style={styles.streakBanner}>
            <Text style={styles.streakIcon}>🔆</Text>
            <View>
              <Text style={styles.streakTitle}>{preferences.currentStreak} day streak!</Text>
              <Text style={styles.streakSub}>
                {isLongestStreak ? 'Your longest streak yet — keep going' : 'Keep the momentum going!'}
              </Text>
            </View>
          </View>
        )}

        {/* Share section */}
        <Text style={styles.shareSectionLabel}>SHARE YOUR JAAP</Text>
        <View style={styles.shareSection}>
          <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 0.95 }}>
            <View style={[styles.shareCard, { width: shareCardWidth }]} collapsable={false}>
              <View style={[styles.shareGlow, styles.shareGlowTop]} />
              <View style={[styles.shareGlow, styles.shareGlowBottom]} />
              <Svg
                pointerEvents="none"
                style={styles.sharePattern}
                viewBox="0 0 100 180"
                preserveAspectRatio="none">
                <Circle cx="76" cy="26" r="20" stroke="rgba(240, 193, 112, 0.16)" strokeWidth="0.8" fill="none" />
                <Circle cx="22" cy="132" r="28" stroke="rgba(240, 193, 112, 0.08)" strokeWidth="0.8" fill="none" />
                <Circle
                  cx="50"
                  cy="88"
                  r="28"
                  stroke="rgba(245, 222, 179, 0.10)"
                  strokeWidth="0.9"
                  fill="none"
                  strokeDasharray="1.4 3.2"
                />
                <Path
                  d="M-8 148 C 16 126, 40 122, 58 134 S 98 164, 114 136"
                  stroke="rgba(245, 222, 179, 0.08)"
                  strokeWidth="1"
                  fill="none"
                />
                <Path
                  d="M12 34 C 28 18, 46 16, 70 24"
                  stroke="rgba(212, 124, 42, 0.18)"
                  strokeWidth="1"
                  fill="none"
                />
              </Svg>

              <View style={styles.shareCardTopRow}>
                <View style={styles.shareBadge}>
                  <Text style={styles.shareBadgeText}>JAAP COMPLETE</Text>
                </View>
                <Text style={styles.shareDate}>{shareDateLabel}</Text>
              </View>

              <View style={styles.shareHero}>
                <Text style={styles.shareGreeting}>For {shareName}</Text>
                <View style={styles.shareCountHalo}>
                  <View style={styles.shareCountHaloOuter}>
                    <View style={styles.shareCountHaloInner}>
                      <Text style={styles.shareCardCount}>{session.count}</Text>
                      <Text style={styles.shareCardCountLabel}>chants offered</Text>
                    </View>
                  </View>
                </View>
                <Text style={styles.shareHeroSubtext}>
                  {malaCount} mala{malaCount !== 1 ? 's' : ''} completed in {formatTime(durationSecs)}
                </Text>
              </View>

              <View style={styles.shareMantraBlock}>
                <Text style={styles.shareCardHeader}>{"TODAY'S MANTRA"}</Text>
                <Text style={styles.shareCardMantra}>{mantra?.sanskrit || 'ॐ'}</Text>
                <Text style={styles.shareCardMeaning}>
                  {mantra?.transliteration || 'Om'}
                  {mantra?.deity ? ` • ${mantra.deity}` : ''}
                </Text>
              </View>

              <View style={styles.shareStatsGrid}>
                <View style={styles.shareStatPill}>
                  <Text style={styles.shareStatLabel}>Streak</Text>
                  <Text style={styles.shareStatValue}>{shareStreakLabel}</Text>
                </View>
                <View style={styles.shareStatPill}>
                  <Text style={styles.shareStatLabel}>Focus</Text>
                  <Text style={styles.shareStatValue}>{formatTime(durationSecs)}</Text>
                </View>
                <View style={[styles.shareStatPill, styles.shareStatPillWide]}>
                  <Text style={styles.shareStatLabel}>Session Note</Text>
                  <Text style={styles.shareStatValue}>
                    {isLongestStreak ? 'Longest streak yet' : 'One more mindful round complete'}
                  </Text>
                </View>
              </View>

              <View style={styles.shareFooter}>
                <Text style={styles.shareCardBrand}>Shared from JaapSaathi</Text>
                <Text style={styles.shareCardBrandSub}>jaapsaathi.app</Text>
              </View>
            </View>
          </ViewShot>

          <Pressable onPress={handleShare} style={styles.shareButton}>
            <Share2 size={22} color="#FFF4E4" />
            <View style={styles.shareButtonCopy}>
              <Text style={styles.shareButtonTitle}>Share to status</Text>
              <Text style={styles.shareButtonText}>Export this full-screen card for WhatsApp or Instagram stories</Text>
            </View>
          </Pressable>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonsRow}>
          <Pressable onPress={handleFinish} style={styles.btnPrimary}>
            <Text style={styles.btnPrimaryText}>Continue Jaap</Text>
          </Pressable>
          <Pressable onPress={handleViewStats} style={styles.btnSecondary}>
            <Text style={styles.btnSecondaryText}>View Stats</Text>
          </Pressable>
        </View>

      </ScrollView>
    </View>
  );
}

const BG = '#2A1200';
const CARD_BG = '#3D1C00';
const AMBER = '#D47C2A';
const TEXT_PRIMARY = '#F5DEB3';
const TEXT_SECONDARY = '#C8A878';
const TEXT_HINT = '#9A7040';
const BORDER = '#5A3010';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  loadingContainer: { flex: 1, backgroundColor: BG, justifyContent: 'center', alignItems: 'center' },
  dot: {
    position: 'absolute',
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: AMBER, opacity: 0.5,
  },
  scroll: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 40 },

  // Header
  headerSection: { alignItems: 'center', marginBottom: 28 },
  avatarOuter: {
    width: 110, height: 110, borderRadius: 55,
    backgroundColor: '#4A2800', borderWidth: 2, borderColor: AMBER + '40',
    alignItems: 'center', justifyContent: 'center', marginBottom: 18,
  },
  avatarInner: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: CARD_BG, alignItems: 'center', justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 36 },
  title: { fontSize: 32, fontWeight: '800', color: TEXT_PRIMARY, letterSpacing: -0.5, marginBottom: 4 },
  subtitle: { fontSize: 15, color: TEXT_SECONDARY, fontWeight: '500' },

  // Stats card
  statsCard: {
    backgroundColor: CARD_BG, borderRadius: 20,
    borderWidth: 1, borderColor: BORDER,
    overflow: 'hidden', marginBottom: 14,
  },
  statsRow: { flexDirection: 'row' },
  statsCell: { flex: 1, padding: 18, justifyContent: 'center' },
  statsCellRight: { borderRightWidth: 1, borderRightColor: BORDER },
  statsHDivider: { height: 1, backgroundColor: BORDER },
  statLabel: { fontSize: 11, fontWeight: '700', color: TEXT_HINT, letterSpacing: 1.5, marginBottom: 6 },
  mantraText: { fontSize: 22, color: TEXT_PRIMARY, fontWeight: '600' },
  statCountBig: { fontSize: 44, fontWeight: '300', color: AMBER, letterSpacing: -1 },
  statValue: { fontSize: 20, fontWeight: '500', color: TEXT_PRIMARY },

  // Streak banner
  streakBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: CARD_BG, borderRadius: 16,
    borderWidth: 1, borderColor: BORDER,
    padding: 16, marginBottom: 22, gap: 12,
  },
  streakIcon: { fontSize: 28 },
  streakTitle: { fontSize: 17, fontWeight: '700', color: TEXT_PRIMARY, marginBottom: 2 },
  streakSub: { fontSize: 13, color: TEXT_SECONDARY },

  // Share section
  shareSectionLabel: {
    fontSize: 11, fontWeight: '700', color: TEXT_HINT,
    letterSpacing: 2, marginBottom: 10,
  },
  shareSection: {
    backgroundColor: CARD_BG,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 14,
    marginBottom: 28,
    gap: 14,
  },
  shareCard: {
    alignSelf: 'center',
    aspectRatio: 9 / 16,
    backgroundColor: '#341300',
    borderRadius: 28,
    padding: 20,
    justifyContent: 'space-between',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(245, 222, 179, 0.10)',
  },
  sharePattern: {
    ...StyleSheet.absoluteFillObject,
  },
  shareGlow: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: AMBER,
    opacity: 0.10,
  },
  shareGlowTop: {
    width: 220,
    height: 220,
    top: -70,
    right: -80,
  },
  shareGlowBottom: {
    width: 200,
    height: 200,
    bottom: -90,
    left: -70,
  },
  shareCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shareBadge: {
    backgroundColor: 'rgba(245, 222, 179, 0.10)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(245, 222, 179, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  shareBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    letterSpacing: 1.6,
  },
  shareDate: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    fontWeight: '600',
  },
  shareHero: {
    alignItems: 'center',
    marginTop: 14,
  },
  shareGreeting: {
    fontSize: 16,
    color: TEXT_SECONDARY,
    fontWeight: '600',
    marginBottom: 18,
  },
  shareCountHalo: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 18,
  },
  shareCountHaloOuter: {
    width: '84%',
    aspectRatio: 1,
    borderRadius: 999,
    padding: 16,
    backgroundColor: 'rgba(20, 9, 2, 0.26)',
    borderWidth: 1,
    borderColor: 'rgba(245, 222, 179, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareCountHaloInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(74, 40, 0, 0.82)',
    borderWidth: 1,
    borderColor: 'rgba(212, 124, 42, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareCardCount: {
    fontSize: 72,
    lineHeight: 78,
    fontWeight: '300',
    color: '#FFF4E4',
    letterSpacing: -2,
  },
  shareCardCountLabel: {
    marginTop: 10,
    fontSize: 12,
    color: TEXT_SECONDARY,
    fontWeight: '700',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  shareHeroSubtext: {
    fontSize: 16,
    color: AMBER,
    fontWeight: '600',
    textAlign: 'center',
    maxWidth: '88%',
    lineHeight: 24,
  },
  shareMantraBlock: {
    backgroundColor: 'rgba(245, 222, 179, 0.08)',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(245, 222, 179, 0.10)',
  },
  shareCardHeader: {
    fontSize: 10,
    fontWeight: '700',
    color: TEXT_HINT,
    letterSpacing: 1.8,
    marginBottom: 12,
  },
  shareCardMantra: {
    fontSize: 30,
    lineHeight: 38,
    color: '#FFF4E4',
    fontWeight: '600',
    marginBottom: 8,
  },
  shareCardMeaning: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    lineHeight: 20,
  },
  shareStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  shareStatPill: {
    flexGrow: 1,
    flexBasis: '47%',
    backgroundColor: 'rgba(20, 9, 2, 0.28)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(245, 222, 179, 0.08)',
  },
  shareStatPillWide: {
    flexBasis: '100%',
  },
  shareStatLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: TEXT_HINT,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 7,
  },
  shareStatValue: {
    fontSize: 15,
    lineHeight: 21,
    color: TEXT_PRIMARY,
    fontWeight: '600',
  },
  shareFooter: {
    paddingTop: 6,
    alignItems: 'center',
  },
  shareCardBrand: {
    fontSize: 13,
    color: TEXT_PRIMARY,
    fontWeight: '600',
    marginBottom: 4,
  },
  shareCardBrandSub: {
    fontSize: 11,
    color: TEXT_HINT,
    letterSpacing: 1.4,
  },
  shareButton: {
    backgroundColor: AMBER,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  shareButtonCopy: {
    flex: 1,
  },
  shareButtonTitle: {
    fontSize: 18,
    color: '#FFF9F1',
    fontWeight: '700',
    marginBottom: 2,
  },
  shareButtonText: {
    fontSize: 13,
    color: '#FFE1BF',
    lineHeight: 18,
    fontWeight: '500',
  },

  // Bottom buttons
  buttonsRow: { flexDirection: 'row', gap: 12 },
  btnPrimary: {
    flex: 1.1, backgroundColor: AMBER, borderRadius: 18,
    paddingVertical: 18, alignItems: 'center', justifyContent: 'center',
  },
  btnPrimaryText: { fontSize: 17, fontWeight: '700', color: '#fff' },
  btnSecondary: {
    flex: 1, backgroundColor: CARD_BG,
    borderRadius: 18, borderWidth: 1, borderColor: BORDER,
    paddingVertical: 18, alignItems: 'center', justifyContent: 'center',
  },
  btnSecondaryText: { fontSize: 17, fontWeight: '600', color: TEXT_PRIMARY },
});
