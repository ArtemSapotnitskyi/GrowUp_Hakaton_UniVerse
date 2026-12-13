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
        style={[
          styles.photoFallback,
          { backgroundColor: `${accentColor}16` },
        ]}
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
    "food"
  );

  const handleOpenInMaps = async () => {
    const [lng, lat] = building.center;
    const googleUrl = `https://maps.google.com/?q=${lat},${lng}`;
    const appleUrl = `maps://?daddr=${lat},${lng}`;

    try {
      if (Platform.OS === "ios") {
        const canOpenApple = await Linking.canOpenURL(appleUrl);
        await Linking.openURL(canOpenApple ? appleUrl : googleUrl);
        return;
      }
      await Linking.openURL(googleUrl);
    } catch {
      await Linking.openURL(googleUrl);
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
            style={[
              styles.badge,
              { backgroundColor: building.facultyColor },
            ]}
          >
            <Text style={styles.badgeText}>{building.shortName}</Text>
          </View>
          <Text style={styles.categoryLabel}>{building.category}</Text>
          {hasFoodSpot && building.category !== "food" && (
            <View style={styles.coffeePill}>
              <Coffee size={11} color="#B45309" />
              <Text style={styles.coffeeText}>Coffee & Chill</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
          hitSlop={8}
          accessibilityLabel="Close building details"
        >
          <X size={16} color="#64748B" />
        </TouchableOpacity>
      </View>

      <Text style={styles.fullName}>{building.fullName}</Text>

      <View style={styles.metaList}>
        <View style={styles.metaRow}>
          <MapPin size={14} color="#64748B" />
          <Text style={styles.metaText}>{building.address}</Text>
        </View>
        <View style={styles.metaRow}>
          <Clock size={14} color="#64748B" />
          <Text style={styles.metaText}>{building.workingHours}</Text>
        </View>
      </View>

      {building.images.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.photosRow}
        >
          {building.images.slice(0, 2).map((uri, idx) => (
            <BuildingPhoto
              key={`${building.id}-img-${idx}`}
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
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    gap: 10,
    shadowColor: "#0F172A",
    shadowOpacity: 0.16,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -6 },
    elevation: 12,
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#CBD5E1",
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
    color: "#64748B",
    textTransform: "capitalize",
  },
  coffeePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEF3C7",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  coffeeText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11,
    color: "#B45309",
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  fullName: {
    fontFamily: "Georama_800ExtraBold",
    fontSize: 19,
    color: "#1E293B",
    lineHeight: 24,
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
    color: "#64748B",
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
    backgroundColor: "#F1F5F9",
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
    color: "#334155",
    lineHeight: 19,
  },
  highlightsRow: {
    gap: 6,
  },
  highlightChip: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  highlightText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 11.5,
    color: "#334155",
  },
  mapsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#003C7D",
    borderRadius: 16,
    height: 46,
    marginTop: 2,
  },
  mapsButtonText: {
    fontFamily: "Onest_600SemiBold",
    fontSize: 15,
    color: "#FFFFFF",
  },
});
