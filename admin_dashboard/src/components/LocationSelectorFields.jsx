import React, { useMemo, useState } from 'react';
import Select from 'react-select';
import { Country, State, City } from 'country-state-city';

export const MANUAL_CITY_VALUE = '__MANUAL__';

export const ASIAN_COUNTRY_CODES = new Set([
  'AF', 'AM', 'AZ', 'BH', 'BD', 'BT', 'BN', 'KH', 'CN', 'CY',
  'GE', 'HK', 'IN', 'ID', 'IR', 'IQ', 'IL', 'JP', 'JO', 'KZ',
  'KW', 'KG', 'LA', 'LB', 'MO', 'MY', 'MV', 'MN', 'MM', 'NP',
  'KP', 'OM', 'PK', 'PS', 'PH', 'QA', 'SA', 'SG', 'KR', 'LK',
  'SY', 'TW', 'TJ', 'TH', 'TL', 'TR', 'TM', 'AE', 'UZ', 'VN', 'YE',
]);

export const getAsianCountries = () =>
  Country.getAllCountries()
    .filter((c) => ASIAN_COUNTRY_CODES.has(c.isoCode))
    .sort((a, b) => a.name.localeCompare(b.name));

/**
 * Resolve Nominatim address details into canonical Asian country, state, city, and manual-city flag.
 */
export function resolveAsianLocationFromAddress(addressDetails = {}) {
  const asianCountries = getAsianCountries();
  const fullCity =
    addressDetails.city ||
    addressDetails.town ||
    addressDetails.village ||
    addressDetails.county ||
    '';
  const rawState = addressDetails.state || '';
  const rawCountry = addressDetails.country || '';
  const rawCountryCode = (addressDetails.country_code || '').toUpperCase();
  const pincode = addressDetails.postcode || '';

  const matchedCountryEntry =
    asianCountries.find((c) => c.isoCode === rawCountryCode) ||
    asianCountries.find((c) => c.name.toLowerCase() === rawCountry.trim().toLowerCase()) ||
    null;
  const country = matchedCountryEntry ? matchedCountryEntry.name : rawCountry || 'India';

  const resolvedStates = matchedCountryEntry
    ? State.getStatesOfCountry(matchedCountryEntry.isoCode)
    : [];
  const normalizedStateQuery = rawState.replace(/^nct of\s+/i, '').trim().toLowerCase();
  const matchedStateEntry = resolvedStates.find(
    (s) =>
      s.name.toLowerCase() === normalizedStateQuery ||
      s.name.toLowerCase() === rawState.trim().toLowerCase()
  );
  const state = matchedStateEntry ? matchedStateEntry.name : rawState;

  let city = fullCity;
  let shouldUseManualCity = false;
  if (fullCity) {
    if (matchedCountryEntry && matchedStateEntry) {
      const matchedCityEntry = City.getCitiesOfState(
        matchedCountryEntry.isoCode,
        matchedStateEntry.isoCode
      ).find((c) => c.name.toLowerCase() === fullCity.trim().toLowerCase());
      if (matchedCityEntry) {
        city = matchedCityEntry.name;
      } else {
        shouldUseManualCity = true;
      }
    } else {
      shouldUseManualCity = true;
    }
  }

  return { country, state, city, pincode, shouldUseManualCity };
}

/**
 * Check whether a city exists in country-state-city for the given country and state.
 */
export function isKnownLibraryCity(countryName, stateName, cityName) {
  if (!countryName?.trim() || !stateName?.trim() || !cityName?.trim()) return false;
  const matchedCountry = getAsianCountries().find(
    (c) => c.name.toLowerCase() === countryName.trim().toLowerCase()
  );
  if (!matchedCountry) return false;
  const matchedState = State.getStatesOfCountry(matchedCountry.isoCode).find(
    (s) => s.name.toLowerCase() === stateName.trim().toLowerCase()
  );
  if (!matchedState) return false;
  return City.getCitiesOfState(matchedCountry.isoCode, matchedState.isoCode).some(
    (c) => c.name.toLowerCase() === cityName.trim().toLowerCase()
  );
}

const locationSelectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: '50px',
    borderRadius: '0.75rem',
    backgroundColor: '#fdfbf7',
    borderColor: state.isFocused ? '#791916' : 'rgba(212, 175, 55, 0.3)',
    boxShadow: state.isFocused ? '0 0 0 2px #791916' : 'none',
    '&:hover': {
      borderColor: state.isFocused ? '#791916' : 'rgba(212, 175, 55, 0.5)',
    },
    paddingLeft: '0.35rem',
    cursor: 'pointer',
  }),
  menu: (base) => ({
    ...base,
    borderRadius: '0.75rem',
    overflow: 'hidden',
    zIndex: 60,
    border: '1px solid rgba(212, 175, 55, 0.25)',
    boxShadow: '0 10px 25px -5px rgba(58, 13, 10, 0.12)',
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? '#791916'
      : state.isFocused
      ? 'rgba(212, 175, 55, 0.15)'
      : 'transparent',
    color: state.isSelected ? '#ffffff' : '#3a0d0a',
    fontWeight: state.data?.value === MANUAL_CITY_VALUE ? '700' : '500',
    cursor: 'pointer',
  }),
  singleValue: (base) => ({
    ...base,
    color: '#3a0d0a',
  }),
  placeholder: (base) => ({
    ...base,
    color: 'rgba(58, 13, 10, 0.45)',
  }),
};

/**
 * Cascading Country (Asia only) -> State -> City / District (+ manual entry) -> Pincode fields.
 */
export default function LocationSelectorFields({
  country,
  state,
  city,
  pincode,
  onFieldsChange,
  onInputChange,
  isManualCity,
  setIsManualCity,
}) {
  const [citySearchInput, setCitySearchInput] = useState('');

  const asianCountries = useMemo(() => getAsianCountries(), []);

  const countryOptions = useMemo(
    () =>
      asianCountries.map((c) => ({
        value: c.name,
        label: `${c.flag ? `${c.flag} ` : ''}${c.name}`,
        isoCode: c.isoCode,
      })),
    [asianCountries]
  );

  const matchedCountry = useMemo(
    () =>
      asianCountries.find((c) => c.name.toLowerCase() === (country || '').trim().toLowerCase()) ||
      null,
    [asianCountries, country]
  );

  const countryStates = useMemo(() => {
    if (!matchedCountry) return [];
    return [...State.getStatesOfCountry(matchedCountry.isoCode)].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [matchedCountry]);

  const stateOptions = useMemo(
    () => countryStates.map((s) => ({ value: s.name, label: s.name, isoCode: s.isoCode })),
    [countryStates]
  );

  const matchedState = useMemo(
    () =>
      countryStates.find((s) => s.name.toLowerCase() === (state || '').trim().toLowerCase()) ||
      null,
    [countryStates, state]
  );

  const stateCities = useMemo(() => {
    if (!matchedCountry || !matchedState) return [];
    const raw = City.getCitiesOfState(matchedCountry.isoCode, matchedState.isoCode);
    return Array.from(new Set(raw.map((c) => c.name))).sort((a, b) => a.localeCompare(b));
  }, [matchedCountry, matchedState]);

  const allCountryCityOptions = useMemo(() => {
    if (!matchedCountry) return [];
    const stateByCode = Object.fromEntries(countryStates.map((s) => [s.isoCode, s.name]));
    const seen = new Set();
    const list = [];
    for (const c of City.getCitiesOfCountry(matchedCountry.isoCode)) {
      const key = `${c.name.toLowerCase()}__${c.stateCode}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const stateName = stateByCode[c.stateCode] || '';
      list.push({
        value: c.name,
        label: stateName ? `${c.name} (${stateName})` : c.name,
        cityName: c.name,
        stateName,
      });
    }
    return list.sort((a, b) => a.cityName.localeCompare(b.cityName));
  }, [matchedCountry, countryStates]);

  const cityOptions = useMemo(() => {
    const manualOption = {
      value: MANUAL_CITY_VALUE,
      label: '✏️ Enter City / District Manually (Not in list)',
    };

    if (matchedState) {
      return [
        manualOption,
        ...stateCities.map((cityName) => ({
          value: cityName,
          label: cityName,
          cityName,
          stateName: matchedState.name,
        })),
      ];
    }

    const query = citySearchInput.trim().toLowerCase();
    if (query.length >= 2) {
      const matches = allCountryCityOptions
        .filter((opt) => opt.cityName.toLowerCase().includes(query))
        .slice(0, 80);
      return [manualOption, ...matches];
    }

    return [manualOption];
  }, [matchedState, stateCities, citySearchInput, allCountryCityOptions]);

  const selectedCountryOption = useMemo(() => {
    if (!(country || '').trim()) return null;
    return (
      countryOptions.find((o) => o.value.toLowerCase() === country.trim().toLowerCase()) || {
        value: country,
        label: country,
      }
    );
  }, [country, countryOptions]);

  const selectedStateOption = useMemo(() => {
    if (!(state || '').trim()) return null;
    return (
      stateOptions.find((o) => o.value.toLowerCase() === state.trim().toLowerCase()) || {
        value: state,
        label: state,
      }
    );
  }, [state, stateOptions]);

  const selectedCityOption = useMemo(() => {
    if (isManualCity || !(city || '').trim()) return null;
    return { value: city, label: city };
  }, [city, isManualCity]);

  const handleCountrySelect = (option) => {
    const nextCountry = option ? option.value : '';
    setIsManualCity(false);
    setCitySearchInput('');
    onFieldsChange({
      country: nextCountry,
      state: '',
      city: '',
    });
  };

  const handleStateSelect = (option) => {
    const nextState = option ? option.value : '';
    if (!nextState) {
      onFieldsChange({
        state: '',
        city: isManualCity ? city : '',
      });
      return;
    }

    const nextMatchedState = countryStates.find(
      (s) => s.name.toLowerCase() === nextState.toLowerCase()
    );
    const validCities =
      matchedCountry && nextMatchedState
        ? new Set(
            City.getCitiesOfState(matchedCountry.isoCode, nextMatchedState.isoCode).map((c) =>
              c.name.toLowerCase()
            )
          )
        : new Set();
    const keepCity = isManualCity || (city && validCities.has(city.trim().toLowerCase()));
    onFieldsChange({
      state: nextState,
      city: keepCity ? city : '',
    });
  };

  const handleCitySelect = (option) => {
    if (!option) {
      onFieldsChange({ city: '' });
      return;
    }
    if (option.value === MANUAL_CITY_VALUE) {
      const typed = citySearchInput.trim();
      setIsManualCity(true);
      setCitySearchInput('');
      if (typed) {
        onFieldsChange({ city: typed });
      }
      return;
    }
    setIsManualCity(false);
    setCitySearchInput('');
    onFieldsChange({
      city: option.cityName || option.value,
      ...(state ? {} : { state: option.stateName || '' }),
    });
  };

  return (
    <>
      <div>
        <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Country (Asia) *</label>
        <Select
          options={countryOptions}
          value={selectedCountryOption}
          onChange={handleCountrySelect}
          isClearable
          isSearchable
          placeholder="Select Asian Country..."
          className="text-sm"
          classNamePrefix="select"
          styles={locationSelectStyles}
          menuPosition="fixed"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-maroon-darker/80 mb-2">State *</label>
        {matchedCountry && stateOptions.length === 0 ? (
          <input
            type="text"
            name="state"
            value={state}
            onChange={onInputChange}
            className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
            placeholder="Enter state / province..."
          />
        ) : (
          <Select
            options={stateOptions}
            value={selectedStateOption}
            onChange={handleStateSelect}
            isClearable
            isSearchable
            isDisabled={!matchedCountry}
            placeholder={matchedCountry ? 'Select State...' : 'Select Country first...'}
            className="text-sm"
            classNamePrefix="select"
            styles={locationSelectStyles}
            menuPosition="fixed"
          />
        )}
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-bold text-maroon-darker/80">City / District *</label>
          <button
            type="button"
            onClick={() => {
              setIsManualCity((prev) => !prev);
              setCitySearchInput('');
            }}
            className="text-xs font-bold text-maroon hover:underline cursor-pointer"
          >
            {isManualCity ? 'Select from list' : 'Enter manually'}
          </button>
        </div>
        {isManualCity ? (
          <input
            type="text"
            name="city"
            value={city}
            onChange={onInputChange}
            className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
            placeholder="Enter city / district / town..."
          />
        ) : (
          <Select
            options={cityOptions}
            value={selectedCityOption}
            onChange={handleCitySelect}
            inputValue={citySearchInput}
            onInputChange={(val, actionMeta) => {
              if (actionMeta.action === 'input-change') {
                setCitySearchInput(val);
              }
            }}
            filterOption={(option, rawInput) => {
              if (option.value === MANUAL_CITY_VALUE) return true;
              const q = rawInput.trim().toLowerCase();
              if (!q) return true;
              return option.label.toLowerCase().includes(q);
            }}
            isClearable
            isSearchable
            isDisabled={!matchedCountry}
            placeholder={
              !matchedCountry
                ? 'Select Country first...'
                : matchedState
                ? 'Select City / District...'
                : 'Select state first or type city...'
            }
            className="text-sm"
            classNamePrefix="select"
            styles={locationSelectStyles}
            menuPosition="fixed"
          />
        )}
      </div>

      <div>
        <label className="block text-sm font-bold text-maroon-darker/80 mb-2">Pincode *</label>
        <input
          type="text"
          name="pincode"
          value={pincode}
          onChange={onInputChange}
          className="w-full px-4 py-3 bg-premium border border-gold/30 rounded-xl focus:ring-2 focus:ring-maroon focus:outline-none"
          placeholder="e.g. 221001"
        />
      </div>
    </>
  );
}
