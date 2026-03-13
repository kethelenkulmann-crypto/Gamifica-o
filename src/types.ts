export interface Member {
  id: string;
  name: string;
  photo_url: string;
  role?: string;
}

export interface WeeklyEntry {
  id: string;
  member_id: string;
  week: string; // e.g., "2024-W01"
  csat_5: number;
  csat_4: number;
  csat_3: number;
  csat_2: number;
  csat_1: number;
  response_time: number; // in minutes
  tickets: number;
  best_practice_description?: string;
  best_practice_date?: string;
}

export interface MonthlyStats {
  memberId: string;
  month: string; // e.g., "2024-01"
  totalPoints: number;
  csatPercentage: number;
  totalTickets: number;
  avgResponseTime: number;
  pointsBreakdown: {
    csat: number;
    bestPractices: number;
    metrics: number;
    teamGoal: number;
  };
}

export interface Recognition {
  id?: string;
  type: 'turbo' | 'estrela' | 'motor';
  member_id: string;
  date: string;
}

export interface BestPractice {
  id?: string;
  member_id: string;
  description: string;
  date: string;
}

export interface AppData {
  members: Member[];
  entries: WeeklyEntry[];
  recognitions: Recognition[];
  best_practices: BestPractice[];
  loading?: boolean;
}
