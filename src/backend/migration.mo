import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";

module {
  // Old types with Principal siteId
  type OldTankCapacity = {
    siteId : Principal;
    fuelType : Text;
    capacity : Float;
    lastUpdated : Int;
    updatedBy : Principal;
  };

  type OldDailyFuelRecord = {
    siteId : Principal;
    day : Text;
    fuelData : [FuelData];
    inputPerson : Text;
    inputStartTime : Int;
    comments : Text;
    createdBy : Principal;
  };

  // New types with Text siteId
  type NewTankCapacity = {
    siteId : Text;
    fuelType : Text;
    capacity : Float;
    lastUpdated : Int;
    updatedBy : Principal;
  };

  type NewDailyFuelRecord = {
    siteId : Text;
    day : Text;
    fuelData : [FuelData];
    inputPerson : Text;
    inputStartTime : Int;
    comments : Text;
    createdBy : Principal;
  };

  // Shared types
  type FuelData = {
    fuelType : Text;
    tankCapacity : Float;
    dailyStock : Float;
    dailyReceived : Float;
    dailyOutput : Float;
    stockAtTimeInput : Float;
    stockBeforeTankCar : Float;
    dailySales : Float;
    dailyDifference : Float;
    dailySalesRevenue : Float;
    dailyHOP : Float;
    inflowDuration : Float;
    startInputTime : Float;
    endInputTime : Float;
    totalStock : Float;
    comments : Text;
  };

  // Actor types
  type OldActor = {
    sites : Map.Map<Principal, Site>;
    tankCapacities : Map.Map<Text, OldTankCapacity>;
    fuelRecords : Map.Map<Text, OldDailyFuelRecord>;
    userProfiles : Map.Map<Principal, UserProfile>;
  };

  type NewActor = {
    sites : Map.Map<Text, Site>;
    tankCapacities : Map.Map<Text, NewTankCapacity>;
    fuelRecords : Map.Map<Text, NewDailyFuelRecord>;
    userProfiles : Map.Map<Principal, UserProfile>;
  };

  // Shared types
  type Site = {
    siteName : Text;
    address : Text;
    region : Text;
    isActive : Bool;
  };

  type UserProfile = {
    name : Text;
    email : Text;
    department : Text;
  };

  // Migration function
  public func run(old : OldActor) : NewActor {
    // Migrate sites
    let newSites = Map.empty<Text, Site>();
    for ((oldSiteId, site) in old.sites.entries()) {
      newSites.add(oldSiteId.toText(), site);
    };

    // Migrate tank capacities
    let newTankCapacities = old.tankCapacities.map<Text, OldTankCapacity, NewTankCapacity>(
      func(_key, oldCapacity) {
        {
          siteId = oldCapacity.siteId.toText();
          fuelType = oldCapacity.fuelType;
          capacity = oldCapacity.capacity;
          lastUpdated = oldCapacity.lastUpdated;
          updatedBy = oldCapacity.updatedBy;
        };
      }
    );

    // Migrate fuel records
    let newFuelRecords = old.fuelRecords.map<Text, OldDailyFuelRecord, NewDailyFuelRecord>(
      func(_key, oldRecord) {
        {
          siteId = oldRecord.siteId.toText();
          day = oldRecord.day;
          fuelData = oldRecord.fuelData;
          inputPerson = oldRecord.inputPerson;
          inputStartTime = oldRecord.inputStartTime;
          comments = oldRecord.comments;
          createdBy = oldRecord.createdBy;
        };
      }
    );

    {
      sites = newSites;
      tankCapacities = newTankCapacities;
      fuelRecords = newFuelRecords;
      userProfiles = old.userProfiles;
    };
  };
};
