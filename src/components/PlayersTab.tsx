'use client'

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
  'Агент': { style: { color: '#AAAAFF' } }
};

export function PlayersSection({ playersData }: { playersData: { [key: string]: string[][] } }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnarchy, setSelectedAnarchy] = useState<string>('');
  const [selectedDonation, setSelectedDonation] = useState<string>('');

  // Функция для форматирования игрока с цветом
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

  // Поиск анархии по нику
  const findAnarchyByPlayer = (playerNick: string) => {
    for (const anarchyId in playersData) {
      if (playersData[anarchyId].some(playerData => 
        formatPlayer(playerData).displayName.toLowerCase().includes(playerNick.toLowerCase())
      )) {
        return `Анархия #${anarchyId}`;
      }
    }
    return 'Не найден';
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
    <div className="border p-4 rounded-lg" style={{ backgroundColor: 'rgb(37, 38, 42)', borderColor: 'rgb(255, 139, 59)' }}>
      <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="anarchy-select" className="block text-sm font-medium mb-1" style={{ color: 'rgb(207, 209, 218)' }}>
            Поиск по нику и донату:
          </label>
          <input
            type="text"
            placeholder="Поиск игрока по нику..."
            className="w-full p-2 rounded-lg border focus:outline-none focus:ring-2"
            style={{ backgroundColor: 'rgb(56, 58, 64)', color: 'rgb(207, 209, 218)', borderColor: 'rgb(255, 139, 59)', outlineColor: 'rgb(255, 139, 59)' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <p className="mt-2 text-sm" style={{ color: 'rgb(207, 209, 218)' }}>
              Игрок &quot;{searchTerm}&quot; найден в: {findAnarchyByPlayer(searchTerm)}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="anarchy-select" className="block text-sm font-medium mb-1" style={{ color: 'rgb(207, 209, 218)' }}>
              Фильтр по анархии:
            </label>
            <select
              id="anarchy-select"
              className="w-full p-2 rounded-lg border focus:outline-none focus:ring-2"
              style={{ backgroundColor: 'rgb(56, 58, 64)', color: 'rgb(207, 209, 218)', borderColor: 'rgb(255, 139, 59)', outlineColor: 'rgb(255, 139, 59)' }}
              value={selectedAnarchy}
              onChange={(e) => setSelectedAnarchy(e.target.value)}
            >
              <option value="">Все анархии</option>
              {Object.keys(playersData).sort((a,b) => parseInt(a) - parseInt(b)).map((anarchyId) => (
                <option key={anarchyId} value={anarchyId}>
                  Анархия #{anarchyId}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="donation-select" className="block text-sm font-medium mb-1" style={{ color: 'rgb(207, 209, 218)' }}>
              Фильтр по донату:
            </label>
            <select
              id="donation-select"
              className="w-full p-2 rounded-lg border focus:outline-none focus:ring-2"
              style={{ backgroundColor: 'rgb(56, 58, 64)', color: 'rgb(207, 209, 218)', borderColor: 'rgb(255, 139, 59)', outlineColor: 'rgb(255, 139, 59)' }}
              value={selectedDonation}
              onChange={(e) => setSelectedDonation(e.target.value)}
            >
              <option value="">Все донаты</option>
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
      </div>

      {Object.keys(filteredPlayers).length > 0 ? (
        <div className="overflow-y-auto max-h-[calc(100vh-250px)]">
          {Object.entries(filteredPlayers)
            .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
            .map(([anarchyId, players]) => (
              <div key={anarchyId} className="mb-4 p-3 border rounded-lg" style={{ backgroundColor: 'rgb(51, 53, 59)', borderColor: 'rgb(255, 139, 59)' }}>
                <h3 className="text-lg font-semibold mb-2" style={{ color: 'rgb(255, 139, 59)' }}>Анархия #{anarchyId}</h3>
                <ul className="list-disc list-inside ml-4">
                  {players.map((playerData, index) => {
                    const { displayName, donationType } = formatPlayer(playerData);
                    const styleConfig = DONATION_TYPES[donationType] || {};
                    
                    return (
                      <li 
                        key={index} 
                        className={`py-1 ${styleConfig.class || ''}`}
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
        <p className="text-center py-8" style={{ color: 'rgb(207, 209, 218)' }}>
          Нет игроков для отображения или не найдено по вашему запросу.
        </p>
      )}
    </div>
  );
}