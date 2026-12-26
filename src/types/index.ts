
export interface DocumentItem {
  id: number;
  user_id: number;
  title: string;
  content: string | null;
  created_at: string;
  updated_at: string;
  access_type?: 'owned' | 'shared';
  permission?: 'owner' | 'editor' | 'viewer';
  owner?: {
    id: number;
    name: string;
    email: string;
  };
}
