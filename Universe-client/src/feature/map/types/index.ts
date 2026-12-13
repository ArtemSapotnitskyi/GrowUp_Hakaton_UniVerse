export type BuildingCategory = "faculty" | "library" | "food" | "admin";

export interface CampusBuilding {
  id: string;
  shortName: string;
  fullName: string;
  category: BuildingCategory;
  categories?: BuildingCategory[];
  facultyColor: string;
  center: [number, number]; // [lng, lat]
  height: number; // meters for 3D extrusion
  polygon: [number, number][]; // closed ring [[lng, lat], ...]
  showMarker?: boolean;
  address: string;
  workingHours: string;
  description: string;
  highlights: string[];
  images: string[];
}

export type MapCommand =
  | { type: "FLY_TO_BUILDING"; buildingId: string }
  | { type: "RESET_CAMERA"; is3D?: boolean }
  | { type: "TOGGLE_3D"; is3D: boolean }
  | { type: "ZOOM"; delta: number }
  | { type: "SELECT_BUILDING"; buildingId: string | null }
  | { type: "SET_FILTER"; visibleIds: string[] | null };

export type MapEvent =
  | { type: "MAP_READY" }
  | { type: "BUILDING_SELECTED"; buildingId: string }
  | { type: "MODE_CHANGED"; is3D: boolean };
