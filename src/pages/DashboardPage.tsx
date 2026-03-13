import React, { useState, useMemo, useEffect } from 'react';
import { AppData, MonthlyStats } from '../types';
import { calculateMonthlyStats, EnhancedMonthlyStats } from '../utils';
import { COLORS, TEAM_GOAL_CSAT } from '../constants';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, AreaChart, Area 
} from 'recharts';
import { Trophy, Zap, Target, Award, Users, MessageSquare, Clock, ChevronLeft, ChevronRight, Star, Medal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

interface DashboardPageProps {
  data: AppData;
}

export default function DashboardPage({ data }: DashboardPageProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const stats = useMemo(() => {
    return calculateMonthlyStats(data.entries, data.members, currentMonth, data.recognitions, data.best_practices);
  }, [data.entries, data.members, currentMonth, data.recognitions, data.best_practices]);

  const teamAvgCsat = useMemo(() => {
    if (stats.length === 0) return 0;
    return stats.reduce((acc, s) => acc + s.csatPercentage, 0) / stats.length;
  }, [stats]);

  const teamReachedGoal = teamAvgCsat >= TEAM_GOAL_CSAT;

  useEffect(() => {
    if (teamReachedGoal) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FACC15', '#38BDF8', '#22C55E']
      });
    }
  }, [teamReachedGoal, currentMonth]);

  const evolutionData = useMemo(() => {
    const months = Array.from(new Set(data.entries.map(e => e.week.substring(0, 7)))).sort();
    return months.map(m => {
      const monthStats = calculateMonthlyStats(data.entries, data.members, m, data.recognitions, data.best_practices);
      const avg = monthStats.length > 0 
        ? monthStats.reduce((acc, s) => acc + s.csatPercentage, 0) / monthStats.length 
        : 0;
      return { month: m, csat: parseFloat(avg.toFixed(1)) };
    });
  }, [data.entries, data.members]);

  const changeMonth = (delta: number) => {
    const [year, month] = currentMonth.split('-').map(Number);
    const date = new Date(year, month - 1 + delta, 1);
    setCurrentMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const formatMonth = (m: string) => {
    const [year, month] = m.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-[#0F172A] pb-20">
      <header className="sticky top-0 z-50 bg-[#0F172A]/80 backdrop-blur-md border-b border-white/5 py-4 px-6 mb-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
              <Trophy className="text-slate-900 w-6 h-6" />
            </div>
            <h1 className="text-2xl font-display font-bold text-white tracking-tight">
              Guardiões da <span className="text-primary">Excelência</span>
            </h1>
          </div>

          <div className="flex items-center bg-slate-800/50 rounded-full p-1 border border-white/10">
            <button 
              onClick={() => changeMonth(-1)}
              className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400 hover:text-white"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="px-6 font-medium text-sm uppercase tracking-widest text-slate-200">
              {formatMonth(currentMonth)}
            </span>
            <button 
              onClick={() => changeMonth(1)}
              className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-400 hover:text-white"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 space-y-8">
        <AnimatePresence>
          {teamReachedGoal && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-success/20 border border-success/30 rounded-2xl p-6 flex items-center justify-between overflow-hidden relative group"
            >
              <div className="relative z-10 flex items-center gap-4">
                <div className="w-12 h-12 bg-success rounded-full flex items-center justify-center shadow-lg shadow-success/20">
                  <Star className="text-white fill-white" />
                </div>
                <div>
                  <h2 className="text-xl font-display font-bold text-white">A equipe atingiu a meta!</h2>
                  <p className="text-success-foreground/80 font-medium">Todos os membros recebem +20 pontos de bônus este mês.</p>
                </div>
              </div>
              <div className="hidden md:block relative z-10">
                <span className="text-4xl font-display font-black text-success/40">{teamAvgCsat.toFixed(1)}%</span>
              </div>
              <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-success/10 to-transparent pointer-events-none"></div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            icon={<Target className="text-primary" />} 
            label="CSAT da Equipe" 
            value={`${teamAvgCsat.toFixed(1)}%`} 
            subValue={`Meta: ${TEAM_GOAL_CSAT}%`}
            progress={teamAvgCsat}
          />
          <StatCard 
            icon={<Users className="text-secondary" />} 
            label="Membros Ativos" 
            value={data.members.length.toString()} 
            subValue="Time de Suporte"
          />
          <StatCard 
            icon={<MessageSquare className="text-emerald-400" />} 
            label="Total de Tickets" 
            value={stats.reduce((acc, s) => acc + s.totalTickets, 0).toLocaleString()} 
            subValue="Este mês"
          />
          <StatCard 
            icon={<Clock className="text-orange-400" />} 
            label="Tempo Médio" 
            value={`${(stats.reduce((acc, s) => acc + s.avgResponseTime, 0) / (stats.length || 1)).toFixed(1)}m`} 
            subValue="Resposta"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-display font-bold flex items-center gap-2">
                <Medal className="text-primary" /> Leaderboard do Mês
              </h2>
            </div>
            
            <div className="space-y-4">
              {stats.map((memberStats, index) => (
                // @ts-ignore
                <LeaderboardItem 
                  key={memberStats.memberId}
                  rank={index + 1}
                  stats={memberStats}
                  member={data.members.find(m => m.id === memberStats.memberId)!}
                />
              ))}
              {stats.length === 0 && (
                <div className="bg-slate-800/50 border border-dashed border-white/10 rounded-2xl p-12 text-center">
                  <p className="text-slate-400">Nenhum dado registrado para este mês.</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-8">
            <div className="glass-card p-6">
              <h3 className="text-lg font-display font-bold mb-6 flex items-center gap-2">
                <Zap className="text-secondary" /> Evolução do CSAT
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={evolutionData}>
                    <defs>
                      <linearGradient id="colorCsat" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#38BDF8" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis 
                      dataKey="month" 
                      stroke="#94A3B8" 
                      fontSize={10} 
                      tickFormatter={(val) => val.split('-')[1]}
                    />
                    <YAxis stroke="#94A3B8" fontSize={10} domain={[80, 100]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1E293B', border: 'none', borderRadius: '8px', color: '#fff' }}
                      itemStyle={{ color: '#38BDF8' }}
                    />
                    <ReferenceLine y={TEAM_GOAL_CSAT} stroke="#FACC15" strokeDasharray="3 3" label={{ value: 'Meta', position: 'right', fill: '#FACC15', fontSize: 10 }} />
                    <Area type="monotone" dataKey="csat" stroke="#38BDF8" fillOpacity={1} fill="url(#colorCsat)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-lg font-display font-bold mb-6 flex items-center gap-2">
                <Award className="text-primary" /> Hall da Excelência
              </h3>
              <div className="space-y-4">
                {stats.slice(0, 3).map((s, i) => (
                  <div key={s.memberId} className="flex items-center gap-4">
                    <div className="relative">
                      <img 
                        src={data.members.find(m => m.id === s.memberId)?.photo_url} 
                        className="w-12 h-12 rounded-full object-cover border-2 border-white/10"
                        alt=""
                      />
                      <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-slate-300' : 'bg-orange-600'
                      }`}>
                        {i + 1}º
                      </div>
                    </div>
                    <div>
                      <p className="font-bold text-sm">{data.members.find(m => m.id === s.memberId)?.name}</p>
                      <p className="text-xs text-slate-400">{s.totalPoints} pontos acumulados</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, progress }: { icon: React.ReactNode, label: string, value: string, subValue: string, progress?: number }) {
  return (
    <div className="glass-card p-6 flex flex-col justify-between h-full">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-white/5 rounded-lg">{icon}</div>
        {progress !== undefined && (
          <div className={`text-xs font-bold px-2 py-1 rounded ${progress >= TEAM_GOAL_CSAT ? 'bg-success/20 text-success' : 'bg-orange-500/20 text-orange-500'}`}>
            {progress >= TEAM_GOAL_CSAT ? 'META OK' : 'PENDENTE'}
          </div>
        )}
      </div>
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1">{label}</p>
        <h3 className="text-3xl font-display font-bold text-white mb-2">{value}</h3>
        <p className="text-xs text-slate-500">{subValue}</p>
      </div>
      {progress !== undefined && (
        <div className="mt-4 w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            className={`h-full ${progress >= TEAM_GOAL_CSAT ? 'bg-success' : 'bg-orange-500'}`}
          />
        </div>
      )}
    </div>
  );
}

function LeaderboardItem({ rank, stats, member }: { rank: number, stats: any, member: any, key?: any }) {
  const isTop3 = rank <= 3;
  const rankColor = rank === 1 ? 'text-yellow-400' : rank === 2 ? 'text-slate-300' : rank === 3 ? 'text-orange-500' : 'text-slate-500';

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.05 }}
      className={`glass-card p-4 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden ${isTop3 ? 'border-l-4 border-l-primary' : ''}`}
    >
      <div className={`text-2xl font-display font-black w-8 text-center ${rankColor}`}>
        {rank}
      </div>

      <div className="relative">
        <img 
          src={member?.photo_url} 
          className="w-16 h-16 rounded-full object-cover border-2 border-white/10 shadow-xl"
          alt={member?.name}
        />
        {isTop3 && (
          <div className={`absolute -top-2 -right-2 p-1 rounded-full ${rankColor} bg-slate-900 border border-white/10`}>
            <Trophy size={14} />
          </div>
        )}
      </div>

      <div className="flex-1 text-center md:text-left">
        <h3 className="text-lg font-display font-bold text-white">{member?.name}</h3>
        <p className="text-xs text-slate-400 uppercase tracking-wider">{member?.role || 'Support Specialist'}</p>
        <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-2">
          {stats.badges.map((badge: any) => (
            <div key={badge.id} className="group relative">
              <span className="text-xl cursor-help" title={badge.name}>{badge.icon}</span>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-white/10 z-20">
                {badge.name}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-8 px-6 border-l border-white/5">
        <div className="text-center">
          <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Pontos</p>
          <p className="text-xl font-display font-bold text-primary">{stats.totalPoints}</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">CSAT</p>
          <p className={`text-xl font-display font-bold ${stats.csatPercentage >= 95 ? 'text-success' : 'text-white'}`}>
            {stats.csatPercentage.toFixed(1)}%
          </p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Tickets</p>
          <p className="text-xl font-display font-bold text-white">{stats.totalTickets}</p>
        </div>
      </div>
    </motion.div>
  );
}
