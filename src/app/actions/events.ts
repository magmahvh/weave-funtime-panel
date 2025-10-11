export async function getEventsData(token: string) {
  const res = await fetch('http://localhost:5030/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
    cache: 'no-store', // важно, чтобы не кешировалось на сервере
  });

  if (!res.ok) throw new Error('Ошибка при получении данных');
  return res.json();
}