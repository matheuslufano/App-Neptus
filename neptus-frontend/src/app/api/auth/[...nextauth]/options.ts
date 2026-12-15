import { ApiError } from "next/dist/server/api-utils";
import { DefaultSession, getServerSession, NextAuthOptions } from "next-auth";
import { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";

import { login } from "@/services/auth-service";
import { UserSession } from "@/types/user-type";
import { API_BASE_URL } from "@/utils/api-util";
import { getFriendlyMessage } from "@/utils/error-util";
declare module "next-auth/jwt" {
  interface JWT {
    sub: string;
    access_token?: string;
    refresh_token: string;
    access_token_expires?: number;
    error?: string;
    profile?: string;
    roles?: string[];
    is_admin?: boolean;
  }
}

declare module "next-auth" {
  interface User {
    id: string;
    nome: string;
    email: string;
    is_admin: boolean;
    perfil: string;
    permissoes: string[];
    access_token: string;
    refresh_token: string;
  }

  interface Session extends DefaultSession {
    user: UserSession;
    access_token?: string;
    error?: string;
  }
}

const getAccessTokenExpiration = (accessToken: string): number | undefined => {
  try {
    const payload = accessToken.split(".")[1];
    if (!payload) return undefined;

    const decodedPayload = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { exp?: number };

    return typeof decodedPayload.exp === "number"
      ? decodedPayload.exp * 1000
      : undefined;
  } catch {
    return undefined;
  }
};

const refreshAccessToken = async (token: JWT): Promise<JWT> => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: token.refresh_token }),
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Refresh da API recusado: HTTP ${response.status}`);
    }

    const refreshedTokens = (await response.json()) as {
      access_token: string;
      refresh_token: string;
    };

    return {
      ...token,
      access_token: refreshedTokens.access_token,
      refresh_token: refreshedTokens.refresh_token,
      access_token_expires: getAccessTokenExpiration(
        refreshedTokens.access_token,
      ),
      error: undefined,
    };
  } catch {
    return { ...token, error: "RefreshAccessTokenError" };
  }
};

export const options: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { type: "text" },
        password: { type: "password" },
      },
      async authorize(credentials) {
        if (!credentials) return null;

        try {
          const response = await login(credentials);
          return {
            ...response.usuario,
            access_token: response.access_token,
            refresh_token: response.refresh_token,
          };
        } catch (error) {
          if (error instanceof ApiError || error instanceof Error) {
            const friendlyMessage = getFriendlyMessage(error);
            throw new Error(friendlyMessage || error.message);
          }
          throw new Error("Erro ao fazer login, tente novamente");
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ account }) {
      if (account?.provider === "credentials") {
        return true;
      }
      return false;
    },
    async jwt({ token, user }) {
      if (user) {
        const userReponse = user as UserSession & {
          access_token: string;
          refresh_token: string;
        };
        return {
          ...token,
          access_token: userReponse.access_token,
          refresh_token: userReponse.refresh_token,
          access_token_expires: getAccessTokenExpiration(
            userReponse.access_token,
          ),
          error: undefined,
          sub: userReponse.id,
          profile: userReponse.perfil,
          roles: userReponse.permissoes,
          is_admin: userReponse.is_admin,
          name: userReponse.nome,
          email: userReponse.email,
        } as JWT;
      }

      const refreshBeforeExpirationMs = 60_000;
      if (
        token.access_token &&
        token.access_token_expires &&
        Date.now() < token.access_token_expires - refreshBeforeExpirationMs
      ) {
        return token;
      }

      if (!token.refresh_token) {
        return { ...token, error: "RefreshAccessTokenError" };
      }

      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      return {
        ...session,
        user: {
          id: token.sub ?? "",
          nome: token.name ?? "",
          email: token.email ?? "",
          is_admin: token.is_admin ?? false,
          perfil: token.profile ?? "",
          permissoes: token.roles ?? [],
        },
        access_token: token.access_token,
        error: token.error,
      };
    },
  },
  pages: {
    signIn: "/login",
  },
};

export const getSessionData = () => getServerSession(options);
