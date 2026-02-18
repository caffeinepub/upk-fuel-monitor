import Array "mo:core/Array";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import List "mo:core/List";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Int32 "mo:core/Int32";
import Principal "mo:core/Principal";
import Int "mo:core/Int";
import Migration "migration";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

// Apply migration from old version of this specific actor if needed
(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Type
  public type UserProfile = {
    name : Text;
    email : Text;
    department : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Data Types
  type FuelData = {
    fuelType : Text; // Identifies the type of fuel (e.g., diesel, petrol)
    tankCapacity : Float; // Total tank capacity for the site
    dailyStock : Float; // Daily stock value in liters
    dailyReceived : Float; // Fuel received per day in liters
    dailyOutput : Float; // Fuel output per day in liters
    stockAtTimeInput : Float; // Stock at the time of data input
    stockBeforeTankCar : Float; // Stock before the tank car arrived
    dailySales : Float; // Daily sales in liters
    dailyDifference : Float; // Difference between input and output
    dailySalesRevenue : Float; // Daily sales revenue
    dailyHOP : Float; // Hours of operation (HOP) for the day
    inflowDuration : Float; // Duration of fuel inflow in hours
    startInputTime : Float; // Start time of data input in hours
    endInputTime : Float; // End time of data input in hours
    totalStock : Float; // Total stock in liters
    comments : Text; // Open text for comments or clarifications
  };

  type Site = {
    siteName : Text; // Name of the site
    address : Text; // Physical address of the site
    region : Text; // Region where the site is located
    isActive : Bool; // Indicates if the site is active (operational)
  };

  type TankCapacity = {
    siteId : Text;
    fuelType : Text;
    capacity : Float;
    lastUpdated : Int;
    updatedBy : Principal;
  };

  type DailyFuelRecord = {
    siteId : Text; // Unique identifier for the site
    day : Text; // Date for the record (format: YYYY-MM-DD)
    fuelData : [FuelData]; // List of fuel data for the day
    inputPerson : Text; // Name of the person inputting the data
    inputStartTime : Int; // Start time of data input (Unix timestamp)
    comments : Text; // Additional comments
    createdBy : Principal; // User who created the record
  };

  let sites = Map.empty<Text, Site>();
  let tankCapacities = Map.empty<Text, TankCapacity>(); // Key: siteId#fuelType
  let fuelRecords = Map.empty<Text, DailyFuelRecord>(); // Key: siteId#day

  // Module for FuelData comparison
  module FuelData {
    public func compareByDay(data1 : FuelData, data2 : FuelData) : Order.Order {
      Text.compare(data1.fuelType, data2.fuelType);
    };
  };

  // Module for DailyFuelRecord comparison
  module DailyFuelRecord {
    public func compareByDay(record1 : DailyFuelRecord, record2 : DailyFuelRecord) : Order.Order {
      Text.compare(record1.day, record2.day);
    };
  };

  type DailyPTTReportRequest = {
    siteId : Text;
    day : Text;
  };

  // Site Management (Admin Only)
  public shared ({ caller }) func createSite(siteId : Text, site : Site) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create sites");
    };
    sites.add(siteId, site);
  };

  public shared ({ caller }) func updateSite(siteId : Text, site : Site) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update sites");
    };
    switch (sites.get(siteId)) {
      case null { Runtime.trap("Site not found") };
      case (?_) { sites.add(siteId, site) };
    };
  };

  public shared ({ caller }) func deleteSite(siteId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete sites");
    };
    sites.remove(siteId);
  };

  public query ({ caller }) func getSite(siteId : Text) : async ?Site {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sites");
    };
    sites.get(siteId);
  };

  public query ({ caller }) func getAllSites() : async [(Text, Site)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view sites");
    };
    sites.entries().toArray();
  };

  // Tank Capacity Management (Admin Only)
  public shared ({ caller }) func updateTankCapacity(capacity : TankCapacity) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update tank capacity");
    };
    let key = capacity.siteId # "#" # capacity.fuelType;
    let updatedCapacity = {
      siteId = capacity.siteId;
      fuelType = capacity.fuelType;
      capacity = capacity.capacity;
      lastUpdated = Time.now();
      updatedBy = caller;
    };
    tankCapacities.add(key, updatedCapacity);
  };

  public query ({ caller }) func getTankCapacity(siteId : Text, fuelType : Text) : async ?TankCapacity {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view tank capacity");
    };
    let key = siteId # "#" # fuelType;
    tankCapacities.get(key);
  };

  public query ({ caller }) func getAllTankCapacities() : async [(Text, TankCapacity)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view tank capacities");
    };
    tankCapacities.entries().toArray();
  };

  public query ({ caller }) func getTankCapacitiesForSite(siteId : Text) : async [TankCapacity] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view tank capacities");
    };
    let allCapacities = tankCapacities.values().toArray();
    allCapacities.filter(func(cap) { cap.siteId == siteId });
  };

  // Daily Fuel Record Management (User Level)
  public shared ({ caller }) func createDailyFuelRecord(record : DailyFuelRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create fuel records");
    };
    let key = record.siteId # "#" # record.day;
    let recordWithCreator = {
      siteId = record.siteId;
      day = record.day;
      fuelData = record.fuelData;
      inputPerson = record.inputPerson;
      inputStartTime = record.inputStartTime;
      comments = record.comments;
      createdBy = caller;
    };
    fuelRecords.add(key, recordWithCreator);
  };

  public shared ({ caller }) func updateDailyFuelRecord(record : DailyFuelRecord) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update fuel records");
    };
    let key = record.siteId # "#" # record.day;
    switch (fuelRecords.get(key)) {
      case null { Runtime.trap("Fuel record not found") };
      case (?existingRecord) {
        // Allow update if user is the creator or an admin
        if (existingRecord.createdBy != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only update your own records");
        };
        let updatedRecord = {
          siteId = record.siteId;
          day = record.day;
          fuelData = record.fuelData;
          inputPerson = record.inputPerson;
          inputStartTime = record.inputStartTime;
          comments = record.comments;
          createdBy = existingRecord.createdBy;
        };
        fuelRecords.add(key, updatedRecord);
      };
    };
  };

  public query ({ caller }) func getDailyFuelRecord(siteId : Text, day : Text) : async ?DailyFuelRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view fuel records");
    };
    let key = siteId # "#" # day;
    fuelRecords.get(key);
  };

  public query ({ caller }) func getDailyFuelRecordsForSite(siteId : Text) : async [DailyFuelRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view fuel records");
    };
    let records = fuelRecords.values().toArray();
    let filtered = records.filter(func(record) { record.siteId == siteId });
    filtered.sort(DailyFuelRecord.compareByDay);
  };

  public query ({ caller }) func getAllDailyFuelRecords() : async [DailyFuelRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view fuel records");
    };
    let records = fuelRecords.values().toArray();
    records.sort(DailyFuelRecord.compareByDay);
  };

  // Daily PTT Report (User Level)
  public query ({ caller }) func getDailyPTTReport(request : DailyPTTReportRequest) : async ?DailyFuelRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view PTT reports");
    };
    if (request.day == "") {
      Runtime.trap("Date is required");
    };
    let key = request.siteId # "#" # request.day;
    fuelRecords.get(key);
  };

  // Dashboard KPIs (User Level)
  public query ({ caller }) func getDashboardKPIs() : async {
    totalFuelStock : Float;
    totalSites : Nat;
    activeSites : Nat;
    averageHOP : Float;
    averageTankAvailability : Float;
    criticalCount : Nat;
    warningCount : Nat;
    safeCount : Nat;
    unitsMarkedOff : Nat;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view dashboard KPIs");
    };

    let allSites = sites.values().toArray();
    let allRecords = fuelRecords.values().toArray();
    let allCapacities = tankCapacities.values().toArray();

    var totalStock : Float = 0.0;
    var totalHOP : Float = 0.0;
    var hopCount : Nat = 0;
    var totalAvailability : Float = 0.0;
    var availabilityCount : Nat = 0;
    var criticalCount : Nat = 0;
    var warningCount : Nat = 0;
    var safeCount : Nat = 0;
    var unitsOff : Nat = 0;

    for (record in allRecords.values()) {
      for (fuelData in record.fuelData.values()) {
        totalStock += fuelData.totalStock;
        totalHOP += fuelData.dailyHOP;
        hopCount += 1;

        // Calculate availability
        if (fuelData.tankCapacity > 0.0) {
          let availability = (fuelData.totalStock / fuelData.tankCapacity) * 100.0;
          totalAvailability += availability;
          availabilityCount += 1;

          // Categorize status
          if (availability < 25.0) {
            criticalCount += 1;
          } else if (availability < 50.0) {
            warningCount += 1;
          } else {
            safeCount += 1;
          };
        };
      };
    };

    for (site in allSites.values()) {
      if (not site.isActive) {
        unitsOff += 1;
      };
    };

    let avgHOP = if (hopCount > 0) { totalHOP / hopCount.toFloat() } else { 0.0 };
    let avgAvailability = if (availabilityCount > 0) {
      totalAvailability / availabilityCount.toFloat();
    } else { 0.0 };
    let activeSites = if (allSites.size() > 0) {
      Int.abs(allSites.size() - unitsOff);
    } else { 0 };

    {
      totalFuelStock = totalStock;
      totalSites = allSites.size();
      activeSites = activeSites;
      averageHOP = avgHOP;
      averageTankAvailability = avgAvailability;
      criticalCount = criticalCount;
      warningCount = warningCount;
      safeCount = safeCount;
      unitsMarkedOff = unitsOff;
    };
  };

  public query ({ caller }) func getStatusCategoryCounts(siteId : Text) : async {
    critical : Nat;
    warning : Nat;
    safe : Nat;
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view status counts");
    };

    let records = fuelRecords.values().toArray();
    var criticalCount = 0;
    var warningCount = 0;
    var safeCount = 0;

    let filteredRecords = records.filter(func(record) { record.siteId == siteId });

    for (record in filteredRecords.values()) {
      for (fuelData in record.fuelData.values()) {
        if (fuelData.tankCapacity > 0.0) {
          let availability = (fuelData.totalStock / fuelData.tankCapacity) * 100.0;
          if (availability < 25.0) {
            criticalCount += 1;
          } else if (availability < 50.0) {
            warningCount += 1;
          } else {
            safeCount += 1;
          };
        };
      };
    };

    {
      critical = criticalCount;
      warning = warningCount;
      safe = safeCount;
    };
  };

  public query ({ caller }) func getConcatenatedInputStockTimes(day : Text) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view input stock times");
    };

    let dailyRecords = fuelRecords.values().toArray();
    let uniqueInputTimes = Set.empty<Float>();

    for (record in dailyRecords.values()) {
      if (record.day == day) {
        for (fuelData in record.fuelData.values()) {
          uniqueInputTimes.add(fuelData.startInputTime);
        };
      };
    };

    let inputTimesList = List.empty<Text>();

    for (time in uniqueInputTimes.values()) {
      let formattedTime = formatTime(time);
      inputTimesList.add(formattedTime);
    };

    inputTimesList.toArray().values().join(", ");
  };

  func formatTime(time : Float) : Text {
    let totalMinutes = time.toInt();
    let hours = totalMinutes / 60;
    let minutes = totalMinutes % 60;
    let formattedHours = if (hours < 10) { "0" # hours.toText() } else { hours.toText() };
    let formattedMinutes = if (minutes < 10) { "0" # minutes.toText() } else {
      minutes.toText();
    };
    formattedHours # ":" # formattedMinutes;
  };

  func calculateAverageHOP(record : DailyFuelRecord) : Float {
    if (record.fuelData.size() == 0) {
      return 0.0;
    };

    // Initialize totalHOP as Float
    var totalHOP : Float = 0.0;

    for (fuelData in record.fuelData.values()) {
      totalHOP += fuelData.dailyHOP;
    };

    totalHOP / record.fuelData.size().toFloat();
  };
};
