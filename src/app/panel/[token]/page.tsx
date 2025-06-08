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
  const [hideUnknownMines, setHideUnknownMines] = useState<boolean>(false); // Новое состояние для чекбокса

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
    <div className="min-h-screen max-h-screen overflow-hidden text-primaryText" style={{ backgroundColor: 'rgb(24, 25, 28)' }}>
      <Head>
        <title>FunTime Panel</title>
        <meta name="description" content="FunTime Panel" />
      </Head>

      <div className="p-4">
        <nav className="flex p-2 rounded-lg border-b mb-6" style={{ borderColor: 'rgb(255, 139, 59)' }}>
          <button
            onClick={() => setActiveTab('events')}
            className="py-2 px-4 font-medium border-b-2"
            style={{
              borderColor: activeTab === 'events' ? 'rgb(255, 139, 59)' : 'transparent',
              color: activeTab === 'events' ? 'rgb(255, 139, 59)' : 'rgb(104, 106, 112)'
            }}
          >
            Event list
          </button>
          <button
            onClick={() => setActiveTab('mines')}
            className="py-2 px-4 font-medium border-b-2"
            style={{
              borderColor: activeTab === 'mines' ? 'rgb(255, 139, 59)' : 'transparent',
              color: activeTab === 'mines' ? 'rgb(255, 139, 59)' : 'rgb(104, 106, 112)'
            }}
          >
            Auto-mines
          </button>
          <button
            onClick={() => setActiveTab('players')}
            className="py-2 px-4 font-medium border-b-2"
            style={{
              borderColor: activeTab === 'players' ? 'rgb(255, 139, 59)' : 'transparent',
              color: activeTab === 'players' ? 'rgb(255, 139, 59)' : 'rgb(104, 106, 112)'
            }}
          >
            Player list
          </button>
        </nav>

        <div id="events-tab" className="tab-content" style={{ display: activeTab === 'events' ? 'block' : 'none' }}>
          <h2 className="text-xl font-semibold mb-4">Event list</h2>

          {error && (
            <div className="p-3 rounded-lg mb-4" style={{ backgroundColor: 'rgb(100, 0, 0)', color: 'rgb(255, 255, 255)' }}>
              Error: {error}
            </div>
          )}

          {sortedEvents.length > 0 ? (
            <div className="overflow-x-auto max-h-[calc(100vh-130px)] overflow-y-auto rounded-lg">
              <table className="min-w-full border rounded-lg p-2" style={{ backgroundColor: 'rgb(37, 38, 42)', borderColor: 'rgb(255, 139, 59)' }}>
                <thead>
                  <tr style={{ backgroundColor: 'rgb(51, 53, 59)' }}>
                    <th className="py-2 px-4 text-left rounded-tl-lg" style={{ borderColor: 'rgb(255, 139, 59)' }}>Event</th>
                    <th className="py-2 px-4 text-left rounded-tr-lg" style={{ borderColor: 'rgb(255, 139, 59)' }}>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedEvents.map(([id, time]) => {
                    if (time > -300) {
                      return (
                        <tr key={id} className="hover:opacity-80 transition-opacity duration-200" style={{ backgroundColor: 'rgb(37, 38, 42)' }}>
                          <td className="py-2 px-4 border-b" style={{ borderColor: 'rgb(24, 25, 28)' }}>Anarchy #{id}</td>
                          <td className="py-2 px-4 border-b" style={{ borderColor: 'rgb(24, 25, 28)' }}>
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
            <div className="text-center py-8" style={{ color: 'rgb(207, 209, 218)' }}>Not found data to display</div>
          )}
        </div>

        <div id="mines-tab" className="tab-content" style={{ display: activeTab === 'mines' ? 'block' : 'none' }}>
          <h2 className="text-xl font-semibold mb-4">Auto-mines</h2>

          <div className="mb-4 flex items-center">
            <input
              type="checkbox"
              id="hideUnknownMines"
              checked={hideUnknownMines}
              onChange={(e) => setHideUnknownMines(e.target.checked)}
              className="mr-2"
              style={{ accentColor: 'rgb(255, 139, 59)' }}
            />
            <label htmlFor="hideUnknownMines" style={{ color: 'rgb(207, 209, 218)' }}>Не отображать неизвестные</label>
          </div>
          
          {sortedMines.length > 0 ? (
            <div className="overflow-x-auto max-h-[calc(100vh-200px)] overflow-y-auto rounded-lg">
              <table className="min-w-full border rounded-lg p-2" style={{ backgroundColor: 'rgb(37, 38, 42)', borderColor: 'rgb(255, 139, 59)' }}>
                <thead>
                  <tr style={{ backgroundColor: 'rgb(51, 53, 59)' }}>
                    <th className="py-2 px-4 text-left rounded-tl-lg" style={{ borderColor: 'rgb(255, 139, 59)' }}>Mine</th>
                    <th className="py-2 px-4 text-left" style={{ borderColor: 'rgb(255, 139, 59)' }}>Type</th>
                    <th className="py-2 px-4 text-left rounded-tr-lg" style={{ borderColor: 'rgb(255, 139, 59)' }}>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedMines.map(([id, [anarchy, data]]) => {
                    if (data[1] > 0) {
                      return (
                        <tr key={id} className="hover:opacity-80 transition-opacity duration-200" style={{ backgroundColor: 'rgb(37, 38, 42)' }}>
                          <td className="py-2 px-4 border-b" style={{ borderColor: 'rgb(24, 25, 28)' }}>Anarchy #{anarchy}</td>
                          <td className="py-2 px-4 border-b" style={{ borderColor: 'rgb(24, 25, 28)', color: getMineTypeColor(data[0]) }}>{data[0]}</td>
                          <td className="py-2 px-4 border-b" style={{ borderColor: 'rgb(24, 25, 28)' }}>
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
            <div className="text-center py-8" style={{ color: 'rgb(207, 209, 218)' }}>No mines data available</div>
          )}
        </div>

        <div id="players-tab" className="tab-content" style={{ display: activeTab === 'players' ? 'block' : 'none' }}>
          <h2 className="text-xl font-semibold mb-4">Player list</h2>
          <PlayersSection playersData={initialPlayersData} />
        </div>
      </div>
    </div>
  );
}