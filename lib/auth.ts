import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Admin Login",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const adminUsername = process.env.ADMIN_USERNAME;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminUsername || !adminPassword) {
          console.error("ADMIN_USERNAME or ADMIN_PASSWORD is not set in environment variables.");
          return null;
        }

        if (!credentials?.username || !credentials.password) {
          return null;
        }

        const isValidUser =
          credentials.username === adminUsername &&
          credentials.password === adminPassword;

        if (!isValidUser) {
          return null;
        }

        return {
          id: "admin",
          name: adminUsername,
        };
      },
    }),
  ],
};
