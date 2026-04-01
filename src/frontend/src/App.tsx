import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Droplets,
  Globe,
  Menu,
  Search,
  Thermometer,
  Wind,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { SiFacebook, SiInstagram, SiX } from "react-icons/si";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import type { City } from "./backend.d";
import { MOCK_CITIES } from "./data/mockCities";
import { useAllCities, useGlobalStats } from "./hooks/useQueries";

const GEO_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

function getTempColor(temp: number): string {
  if (temp < 0) return "#1E90FF";
  if (temp < 10) return "#87CEEB";
  if (temp < 20) return "#90EE90";
  if (temp < 30) return "#FFD700";
  if (temp < 40) return "#FF8C00";
  return "#FF4444";
}

function getTempLabel(temp: number): string {
  if (temp < 0) return "Freezing";
  if (temp < 10) return "Cold";
  if (temp < 20) return "Mild";
  if (temp < 30) return "Warm";
  if (temp < 40) return "Hot";
  return "Extreme Heat";
}

const STORIES = [
  {
    id: 1,
    title: "Arctic Glaciers Reach Critical Melting Point",
    description:
      "Scientists report unprecedented ice loss in Greenland and Antarctica as global temperatures climb. The accelerating melt threatens coastal cities worldwide with rising sea levels.",
    image: "/assets/generated/climate-glacier.dim_800x500.jpg",
    timestamp: "17 hrs ago",
    tag: "ARCTIC",
  },
  {
    id: 2,
    title: "Record Heatwaves Grip Major Cities",
    description:
      "Phoenix, Dubai, and Delhi report all-time temperature records as an unprecedented heat dome blankets major urban centers, straining power grids and endangering millions.",
    image: "/assets/generated/climate-heatwave.dim_800x500.jpg",
    timestamp: "1 day ago",
    tag: "HEATWAVE",
  },
  {
    id: 3,
    title: "Intensifying Storm Season Linked to Warming Oceans",
    description:
      "Climate scientists confirm that rising sea surface temperatures are fueling Category 5+ hurricanes at unprecedented rates, with this season already breaking historical records.",
    image: "/assets/generated/climate-storm.dim_800x500.jpg",
    timestamp: "2 days ago",
    tag: "STORMS",
  },
];

const NAV_LINKS = ["Home", "Interactive Map", "Data Sets", "Reports", "About"];

export default function App() {
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<[number, number]>([0, 20]);
  const [hoveredCity, setHoveredCity] = useState<City | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: backendCities = [] } = useAllCities();
  const { data: globalStats } = useGlobalStats();

  const cities: City[] = backendCities.length > 0 ? backendCities : MOCK_CITIES;

  const computedStats = {
    avgTemp:
      globalStats?.averageTemperature ??
      cities.reduce((s, c) => s + c.temperature, 0) / (cities.length || 1),
    hottest:
      globalStats?.hottestCity ??
      (cities.length
        ? cities.reduce((a, b) => (a.temperature > b.temperature ? a : b)).name
        : "N/A"),
    coldest:
      globalStats?.coldestCity ??
      (cities.length
        ? cities.reduce((a, b) => (a.temperature < b.temperature ? a : b)).name
        : "N/A"),
  };

  const hottestCity = cities.find((c) => c.name === computedStats.hottest);
  const coldestCity = cities.find((c) => c.name === computedStats.coldest);

  const handleSearchChange = useCallback((val: string) => {
    setSearchQuery(val);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedQuery(val);
    }, 300);
  }, []);

  const filteredCities = debouncedQuery.trim()
    ? cities.filter(
        (c) =>
          c.name.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
          c.country.toLowerCase().includes(debouncedQuery.toLowerCase()),
      )
    : [];

  const handleCitySelect = (city: City) => {
    setCenter([city.longitude, city.latitude]);
    setZoom(4);
    setSelectedCity(city);
    setSearchQuery(city.name);
    setShowDropdown(false);
  };

  const handleSearch = () => {
    if (filteredCities.length > 0) {
      handleCitySelect(filteredCities[0]);
    }
  };

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B1220] text-[#EAF2FF] font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-[#0F1E33] border-b border-[#253551]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div
            className="flex items-center gap-2 shrink-0"
            data-ocid="nav.link"
          >
            <Globe className="w-6 h-6 text-[#6FC6FF]" />
            <span className="font-bold text-sm sm:text-base tracking-widest uppercase text-[#EAF2FF]">
              Global Climate Tracker
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase().replace(" ", "-")}`}
                className="px-3 py-1.5 text-sm text-[#A9B7CC] hover:text-[#6FC6FF] transition-colors tracking-wide"
                data-ocid="nav.link"
              >
                {link}
              </a>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-[#A9B7CC] hidden sm:block" />
            <button
              type="button"
              className="md:hidden text-[#A9B7CC] hover:text-[#6FC6FF]"
              onClick={() => setMobileMenuOpen((o) => !o)}
              data-ocid="nav.toggle"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden bg-[#0F1E33] border-t border-[#253551] overflow-hidden"
            >
              <nav className="flex flex-col px-4 py-2 gap-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link}
                    href={`#${link.toLowerCase().replace(" ", "-")}`}
                    className="py-2 text-sm text-[#A9B7CC] hover:text-[#6FC6FF] transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                    data-ocid="nav.link"
                  >
                    {link}
                  </a>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero + Map Section */}
      <section id="interactive-map" className="relative">
        {/* Search Bar */}
        <div className="max-w-3xl mx-auto px-4 pt-8 pb-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-center text-xs uppercase tracking-[0.3em] text-[#A9B7CC] mb-4">
              Real-time Global Temperature Monitor
            </h1>
            <div ref={searchRef} className="relative">
              <div className="flex items-center gap-2 bg-[#0F1E33] border border-[#253551] rounded-full px-4 py-2 shadow-glow focus-within:border-[#6FC6FF] transition-colors">
                <Search className="w-4 h-4 text-[#A9B7CC] shrink-0" />
                <Input
                  type="text"
                  placeholder="Search cities or countries..."
                  value={searchQuery}
                  onChange={(e) => {
                    handleSearchChange(e.target.value);
                    setShowDropdown(true);
                  }}
                  onFocus={() => setShowDropdown(true)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="border-0 bg-transparent text-[#EAF2FF] placeholder:text-[#A9B7CC] focus-visible:ring-0 focus-visible:ring-offset-0 text-sm flex-1"
                  data-ocid="search.input"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setDebouncedQuery("");
                      setShowDropdown(false);
                    }}
                    className="text-[#A9B7CC] hover:text-[#EAF2FF]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <Button
                  onClick={handleSearch}
                  className="rounded-full bg-[#6FC6FF] text-[#0B1220] hover:bg-[#5AB5EE] text-xs font-bold px-4 h-8 shrink-0"
                  data-ocid="search.button"
                >
                  Search
                </Button>
              </div>

              {/* Dropdown */}
              <AnimatePresence>
                {showDropdown && filteredCities.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="absolute top-full mt-2 left-0 right-0 bg-[#0F1E33] border border-[#253551] rounded-xl overflow-hidden z-50 shadow-xl search-dropdown max-h-64 overflow-y-auto"
                    data-ocid="search.popover"
                  >
                    {filteredCities.map((city, idx) => (
                      <button
                        type="button"
                        key={`${city.name}-${idx}`}
                        onClick={() => handleCitySelect(city)}
                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#15233A] transition-colors text-left"
                        data-ocid={`search.item.${idx + 1}`}
                      >
                        <div>
                          <div className="text-sm font-medium text-[#EAF2FF]">
                            {city.name}
                          </div>
                          <div className="text-xs text-[#A9B7CC]">
                            {city.country}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className="text-sm font-bold"
                            style={{ color: getTempColor(city.temperature) }}
                          >
                            {city.temperature.toFixed(1)}°C
                          </span>
                          <span className="text-xs text-[#A9B7CC]">
                            {city.weatherCondition}
                          </span>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* World Map */}
        <div
          className="relative w-full bg-[#0B1220] border-y border-[#253551]"
          style={{ height: "clamp(320px, 55vw, 600px)" }}
        >
          <ComposableMap
            projection="geoMercator"
            projectionConfig={{ scale: 130 }}
            style={{ width: "100%", height: "100%", background: "#0B1220" }}
          >
            <ZoomableGroup
              zoom={zoom}
              center={center}
              onMoveEnd={({ zoom: z, coordinates }) => {
                setZoom(z);
                setCenter(coordinates as [number, number]);
              }}
              maxZoom={12}
              minZoom={1}
            >
              <Geographies geography={GEO_URL}>
                {({ geographies }) =>
                  geographies.map((geo) => (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill="#15233A"
                      stroke="#253551"
                      strokeWidth={0.5}
                      style={{
                        default: { outline: "none" },
                        hover: { fill: "#1A2D49", outline: "none" },
                        pressed: { outline: "none" },
                      }}
                    />
                  ))
                }
              </Geographies>

              {cities.map((city, idx) => (
                <Marker
                  key={`${city.name}-${idx}`}
                  coordinates={[city.longitude, city.latitude]}
                  onMouseEnter={(evt) => {
                    const rect = (evt.target as Element)
                      .closest("svg")
                      ?.getBoundingClientRect();
                    if (rect) {
                      setTooltipPos({
                        x: (evt as MouseEvent).clientX - rect.left,
                        y: (evt as MouseEvent).clientY - rect.top,
                      });
                    }
                    setHoveredCity(city);
                  }}
                  onMouseLeave={() => setHoveredCity(null)}
                  onClick={() => {
                    setSelectedCity(
                      selectedCity?.name === city.name ? null : city,
                    );
                    setCenter([city.longitude, city.latitude]);
                    setZoom((z) => Math.max(z, 3));
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <circle
                    r={5 / zoom}
                    fill={getTempColor(city.temperature)}
                    fillOpacity={0.9}
                    stroke="#0B1220"
                    strokeWidth={1 / zoom}
                    className="city-dot-glow"
                  />
                  <circle
                    r={9 / zoom}
                    fill={getTempColor(city.temperature)}
                    fillOpacity={0.2}
                    stroke="none"
                  />
                </Marker>
              ))}
            </ZoomableGroup>
          </ComposableMap>

          {/* Tooltip */}
          <AnimatePresence>
            {hoveredCity && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute pointer-events-none z-30 bg-[#0F1E33] border border-[#253551] rounded-lg px-3 py-2 shadow-xl text-xs"
                style={{
                  left: Math.min(tooltipPos.x + 12, window.innerWidth - 180),
                  top: tooltipPos.y - 40,
                }}
              >
                <div className="font-bold text-[#EAF2FF]">
                  {hoveredCity.name}
                </div>
                <div className="text-[#A9B7CC]">{hoveredCity.country}</div>
                <div
                  className="font-bold mt-0.5"
                  style={{ color: getTempColor(hoveredCity.temperature) }}
                >
                  {hoveredCity.temperature.toFixed(1)}°C
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* City Popup */}
          <AnimatePresence>
            {selectedCity && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="absolute top-4 right-4 z-40 bg-[#0F1E33] border border-[#253551] rounded-xl p-4 w-52 shadow-2xl"
                data-ocid="map.card"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-bold text-sm text-[#EAF2FF]">
                      {selectedCity.name}
                    </div>
                    <div className="text-xs text-[#A9B7CC]">
                      {selectedCity.country}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCity(null)}
                    className="text-[#A9B7CC] hover:text-[#EAF2FF] ml-2"
                    data-ocid="map.close_button"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div
                  className="text-3xl font-bold mb-1"
                  style={{ color: getTempColor(selectedCity.temperature) }}
                >
                  {selectedCity.temperature.toFixed(1)}°C
                </div>
                <div className="text-xs text-[#A9B7CC] mb-3">
                  {getTempLabel(selectedCity.temperature)}
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 text-[#A9B7CC]">
                    <Thermometer className="w-3 h-3 text-[#6FC6FF]" />
                    Anomaly:{" "}
                    <span className="text-[#EAF2FF] font-medium">
                      +{selectedCity.temperatureAnomaly.toFixed(1)}°C
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#A9B7CC]">
                    <Droplets className="w-3 h-3 text-[#6FC6FF]" />
                    Humidity:{" "}
                    <span className="text-[#EAF2FF] font-medium">
                      {Number(selectedCity.humidity)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[#A9B7CC]">
                    <Wind className="w-3 h-3 text-[#6FC6FF]" />
                    <span className="text-[#EAF2FF] font-medium">
                      {selectedCity.weatherCondition}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Zoom Controls */}
          <div className="absolute bottom-4 left-4 z-30 flex flex-col gap-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(z * 1.5, 12))}
              className="w-8 h-8 bg-[#0F1E33] border border-[#253551] rounded flex items-center justify-center text-[#A9B7CC] hover:text-[#6FC6FF] hover:border-[#6FC6FF] transition-colors"
              data-ocid="map.primary_button"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(z / 1.5, 1))}
              className="w-8 h-8 bg-[#0F1E33] border border-[#253551] rounded flex items-center justify-center text-[#A9B7CC] hover:text-[#6FC6FF] hover:border-[#6FC6FF] transition-colors"
              data-ocid="map.secondary_button"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>

          {/* Legend */}
          <div className="absolute bottom-4 right-4 z-30 bg-[#0F1E33]/90 border border-[#253551] rounded-lg p-2">
            <div className="text-[10px] uppercase tracking-wider text-[#A9B7CC] mb-1.5 text-center">
              Temperature
            </div>
            <div
              className="w-28 h-2 rounded-full mb-1"
              style={{
                background:
                  "linear-gradient(to right, #1E90FF, #87CEEB, #90EE90, #FFD700, #FF8C00, #FF4444)",
              }}
            />
            <div className="flex justify-between text-[9px] text-[#A9B7CC]">
              <span>Cold</span>
              <span>Hot</span>
            </div>
          </div>
        </div>
      </section>

      {/* Climate Data Section */}
      <section
        id="data-sets"
        className="bg-[#0F1E33] border-b border-[#253551]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h2 className="text-xs uppercase tracking-[0.3em] text-[#6FC6FF] mb-6">
            Recent Climate Data
          </h2>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-[#111C2E] border border-[#253551] rounded-xl overflow-hidden"
            data-ocid="climate.card"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#253551]">
              <MetricBlock
                label="Avg. Global Temperature"
                value={`${computedStats.avgTemp.toFixed(1)}°C`}
                sub="+1.2°C vs 1990 baseline"
                color="#FFD700"
              />
              <MetricBlock
                label="Hottest City"
                value={computedStats.hottest}
                sub={
                  hottestCity
                    ? `${hottestCity.temperature.toFixed(1)}°C · ${hottestCity.country}`
                    : ""
                }
                color="#FF4444"
              />
              <MetricBlock
                label="Coldest City"
                value={computedStats.coldest}
                sub={
                  coldestCity
                    ? `${coldestCity.temperature.toFixed(1)}°C · ${coldestCity.country}`
                    : ""
                }
                color="#1E90FF"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* City Grid */}
      <section id="reports" className="bg-[#0B1220] border-b border-[#253551]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h2 className="text-xs uppercase tracking-[0.3em] text-[#6FC6FF] mb-6">
            City Temperature Index
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {cities.slice(0, 20).map((city, idx) => (
              <motion.button
                key={`${city.name}-${idx}`}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.03 }}
                onClick={() => handleCitySelect(city)}
                className="bg-[#111C2E] hover:bg-[#15233A] border border-[#253551] hover:border-[#6FC6FF]/40 rounded-xl p-3 text-left transition-all"
                data-ocid={`cities.item.${idx + 1}`}
              >
                <div
                  className="text-lg font-bold"
                  style={{ color: getTempColor(city.temperature) }}
                >
                  {city.temperature.toFixed(0)}°C
                </div>
                <div className="text-xs font-medium text-[#EAF2FF] mt-0.5 truncate">
                  {city.name}
                </div>
                <div className="text-[10px] text-[#A9B7CC] truncate">
                  {city.country}
                </div>
                <div
                  className="text-[9px] mt-1 rounded-full px-1.5 py-0.5 inline-block font-medium"
                  style={{
                    background: `${getTempColor(city.temperature)}22`,
                    color: getTempColor(city.temperature),
                  }}
                >
                  {city.weatherCondition}
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Stories Section */}
      <section id="about" className="bg-[#0B1220]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="text-xs uppercase tracking-[0.3em] text-[#6FC6FF] mb-2">
            Global Stories
          </h2>
          <p className="text-[#A9B7CC] text-sm mb-8">
            Latest dispatches from the world's climate frontlines
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {STORIES.map((story, idx) => (
              <motion.article
                key={story.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="bg-[#111C2E] border border-[#253551] rounded-xl overflow-hidden hover:border-[#6FC6FF]/40 transition-colors group cursor-pointer"
                data-ocid={`stories.item.${idx + 1}`}
              >
                <div className="relative overflow-hidden h-48">
                  <img
                    src={story.image}
                    alt={story.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111C2E] via-transparent to-transparent" />
                  <span className="absolute top-3 left-3 text-[10px] font-bold tracking-widest px-2 py-1 rounded bg-[#6FC6FF]/20 text-[#6FC6FF] border border-[#6FC6FF]/30">
                    {story.tag}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-bold text-[#EAF2FF] leading-snug mb-2 group-hover:text-[#6FC6FF] transition-colors">
                    {story.title}
                  </h3>
                  <p className="text-xs text-[#A9B7CC] leading-relaxed line-clamp-3">
                    {story.description}
                  </p>
                  <div className="mt-3 text-[10px] text-[#6FC6FF]/70 uppercase tracking-wider">
                    {story.timestamp}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F1E33] border-t border-[#253551]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
            {/* Logo */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Globe className="w-5 h-5 text-[#6FC6FF]" />
                <span className="font-bold text-sm tracking-widest uppercase text-[#EAF2FF]">
                  Global Climate Tracker
                </span>
              </div>
              <p className="text-xs text-[#A9B7CC] leading-relaxed">
                Monitoring Earth's vital signs in real time. Data-driven
                insights for a changing planet.
              </p>
            </div>

            {/* Links */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-[#6FC6FF] mb-3">
                  Navigate
                </h4>
                <div className="space-y-2">
                  {["Home", "Interactive Map", "Data Sets"].map((l) => (
                    <a
                      key={l}
                      href="/"
                      className="block text-xs text-[#A9B7CC] hover:text-[#EAF2FF] transition-colors"
                    >
                      {l}
                    </a>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-[10px] uppercase tracking-widest text-[#6FC6FF] mb-3">
                  Resources
                </h4>
                <div className="space-y-2">
                  {["Reports", "About", "API"].map((l) => (
                    <a
                      key={l}
                      href="/"
                      className="block text-xs text-[#A9B7CC] hover:text-[#EAF2FF] transition-colors"
                    >
                      {l}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Social */}
            <div>
              <h4 className="text-[10px] uppercase tracking-widest text-[#6FC6FF] mb-3">
                Follow
              </h4>
              <div className="flex gap-3">
                <a
                  href="/"
                  className="w-8 h-8 flex items-center justify-center rounded bg-[#15233A] border border-[#253551] text-[#A9B7CC] hover:text-[#6FC6FF] hover:border-[#6FC6FF]/40 transition-colors"
                >
                  <SiX className="w-3.5 h-3.5" />
                </a>
                <a
                  href="/"
                  className="w-8 h-8 flex items-center justify-center rounded bg-[#15233A] border border-[#253551] text-[#A9B7CC] hover:text-[#6FC6FF] hover:border-[#6FC6FF]/40 transition-colors"
                >
                  <SiFacebook className="w-3.5 h-3.5" />
                </a>
                <a
                  href="/"
                  className="w-8 h-8 flex items-center justify-center rounded bg-[#15233A] border border-[#253551] text-[#A9B7CC] hover:text-[#6FC6FF] hover:border-[#6FC6FF]/40 transition-colors"
                >
                  <SiInstagram className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-[#253551] pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-[10px] text-[#A9B7CC]">
            <span>
              © {new Date().getFullYear()}. Built with ❤️ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                className="text-[#6FC6FF] hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                caffeine.ai
              </a>
            </span>
            <div className="flex gap-4">
              <a href="/" className="hover:text-[#EAF2FF] transition-colors">
                Privacy Policy
              </a>
              <a href="/" className="hover:text-[#EAF2FF] transition-colors">
                Terms of Use
              </a>
              <a href="/" className="hover:text-[#EAF2FF] transition-colors">
                Data Sources
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function MetricBlock({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <div className="p-6 sm:p-8">
      <div className="text-[10px] uppercase tracking-[0.2em] text-[#A9B7CC] mb-3">
        {label}
      </div>
      <div className="text-2xl sm:text-3xl font-bold mb-1" style={{ color }}>
        {value}
      </div>
      <div className="text-xs text-[#A9B7CC]">{sub}</div>
    </div>
  );
}
