import { APIError, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db/db"; // your drizzle instance
import { user } from "@/db/schema";

function isAllowedEmail(username: string) {
  const allowed = (process.env.ALLOWED_USERS ?? "").split(",");
  return allowed.includes(username);
}

const MAX_USERS = Number(process.env.MAX_USERS ?? "0")

async function countUsers(): Promise<number> {
  const count = await db.$count(user)
  return Number(count ?? 0);
}

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "sqlite",
    }),
    socialProviders: {
        github: { 
            clientId: process.env.GITHUB_CLIENT_ID as string, 
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string, 
        }, 
    },
    databaseHooks: {
		user: {
			create: {
				before: async (user) => {
                    if((await countUsers()) >= MAX_USERS) {
                        throw new APIError("FORBIDDEN", {
                            message: "Sign ups are closed"
                        })
                    }
                    if(!isAllowedEmail(user.email?.toLowerCase() ?? "")) {
                        throw new APIError("FORBIDDEN", {
                            message: "Your GitHub account's email is not allowed"
                        })
                    }
				},
			},
		}
	},
});