import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Float "mo:core/Float";
import Order "mo:core/Order";

actor {
  type City = {
    name : Text;
    country : Text;
    latitude : Float;
    longitude : Float;
    temperature : Float;
    humidity : Nat;
    precipitation : Float;
    weatherCondition : Text; // "sunny", "cloudy", "rainy", "snowy"
    temperatureAnomaly : Float;
  };

  type Story = {
    title : Text;
    description : Text;
    imageUrl : Text;
    timestamp : Time.Time;
  };

  type GlobalStats = {
    averageTemperature : Float;
    hottestCity : Text;
    coldestCity : Text;
    totalCities : Nat;
  };

  let citiesData = Map.empty<Text, City>();
  let storiesData = Map.empty<Text, Story>();

  module City {
    public func compare(city1 : City, city2 : City) : Order.Order {
      Text.compare(city1.name, city2.name);
    };

    public func compareByTemperature(city1 : City, city2 : City) : Order.Order {
      Float.compare(city1.temperature, city2.temperature);
    };
  };

  module Story {
    public func compare(story1 : Story, story2 : Story) : Order.Order {
      Text.compare(story1.title, story2.title);
    };

    public func compareByTimestamp(story1 : Story, story2 : Story) : Order.Order {
      Int.compare(story1.timestamp, story2.timestamp);
    };
  };

  public shared ({ caller }) func addCity(city : City) : async () {
    citiesData.add(city.name, city);
  };

  public shared ({ caller }) func addStory(story : Story) : async () {
    storiesData.add(story.title, story);
  };

  public query ({ caller }) func searchCities(searchText : Text) : async [City] {
    let lowerSearch = searchText.toLower();
    citiesData.values().toArray().filter(
      func(city) {
        city.name.toLower().contains(#text lowerSearch);
      }
    );
  };

  public query ({ caller }) func getAllCities() : async [City] {
    citiesData.values().toArray().sort();
  };

  public query ({ caller }) func getCity(name : Text) : async ?City {
    citiesData.get(name);
  };

  public query ({ caller }) func getAllStories() : async [Story] {
    storiesData.values().toArray().sort();
  };

  public query ({ caller }) func getStory(title : Text) : async ?Story {
    storiesData.get(title);
  };

  public query ({ caller }) func getGlobalStats() : async ?GlobalStats {
    let cityArray = citiesData.values().toArray();
    let cityCount = cityArray.size();
    if (cityArray.size() == 0) { return null };
    var totalTemp = 0.0;
    var hottestCity : ?City = null;
    var coldestCity : ?City = null;
    var maxTemp = -1_000_000.0;
    var minTemp = 1_000_000.0;

    for (city in cityArray.values()) {
      totalTemp += city.temperature;
      if (city.temperature > maxTemp) {
        maxTemp := city.temperature;
        hottestCity := ?city;
      };
      if (city.temperature < minTemp) {
        minTemp := city.temperature;
        coldestCity := ?city;
      };
    };

    ?{
      averageTemperature = totalTemp / cityCount.toInt().toFloat();
      hottestCity = switch (hottestCity) {
        case (?city) { city.name };
        case (null) { "Unknown" };
      };
      coldestCity = switch (coldestCity) {
        case (?city) { city.name };
        case (null) { "Unknown" };
      };
      totalCities = cityCount;
    };
  };
};
