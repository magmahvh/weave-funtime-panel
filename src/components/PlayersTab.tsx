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

  return (
    <div className="rounded-xl p-6 shadow-lg" style={{ backgroundColor: 'rgb(37, 38, 42)' }}>
      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="flex flex-col">
          <label htmlFor="search-player" className="block text-sm font-medium mb-2 text-gray-400">
            Search on username or group:
          </label>
          <input
            type="text"
            id="search-player"
            placeholder="Search player..."
            className="w-full p-3 rounded-lg border border-gray-600 focus:outline-none focus:ring-2"
            style={{ backgroundColor: 'rgb(56, 58, 64)', color: 'rgb(207, 209, 218)', borderColor: 'rgb(51, 53, 59)', outlineColor: 'rgb(255, 139, 59)' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <p className="mt-3 text-sm text-gray-400">
              Player &quot;{searchTerm}&quot; found in: <span style={{ color: 'rgb(255, 139, 59)' }}>{findAnarchyByPlayer(searchTerm)}</span>
            </p>
          )}
        </div>

        <div className="flex flex-col">
          <label htmlFor="anarchy-select" className="block text-sm font-medium mb-2 text-gray-400">
            Filter by anarchy:
          </label>
          <select
            id="anarchy-select"
            className="w-full p-3 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 appearance-none pr-8"
            style={{ 
                backgroundColor: 'rgb(56, 58, 64)', 
                color: 'rgb(207, 209, 218)', 
                borderColor: 'rgb(51, 53, 59)', 
                outlineColor: 'rgb(255, 139, 59)',
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%23a0aec0'%3E%3Cpath fill-rule='evenodd' d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z' clip-rule='evenodd'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 0.75rem center',
                backgroundSize: '1.5em 1.5em'
            }}
            value={selectedAnarchy}
            onChange={(e) => setSelectedAnarchy(e.target.value)}
          >
            <option value="">All anarchy</option>
            {Object.keys(playersData).sort((a,b) => parseInt(a) - parseInt(b)).map((anarchyId) => (
              <option key={anarchyId} value={anarchyId}>
                Anarchy #{anarchyId}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label htmlFor="donation-select" className="block text-sm font-medium mb-2 text-gray-400">
            Filter by group:
          </label>
          <select
            id="donation-select"
            className="w-full p-3 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 appearance-none pr-8"
            style={{ 
                backgroundColor: 'rgb(56, 58, 64)', 
                color: 'rgb(207, 209, 218)', 
                borderColor: 'rgb(51, 53, 59)', 
                outlineColor: 'rgb(255, 139, 59)',
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='%23a0aec0'%3E%3Cpath fill-rule='evenodd' d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z' clip-rule='evenodd'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 0.75rem center',
                backgroundSize: '1.5em 1.5em'
            }}
            value={selectedDonation}
            onChange={(e) => setSelectedDonation(e.target.value)}
          >
            <option value="">All groups</option>
            {allDonationTypes.map((donationType) => {
              const styleConfig = DONATION_TYPES[donationType] || {};
              return (
                <option key={donationType} value={donationType} style={styleConfig.style}>
                  {donationType}
                </option>
              )
            })}
          </select>
        </div>
      </div>

      {Object.keys(filteredPlayers).length > 0 ? (
        <div className="overflow-y-auto rounded-lg max-h-[calc(100vh-320px)] p-1"> {/* Added p-1 for slight internal padding for scrollbar */}
          {Object.entries(filteredPlayers)
            .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
            .map(([anarchyId, players]) => (
              <div key={anarchyId} className="mb-4 p-4 rounded-xl shadow-md" style={{ backgroundColor: 'rgb(51, 53, 59)', borderColor: 'rgb(255, 139, 59)' }}>
                <h3 className="text-xl font-bold mb-3" style={{ color: 'rgb(255, 139, 59)' }}>Anarchy #{anarchyId}</h3>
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
        <p className="text-center py-12 text-lg text-gray-400">
          No players found matching your criteria.
        </p>
      )}
    </div>
  );
}