import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import WebView, {
  type WebViewMessageEvent,
  type WebViewProps,
} from "react-native-webview";
import { CAMPUS_BUILDINGS, CAMPUS_CENTER } from "../data/campusBuildings";
import type { CampusBuilding, MapCommand, MapEvent } from "../types";
import { buildMapHtml } from "../utils/mapHtml";

interface WebViewHandle {
  injectJavaScript: (script: string) => void;
}

const NativeWebView = WebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebViewHandle> }
>;

export interface CampusMapViewHandle {
  flyToBuilding: (id: string) => void;
  resetCamera: (is3D?: boolean) => void;
  toggle3D: (is3D: boolean) => void;
  zoom: (delta: number) => void;
  setFilter: (visibleIds: string[] | null) => void;
}

export interface CampusMapViewProps {
  buildings?: CampusBuilding[];
  selectedBuildingId?: string | null;
  visibleBuildingIds?: string[] | null;
  onSelectBuilding: (buildingId: string) => void;
  onModeChange?: (is3D: boolean) => void;
}

/**
 * Interactive 3D MapLibre GL JS campus map rendered inside a WebView.
 * Exposes imperative camera controls and streams building selection events.
 */
export const CampusMapView = forwardRef<
  CampusMapViewHandle,
  CampusMapViewProps
>(function CampusMapView(
  {
    buildings = CAMPUS_BUILDINGS,
    selectedBuildingId = null,
    visibleBuildingIds = null,
    onSelectBuilding,
    onModeChange,
  },
  ref
) {
  const webViewRef = useRef<WebViewHandle>(null);
  const isReadyRef = useRef(false);
  const pendingCommandsRef = useRef<MapCommand[]>([]);
  const lastSelectedFromWebRef = useRef<string | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);

  const html = useMemo(
    () => buildMapHtml(buildings, CAMPUS_CENTER),
    [buildings]
  );

  const dispatchCommand = useCallback((command: MapCommand) => {
    if (!isReadyRef.current) {
      pendingCommandsRef.current.push(command);
      return;
    }
    const serialized = JSON.stringify(command);
    webViewRef.current?.injectJavaScript(
      `window.handleMapCommand && window.handleMapCommand(${serialized}); true;`
    );
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      flyToBuilding: (id: string) =>
        dispatchCommand({ type: "FLY_TO_BUILDING", buildingId: id }),
      resetCamera: (is3D?: boolean) =>
        dispatchCommand({ type: "RESET_CAMERA", is3D }),
      toggle3D: (is3D: boolean) =>
        dispatchCommand({ type: "TOGGLE_3D", is3D }),
      zoom: (delta: number) => dispatchCommand({ type: "ZOOM", delta }),
      setFilter: (visibleIds: string[] | null) =>
        dispatchCommand({ type: "SET_FILTER", visibleIds }),
    }),
    [dispatchCommand]
  );

  useEffect(() => {
    dispatchCommand({
      type: "SET_FILTER",
      visibleIds: visibleBuildingIds ?? null,
    });
  }, [visibleBuildingIds, dispatchCommand]);

  useEffect(() => {
    if (selectedBuildingId === lastSelectedFromWebRef.current) {
      lastSelectedFromWebRef.current = null;
      return;
    }
    dispatchCommand({
      type: "SELECT_BUILDING",
      buildingId: selectedBuildingId ?? null,
    });
  }, [selectedBuildingId, dispatchCommand]);

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const parsed = JSON.parse(event.nativeEvent.data) as MapEvent;
        if (parsed.type === "MAP_READY") {
          isReadyRef.current = true;
          setIsMapReady(true);

          if (pendingCommandsRef.current.length > 0) {
            const queued = [...pendingCommandsRef.current];
            pendingCommandsRef.current = [];
            queued.forEach((cmd) => dispatchCommand(cmd));
          }
        } else if (parsed.type === "BUILDING_SELECTED") {
          lastSelectedFromWebRef.current = parsed.buildingId;
          onSelectBuilding(parsed.buildingId);
        } else if (parsed.type === "MODE_CHANGED") {
          onModeChange?.(parsed.is3D);
        }
      } catch {
        // Ignore malformed non-JSON messages from WebView
      }
    },
    [dispatchCommand, onSelectBuilding, onModeChange]
  );

  return (
    <View style={styles.container}>
      <NativeWebView
        ref={webViewRef}
        source={{ html }}
        style={styles.webview}
        originWhitelist={["*"]}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        onMessage={handleMessage}
      />

      {!isMapReady && (
        <View style={styles.loadingOverlay} pointerEvents="none">
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color="#003C7D" />
            <Text style={styles.loadingText}>Loading 3D campus map...</Text>
          </View>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F2EE",
  },
  webview: {
    flex: 1,
    backgroundColor: "#F4F2EE",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#F4F2EE",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingCard: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E5EA",
    alignItems: "center",
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1C1C1E",
  },
});
