export interface EventsData {
  delays: { [key: string]: number };
  players: { [key: string]: string[] };
}

export interface AdminPanelProps {
  params: {
    token: string;
  };
  searchParams?: Record<string, string | string[] | undefined>;
}