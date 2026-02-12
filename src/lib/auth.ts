import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import FacebookProvider from 'next-auth/providers/facebook'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        mobile: { label: 'Mobile', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.password) return null
          const email = credentials.email || undefined
          const mobile = credentials.mobile || undefined
          if (!email && !mobile) return null

          const user = await prisma.user.findFirst({
            where: email ? { email } : { mobile },
          })
          if (!user || !user.password) return null
          const valid = await bcrypt.compare(credentials.password, user.password)
          if (!valid) return null
          return {
            id: user.id,
            email: user.email ?? undefined,
            name: user.name ?? undefined,
            image: user.image ?? undefined,
          }
        } catch {
          return null
        }
      },
    }),
    CredentialsProvider({
      id: 'operator',
      name: 'Operator Login',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.username || !credentials?.password) return null
          const op = await prisma.operator.findUnique({
            where: { username: credentials.username },
          })
          if (!op) return null
          const valid = await bcrypt.compare(credentials.password, op.password)
          if (!valid) return null
          return {
            id: `operator_${op.id}`,
            email: null,
            name: op.name ?? op.username,
            role: 'OPERATOR',
          }
        } catch {
          return null
        }
      },
    }),
    CredentialsProvider({
      id: 'admin',
      name: 'Admin Login',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.username || !credentials?.password) return null
          const admin = await prisma.admin.findUnique({
            where: { username: credentials.username },
          })
          if (!admin) return null
          const valid = await bcrypt.compare(credentials.password, admin.password)
          if (!valid) return null
          return {
            id: `admin_${admin.id}`,
            email: null,
            name: admin.name ?? admin.username,
            role: 'ADMIN',
          }
        } catch {
          return null
        }
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET })]
      : []),
    ...(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET
      ? [FacebookProvider({ clientId: process.env.FACEBOOK_CLIENT_ID, clientSecret: process.env.FACEBOOK_CLIENT_SECRET })]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google' || account?.provider === 'facebook') {
        const existing = await prisma.user.findFirst({
          where: {
            OR: [
              { email: user.email ?? undefined },
              { providerId: user.id },
            ],
          },
        })
        if (!existing) {
          await prisma.user.create({
            data: {
              email: user.email ?? undefined,
              name: user.name ?? undefined,
              image: user.image ?? undefined,
              provider: account.provider,
              providerId: user.id,
              role: 'USER',
            },
          })
        }
      }
      return true
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as { role?: string }).role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.id as string
        ;(session.user as { role?: string }).role = token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
}

export function isOperator(session: { user?: { id?: string } }) {
  return session?.user?.id?.startsWith('operator_')
}

export function isAdmin(session: { user?: { id?: string } }) {
  return session?.user?.id?.startsWith('admin_')
}
