"use client"; // Это клиентский компонент

import { useEffect, useState } from 'react';
import Head from 'next/head';
import { EventsData } from '@/types';
import { EventTimer } from '@/components/EventTimer';
import { PlayersSection } from '@/components/PlayersTab';

interface AdminPanelProps {
  params: { token: string }; // Убедитесь, что это соответствует вашей структуре
}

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

export default function AdminPanel({ params }: AdminPanelProps) {
  const [eventsData, setEventsData] = useState<EventsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { token } = params; // Получаем token напрямую из params

  useEffect(() => {
    // Функция для загрузки данных
    const loadData = async () => {
      try {
        const data = await getEventsData(token);
        setEventsData(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Неизвестная ошибка');
      }
    };

    loadData();

    const intervalId = setInterval(loadData, 30000);

    return () => clearInterval(intervalId);
  }, [token]); // Зависимость от token

  // ... остальной код остается таким же
  let sortedEvents = eventsData
    ? Object.entries(eventsData.delays).sort((a, b) => a[1] - b[1])
    : [];

  const initialPlayersData = eventsData ? eventsData.players : {};

  return (
    <div className="min-h-screen max-h-screen overflow-hidden text-primaryText" style={{ backgroundColor: 'rgb(24, 25, 28)' }}>
      <Head>
        <title>FunTime Panel</title>
        <meta name="description" content="FunTime Panel" />
      </Head>

      <div className="">
        <nav className="flex p-2 rounded-lg border-b mb-6" style={{ borderColor: 'rgb(255, 139, 59)' }}>
          <a
            href="#events"
            className="py-2 px-4 font-medium border-b-2 text-primary rounded-lg"
            data-tab="events"
            style={{ borderColor: 'rgb(255, 139, 59)' }}
          >
            Список ивентов
          </a>
          <a
            href="#players"
            className="py-2 px-4 font-medium border-b-2 text-shadowText rounded-lg"
            data-tab="players"
          >
            Все игроки
          </a>
        </nav>

        <div id="events-tab" className="tab-content active">
          <h2 className="text-xl font-semibold mb-4">Список ивентов</h2>

          {error && (
            <div className="p-3 rounded-lg mb-4" style={{ backgroundColor: 'rgb(100, 0, 0)', color: 'rgb(255, 255, 255)' }}>
              Ошибка: {error}
            </div>
          )}

          {sortedEvents.length > 0 ? (
            <div className="overflow-x-auto max-h-[calc(100vh-130px)] overflow-y-auto border rounded-lg" style={{ borderColor: 'rgb(255, 139, 59)' }}>
              <table className="min-w-full p-2" style={{ backgroundColor: 'rgb(37, 38, 42)' }}>
                <thead>
                  <tr style={{ backgroundColor: 'rgb(51, 53, 59)' }}>
                    <th className="py-2 px-4 text-left rounded-tl-lg" style={{ borderColor: 'rgb(255, 139, 59)' }}>Ивент</th>
                    <th className="py-2 px-4 text-left rounded-tr-lg" style={{ borderColor: 'rgb(255, 139, 59)' }}>Время</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedEvents.map(([id, time]) => {
                    if (time > -300) {
                      return (
                        <tr key={id} className="hover:opacity-80 transition-opacity duration-200" style={{ backgroundColor: 'rgb(37, 38, 42)' }}>
                          <td className="py-2 px-4 border-b" style={{ borderColor: 'rgb(24, 25, 28)' }}>Анархия #{id}</td>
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
            <div className="text-center py-8" style={{ color: 'rgb(207, 209, 218)' }}>Нет данных для отображения</div>
          )}
        </div>

        <div id="players-tab" className="tab-content hidden">
          <h2 className="text-xl font-semibold mb-4">Все игроки</h2>
          <PlayersSection playersData={initialPlayersData} />
        </div>
      </div>

      <script
        dangerouslySetInnerHTML={{
          __html: `
            document.addEventListener('DOMContentLoaded', function() {
              const tabs = document.querySelectorAll('nav a');
              const tabContents = document.querySelectorAll('.tab-content');
              
              tabs.forEach(tab => {
                tab.addEventListener('click', function(e) {
                  e.preventDefault();
                  
                  tabContents.forEach(content => {
                    content.classList.add('hidden');
                    content.classList.remove('active');
                  });
                  
                  const targetId = this.getAttribute('data-tab') + '-tab';
                  document.getElementById(targetId).classList.remove('hidden');
                  document.getElementById(targetId).classList.add('active');
                  
                  tabs.forEach(t => {
                    t.style.borderColor = 'transparent';
                    t.style.color = 'rgb(104, 106, 112)'; // shadowText
                  });
                  this.style.borderColor = 'rgb(255, 139, 59)'; // primary
                  this.style.color = 'rgb(255, 139, 59)'; // primary
                });
              });

              // Установить активную вкладку по умолчанию при загрузке страницы
              const defaultTab = document.querySelector('nav a[data-tab="events"]');
              if (defaultTab) {
                defaultTab.click();
              }
            });
          `,
        }}
      />
    </div>
  );
}