export interface AdminUserListItem {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  credits: number;
  role: string;
  banned: boolean;
  banReason: string | null;
  banExpires: Date | null;
  planKey: string | null;
  createdAt: Date;
  updatedAt: Date;
}
