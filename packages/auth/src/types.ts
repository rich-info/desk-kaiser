export interface Session {
  id: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  locale: "de" | "en";
}
