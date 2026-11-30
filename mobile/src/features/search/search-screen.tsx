import { useEffect, useMemo, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";
import {
  contentWidth as getContentWidth,
  HORIZONTAL_PADDING,
} from "@/constants/layout";
import { CATALOG } from "@/features/library/catalog";
import { useLibrary } from "@/features/library/library-context";
import { normalizeText } from "@/lib/normalize-text";

import { FilterSection } from "./filter-section";
import {
  MAX_GENRE_FILTERS,
  MAX_PLATFORM_FILTERS,
  MAX_YEAR_FILTERS,
  toggleSelection,
} from "./filter-selection";
import { ResultRow } from "./result-row";
import { SearchField } from "./search-field";
import { BEFORE_YEAR_LABEL, BEFORE_YEAR_LIMIT, buildFilterOptions } from "./search-filters";

const WARNING_DURATION = 3000;

const CATALOG_GAMES = Object.values(CATALOG);

export function SearchScreen() {
  const { width } = useWindowDimensions();
  const { games } = useLibrary();
  const libraryIds = useMemo(
    () => new Set(games.map((game) => game.id)),
    [games]
  );

  const [query, setQuery] = useState("");
  const [genreFilters, setGenreFilters] = useState<string[]>([]);
  const [platformFilters, setPlatformFilters] = useState<string[]>([]);
  const [yearFilters, setYearFilters] = useState<string[]>([]);
  const [limitWarning, setLimitWarning] = useState<{
    text: string;
    id: number;
  } | null>(null);

  const { genres, platforms, years } = useMemo(
    () => buildFilterOptions(CATALOG_GAMES),
    []
  );

  useEffect(() => {
    if (limitWarning === null) {
      return;
    }

    const timer = setTimeout(() => setLimitWarning(null), WARNING_DURATION);
    return () => clearTimeout(timer);
  }, [limitWarning]);

  const contentWidth = getContentWidth(width);
  const hasFilters =
    query.trim() !== "" ||
    genreFilters.length > 0 ||
    platformFilters.length > 0 ||
    yearFilters.length > 0;

  const results = useMemo(() => {
    const term = normalizeText(query.trim());
    const year = yearFilters[0];

    return CATALOG_GAMES.filter((game) => {
      if (term !== "") {
        const matchesTitle = normalizeText(game.title).includes(term);
        const matchesStudio = normalizeText(game.studio).includes(term);
        const matchesId = normalizeText(game.id).includes(term);

        if (!matchesTitle && !matchesStudio && !matchesId) {
          return false;
        }
      }

      if (
        genreFilters.length > 0 &&
        !genreFilters.some((genre) => game.genres.includes(genre))
      ) {
        return false;
      }

      if (
        platformFilters.length > 0 &&
        !platformFilters.some((platform) => game.platforms.includes(platform))
      ) {
        return false;
      }

      if (year !== undefined) {
        const matchesYear =
          year === BEFORE_YEAR_LABEL
            ? game.year < BEFORE_YEAR_LIMIT
            : game.year === Number(year);

        if (!matchesYear) {
          return false;
        }
      }

      return true;
    });
  }, [query, genreFilters, platformFilters, yearFilters]);

  function showLimit(max: number) {
    setLimitWarning((current) => ({
      text: `Máximo ${max} · se reemplaza el primero.`,
      id: (current?.id ?? 0) + 1,
    }));
  }

  function toggleGenre(value: string) {
    if (!genreFilters.includes(value) && genreFilters.length >= MAX_GENRE_FILTERS) {
      showLimit(MAX_GENRE_FILTERS);
    }
    setGenreFilters((current) => toggleSelection(current, value, MAX_GENRE_FILTERS));
  }

  function togglePlatform(value: string) {
    if (
      !platformFilters.includes(value) &&
      platformFilters.length >= MAX_PLATFORM_FILTERS
    ) {
      showLimit(MAX_PLATFORM_FILTERS);
    }
    setPlatformFilters((current) =>
      toggleSelection(current, value, MAX_PLATFORM_FILTERS)
    );
  }

  function toggleYear(value: string) {
    setYearFilters((current) => toggleSelection(current, value, MAX_YEAR_FILTERS));
  }

  function clearFilters() {
    setQuery("");
    setGenreFilters([]);
    setPlatformFilters([]);
    setYearFilters([]);
    setLimitWarning(null);
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={[styles.content, { width: contentWidth }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Buscar</Text>

        <SearchField value={query} onChangeText={setQuery} />

        <FilterSection
          title="Género"
          options={genres}
          selected={genreFilters}
          onToggle={toggleGenre}
        />
        <FilterSection
          title="Plataforma"
          options={platforms}
          selected={platformFilters}
          onToggle={togglePlatform}
        />
        <FilterSection
          title="Año"
          options={years}
          selected={yearFilters}
          onToggle={toggleYear}
          role="radio"
        />

        {limitWarning !== null && (
          <View style={styles.limitWarning} accessibilityLiveRegion="polite">
            <Ionicons name="alert-circle" size={14} color={Colors.rating} />
            <Text style={styles.limitWarningText}>{limitWarning.text}</Text>
          </View>
        )}

        <View style={styles.resultsHeader}>
          <Text style={styles.resultsTitle}>
            {results.length} {results.length === 1 ? "resultado" : "resultados"}
          </Text>

          {hasFilters && (
            <Pressable onPress={clearFilters} hitSlop={10} accessibilityRole="button">
              <Text style={styles.clear}>Limpiar</Text>
            </Pressable>
          )}
        </View>

        {results.length === 0 ? (
          <Text style={styles.empty}>No encontramos juegos con esos filtros.</Text>
        ) : (
          <View style={styles.results}>
            {results.map((game) => (
              <ResultRow
                key={game.id}
                game={game}
                inLog={libraryIds.has(game.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    alignSelf: "center",
    paddingTop: 20,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 32,
    gap: 22,
  },
  title: {
    color: Colors.text,
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  limitWarning: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: -12,
  },
  limitWarningText: {
    flex: 1,
    color: Colors.rating,
    fontSize: 12,
  },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resultsTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  clear: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: "600",
  },
  results: {
    gap: 10,
  },
  empty: {
    color: Colors.textMuted,
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 24,
  },
});
