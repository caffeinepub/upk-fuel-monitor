import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface FuelData {
    tankCapacity: number;
    stockBeforeTankCar: number;
    endInputTime: number;
    startInputTime: number;
    dailyDifference: number;
    dailySales: number;
    dailyStock: number;
    totalStock: number;
    dailyReceived: number;
    dailyHOP: number;
    fuelType: string;
    inflowDuration: number;
    comments: string;
    dailyOutput: number;
    stockAtTimeInput: number;
    dailySalesRevenue: number;
}
export interface Site {
    region: string;
    isActive: boolean;
    siteName: string;
    address: string;
}
export interface DailyFuelRecord {
    day: string;
    inputPerson: string;
    inputStartTime: bigint;
    createdBy: Principal;
    fuelData: Array<FuelData>;
    siteId: string;
    comments: string;
}
export interface TankCapacity {
    lastUpdated: bigint;
    updatedBy: Principal;
    fuelType: string;
    siteId: string;
    capacity: number;
}
export interface DailyPTTReportRequest {
    day: string;
    siteId: string;
}
export interface UserProfile {
    name: string;
    email: string;
    department: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createDailyFuelRecord(record: DailyFuelRecord): Promise<void>;
    createSite(siteId: string, site: Site): Promise<void>;
    deleteSite(siteId: string): Promise<void>;
    getAllDailyFuelRecords(): Promise<Array<DailyFuelRecord>>;
    getAllSites(): Promise<Array<[string, Site]>>;
    getAllTankCapacities(): Promise<Array<[string, TankCapacity]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getConcatenatedInputStockTimes(day: string): Promise<string>;
    getDailyFuelRecord(siteId: string, day: string): Promise<DailyFuelRecord | null>;
    getDailyFuelRecordsForSite(siteId: string): Promise<Array<DailyFuelRecord>>;
    getDailyPTTReport(request: DailyPTTReportRequest): Promise<DailyFuelRecord | null>;
    getDashboardKPIs(): Promise<{
        warningCount: bigint;
        averageTankAvailability: number;
        safeCount: bigint;
        totalSites: bigint;
        unitsMarkedOff: bigint;
        averageHOP: number;
        criticalCount: bigint;
        totalFuelStock: number;
        activeSites: bigint;
    }>;
    getSite(siteId: string): Promise<Site | null>;
    getStatusCategoryCounts(siteId: string): Promise<{
        warning: bigint;
        safe: bigint;
        critical: bigint;
    }>;
    getTankCapacitiesForSite(siteId: string): Promise<Array<TankCapacity>>;
    getTankCapacity(siteId: string, fuelType: string): Promise<TankCapacity | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateDailyFuelRecord(record: DailyFuelRecord): Promise<void>;
    updateSite(siteId: string, site: Site): Promise<void>;
    updateTankCapacity(capacity: TankCapacity): Promise<void>;
}
