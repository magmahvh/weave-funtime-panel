export interface EventsData {
  delays: { [key: string]: number };
  players: { [key: string]: string[][] };
  mines: { [key: string]: [string, number] };
}

export interface AdminPanelProps {
  params: Promise<{ token: string }>;
}