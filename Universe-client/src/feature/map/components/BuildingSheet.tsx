import React, { useState } from "react";
import {
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";
import {
  Building2,
  Clock,
  Coffee,
  MapPin,
  Navigation,
  X,
} from "lucide-react-native";
import { CampusBuilding } from "../types";

interface BuildingSheetProps {
  building: CampusBuilding | null;
  onClose: () => void;
}

function BuildingPhoto({
  uri,
  accentColor,
}: {
  uri: string;
  accentColor: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !uri) {
    return (
      <View
        style={[styles.photoFallback, { backgroundColor: `${accentColor}16` }]}
      >
        <Building2 size={28} color={accentColor} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={styles.photo}
      resizeMode="cover"
      onError={() => setFailed(true)}
    />
  );
}

export default function BuildingSheet({
  building,
  onClose,
}: BuildingSheetProps) {
  if (!building) return null;

  const hasFoodSpot = (building.categories ?? [building.category]).includes(
    "food",
  );

  const handleOpenInMaps = async () => {
    const [lng, lat] = building.center;
    const googleUrl = `https://maps.google.com/?q=${lat},${lng}`;
    const appleUrl = `maps://?daddr=${lat},${lng}`;

    try {
      if (Platform.OS === "ios" && (await Linking.canOpenURL(appleUrl))) {
        await Linking.openURL(appleUrl);
        return;
      }
      await Linking.openURL(googleUrl);
    } catch {
      // Fallback silently if external maps app cannot be opened
      Linking.openURL(googleUrl).catch(() => {});
    }
  };

  return (
    <Animated.View
      key={building.id}
      entering={SlideInDown.duration(260)}
      exiting={SlideOutDown.duration(220)}
      style={styles.sheet}
    >
      <View style={styles.handleBar} />

      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <View
            style={[styles.badge, { backgroundColor: building.facultyColor }]}
          >
            <Text style={styles.badgeText}>{building.shortName}</Text>
          </View>
          <Text style={styles.categoryLabel}>{building.category}</Text>
          {hasFoodSpot && building.category !== "food" && (
            <View style={styles.coffeePill}>
              <Coffee size={11} color="#9A5B13" />
              <Text style={styles.coffeeText}>Coffee & Chill</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Close building details"
        >
          <X size={16} color="#5F5A55" />
        </TouchableOpacity>
      </View>

      <Text style={styles.fullName}>{building.fullName}</Text>

      <View style={styles.metaList}>
        <View style={styles.metaRow}>
          <MapPin size={14} color="#736D66" />
          <Text style={styles.metaText}>{building.address}</Text>
        </View>
        <View style={styles.metaRow}>
          <Clock size={14} color="#736D66" />
          <Text style={styles.metaText}>{building.workingHours}</Text>
        </View>
      </View>

      {building.images.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.photosRow}
        >
          {building.images.slice(0, 2).map((uri) => (
            <BuildingPhoto
              key={`${building.id}-${uri}`}
              uri={uri}
              accentColor={building.facultyColor}
            />
          ))}
        </ScrollView>
      )}

      <Text style={styles.description} numberOfLines={3}>
        {building.description}
      </Text>

      {building.highlights.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.highlightsRow}
        >
          {building.highlights.map((item) => (
            <View key={item} style={styles.highlightChip}>
              <Text style={styles.highlightText}>{item}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      <TouchableOpacity
        style={styles.mapsButton}
        activeOpacity={0.85}
        accessibilityRole="button"
        onPress={handleOpenInMaps}
      >
        <Navigation size={16} color="#FFFFFF" />
        <Text style={styles.mapsButtonText}>Directions in Maps</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: "#E5E1D8",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    gap: 10,
    shadowColor: "#17161A",
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: -6 },
    elevation: 10,
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D6D1C7",
    alignSelf: "center",
    marginBottom: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  badge: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: "Onest_700Bold",
    fontSize: 12,
    color: "#FFFFFF",
  },
  categoryLabel: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 12,
    color: "#736D66",
    textTransform: "capitalize",
  },
  coffeePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FBF1DC",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  coffeeText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11,
    color: "#9A5B13",
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#EFECE6",
    alignItems: "center",
    justifyContent: "center",
  },
  fullName: {
    fontFamily: "Onest_800ExtraBold",
    fontSize: 19,
    color: "#17161A",
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  metaList: {
    gap: 4,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontFamily: "Onest_400Regular",
    fontSize: 13,
    color: "#5F5A55",
    flex: 1,
  },
  photosRow: {
    gap: 10,
    paddingVertical: 2,
  },
  photo: {
    width: 196,
    height: 108,
    borderRadius: 16,
    backgroundColor: "#EFECE6",
  },
  photoFallback: {
    width: 196,
    height: 108,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  description: {
    fontFamily: "Onest_400Regular",
    fontSize: 13.5,
    color: "#433F3A",
    lineHeight: 19,
  },
  highlightsRow: {
    gap: 6,
  },
  highlightChip: {
    backgroundColor: "#F6F5F0",
    borderWidth: 1,
    borderColor: "#E5E1D8",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  highlightText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11.5,
    color: "#433F3A",
  },
  mapsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#003C7D",
    borderRadius: 14,
    height: 46,
    marginTop: 2,
  },
  mapsButtonText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 15,
    color: "#FFFFFF",
  },
});
