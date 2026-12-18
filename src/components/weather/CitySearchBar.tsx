import { FormEvent, useEffect, useState } from 'react';
import { CitySuggestion } from '../../types/dressing';
import { searchCitySuggestions } from '../../services/weather/searchCitySuggestions';
import { searchCityCoordinates } from '../../services/weather/searchCityCoordinates';

interface CitySearchBarProps {
  onSelectCity: (name: string, latitude: number, longitude: number) => void;
}

export function CitySearchBar(props: CitySearchBarProps) {
  const { onSelectCity } = props;

  const [cityInput, setCityInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);

  useEffect(
    function () {
      const trimmed = cityInput.trim();
      if (trimmed.length < 2) {
        setSuggestions([]);
        return;
      }

      const timer = window.setTimeout(async function () {
        const results = await searchCitySuggestions(trimmed);
        setSuggestions(results);
      }, 250);

      return function () {
        window.clearTimeout(timer);
      };
    },
    [cityInput]
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!cityInput.trim()) return;

    setSearching(true);
    try {
      const coords = await searchCityCoordinates(cityInput.trim());
      if (coords) {
        onSelectCity(coords.name, coords.latitude, coords.longitude);
        setCityInput('');
        setSuggestions([]);
      }
    } finally {
      setSearching(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="city-search-form">
      <div className="city-search-box">
        <input
          id="city-search-input"
          name="city-search"
          aria-label="Changer de ville"
          className="input-field"
          placeholder="Changer de ville (ex. Nice)"
          value={cityInput}
          onChange={function (event) {
            setCityInput(event.target.value);
          }}
        />

        {suggestions.length > 0 && (
          <div className="city-search-dropdown">
            {suggestions.map(function (item, index) {
              return (
                <button
                  key={`${item.name}-${index}`}
                  type="button"
                  className="city-suggestion-btn"
                  onClick={function () {
                    onSelectCity(item.name, item.latitude, item.longitude);
                    setCityInput('');
                    setSuggestions([]);
                  }}
                >
                  <strong>{item.name}</strong>
                  {item.country && <span className="caption"> • {item.country}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <button className="btn btn-primary" type="submit" disabled={searching}>
        {searching ? '…' : 'Actualiser'}
      </button>
    </form>
  );
}

