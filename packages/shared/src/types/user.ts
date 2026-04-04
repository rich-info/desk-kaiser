export interface User {
  id: string;
  email: string;
  name: string;
  locale: "de" | "en";
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}
