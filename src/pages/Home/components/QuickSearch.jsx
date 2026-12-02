import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, X, Loader2 } from 'lucide-react';
import { Container } from '../../../components/common/Container';
import { useModal } from '../../../context/ModalContext';
import findNearestBg from 'https://webstepdev.com/demo/syncoWebsiteImages/home/find-nearest.png';
import findNearestMobileBg from 'https://webstepdev.com/demo/syncoWebsiteImages/home/nearest_samba_mobile.png';
import { fetchVenues } from '../../../services/venueService';

const formatVenueTitle = (str = '') =>
  String(str)
    .trim()
    .replace(/\b[a-z]/g, (c) => c.toUpperCase());

export function QuickSearch() {
  const [postcode, setPostcode] = useState('');
  const [venueQuery, setVenueQuery] = useState('');
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [venuesList, setVenuesList] = useState([]);
  const [loadingVenues, setLoadingVenues] = useState(true);
  const { openModal } = useModal();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const venueInputRef = useRef(null);

  useEffect(() => {
    fetchVenues()
      .then((data) => {
        if (Array.isArray(data)) {
          setVenuesList(data);
        }
      })
      .catch((err) => console.error('Error fetching venues in QuickSearch:', err))
      .finally(() => setLoadingVenues(false));
  }, []);

  useEffect(() => {
    const handleOutsidePointerDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsMenuOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, []);

  const venueOptions = useMemo(() => {
    if (venuesList.length > 0) {
      return venuesList.map((v) => {
        const displayVenueName = formatVenueTitle(v.venueName || v.name || '');
        const displayArea = v.area ? formatVenueTitle(v.area) : '';
        const address = v.address?.trim() || '';
        const postalCode = v.postal_code?.trim() || '';
        return {
          value: displayVenueName,
          venueId: v.venueId,
          venueName: displayVenueName,
          area: displayArea,
          address,
          postalCode,
          label: displayVenueName,
          searchText: [displayVenueName, displayArea, address, postalCode]
            .filter(Boolean)
            .join(' ')
            .toLowerCase(),
          venueData: v
        };
      });
    }
    return [
      { value: 'Central London', label: 'Central London', venueName: 'Central London', searchText: 'central london' },
      { value: 'North London', label: 'North London', venueName: 'North London', searchText: 'north london' },
      { value: 'South London', label: 'South London', venueName: 'South London', searchText: 'south london' },
      { value: 'West London & Surrey', label: 'West London & Surrey', venueName: 'West London & Surrey', searchText: 'west london surrey' }
    ];
  }, [venuesList]);

  const filterVenueOptions = (query) => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return venueOptions;
    return venueOptions.filter((option) =>
      tokens.every((token) => option.searchText.includes(token))
    );
  };

  const filteredVenues = useMemo(() => {
    if (selectedVenue && venueQuery === selectedVenue.venueName) {
      return venueOptions;
    }
    return filterVenueOptions(venueQuery);
  }, [venueOptions, venueQuery, selectedVenue]);

  const navigateToVenue = (option) => {
    if (!option) return;
    const name = option.venueName || option.value || '';
    if (option.venueId != null) {
      navigate(`/venues?name=${encodeURIComponent(name)}&id=${option.venueId}`);
    } else {
      navigate(`/venues?name=${encodeURIComponent(name)}`);
    }
  };

  const handleSelectVenue = (option) => {
    if (!option) return;
    setSelectedVenue(option);
    setVenueQuery(option.venueName || option.label || '');
    setPostcode('');
    setIsMenuOpen(false);
    setHighlightedIndex(-1);
    venueInputRef.current?.blur();
  };

  const handleClearVenue = () => {
    setSelectedVenue(null);
    setVenueQuery('');
    setHighlightedIndex(-1);
    setIsMenuOpen(true);
    venueInputRef.current?.focus();
  };

  const handleVenueKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isMenuOpen) {
        setIsMenuOpen(true);
        setHighlightedIndex(filteredVenues.length > 0 ? 0 : -1);
      } else if (filteredVenues.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % filteredVenues.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (isMenuOpen && filteredVenues.length > 0) {
        setHighlightedIndex((prev) => (prev <= 0 ? filteredVenues.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter') {
      if (isMenuOpen && filteredVenues.length > 0) {
        e.preventDefault();
        const target =
          highlightedIndex >= 0 && filteredVenues[highlightedIndex]
            ? filteredVenues[highlightedIndex]
            : filteredVenues[0];
        handleSelectVenue(target);
      }
    } else if (e.key === 'Escape') {
      setIsMenuOpen(false);
      setHighlightedIndex(-1);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const cleanPostcode = postcode?.trim();
    if (cleanPostcode) {
      navigate(`/find-a-class?postcode=${encodeURIComponent(cleanPostcode.toUpperCase())}`);
      return;
    }

    if (selectedVenue) {
      navigateToVenue(selectedVenue);
      return;
    }

    const cleanVenueQuery = venueQuery.trim();
    if (cleanVenueQuery) {
      const matches = filterVenueOptions(cleanVenueQuery);
      const lower = cleanVenueQuery.toLowerCase();
      const exactMatch = matches.find(
        (m) =>
          m.venueName.toLowerCase() === lower ||
          (m.area && m.area.toLowerCase() === lower)
      );
      if (exactMatch) {
        navigateToVenue(exactMatch);
        return;
      }
      if (matches.length === 1) {
        navigateToVenue(matches[0]);
        return;
      }
      openModal('venue', {
        postcode: '',
        venue: cleanVenueQuery,
        venueId: null
      });
      return;
    }

    openModal('venue', {
      postcode: '',
      venue: '',
      venueId: null
    });
  };

  const isSearchReady = Boolean(
    postcode.trim() || venueQuery.trim() || selectedVenue
  );

  return (
    <section className="-mt-20 relative z-20 pb-12 md:px-0 px-3 touch-manipulation">
      <Container>
        <div
          className="relative md:rounded-[53px] rounded-[30px] bg-[#0DD180] p-5 py-12 sm:p-10 md:p-7 md:py-8 min-[900px]:p-9 lg:p-10 xl:p-12 2xl:p-[80px]"
        >
          {/* Background wrapper clipped to card border radius so dropdowns never get clipped */}
          <div className="absolute inset-0 md:rounded-[53px] rounded-[30px] overflow-hidden pointer-events-none z-0">
            {/* Mobile background image */}
            <img
              src={findNearestMobileBg}
              alt="Find Nearest Background"
              className="block md:hidden absolute inset-0 w-full h-full object-cover object-center"
            />

            {/* Desktop background image */}
            <img
              src={findNearestBg}
              alt="Find Nearest Background"
              className="hidden md:block absolute inset-0 w-full h-full object-cover object-center"
            />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6 md:gap-5 lg:gap-8">
            
            {/* Left Big Heading */}
            <div className="text-white lg:ps-10 space-y-1 md:text-left lg:text-left gasoek">
              <h2 className="gasoek text-[43px] font-regular sm:text-5xl md:text-[38px] min-[900px]:text-[44px] lg:text-[50px] xl:text-[75px] 2xl:text-[77px] tracking-[1.5px] leading-[107%] text-white">
                Find your <br />
                nearest <br />
               <span className="text-[#042C89]">
                 Samba
                </span>
              </h2>
            </div>

            {/* Right White Form Box */}
            <div className="bg-white rounded-[30px] p-4 sm:py-10 sm:px-8 md:py-7 md:px-6 lg:py-8 lg:px-7 xl:py-9 xl:px-7 2xl:py-10 2xl:px-8 shadow-2xl w-full md:w-[410px] min-[900px]:w-[550px] min-[1100px]:w-[700px] xl:max-w-[560px] 2xl:max-w-[602px] border border-slate-100 shrink-0">
              <h3 className="text-[#042C89] md:text-center md:text-[20px] lg:text-[21px] xl:text-[24px] text-[20px] recline mb-4 md:mb-4 lg:mb-5">
                Enter your postcode or choose a venue.
              </h3>

              <form onSubmit={handleSearch} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Postcode Input */}
                  <div className="min-w-0">
                    <input
                      type="text"
                      id="postcode-search-input"
                      name="postcode"
                      autoComplete="postal-code"
                      autoCapitalize="characters"
                      spellCheck="false"
                      placeholder="Enter your postcode"
                      value={postcode}
                      onChange={(e) => {
                        setPostcode(e.target.value);
                        if (e.target.value.trim() && (selectedVenue || venueQuery)) {
                          setSelectedVenue(null);
                          setVenueQuery('');
                        }
                      }}
                      className="w-full h-[52px] bg-[#F1F4F9] poppins placeholder:text-[#5F5F6D] placeholder:text-[14px] text-slate-800 text-[16px] font-normal rounded-[9px] px-4 border-none outline-none focus:outline-none transition-shadow"
                    />
                  </div>

                  {/* Venue Searchable Dropdown */}
                  <div ref={dropdownRef} className="relative w-full min-w-0">
                    <div className="relative flex items-center w-full h-[52px] bg-[#F1F4F9] rounded-[9px]">
                      <input
                        ref={venueInputRef}
                        type="text"
                        role="combobox"
                        aria-label="Choose a venue"
                        aria-expanded={isMenuOpen}
                        aria-controls="quick-search-venue-listbox"
                        aria-autocomplete="list"
                        aria-activedescendant={
                          isMenuOpen && highlightedIndex >= 0
                            ? `quick-search-venue-option-${highlightedIndex}`
                            : undefined
                        }
                        autoComplete="off"
                        spellCheck="false"
                        placeholder="Or choose a venue"
                        value={venueQuery}
                        onFocus={() => setIsMenuOpen(true)}
                        onClick={() => setIsMenuOpen(true)}
                        onBlur={() => {
                          setIsMenuOpen(false);
                          setHighlightedIndex(-1);
                        }}
                        onChange={(e) => {
                          const val = e.target.value;
                          setVenueQuery(val);
                          setSelectedVenue(null);
                          setIsMenuOpen(true);
                          setHighlightedIndex(0);
                          if (val.trim() && postcode) {
                            setPostcode('');
                          }
                        }}
                        onKeyDown={handleVenueKeyDown}
                        className="w-full min-w-0 h-full bg-transparent poppins placeholder:text-[#5F5F6D] placeholder:text-[14px] text-[#334155] text-[16px] font-normal pl-4 pr-14 rounded-[9px] border-none outline-none focus:outline-none truncate"
                      />

                      <div className="absolute right-2 flex items-center gap-0.5 shrink-0">
                        {loadingVenues && (
                          <Loader2 className="w-4 h-4 text-slate-400 animate-spin mr-1" />
                        )}
                        {venueQuery && (
                          <button
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={handleClearVenue}
                            aria-label="Clear selected venue"
                            className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            const nextOpen = !isMenuOpen;
                            setIsMenuOpen(nextOpen);
                            if (nextOpen) {
                              venueInputRef.current?.focus();
                            }
                          }}
                          aria-label="Toggle venue list"
                          className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-[#0DD180] rounded-full cursor-pointer transition-colors"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isMenuOpen ? 'rotate-180 text-[#0DD180]' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {isMenuOpen && (
                      <div
                        className="absolute top-[calc(100%+8px)] left-0 right-0 md:left-auto md:right-0 md:w-[290px] lg:left-0 lg:right-0 lg:w-full max-w-[calc(100vw-2rem)] bg-white rounded-[12px] border border-[#E2E8F0] shadow-xl p-1.5 z-50"
                      >
                        {loadingVenues && venueOptions.length === 0 ? (
                          <div className="px-3.5 py-3 text-sm poppins text-slate-500">
                            Loading venues...
                          </div>
                        ) : filteredVenues.length === 0 ? (
                          <div className="px-3.5 py-3 text-sm poppins text-slate-500">
                            No matching venues found.
                          </div>
                        ) : (
                          <ul
                            id="quick-search-venue-listbox"
                            role="listbox"
                            aria-label="Venues"
                            className="max-h-[260px] overflow-y-auto overscroll-contain space-y-0.5 p-0.5"
                          >
                            {filteredVenues.map((option, idx) => {
                              const isHighlighted = idx === highlightedIndex;
                              const isSelected =
                                selectedVenue &&
                                (selectedVenue.venueId != null
                                  ? selectedVenue.venueId === option.venueId
                                  : selectedVenue.value === option.value);
                              const subtitle = [option.area, option.postalCode]
                                .filter(Boolean)
                                .join(' • ');

                              return (
                                <li
                                  key={option.venueId ?? option.value ?? idx}
                                  id={`quick-search-venue-option-${idx}`}
                                  role="option"
                                  aria-selected={Boolean(isSelected)}
                                  onMouseDown={(e) => e.preventDefault()}
                                  onMouseEnter={() => setHighlightedIndex(idx)}
                                  onClick={() => handleSelectVenue(option)}
                                  className={`rounded-[8px] px-3.5 py-2.5 cursor-pointer text-left transition-colors ${
                                    isSelected
                                      ? 'bg-[#0DD180] text-white'
                                      : isHighlighted
                                      ? 'bg-[#E8FAF2] text-[#042C89]'
                                      : 'hover:bg-[#E8FAF2] text-[#334155]'
                                  }`}
                                >
                                  <div
                                    className={`poppins font-semibold text-[14px] leading-[1.3] ${
                                      isSelected ? 'text-white' : 'text-[#042C89]'
                                    }`}
                                  >
                                    {option.venueName}
                                  </div>
                                  {subtitle && (
                                    <div
                                      className={`poppins text-[12px] leading-[1.3] mt-0.5 ${
                                        isSelected ? 'text-white/90' : 'text-[#6B7280]'
                                      }`}
                                    >
                                      {subtitle}
                                    </div>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Mint Green Search Button */}
                <button
                  type="submit"
                  className={`w-full text-white font-bold text-[18px] md:text-[16px] lg:text-[18px] poppins py-2 md:py-2.5 rounded-full shadow-sm transition-all cursor-pointer text-center block ${
                    isSearchReady
                      ? 'bg-[#0dd17f] hover:bg-[#0bbb71]'
                      : 'bg-[#90f2cb] hover:bg-[#0dd17f]'
                  }`}
                >
                  Search
                </button>
              </form>
            </div>

          </div>

        </div>
      </Container>
    </section>
  );
}

export default QuickSearch;
