"use client";

import { useState, useEffect } from "react";
import { MapPin, Loader2 } from "lucide-react";
import axios from "axios";

export default function LocationInput({
  label,
  placeholder,
  onLocationSelect,
  externalValue,
}) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (externalValue) {
      setQuery(externalValue);
      setShowDropdown(false);
    }
  }, [externalValue]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.length > 2 && showDropdown) {
        setIsSearching(true);
        try {
          const res = await axios.get(
            "https://nominatim.openstreetmap.org/search",
            {
              params: {
                format: "json",
                q: query,
                limit: 5,
              },
            }
          );
          setSuggestions(res.data);
        } catch (error) {
          console.error("Geocoding error:", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSuggestions([]);
      }
    }, 450);

    return () => clearTimeout(delayDebounceFn);
  }, [query, showDropdown]);

  const handleSelect = (place) => {
    const shortName = place.display_name.split(",").slice(0, 3).join(",");
    setQuery(shortName);
    setShowDropdown(false);

    onLocationSelect({
      name: shortName,
      coords: {
        lat: parseFloat(place.lat),
        lng: parseFloat(place.lon),
      },
    });
  };

  return (
    <div className="relative">
      {label && (
        <label className="block text-sm font-medium text-ink-muted mb-2">
          {label}
        </label>
      )}
      <div className="relative group">
        <MapPin className="h-4 w-4 text-ink-muted group-focus-within:text-signal transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowDropdown(true);
          }}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 rounded-lg bg-ground border border-line-strong text-ink placeholder:text-ink-muted/60 focus:border-signal focus:ring-2 focus:ring-signal/25 outline-none transition-colors text-sm"
        />
        {isSearching && (
          <Loader2 className="h-4 w-4 text-signal animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" />
        )}
      </div>

      {showDropdown && suggestions.length > 0 && (
        <ul className="absolute z-50 w-full mt-1.5 bg-surface-raised border border-line-strong rounded-lg shadow-2xl max-h-60 overflow-y-auto divide-y divide-line">
          {suggestions.map((place, idx) => (
            <li key={place.place_id || idx}>
              <button
                type="button"
                onClick={() => handleSelect(place)}
                className="w-full text-left px-3.5 py-2.5 hover:bg-signal/15 hover:text-ink text-sm text-ink transition-colors flex items-start gap-2.5"
              >
                <MapPin className="h-4 w-4 text-topo shrink-0 mt-0.5" />
                <span className="line-clamp-2">{place.display_name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
