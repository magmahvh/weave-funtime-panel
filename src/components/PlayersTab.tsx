'use client'

import { useState, useEffect } from 'react';

export function PlayersSection({ playersData }: { playersData: { [key: string]: string[] } }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAnarchy, setSelectedAnarchy] = useState<string>('');

  // Отфильтрованные игроки на основе поиска и выбранной анархии
  const filteredPlayers = Object.entries(playersData).reduce((acc, [anarchyId, players]) => {
    const matchingPlayers = players.filter(player =>
      player.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (matchingPlayers.length > 0 && (selectedAnarchy === '' || selectedAnarchy === anarchyId)) {
      acc[anarchyId] = matchingPlayers;
    }
    return acc;
  }, {} as { [key: string]: string[] });

  // Функция для поиска анархии по нику
  const findAnarchyByPlayer = (playerNick: string) => {
    for (const anarchyId in playersData) {
      if (playersData[anarchyId].some(player => player.toLowerCase() === playerNick.toLowerCase())) {
        return `Анархия #${anarchyId}`;
      }
    }
    return 'Не найден';
  };

  return (
    <div className="border p-4 rounded-xl" style={{ backgroundColor: 'rgb(37, 38, 42)', borderColor: 'rgb(255, 139, 59)' }}>
      <div className="mb-4">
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

      <div className="mb-4">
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

      {Object.keys(filteredPlayers).length > 0 ? (
        <div className="overflow-y-auto max-h-[calc(100vh-300px)]">
          {Object.entries(filteredPlayers).sort((a, b) => parseInt(a[0]) - parseInt(b[0])).map(([anarchyId, players]) => (
            <div key={anarchyId} className="mb-4 p-3 border rounded-lg" style={{ backgroundColor: 'rgb(51, 53, 59)', borderColor: 'rgb(255, 139, 59)' }}>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'rgb(255, 139, 59)' }}>Анархия #{anarchyId}</h3>
              <ul className="list-disc list-inside ml-4" style={{ color: 'rgb(207, 209, 218)' }}>
                {players.map((player, index) => (
                  <li key={index} className="py-1">{player}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center py-8" style={{ color: 'rgb(207, 209, 218)' }}>Нет игроков для отображения или не найдено по вашему запросу.</p>
      )}
    </div>
  );
}