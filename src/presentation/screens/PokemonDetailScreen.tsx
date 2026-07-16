import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { POKEMON_TYPE_COLOR, PokemonType } from '../../domain/models/PokemonType';
import { EmptyView } from '../components/EmptyView';
import { ErrorView } from '../components/ErrorView';
import { LoadingView } from '../components/LoadingView';
import { StatBar } from '../components/StatBar';
import { usePokemonDetail } from '../hooks/usePokemonDetail';
import { useNavigation } from '../navigation/NavigationContext';
import { theme } from '../theme/theme';

interface Props {
  pokemonId: number;
  pokemonName: string;
}

export function PokemonDetailScreen({ pokemonId, pokemonName }: Props) {
  const { data, isLoading, error, retry } = usePokemonDetail(pokemonId);
  const { goBack } = useNavigation();

  const heroColor = data ? POKEMON_TYPE_COLOR[data.types[0] ?? PokemonType.Unknown] : theme.colors.primary;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: heroColor }]}>
      <StatusBar barStyle="light-content" backgroundColor={heroColor} />
      <Pressable
        onPress={goBack}
        style={styles.backButton}
        accessibilityRole="button"
        accessibilityLabel="Volver al listado"
      >
        <Text style={styles.backButtonText}>{'‹ Volver'}</Text>
      </Pressable>

      {isLoading && (
        <View style={styles.body}>
          <LoadingView label={`Cargando ${pokemonName}…`} />
        </View>
      )}
      {!isLoading && error && (
        <View style={styles.body}>
          <ErrorView message={error} onRetry={retry} />
        </View>
      )}
      {!isLoading && !error && !data && (
        <View style={styles.body}>
          <EmptyView message="No hay datos disponibles." />
        </View>
      )}

      {!isLoading && !error && data && (
        <>
          <PokemonHero
            imageUrl={data.imageUrl}
            shinyImageUrl={data.shinyImageUrl}
            name={data.name}
            id={data.id}
          />
          <ScrollView style={styles.body} contentContainerStyle={styles.content}>
            <View style={styles.typesRow}>
              {data.types.map((type, index) => (
                <TypeBadge key={type} type={type} delay={index * 80} />
              ))}
            </View>

            <View style={styles.metricsRow}>
              <Metric label="Altura" value={`${(data.heightDecimeters / 10).toFixed(1)} m`} />
              <Metric label="Peso" value={`${(data.weightHectograms / 10).toFixed(1)} kg`} />
              <Metric label="Exp. base" value={String(data.baseExperience)} />
            </View>

            <Text style={styles.sectionTitle}>Habilidades</Text>
            <Text style={styles.abilities}>{data.abilities.join(', ')}</Text>

            <Text style={styles.sectionTitle}>Estadísticas</Text>
            {data.stats.map((stat, index) => (
              <StatBar key={stat.name} name={stat.name} value={stat.baseValue} delay={index * 90} />
            ))}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const SPARKLE_COUNT = 8;
const SPARKLE_RADIUS = 78;

function PokemonHero({
  imageUrl,
  shinyImageUrl,
  name,
  id,
}: {
  imageUrl: string;
  shinyImageUrl: string;
  name: string;
  id: number;
}) {
  const entranceScale = useRef(new Animated.Value(0.4)).current;
  const entranceOpacity = useRef(new Animated.Value(0)).current;
  const shinyProgress = useRef(new Animated.Value(0)).current;
  const sparkles = useRef(
    Array.from({ length: SPARKLE_COUNT }, () => new Animated.Value(0))
  ).current;
  const [isShiny, setIsShiny] = useState(false);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(entranceScale, { toValue: 1, useNativeDriver: true, speed: 10, bounciness: 10 }),
      Animated.timing(entranceOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [entranceScale, entranceOpacity]);

  const toggleShiny = () => {
    const next = !isShiny;
    setIsShiny(next);
    Animated.timing(shinyProgress, {
      toValue: next ? 1 : 0,
      duration: 350,
      useNativeDriver: true,
    }).start();

    sparkles.forEach((v) => v.setValue(0));
    Animated.stagger(
      25,
      sparkles.map((v) => Animated.timing(v, { toValue: 1, duration: 600, useNativeDriver: true }))
    ).start();
  };

  const normalOpacity = Animated.multiply(entranceOpacity, Animated.subtract(1, shinyProgress));
  const shinyOpacity = Animated.multiply(entranceOpacity, shinyProgress);

  return (
    <View style={styles.hero}>
      <Pressable
        onPress={toggleShiny}
        style={[styles.shinyToggle, isShiny && styles.shinyToggleActive]}
        accessibilityRole="button"
        accessibilityLabel={isShiny ? 'Ver forma normal' : 'Ver forma shiny'}
      >
        <Text style={[styles.shinyToggleText, isShiny && styles.shinyToggleTextActive]}>
          {isShiny ? '✨ Shiny' : '☆ Normal'}
        </Text>
      </Pressable>

      <Text style={styles.id}>{`#${String(id).padStart(3, '0')}`}</Text>

      <View style={styles.imageStage}>
        <View style={styles.glow} />

        {sparkles.map((progress, index) => {
          const angle = (index / SPARKLE_COUNT) * Math.PI * 2;
          return (
            <Animated.Text
              key={index}
              style={[
                styles.sparkle,
                {
                  opacity: progress.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
                  transform: [
                    {
                      translateX: progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, Math.cos(angle) * SPARKLE_RADIUS],
                      }),
                    },
                    {
                      translateY: progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, Math.sin(angle) * SPARKLE_RADIUS],
                      }),
                    },
                    {
                      scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1.1, 0.3] }),
                    },
                  ],
                },
              ]}
            >
              ✨
            </Animated.Text>
          );
        })}

        <Animated.Image
          source={{ uri: imageUrl }}
          style={[
            styles.image,
            styles.imageLayer,
            { opacity: normalOpacity, transform: [{ scale: entranceScale }] },
          ]}
          resizeMode="contain"
        />
        <Animated.Image
          source={{ uri: shinyImageUrl }}
          style={[
            styles.image,
            styles.imageLayer,
            { opacity: shinyOpacity, transform: [{ scale: entranceScale }] },
          ]}
          resizeMode="contain"
        />
      </View>

      <Text style={styles.name}>{name}</Text>
    </View>
  );
}

function TypeBadge({ type, delay }: { type: PokemonType; delay: number }) {
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(entrance, {
      toValue: 1,
      delay,
      useNativeDriver: true,
      speed: 14,
      bounciness: 8,
    }).start();
  }, [entrance, delay]);

  return (
    <Animated.View
      style={[
        styles.typeBadge,
        { backgroundColor: POKEMON_TYPE_COLOR[type] },
        { opacity: entrance, transform: [{ scale: entrance }] },
      ]}
    >
      <Text style={styles.typeText}>{type}</Text>
    </Animated.View>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backButton: { padding: 16 },
  backButtonText: { fontSize: 16, color: '#fff', fontWeight: '600' },
  hero: { alignItems: 'center', paddingBottom: 20 },
  shinyToggle: {
    position: 'absolute',
    top: -4,
    right: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.7)',
    zIndex: 2,
  },
  shinyToggleActive: { backgroundColor: '#fff', borderColor: '#fff' },
  shinyToggleText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  shinyToggleTextActive: { color: '#B8860B' },
  id: { color: 'rgba(255,255,255,0.85)', fontSize: 14 },
  imageStage: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  sparkle: {
    position: 'absolute',
    fontSize: 18,
  },
  image: { width: 180, height: 180 },
  imageLayer: { position: 'absolute' },
  name: { fontSize: 26, fontWeight: '700', textTransform: 'capitalize', color: '#fff' },
  body: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  content: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 24, paddingBottom: 32 },
  typesRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  typeBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  typeText: { color: '#fff', fontWeight: '600', textTransform: 'capitalize', fontSize: 12 },
  metricsRow: { flexDirection: 'row', width: '100%', justifyContent: 'space-around', marginVertical: 16 },
  metric: { alignItems: 'center' },
  metricValue: { fontSize: 16, fontWeight: '700', color: theme.colors.text },
  metricLabel: { fontSize: 12, color: theme.colors.textMuted },
  sectionTitle: {
    alignSelf: 'flex-start',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 6,
    color: theme.colors.text,
  },
  abilities: { alignSelf: 'flex-start', fontSize: 14, color: '#444', textTransform: 'capitalize' },
});
