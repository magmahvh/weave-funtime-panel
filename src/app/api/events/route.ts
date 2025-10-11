import { NextRequest, NextResponse } from 'next/server';
import { getEventsData } from '@/app/actions/events';

export async function POST(req: NextRequest) {
  const { token } = await req.json();
  try {
    const data = await getEventsData(token);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: 'Ошибка при получении данных' }, { status: 500 });
  }
}