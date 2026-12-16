import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CampusMapView,
  CampusMapViewHandle,
} from "../components/CampusMapView";
import MapSearchBar, { CategoryFilter } from "../components/MapSearchBar";
import MapControls from "../components/MapControls";
import BuildingSheet from "../components/BuildingSheet";
import { CAMPUS_BUILDINGS } from "../data/campusBuildings";
import { CampusBuilding } from "../types";

function resolveBuildingFromLocation(location?: string): string | null {
  if (!location) return null;
  const lower = location.toLowerCase();

  const directMatch = CAMPUS_BUILDINGS.find(
    (b) =>
      lower.includes(b.shortName.toLowerCase()) ||
      lower.includes(b.fullName.toLowerCase()),
  );
  if (directMatch) return directMatch.id;

  if (lower.includes("building bd")) return "bud";
  if (lower.includes("building bb") || lower.includes("biblioteka"))
    return "bg";
  if (lower.includes("building a")) return "aeii";
  if (lower.includes("building b")) return "elektr-b";
  if (lower.includes("building c")) return "elektr-c";
  if (lower.includes("cek")) return "cek";

  return null;
}

export default function MapScreen() {
  const { buildingId, location } = useLocalSearchParams<{
    buildingId?: string;
    location?: string;
  }>();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<CampusMapViewHandle>(null);

  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(
    null,
  );
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("all");
  const [is3D, setIs3D] = useState(true);
  const [sheetHeight, setSheetHeight] = useState(330);
  const [quickDockHeight, setQuickDockHeight] = useState(64);

  const filteredBuildings = useMemo(() => {
    if (selectedCategory === "all") return CAMPUS_BUILDINGS;
    return CAMPUS_BUILDINGS.filter((b) =>
      (b.categories ?? [b.category]).includes(selectedCategory),
    );
  }, [selectedCategory]);

  const primaryFilteredBuildings = useMemo(
    () => filteredBuildings.filter((b) => b.showMarker !== false),
    [filteredBuildings],
  );

  const visibleBuildingIds = useMemo(() => {
    if (selectedCategory === "all") return null;
    return filteredBuildings.map((b) => b.id);
  }, [selectedCategory, filteredBuildings]);

  const selectedBuilding = useMemo(
    () => CAMPUS_BUILDINGS.find((b) => b.id === selectedBuildingId) ?? null,
    [selectedBuildingId],
  );

  useEffect(() => {
    const resolvedId = buildingId ?? resolveBuildingFromLocation(location);
    if (!resolvedId) return;
    const target = CAMPUS_BUILDINGS.find((b) => b.id === resolvedId);
    if (!target) return;

    setSelectedCategory("all");
    setSelectedBuildingId(target.id);
  }, [buildingId, location]);

  const handleSelectCategory = (category: CategoryFilter) => {
    setSelectedCategory(category);
    if (selectedBuilding) {
      const stillMatches =
        category === "all" ||
        (selectedBuilding.categories ?? [selectedBuilding.category]).includes(
          category,
        );
      if (!stillMatches) {
        setSelectedBuildingId(null);
      }
    }
  };

  const handleSelectBuilding = (id: string) => {
    setSelectedBuildingId(id);
  };

  const handleSearchSelect = (building: CampusBuilding) => {
    handleSelectBuilding(building.id);
  };

  const handleToggle3D = () => {
    const next = !is3D;
    setIs3D(next);
    mapRef.current?.toggle3D(next);
  };

  const handleResetCamera = () => {
    setSelectedBuildingId(null);
    mapRef.current?.resetCamera(is3D);
  };

  return (
    <View style={styles.root}>
      <CampusMapView
        ref={mapRef}
        buildings={CAMPUS_BUILDINGS}
        selectedBuildingId={selectedBuildingId}
        visibleBuildingIds={visibleBuildingIds}
        onSelectBuilding={handleSelectBuilding}
        onModeChange={setIs3D}
      />

      <View
        style={[styles.topOverlay, { top: insets.top + 8 }]}
        pointerEvents="box-none"
      >
        <MapSearchBar
          buildings={CAMPUS_BUILDINGS}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          onSelectBuilding={handleSearchSelect}
        />
      </View>

      <View
        style={[
          styles.controlsOverlay,
          {
            bottom: selectedBuilding ? sheetHeight + 14 : quickDockHeight + 24,
          },
        ]}
        pointerEvents="box-none"
      >
        <MapControls
          is3D={is3D}
          onToggle3D={handleToggle3D}
          onResetCamera={handleResetCamera}
          onZoomIn={() => mapRef.current?.zoom(1)}
          onZoomOut={() => mapRef.current?.zoom(-1)}
        />
      </View>

      {!selectedBuilding && (
        <View
          style={styles.quickDockOverlay}
          pointerEvents="box-none"
          onLayout={(e) => setQuickDockHeight(e.nativeEvent.layout.height)}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickDockRow}
          >
            {primaryFilteredBuildings.map((b) => (
              <TouchableOpacity
                key={b.id}
                style={styles.quickCard}
                activeOpacity={0.85}
                onPress={() => handleSelectBuilding(b.id)}
              >
                <View
                  style={[styles.quickDot, { backgroundColor: b.facultyColor }]}
                />
                <View>
                  <Text style={styles.quickShort}>{b.shortName}</Text>
                  <Text style={styles.quickFull} numberOfLines={1}>
                    {b.fullName}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {selectedBuilding && (
        <View
          style={styles.sheetOverlay}
          pointerEvents="box-none"
          onLayout={(e) => setSheetHeight(e.nativeEvent.layout.height)}
        >
          <BuildingSheet
            building={selectedBuilding}
            onClose={() => setSelectedBuildingId(null)}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F6F5F0",
  },
  topOverlay: {
    position: "absolute",
    left: 14,
    right: 14,
    zIndex: 20,
  },
  controlsOverlay: {
    position: "absolute",
    right: 14,
    zIndex: 15,
  },
  quickDockOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 14,
    zIndex: 20,
  },
  quickDockRow: {
    paddingHorizontal: 14,
    gap: 10,
  },
  quickCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    borderWidth: 1,
    borderColor: "#E5E1D8",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
    maxWidth: 210,
    shadowColor: "#17161A",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  quickDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },
  quickShort: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 13.5,
    color: "#17161A",
  },
  quickFull: {
    fontFamily: "Onest_400Regular",
    fontSize: 11,
    color: "#5F5A55",
    maxWidth: 150,
  },
  sheetOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 30,
  },
});
