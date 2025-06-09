'use client';

import { useState } from 'react';

const DONATION_TYPES: Record<string, { class?: string; style?: React.CSSProperties }> = {
  'Барон': { style: { color: '#5CFFE5' } },
  'Страж': { style: { color: '#CDFF00' } },
  'Герой': { style: { color: '#00FF66' } },
  'Аспид': { style: { color: '#00CDFF' } },
  'Сквид': { style: { color: '#00FFF7' } },
  'Глава': { style: { color: '#FF7800' } },
  'Элита': { style: { color: '#CD00FF' } },
  'Титан': { style: { color: '#FF4600' } },
  'Принц': { style: { color: '#FF2300' } },
  'Князь': { style: { color: '#FF0000' } },
  'Герцог': { style: { color: '#CB0000' } },
  'Staff': { style: { color: '#FF005A' } },
  'Игрок': { style: { color: '#60FF92' } },
  'Агент': { style: { color: '#AAAAFF' } },
  'Админ': { style: { color: '#FF005A' } }
};

// Кастомный дропдаун компонент
function CustomDropdown({ 
  label, 
  value, 
  onChange, 
  options, 
  placeholder 
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; style?: React.CSSProperties }[];
  placeholder: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="flex flex-col relative">
      <label className="block text-sm font-medium mb-2 text-gray-400">
        {label}
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full p-3 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 text-left flex items-center justify-between transition-all duration-200 hover:border-opacity-80"
          style={{ 
            backgroundColor: 'rgb(56, 58, 64)', 
            color: 'rgb(207, 209, 218)', 
            borderColor: isOpen ? 'rgb(255, 139, 59)' : 'rgb(51, 53, 59)',
            boxShadow: isOpen ? '0 0 0 2px rgba(255, 139, 59, 0.2)' : 'none'
          }}
        >
          <span style={selectedOption?.style || {}}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <svg
            className={`w-5 h-5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setIsOpen(false)}
            />
            
            {/* Dropdown menu */}
            <div 
              className="absolute top-full left-0 right-0 mt-1 rounded-lg border shadow-lg z-20 max-h-60 overflow-y-auto"
              style={{ 
                backgroundColor: 'rgb(56, 58, 64)', 
                borderColor: 'rgb(255, 139, 59)',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 139, 59, 0.3)'
              }}
            >
              {options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-opacity-80 transition-colors duration-150 first:rounded-t-lg last:rounded-b-lg"
                  style={{ 
                    backgroundColor: value === option.value ? 'rgba(255, 139, 59, 0.1)' : 'transparent',
                    color: option.style?.color || 'rgb(207, 209, 218)'
                  }}
                  onMouseEnter={(e) => {
                    if (value !== option.value) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 139, 59, 0.05)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (value !== option.value) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function PlayersSection({ playersData }: { playersData: { [key: string]: string[][] } }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnarchy, setSelectedAnarchy] = useState<string>('');
  const [selectedDonation, setSelectedDonation] = useState<string>('');

  const formatPlayer = (playerData: string[]) => {
    const [id, donationName] = playerData.map(s => s.trim());
    const donationType = donationName || '';
    
    return {
      displayName: donationName ? `${donationName} ${id}` : id,
      donationType
    };
  };

  const filteredPlayers = Object.entries(playersData).reduce((acc, [anarchyId, playerGroups]) => {
    const matchingPlayers = playerGroups
      .filter(playerData => {
        const { displayName, donationType } = formatPlayer(playerData);
        
        const matchesSearch = displayName.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesDonation = !selectedDonation || donationType === selectedDonation;
        
        return matchesSearch && matchesDonation;
      });

    if (matchingPlayers.length > 0 && (selectedAnarchy === '' || selectedAnarchy === anarchyId)) {
      acc[anarchyId] = matchingPlayers;
    }
    return acc;
  }, {} as { [key: string]: string[][] });

  const findAnarchyByPlayer = (playerNick: string) => {
    for (const anarchyId in playersData) {
      if (playersData[anarchyId].some(playerData => 
        formatPlayer(playerData).displayName.toLowerCase().includes(playerNick.toLowerCase())
      )) {
        return `Anarchy #${anarchyId}`;
      }
    }
    return 'Not found';
  };

  const allDonationTypes: string[] = Array.from(
    new Set(
      Object.values(playersData)
        .flatMap((groups: string[][]) => 
          groups.map((player: string[]) => (player[1] || '').toString().trim() || 'Игрок')
        )
    )
  ).sort();

  // Подготовка опций для дропдаунов
  const anarchyOptions = [
    { value: '', label: 'All anarchy' },
    ...Object.keys(playersData)
      .sort((a, b) => parseInt(a) - parseInt(b))
      .map(anarchyId => ({
        value: anarchyId,
        label: `Anarchy #${anarchyId}`
      }))
  ];

  const donationOptions = [
    { value: '', label: 'All groups' },
    ...allDonationTypes.map(donationType => ({
      value: donationType,
      label: donationType,
      style: DONATION_TYPES[donationType]?.style
    }))
  ];

  return (
    <div className="rounded-xl p-6 shadow-lg min-h-100" style={{ backgroundColor: 'rgb(37, 38, 42)' }}>
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="flex flex-col">
          <label htmlFor="search-player" className="block text-sm font-medium mb-2 text-gray-400">
            Search on username or group:
          </label>
          <input
            type="text"
            id="search-player"
            placeholder="Search player..."
            className="w-full p-3 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 transition-all duration-200"
            style={{ 
              backgroundColor: 'rgb(56, 58, 64)', 
              color: 'rgb(207, 209, 218)', 
              borderColor: 'rgb(51, 53, 59)',
              boxShadow: 'none'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'rgb(255, 139, 59)';
              e.target.style.boxShadow = '0 0 0 2px rgba(255, 139, 59, 0.2)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgb(51, 53, 59)';
              e.target.style.boxShadow = 'none';
            }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <p className="mt-3 text-sm text-gray-400">
              Player &quot;{searchTerm}&quot; found in: <span style={{ color: 'rgb(255, 139, 59)' }}>{findAnarchyByPlayer(searchTerm)}</span>
            </p>
          )}
        </div>

        <CustomDropdown
          label="Filter by anarchy:"
          value={selectedAnarchy}
          onChange={setSelectedAnarchy}
          options={anarchyOptions}
          placeholder="All anarchy"
        />

        <CustomDropdown
          label="Filter by group:"
          value={selectedDonation}
          onChange={setSelectedDonation}
          options={donationOptions}
          placeholder="All groups"
        />
      </div>

      {Object.keys(filteredPlayers).length > 0 ? (
        <div className="overflow-y-auto rounded-lg max-h-[calc(100vh-320px)] p-1">
          {Object.entries(filteredPlayers)
            .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
            .map(([anarchyId, players]) => (
              <div key={anarchyId} className="mb-4 p-4 rounded-xl shadow-md" style={{ backgroundColor: 'rgb(51, 53, 59)', borderColor: 'rgb(255, 139, 59)' }}>
                <h3 className="text-xl font-bold mb-3" style={{ color: 'rgb(255, 139, 59)' }}>Anarchy #{anarchyId} <a className="text-lg font-normal ml-2" style={{ color: 'rgb(150, 150, 150)' }}>{players.length} players</a></h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
                  {players.map((playerData, index) => {
                    const { displayName, donationType } = formatPlayer(playerData);
                    const styleConfig = DONATION_TYPES[donationType] || {};
                    
                    return (
                      <li 
                        key={index} 
                        className={`text-base truncate ${styleConfig.class || ''}`}
                        style={styleConfig.style}
                      >
                        {displayName}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
        </div>
      ) : (
        <p className="text-center py-32 text-lg text-gray-400">
          No players found matching your criteria.
        </p>
      )}
    </div>
  );
}