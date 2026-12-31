import { useCallback } from "react";
import { supabase } from "../src/lib/supabase";
import FingerPrintJS from "@fingerprintjs/fingerprintjs";
import { env } from "@/lib/env";
import { useVisitorAnonId } from "../hooks/useVisitorAnonId";
import useEmail from "@/hooks/use-email";

export type InitialUserPayload = {
  id: string;
  email: string;
  full_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  target_role?: string | null;
};

/** Postgres code for "this row already exists". */
const UNIQUE_VIOLATION = "23505";

export const useUser = () => {
  const { setAnonId } = useVisitorAnonId();
  const { sendWelcomeEmail } = useEmail();

  const initialUserSetup = useCallback(async (userData: InitialUserPayload) => {
    if (!userData.id) return;

    try {
      const { data: existingUser } = await supabase
        .from("users")
        .select("id")
        .eq("id", userData.id)
        .maybeSingle();

      let dbUserId = existingUser?.id;

      if (!existingUser) {
        const { data: newUser, error } = await supabase
          .from("users")
          .insert({
            id: userData.id,
            full_name: userData.full_name ?? null,
            email: userData.email || null,
            first_name: userData.first_name ?? null,
            last_name: userData.last_name ?? null,
            target_role: userData.target_role?.trim() || null,
            onboarding_tour_status: "pending",
            onboarding_current_step: "welcome",
          })
          .select("id")
          .single();

        // Sign-up and the session listener both run this at the same moment.
        // The one that comes second finds the row already there, which is fine.
        const isAlreadyCreated = error?.code === UNIQUE_VIOLATION;

        if (error && !isAlreadyCreated) {
          console.error(
            "Something went wrong, initial user setup failed:",
            error,
          );
          throw error;
        }

        if (newUser) {
          await sendWelcomeEmail(userData.email, userData.full_name ?? "");
        }

        dbUserId = userData.id;
      }

      const { data: subRow } = await supabase
        .from("user_subscriptions")
        .select("user_id")
        .eq("user_id", userData.id)
        .maybeSingle();

      if (!subRow) {
        const { error: subErr } = await supabase
          .from("user_subscriptions")
          .insert({
            user_id: userData.id,
            plan: "free",
          });

        if (subErr) {
          console.error(
            "Something went wrong creating subscription row:",
            subErr,
          );
        }
      }

      const { data: userUsage, error: usageSelectErr } = await supabase
        .from("user_usage")
        .select("user_id")
        .eq("user_id", dbUserId!)
        .maybeSingle();

      if (usageSelectErr) {
        console.warn(
          "user_usage not available (add table or ignore):",
          usageSelectErr.message,
        );
      } else if (!userUsage) {
        const { error: usageErr } = await supabase.from("user_usage").insert({
          user_id: dbUserId!,
        });

        if (usageErr) {
          console.warn("user_usage insert skipped:", usageErr.message);
        }
      }
    } catch (error) {
      console.error("Something went wrong, initial user setup failed:", error);
      throw error;
    }
  }, []);

  const checkAndRegisterVisitor = useCallback(async () => {
    const fpPromise = FingerPrintJS.load();
    const fp = await fpPromise;
    const result = await fp.get();
    const fingerprint = result.visitorId;
    const { data, error } = await supabase.functions.invoke(
      "check-and-register-visitor",
      {
        body: JSON.stringify({ fingerprint }),
        headers: {
          "Content-Type": "application/json",
          "X-Secret-Key": env.xsecretkey!,
        },
      },
    );
    if (error) {
      console.error("Something went wrong checking visitor:", error);
      throw error;
    }

    // Set anon id in local storage
    setAnonId(data.data.anonId);
    return data;
  }, [setAnonId]);

  return { initialUserSetup, checkAndRegisterVisitor };
};
