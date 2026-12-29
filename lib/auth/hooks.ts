import { auth } from "@/lib/auth";

export const authHooks = auth.hooks({
  social: {
    async afterSignIn(provider, user) {
      // This hook runs after a successful social sign-in
      // We can use it to set the role based on the callback URL parameters
      
      // Note: Better Auth doesn't pass callback params to hooks directly
      // We'll handle role setting through a separate API endpoint
      // that the callback page can call
      console.log("Social sign-in completed:", provider, user.email);
    },
  },
  user: {
    async afterCreate(user) {
      // This hook runs after a new user is created
      // Default role is already set to CUSTOMER in the schema
      console.log("New user created:", user.email);
    },
  },
});
