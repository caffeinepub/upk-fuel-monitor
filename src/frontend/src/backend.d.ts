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
    siteId: Principal;
    comments: string;
}
export interface TankCapacity {
    lastUpdated: bigint;
    updatedBy: Principal;
    fuelType: string;
    siteId: Principal;
    capacity: number;
}
export interface DailyPTTReportRequest {
    day: string;
    siteId: Principal;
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
    createSite(siteId: Principal, site: Site): Promise<void>;
    deleteSite(siteId: Principal): Promise<void>;
    getAllDailyFuelRecords(): Promise<Array<DailyFuelRecord>>;
    getAllSites(): Promise<Array<[Principal, Site]>>;
    getAllTankCapacities(): Promise<Array<[string, TankCapacity]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getConcatenatedInputStockTimes(day: string): Promise<string>;
    getDailyFuelRecord(siteId: Principal, day: string): Promise<DailyFuelRecord | null>;
    getDailyFuelRecordsForSite(siteId: Principal): Promise<Array<DailyFuelRecord>>;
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
    getSite(siteId: Principal): Promise<Site | null>;
    getStatusCategoryCounts(siteId: Principal): Promise<{
        warning: bigint;
        safe: bigint;
        critical: bigint;
    }>;
    getTankCapacitiesForSite(siteId: Principal): Promise<Array<TankCapacity>>;
    getTankCapacity(siteId: Principal, fuelType: string): Promise<TankCapacity | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateDailyFuelRecord(record: DailyFuelRecord): Promise<void>;
    updateSite(siteId: Principal, site: Site): Promise<void>;
    updateTankCapacity(capacity: TankCapacity): Promise<void>;
}
