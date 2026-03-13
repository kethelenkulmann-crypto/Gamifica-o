export const SCORING_RULES = {
  CSAT_5: 20,
  CSAT_4: 15,
  CSAT_3: 5,
  CSAT_1_2: 0,
  BEST_PRACTICE: 40,
  LOWEST_RESPONSE_TIME: 20,
  HIGHEST_CSAT_AVG: 25,
  HIGHEST_TICKET_VOLUME: 30,
  TEAM_GOAL_BONUS: 20,
};

export const TEAM_GOAL_CSAT = 95;

export const COLORS = {
  background: '#0F172A',
  card: '#1E293B',
  primary: '#FACC15',
  secondary: '#38BDF8',
  success: '#22C55E',
  text: '#F8FAFC',
  muted: '#94A3B8',
};

export const BADGES = {
  CSAT_MASTER: { id: 'csat_master', name: 'CSAT Master', description: 'CSAT acima de 95%', icon: '🏆' },
  RESPONSE_LIGHTNING: { id: 'response_lightning', name: 'Resposta Relâmpago', description: 'Menor tempo de resposta', icon: '⚡' },
  TEAM_ENGINE: { id: 'team_engine', name: 'Motor da Equipe', description: 'Maior volume de tickets', icon: '⚙️' },
  TEAM_MENTOR: { id: 'team_mentor', name: 'Mentor da Equipe', description: 'Compartilhou melhores práticas', icon: '🤝' },
};

export const RECOGNITION_JOURNEY = {
  MENSAL: [
    { id: 'turbo', name: 'Resposta Turbo', metric: 'Menor tempo de resposta' },
    { id: 'estrela', name: 'Estrela dos Alunos', metric: 'Maior média CSAT' },
    { id: 'motor', name: 'Motor da Equipe', metric: 'Maior volume de atendimentos' },
  ],
  SEMESTRAL: [
    { id: 'relampago', name: 'Relâmpago' },
    { id: 'encanto', name: 'Encanto dos Alunos' },
    { id: 'forca', name: 'Força Incansável' },
    { id: 'destaque', name: 'Destaque Supremo' },
  ],
  ANUAL: [
    { id: 'guardiao', name: 'Guardião da Excelência' },
  ],
};
