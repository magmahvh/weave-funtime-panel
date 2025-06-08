'use client';

import Head from 'next/head';
import { EventsData } from '@/types';
import { EventTimer } from '@/components/EventTimer';
import { PlayersSection } from '@/components/PlayersTab';
import { AdminPanelProps } from '@/types';
import { useEffect, useState } from 'react';

async function getEventsData(token: string): Promise<EventsData> {
  const res = await fetch('https://funtime.weave.su/events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token }),
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error('Ошибка при получении данных');
  }

  return res.json();
}

export default function AdminPanel({ params: resolvedParams }: AdminPanelProps) {
  const [eventsData, setEventsData] = useState<EventsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'events' | 'mines' | 'players'>('events');
  const [hideUnknownMines, setHideUnknownMines] = useState<boolean>(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const params = await resolvedParams;
        const data = await getEventsData(params.token);
        setEventsData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      }
    };

    fetchData();
    const intervalId = setInterval(fetchData, 30000);

    return () => clearInterval(intervalId);
  }, [resolvedParams]);

  const sortedEvents = eventsData
    ? Object.entries(eventsData.delays).sort((a, b) => a[1] - b[1])
    : [];

  const sortedMines = eventsData
    ? Object.entries(eventsData.mines)
        .map(([id, mineData]): [string, [string, [string, number]]] => {
          try {
            let anarchy = id;
            let type = "Неизвестно";
            let time = 180;

            if (Array.isArray(mineData)) {
              if (mineData.length === 2 && typeof mineData[1] === 'number') {
                [type, time] = mineData;
                anarchy = id;
              } else if (mineData.length === 2 && Array.isArray(mineData[1])) {
                [anarchy, [type, time]] = mineData;
              }
            }

            type = time <= 0 ? "Неизвестно" : type;
            time = time <= 0 ? 180 - (time * -1 % 180) : time;

            return [id, [anarchy, [type, time]]];
          } catch (e) {
            return [id, [id, ["Неизвестно", 180]]];
          }
        })
        .filter(([, [, [type, ]]]) => !hideUnknownMines || type !== "Неизвестно")
        .sort((a, b) => a[1][1][1] - b[1][1][1])
    : [];

  const getMineTypeColor = (type: string) => {
    switch (type) {
      case "Обычная":
        return 'rgb(255, 139, 59)';
      case "Мифическая":
        return 'rgb(147, 112, 219)'; 
      case "Легендарная":
        return 'rgb(255, 204, 0)';
      default:
        return 'rgb(104, 106, 112)';
    }
  };

  const initialPlayersData = eventsData ? eventsData.players : {};

  return (
    <div className="min-h-screen text-gray-200" style={{ backgroundColor: 'rgb(24, 25, 28)' }}>
      <Head>
        <title>FunTime Panel</title>
        <meta name="description" content="FunTime Panel" />
      </Head>

      <div className="">
        <nav className="mb-8 px-1">
          <div 
            className="flex rounded-xl p-1 backdrop-blur-sm"
            style={{ 
              backgroundColor: 'rgba(37, 38, 42, 0.8)',
              border: '1px solid rgba(255, 139, 59, 0.2)'
            }}
          >
            <button
              onClick={() => setActiveTab('events')}
              className={`relative flex-1 py-3 px-6 font-medium text-sm rounded-lg transition-all duration-300 ease-in-out transform ${
                activeTab === 'events'
                  ? 'shadow-lg scale-[0.98]'
                  : 'hover:scale-[1.02] hover:shadow-md'
              }`}
              style={{
                backgroundColor: activeTab === 'events' ? 'rgb(255, 139, 59)' : 'transparent',
                color: activeTab === 'events' ? 'rgb(24, 25, 28)' : 'rgb(207, 209, 218)',
                boxShadow: activeTab === 'events' ? '0 4px 20px rgba(255, 139, 59, 0.3)' : 'none'
              }}
            >
              <span className="relative z-10 font-semibold">Event list</span>
              {activeTab === 'events' && (
                <div 
                  className="absolute inset-0 rounded-lg"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 139, 59, 0.1) 0%, rgba(255, 139, 59, 0.05) 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                  }}
                />
              )}
            </button>
            
            <button
              onClick={() => setActiveTab('mines')}
              className={`relative flex-1 py-3 px-6 font-medium text-sm rounded-lg transition-all duration-300 ease-in-out transform ${
                activeTab === 'mines'
                  ? 'shadow-lg scale-[0.98]'
                  : 'hover:scale-[1.02] hover:shadow-md'
              }`}
              style={{
                backgroundColor: activeTab === 'mines' ? 'rgb(255, 139, 59)' : 'transparent',
                color: activeTab === 'mines' ? 'rgb(24, 25, 28)' : 'rgb(207, 209, 218)',
                boxShadow: activeTab === 'mines' ? '0 4px 20px rgba(255, 139, 59, 0.3)' : 'none'
              }}
            >
              <span className="relative z-10 font-semibold">Auto-mines</span>
              {activeTab === 'mines' && (
                <div 
                  className="absolute inset-0 rounded-lg"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 139, 59, 0.1) 0%, rgba(255, 139, 59, 0.05) 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                  }}
                />
              )}
            </button>
            
            <button
              onClick={() => setActiveTab('players')}
              className={`relative flex-1 py-3 px-6 font-medium text-sm rounded-lg transition-all duration-300 ease-in-out transform ${
                activeTab === 'players'
                  ? 'shadow-lg scale-[0.98]'
                  : 'hover:scale-[1.02] hover:shadow-md'
              }`}
              style={{
                backgroundColor: activeTab === 'players' ? 'rgb(255, 139, 59)' : 'transparent',
                color: activeTab === 'players' ? 'rgb(24, 25, 28)' : 'rgb(207, 209, 218)',
                boxShadow: activeTab === 'players' ? '0 4px 20px rgba(255, 139, 59, 0.3)' : 'none'
              }}
            >
              <span className="relative z-10 font-semibold">Player list</span>
              {activeTab === 'players' && (
                <div 
                  className="absolute inset-0 rounded-lg"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 139, 59, 0.1) 0%, rgba(255, 139, 59, 0.05) 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                  }}
                />
              )}
            </button>
          </div>
        </nav>

        <div 
          id="events-tab" 
          className="tab-content overflow-y-auto"
          style={{ 
            display: activeTab === 'events' ? 'block' : 'none',
            maxHeight: 'calc(100vh - 100px)'
          }}
        >
          <h2 className="text-2xl font-bold mb-6 text-white">Event list</h2>

          {error && (
            <div className="p-4 rounded-lg mb-6 text-white shadow-lg" style={{ backgroundColor: 'rgb(100, 0, 0)' }}>
              Error: {error}
            </div>
          )}

          {sortedEvents.length > 0 ? (
            <div className="overflow-x-auto rounded-xl shadow-lg" style={{ backgroundColor: 'rgb(37, 38, 42)' }}>
              <table className="min-w-full">
                <thead className="sticky top-0" style={{ backgroundColor: 'rgb(51, 53, 59)' }}>
                  <tr>
                    <th className="py-3 px-6 text-left text-sm font-semibold uppercase tracking-wider" style={{ color: 'rgb(255, 139, 59)' }}>Event</th>
                    <th className="py-3 px-6 text-left text-sm font-semibold uppercase tracking-wider" style={{ color: 'rgb(255, 139, 59)' }}>Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'rgb(51, 53, 59)' }}>
                  {sortedEvents.map(([id, time]) => {
                    if (time > -300) {
                      return (
                        <tr key={id} className="hover:bg-opacity-70 transition-colors duration-200" style={{ backgroundColor: 'rgb(37, 38, 42)' }}>
                          <td className="py-4 px-6 whitespace-nowrap text-white border-b" style={{ borderColor: 'rgb(24, 25, 28)' }}>Anarchy #{id}</td>
                          <td className="py-4 px-6 whitespace-nowrap text-white border-b" style={{ borderColor: 'rgb(24, 25, 28)' }}>
                            <EventTimer initialTime={time} />
                          </td>
                        </tr>
                      );
                    }
                    return null;
                  })}
                </tbody>
              </table>
            </div>
          ) : error ? null : (
            <div className="text-center py-12 text-lg" style={{ color: 'rgb(104, 106, 112)' }}>No data to display.</div>
          )}
        </div>

        <div 
          id="mines-tab" 
          className="tab-content overflow-y-auto"
          style={{ 
            display: activeTab === 'mines' ? 'block' : 'none',
            maxHeight: 'calc(100vh - 100px)'
          }}
        >
          <h2 className="text-2xl font-bold mb-6 text-white">Auto-mines</h2>

          <div className="mb-6 flex items-center">
            <input
              type="checkbox"
              id="hideUnknownMines"
              checked={hideUnknownMines}
              onChange={(e) => setHideUnknownMines(e.target.checked)}
              className="mr-3 h-5 w-5 rounded focus:ring-2 focus:ring-offset-2"
              style={{ accentColor: 'rgb(255, 139, 59)', borderColor: 'rgb(255, 139, 59)', backgroundColor: 'rgb(51, 53, 59)' }}
            />
            <label htmlFor="hideUnknownMines" className="text-lg" style={{ color: 'rgb(207, 209, 218)' }}>Hide unknown mines</label>
          </div>
          
          {sortedMines.length > 0 ? (
            <div className="overflow-x-auto rounded-xl shadow-lg" style={{ backgroundColor: 'rgb(37, 38, 42)' }}>
              <table className="min-w-full">
                <thead className="sticky top-0" style={{ backgroundColor: 'rgb(51, 53, 59)' }}>
                  <tr>
                    <th className="py-3 px-6 text-left text-sm font-semibold uppercase tracking-wider" style={{ color: 'rgb(255, 139, 59)' }}>Mine</th>
                    <th className="py-3 px-6 text-left text-sm font-semibold uppercase tracking-wider" style={{ color: 'rgb(255, 139, 59)' }}>Type</th>
                    <th className="py-3 px-6 text-left text-sm font-semibold uppercase tracking-wider" style={{ color: 'rgb(255, 139, 59)' }}>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedMines.map(([id, [anarchy, data]]) => {
                    if (data[1] > 0) {
                      return (
                        <tr key={id} className="hover:bg-opacity-70 transition-colors duration-200" style={{ backgroundColor: 'rgb(37, 38, 42)', borderColor: 'rgb(24, 25, 28)' }}>
                          <td className="py-4 px-6 whitespace-nowrap text-white border-b" style={{ borderColor: 'rgb(24, 25, 28)' }}>Anarchy #{anarchy}</td>
                          <td className="py-4 px-6 whitespace-nowrap font-medium border-b" style={{ color: getMineTypeColor(data[0]), borderColor: 'rgb(24, 25, 28)' }}>{data[0]}</td>
                          <td className="py-4 px-6 whitespace-nowrap text-white border-b" style={{ borderColor: 'rgb(24, 25, 28)' }}>
                            <EventTimer initialTime={data[1]} />
                          </td>
                        </tr>
                      );
                    }
                    return null;
                  })}
                </tbody>
              </table>
            </div>
          ) : error ? null : (
            <div className="text-center py-12 text-lg" style={{ color: 'rgb(104, 106, 112)' }}>No mines data available.</div>
          )}
        </div>

        <div 
          id="players-tab" 
          className="tab-content overflow-y-auto" // Added overflow-y-auto
          style={{ 
            display: activeTab === 'players' ? 'block' : 'none',
            maxHeight: 'calc(100vh - 100px)' // Adjusted maxHeight for the tab content
          }}
        >
          <h2 className="text-2xl font-bold mb-6 text-white">Player list</h2>
          <PlayersSection playersData={initialPlayersData} />
        </div>
      </div>
    </div>
  );
}