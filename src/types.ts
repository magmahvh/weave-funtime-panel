export interface EventsData {
  delays: { [key: string]: number };
  players: { [key: string]: string[] };
}

export interface AdminPanelProps {
  token?: string;
}