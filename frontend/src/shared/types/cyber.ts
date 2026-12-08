export interface Operative {
  rank: number;
  name: string;
  xp: number;
  highlight?: 'lime' | 'cyan' | 'muted';
}

export interface MissionNode {
  id: string;
  title: string;
  status: 'completed' | 'active' | 'locked' | 'boss';
  reward?: string;
}
