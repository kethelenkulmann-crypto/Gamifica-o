import React, { useState } from 'react';
import { AppData, Member, WeeklyEntry, Recognition } from '../types';
import { addMember, addEntry, deleteMember, addRecognition } from '../utils';
import { 
  Users, Plus, Trash2, Save, ArrowLeft, Upload, Database, CheckCircle2, 
  MessageSquare, Clock, Star, LayoutGrid, ListPlus, Award, Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

interface AdminPageProps {
  data: AppData;
}

export default function AdminPage({ data }: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<'members' | 'entries' | 'recognitions' | 'bulk'>('members');
  const [newMember, setNewMember] = useState({ name: '', role: '', photo_url: '' });
  const [newEntry, setNewEntry] = useState<Partial<WeeklyEntry>>({
    member_id: '',
    week: new Date().toISOString().substring(0, 10),
    csat_5: 0, csat_4: 0, csat_3: 0, csat_2: 0, csat_1: 0,
    response_time: 0, tickets: 0, best_practice_description: '', best_practice_date: ''
  });
  const [newRecognition, setNewRecognition] = useState<Partial<Recognition>>({
    member_id: '',
    type: 'turbo',
    date: new Date().toISOString().substring(0, 10)
  });

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name || !newMember.photo_url) return;
    try {
      await addMember(newMember);
      setNewMember({ name: '', role: '', photo_url: '' });
      alert('Membro adicionado com sucesso!');
    } catch (error) {
      console.error('Erro ao adicionar membro:', error);
      alert('Erro ao salvar no Firestore. Verifique as permissões.');
    }
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.member_id || !newEntry.week) return;
    try {
      const entryToSave = {
        ...newEntry,
        best_practice_date: newEntry.best_practice_description ? new Date().toISOString() : ''
      };
      await addEntry(entryToSave as Omit<WeeklyEntry, 'id'>);
      setNewEntry({
        member_id: '',
        week: new Date().toISOString().substring(0, 10),
        csat_5: 0, csat_4: 0, csat_3: 0, csat_2: 0, csat_1: 0,
        response_time: 0, tickets: 0, best_practice_description: '', best_practice_date: ''
      });
      alert('Performance registrada com sucesso!');
    } catch (error) {
      console.error('Erro ao registrar performance:', error);
      alert('Erro ao salvar no Firestore. Verifique as permissões.');
    }
  };

  const handleAddRecognition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecognition.member_id || !newRecognition.type) return;
    try {
      await addRecognition(newRecognition as Omit<Recognition, 'id'>);
      setNewRecognition({
        member_id: '',
        type: 'turbo',
        date: new Date().toISOString().substring(0, 10)
      });
      alert('Reconhecimento registrado com sucesso!');
    } catch (error) {
      console.error('Erro ao registrar reconhecimento:', error);
      alert('Erro ao salvar no Firestore.');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewMember({ ...newMember, photo_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-50">
      <div className="flex h-screen overflow-hidden">
        <aside className="w-64 bg-slate-900 border-r border-white/5 flex flex-col">
          <div className="p-6">
            <Link to="/" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity mb-8">
              <ArrowLeft size={18} />
              <span className="font-display font-bold">Voltar ao Dashboard</span>
            </Link>
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Painel Administrativo</h2>
            <nav className="space-y-1">
              <NavButton 
                active={activeTab === 'members'} 
                onClick={() => setActiveTab('members')}
                icon={<Users size={18} />}
                label="Membros da Equipe"
              />
              <NavButton 
                active={activeTab === 'entries'} 
                onClick={() => setActiveTab('entries')}
                icon={<Database size={18} />}
                label="Lançamentos Semanais"
              />
              <NavButton 
                active={activeTab === 'recognitions'} 
                onClick={() => setActiveTab('recognitions')}
                icon={<Award size={18} />}
                label="Reconhecimentos"
              />
              <NavButton 
                active={activeTab === 'bulk'} 
                onClick={() => setActiveTab('bulk')}
                icon={<ListPlus size={18} />}
                label="Lançamento em Massa"
              />
            </nav>
          </div>
          <div className="mt-auto p-6 border-t border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <Star size={16} />
              </div>
              <div>
                <p className="text-xs font-bold">Admin Mode</p>
                <p className="text-[10px] text-slate-500">Acesso Restrito</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-4xl mx-auto">
            {activeTab === 'members' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                <section className="glass-card p-8">
                  <h3 className="text-xl font-display font-bold mb-6 flex items-center gap-2">
                    <Plus className="text-primary" /> Adicionar Novo Membro
                  </h3>
                  <form onSubmit={handleAddMember} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Nome Completo</label>
                      <input 
                        type="text" 
                        value={newMember.name}
                        onChange={e => setNewMember({...newMember, name: e.target.value})}
                        className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-2 focus:border-primary outline-none transition-all"
                        placeholder="Ex: Ana Silva"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Cargo / Role</label>
                      <input 
                        type="text" 
                        value={newMember.role}
                        onChange={e => setNewMember({...newMember, role: e.target.value})}
                        className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-2 focus:border-primary outline-none transition-all"
                        placeholder="Ex: Senior Analyst"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Foto de Perfil</label>
                      <div className="flex items-center gap-4">
                        <label className="flex-1 flex items-center justify-center gap-2 bg-slate-800 border-2 border-dashed border-white/10 rounded-lg p-4 cursor-pointer hover:border-primary transition-all group">
                          <Upload size={20} className="text-slate-500 group-hover:text-primary" />
                          <span className="text-sm text-slate-400 group-hover:text-slate-200">Clique para fazer upload</span>
                          <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                        </label>
                        {newMember.photo_url && (
                          <img src={newMember.photo_url} className="w-16 h-16 rounded-full object-cover border-2 border-primary" alt="Preview" />
                        )}
                      </div>
                    </div>
                    <button type="submit" className="btn-primary md:col-span-2 flex items-center justify-center gap-2">
                      <Save size={18} /> Salvar Membro
                    </button>
                  </form>
                </section>

                <section className="space-y-4">
                  <h3 className="text-lg font-display font-bold flex items-center gap-2">
                    <Users className="text-secondary" /> Membros Atuais ({data.members.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {data.members.map(member => (
                      <div key={member.id} className="glass-card p-4 flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                          <img src={member.photo_url} className="w-10 h-10 rounded-full object-cover" alt="" />
                          <div>
                            <p className="font-bold text-sm">{member.name}</p>
                            <p className="text-xs text-slate-500">{member.role || 'Membro'}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => deleteMember(member.id)}
                          className="p-2 text-slate-500 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === 'entries' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                <section className="glass-card p-8">
                  <h3 className="text-xl font-display font-bold mb-6 flex items-center gap-2">
                    <Database className="text-secondary" /> Lançamento de Performance
                  </h3>
                  <form onSubmit={handleAddEntry} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase">Membro</label>
                        <select 
                          value={newEntry.member_id}
                          onChange={e => setNewEntry({...newEntry, member_id: e.target.value})}
                          className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-2 focus:border-primary outline-none transition-all"
                          required
                        >
                          <option value="">Selecione um membro...</option>
                          {data.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase">Semana / Data</label>
                        <input 
                          type="date" 
                          value={newEntry.week}
                          onChange={e => setNewEntry({...newEntry, week: e.target.value})}
                          className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-2 focus:border-primary outline-none transition-all"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
                        <Star size={14} className="text-primary" /> Avaliações CSAT (Quantidade)
                      </label>
                      <div className="grid grid-cols-5 gap-4">
                        {[5, 4, 3, 2, 1].map(rating => (
                          <div key={rating} className="space-y-1">
                            <label className="text-[10px] text-slate-500 text-center block">{rating} Estrelas</label>
                            <input 
                              type="number" 
                              value={newEntry[`csat_${rating}` as keyof WeeklyEntry] as number}
                              onChange={e => setNewEntry({...newEntry, [`csat_${rating}`]: parseInt(e.target.value) || 0})}
                              className="w-full bg-slate-800 border border-white/10 rounded-lg px-2 py-2 text-center focus:border-primary outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
                          <Clock size={14} className="text-secondary" /> Tempo de Resposta (min)
                        </label>
                        <input 
                          type="number" 
                          value={newEntry.response_time}
                          onChange={e => setNewEntry({...newEntry, response_time: parseInt(e.target.value) || 0})}
                          className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-2 focus:border-primary outline-none"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
                          <MessageSquare size={14} className="text-emerald-400" /> Tickets Resolvidos
                        </label>
                        <input 
                          type="number" 
                          value={newEntry.tickets}
                          onChange={e => setNewEntry({...newEntry, tickets: parseInt(e.target.value) || 0})}
                          className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-2 focus:border-primary outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Descrição da Melhor Prática</label>
                      <textarea 
                        value={newEntry.best_practice_description}
                        onChange={e => setNewEntry({...newEntry, best_practice_description: e.target.value})}
                        className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-2 focus:border-primary outline-none h-24 resize-none"
                        placeholder="Descreva brevemente a ação compartilhada..."
                      />
                    </div>

                    <button type="submit" className="btn-secondary w-full flex items-center justify-center gap-2">
                      <CheckCircle2 size={18} /> Registrar Performance
                    </button>
                  </form>
                </section>
              </motion.div>
            )}

            {activeTab === 'recognitions' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                <section className="glass-card p-8">
                  <h3 className="text-xl font-display font-bold mb-6 flex items-center gap-2">
                    <Award className="text-primary" /> Atribuir Reconhecimento
                  </h3>
                  <form onSubmit={handleAddRecognition} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Membro</label>
                      <select 
                        value={newRecognition.member_id}
                        onChange={e => setNewRecognition({...newRecognition, member_id: e.target.value})}
                        className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-2 focus:border-primary outline-none transition-all"
                        required
                      >
                        <option value="">Selecione um membro...</option>
                        {data.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Tipo de Badge</label>
                      <select 
                        value={newRecognition.type}
                        onChange={e => setNewRecognition({...newRecognition, type: e.target.value as any})}
                        className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-2 focus:border-primary outline-none transition-all"
                        required
                      >
                        <option value="turbo">Turbo (Velocidade)</option>
                        <option value="estrela">Estrela (Qualidade)</option>
                        <option value="motor">Motor (Volume)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Data</label>
                      <input 
                        type="date" 
                        value={newRecognition.date}
                        onChange={e => setNewRecognition({...newRecognition, date: e.target.value})}
                        className="w-full bg-slate-800 border border-white/10 rounded-lg px-4 py-2 focus:border-primary outline-none transition-all"
                        required
                      />
                    </div>
                    <button type="submit" className="btn-primary md:col-span-2 flex items-center justify-center gap-2">
                      <Save size={18} /> Salvar Reconhecimento
                    </button>
                  </form>
                </section>
              </motion.div>
            )}

            {activeTab === 'bulk' && (
              <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center text-slate-500">
                  <LayoutGrid size={32} />
                </div>
                <h3 className="text-xl font-display font-bold">Lançamento em Massa</h3>
                <p className="text-slate-400 max-w-md">Esta funcionalidade está sendo preparada para permitir o upload de planilhas CSV/Excel para múltiplos membros.</p>
                <div className="bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest">Em Breve</div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
        active 
          ? 'bg-primary text-slate-900 font-bold shadow-lg shadow-primary/20' 
          : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
    </button>
  );
}
