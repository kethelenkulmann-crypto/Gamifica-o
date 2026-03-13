import { WeeklyEntry, MonthlyStats, Member, AppData, Recognition, BestPractice } from './types';
import { SCORING_RULES, TEAM_GOAL_CSAT, BADGES } from './constants';
import { collection, onSnapshot, query, addDoc, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db, auth } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
}

export interface EnhancedMonthlyStats extends MonthlyStats {
  badges: Badge[];
}

export const calculateMonthlyStats = (
  entries: WeeklyEntry[],
  members: Member[],
  month: string,
  recognitions: Recognition[] = [],
  bestPractices: BestPractice[] = []
): EnhancedMonthlyStats[] => {
  const stats: EnhancedMonthlyStats[] = members.map((member) => {
    // Filter entries for the specific month
    const memberEntries = entries.filter((e) => e.member_id === member.id && e.week.startsWith(month));
    
    let totalCsat5 = 0;
    let totalCsat4 = 0;
    let totalCsat3 = 0;
    let totalCsat2 = 0;
    let totalCsat1 = 0;
    let totalTickets = 0;
    let totalResponseTime = 0;
    let totalBestPracticesCount = 0;

    memberEntries.forEach((e) => {
      totalCsat5 += e.csat_5;
      totalCsat4 += e.csat_4;
      totalCsat3 += e.csat_3;
      totalCsat2 += e.csat_2;
      totalCsat1 += e.csat_1;
      totalTickets += e.tickets;
      totalResponseTime += e.response_time * e.tickets;
      if (e.best_practice_description) {
        totalBestPracticesCount += 1;
      }
    });

    const totalRatings = totalCsat5 + totalCsat4 + totalCsat3 + totalCsat2 + totalCsat1;
    const csatPercentage = totalRatings > 0 
      ? ((totalCsat5 + totalCsat4) / totalRatings) * 100 
      : 0;
    const avgResponseTime = totalTickets > 0 ? totalResponseTime / totalTickets : 0;

    const csatPoints = (totalCsat5 * SCORING_RULES.CSAT_5) +
                       (totalCsat4 * SCORING_RULES.CSAT_4) +
                       (totalCsat3 * SCORING_RULES.CSAT_3);
    
    const bpPoints = totalBestPracticesCount * SCORING_RULES.BEST_PRACTICE;

    // Add points from manual recognitions if any
    const memberRecognitions = recognitions.filter(r => r.member_id === member.id && r.date.startsWith(month));
    const recognitionPoints = memberRecognitions.length * 50; // Example: 50 points per manual recognition

    return {
      memberId: member.id,
      month,
      totalPoints: csatPoints + bpPoints + recognitionPoints,
      csatPercentage,
      totalTickets,
      avgResponseTime,
      pointsBreakdown: {
        csat: csatPoints,
        bestPractices: bpPoints,
        metrics: recognitionPoints,
        teamGoal: 0,
      },
      badges: []
    };
  });

  if (stats.length > 0) {
    let bestResponse = Infinity;
    let bestResponseId = '';
    let bestTickets = -1;
    let bestTicketsId = '';

    stats.forEach(s => {
      if (s.avgResponseTime < bestResponse && s.totalTickets > 0) {
        bestResponse = s.avgResponseTime;
        bestResponseId = s.memberId;
      }
      if (s.totalTickets > bestTickets) {
        bestTickets = s.totalTickets;
        bestTicketsId = s.memberId;
      }
    });

    stats.forEach(s => {
      // Automatic Badges
      if (s.csatPercentage >= 95) {
        s.badges.push({ id: BADGES.CSAT_MASTER.id, name: BADGES.CSAT_MASTER.name, icon: BADGES.CSAT_MASTER.icon });
      }
      if (s.memberId === bestResponseId && bestResponse !== Infinity) {
        s.badges.push({ id: BADGES.RESPONSE_LIGHTNING.id, name: BADGES.RESPONSE_LIGHTNING.name, icon: BADGES.RESPONSE_LIGHTNING.icon });
        s.pointsBreakdown.metrics += SCORING_RULES.LOWEST_RESPONSE_TIME;
        s.totalPoints += SCORING_RULES.LOWEST_RESPONSE_TIME;
      }
      if (s.memberId === bestTicketsId && bestTickets > 0) {
        s.badges.push({ id: BADGES.TEAM_ENGINE.id, name: BADGES.TEAM_ENGINE.name, icon: BADGES.TEAM_ENGINE.icon });
        s.pointsBreakdown.metrics += SCORING_RULES.HIGHEST_TICKET_VOLUME;
        s.totalPoints += SCORING_RULES.HIGHEST_TICKET_VOLUME;
      }
      
      const memberEntries = entries.filter(e => e.member_id === s.memberId && e.week.startsWith(month));
      if (memberEntries.some(e => e.best_practice_description)) {
        s.badges.push({ id: BADGES.TEAM_MENTOR.id, name: BADGES.TEAM_MENTOR.name, icon: BADGES.TEAM_MENTOR.icon });
      }

      // Manual Badges from recognitions
      const manualRecs = recognitions.filter(r => r.member_id === s.memberId && r.date.startsWith(month));
      manualRecs.forEach(r => {
        if (r.type === 'turbo') s.badges.push({ id: 'turbo', name: 'Turbo Speed', icon: '🚀' });
        if (r.type === 'estrela') s.badges.push({ id: 'estrela', name: 'Estrela da Qualidade', icon: '⭐' });
        if (r.type === 'motor') s.badges.push({ id: 'motor', name: 'Motor da Equipe', icon: '⚙️' });
      });

      // Team Goal
      const teamAvgCsat = stats.reduce((acc, s) => acc + s.csatPercentage, 0) / stats.length;
      if (teamAvgCsat >= TEAM_GOAL_CSAT) {
        s.pointsBreakdown.teamGoal = SCORING_RULES.TEAM_GOAL_BONUS;
        s.totalPoints += SCORING_RULES.TEAM_GOAL_BONUS;
      }
    });
  }

  return stats.sort((a, b) => b.totalPoints - a.totalPoints);
};

export const syncData = (callback: (data: AppData) => void) => {
  const state: any = {
    members: [],
    entries: [],
    recognitions: [],
    best_practices: [],
    loaded: {
      team_members: false,
      weekly_entries: false,
      recognitions: false,
      best_practices: false
    }
  };

  const checkAllLoaded = () => {
    return Object.values(state.loaded).every(v => v === true);
  };

  const collectionsToSync = [
    { name: 'team_members', key: 'members' },
    { name: 'weekly_entries', key: 'entries' },
    { name: 'recognitions', key: 'recognitions' },
    { name: 'best_practices', key: 'best_practices' }
  ];

  const unsubscribes = collectionsToSync.map(col => {
    return onSnapshot(query(collection(db, col.name)), (snapshot) => {
      state[col.key] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      state.loaded[col.name] = true;
      
      callback({
        members: state.members,
        entries: state.entries,
        recognitions: state.recognitions,
        best_practices: state.best_practices,
        loading: !checkAllLoaded()
      });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, col.name);
    });
  });

  return () => unsubscribes.forEach(unsub => unsub());
};

export const addMember = async (member: Omit<Member, 'id'>) => {
  try {
    await addDoc(collection(db, 'team_members'), member);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'team_members');
  }
};

export const addEntry = async (entry: Omit<WeeklyEntry, 'id'>) => {
  try {
    // Add to weekly_entries
    const entryRef = await addDoc(collection(db, 'weekly_entries'), entry);
    
    // If there's a best practice, also add to best_practices collection for easier listing
    if (entry.best_practice_description) {
      await addDoc(collection(db, 'best_practices'), {
        member_id: entry.member_id,
        description: entry.best_practice_description,
        date: entry.best_practice_date || new Date().toISOString(),
        entry_id: entryRef.id
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'weekly_entries');
  }
};

export const addRecognition = async (recognition: Omit<Recognition, 'id'>) => {
  try {
    await addDoc(collection(db, 'recognitions'), recognition);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'recognitions');
  }
};

export const updateMember = async (id: string, member: Partial<Member>) => {
  try {
    await updateDoc(doc(db, 'team_members', id), member);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `team_members/${id}`);
  }
};

export const deleteMember = async (id: string) => {
  try {
    await deleteDoc(doc(db, 'team_members', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `team_members/${id}`);
  }
};
