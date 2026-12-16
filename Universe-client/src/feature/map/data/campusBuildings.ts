import rawBuildings from "./campusBuildings.json";
import type { CampusBuilding } from "../types";

export const CAMPUS_CENTER: [number, number] = [18.6772, 50.2896];
export const CAMPUS_BUILDINGS = rawBuildings as CampusBuilding[];
