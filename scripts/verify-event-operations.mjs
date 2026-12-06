import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// Opt-in live verification. Privileged keys stay in this process, never in the
// browser, environment files, command arguments, traces or console output.
if (!process.argv.includes("--live")) {
  console.log(
    "Run node scripts/verify-event-operations.mjs --live after starting the production site on port 3100. Temporary accounts and enquiries are removed afterwards.",
  );
  process.exit(0);
}
function cliPath() {
  if (process.env.SUPABASE_CLI_PATH) return process.env.SUPABASE_CLI_PATH;
  const cache = path.join(process.env.LOCALAPPDATA || "", "npm-cache", "_npx");
  if (fs.existsSync(cache))
    for (const item of fs.readdirSync(cache))
      for (const relative of [
        "node_modules/supabase/bin/supabase.exe",
        "node_modules/@supabase/cli-windows-x64/bin/supabase.exe",
      ]) {
        const file = path.join(cache, item, relative);
        if (fs.existsSync(file)) return file;
      }
  return "supabase";
}
function cliJson(args) {
  const result = spawnSync(cliPath(), [...args, "--output", "json"], {
    encoding: "utf8",
    windowsHide: true,
    timeout: 30000,
  });
  if (result.status !== 0)
    throw Error("Supabase CLI access failed; no credentials have been printed.");
  try {
    return JSON.parse(result.stdout);
  } catch {
    throw Error("Unexpected CLI response; raw output was not printed.");
  }
}
const config = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((line) => line.includes("="))
    .map((line) => {
      const i = line.indexOf("=");
      return [line.slice(0, i), line.slice(i + 1).trim()];
    }),
);
const url = config.NEXT_SUPABASE_URL || config.NEXT_PUBLIC_SUPABASE_URL;
const publicKey =
  config.NEXT_SUPABASE_PUBLISHABLE_KEY || config.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !publicKey) throw Error("Public Supabase connection is not configured.");
const project = new URL(url).hostname.split(".")[0];
if (project !== "wizweflimtblfiiqspgh")
  throw Error("Verification is restricted to the linked Zapiboo Events project.");
const keys = cliJson(["projects", "api-keys", "--project-ref", project]);
const privileged = keys.find((key) => key.name === "service_role")?.api_key;
if (!privileged) throw Error("The CLI did not provide a server-only verification credential.");
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(url, privileged, options);
const anonymous = createClient(url, publicKey, options);
const tag = "event-qa-" + Date.now() + "-" + randomBytes(3).toString("hex");
const fixtureEmail = tag + "@example.com";
const users = [];
let cleaned = false;
async function cleanup() {
  if (cleaned) return;
  cleaned = true;
  const { error } = await service.from("event_enquiries").delete().eq("email", fixtureEmail);
  if (error) throw Error("Temporary event enquiry cleanup failed. Fixture tag: " + tag);
  if (users.length) {
    const roles = await service.from("user_roles").delete().in("user_id", users);
    if (roles.error) throw Error("Temporary verification role cleanup failed.");
    const profiles = await service.from("user_profiles").delete().in("user_id", users);
    if (profiles.error) throw Error("Temporary verification profile cleanup failed.");
  }
  for (const id of users) {
    const result = await service.auth.admin.deleteUser(id);
    if (result.error) throw Error("Temporary authentication account cleanup failed.");
  }
  const { count, error: countError } = await service
    .from("event_enquiries")
    .select("id", { head: true, count: "exact" })
    .eq("email", fixtureEmail);
  if (countError || count !== 0) throw Error("Temporary enquiry cleanup could not be verified.");
  if (users.length) {
    const roles = await service
      .from("user_roles")
      .select("id", { head: true, count: "exact" })
      .in("user_id", users);
    if (roles.error || roles.count !== 0)
      throw Error("Temporary role cleanup could not be verified.");
  }
  console.log(
    "Temporary event enquiries, role grants, profiles and authentication accounts removed.",
  );
}
async function makeUser(kind) {
  const email = tag + "-" + kind + "@example.com";
  const password = "Aa1!" + randomBytes(24).toString("base64url");
  const { data, error } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: "Event QA " + kind, verification_fixture: tag },
  });
  if (error || !data.user)
    throw Error("Could not create the temporary " + kind + " verification account.");
  users.push(data.user.id);
  if (kind === "admin") {
    const result = await service
      .from("user_roles")
      .insert({ user_id: data.user.id, role: "admin" });
    if (result.error) throw Error("Could not assign the temporary verification role.");
  }
  return { email, password, id: data.user.id };
}
try {
  const health = await anonymous.rpc("event_enquiry_health");
  if (health.error || !health.data) throw Error("The event migration is not available.");
  const publicRead = await anonymous.from("event_enquiries").select("id").limit(1);
  if (!publicRead.error) throw Error("Anonymous event data access must be denied.");
  const publicActivity = await anonymous.from("event_enquiry_activity").select("id").limit(1);
  if (!publicActivity.error) throw Error("Anonymous activity access must be denied.");
  const publicStats = await anonymous.rpc("event_admin_overview");
  if (!publicStats.error) throw Error("Anonymous administration access must be denied.");
  const admin = await makeUser("admin");
  const customer = await makeUser("customer");
  const normal = createClient(url, publicKey, options);
  const login = await normal.auth.signInWithPassword({
    email: customer.email,
    password: customer.password,
  });
  if (login.error) throw Error("Could not authenticate the temporary customer.");
  const read = await normal.from("event_enquiries").select("id").limit(1);
  if (read.error || read.data.length)
    throw Error("A customer must not read administration records.");
  const stats = await normal.rpc("event_admin_overview");
  if (!stats.error) throw Error("A customer must not access event administration statistics.");
  console.log("Anonymous and non-admin database isolation verified.");
  const child = spawnSync(
    process.execPath,
    [
      path.resolve("node_modules/@playwright/test/cli.js"),
      "test",
      "tests/e2e/event-admin.live.spec.ts",
      "--config=.validation/playwright-existing.config.mjs",
      "--workers=1",
      "--reporter=line",
    ],
    {
      encoding: "utf8",
      windowsHide: true,
      timeout: 240000,
      env: {
        ...process.env,
        EVENT_LIVE_TEST: "1",
        EVENT_QA_EMAIL: fixtureEmail,
        EVENT_ADMIN_EMAIL: admin.email,
        EVENT_ADMIN_PASSWORD: admin.password,
        EVENT_CUSTOMER_EMAIL: customer.email,
        EVENT_CUSTOMER_PASSWORD: customer.password,
      },
    },
  );
  const redact = (text) =>
    String(text || "")
      .replaceAll(admin.password, "[redacted]")
      .replaceAll(customer.password, "[redacted]")
      .replaceAll(privileged, "[redacted]");
  if (child.stdout) console.log(redact(child.stdout));
  if (child.stderr) console.error(redact(child.stderr));
  if (child.status !== 0)
    throw Error("Live event administration browser verification did not pass.");
  const result = await service
    .from("event_enquiries")
    .select("id,status,internal_notes")
    .eq("email", fixtureEmail);
  if (result.error || result.data.length !== 3)
    throw Error("Expected three website enquiries after retry and permanent deletion verification.");
  const confirmed = result.data.find((row) => row.status === "confirmed");
  if (!confirmed || !confirmed.internal_notes.includes("QA verified"))
    throw Error("The event planning update was not persisted.");
  const denied = await normal
    .from("event_enquiries")
    .update({ status: "cancelled" })
    .eq("id", confirmed.id)
    .select("id");
  if (denied.error || denied.data.length)
    throw Error("Customer modification isolation could not be verified.");
  const unchanged = await service
    .from("event_enquiries")
    .select("status")
    .eq("id", confirmed.id)
    .single();
  if (unchanged.error || unchanged.data.status !== "confirmed")
    throw Error("A customer modified an admin-only record.");
  const deleteDenied = await normal
    .from("event_enquiries")
    .delete()
    .eq("id", confirmed.id)
    .select("id");
  if (deleteDenied.error || deleteDenied.data.length)
    throw Error("Customer deletion isolation could not be verified.");
  const retained = await service.from("event_enquiries").select("id").eq("id", confirmed.id).single();
  if (retained.error || !retained.data)
    throw Error("A customer deleted an admin-only record.");
  console.log(
    "Verified: four public forms → persisted inbox, retry deduplication, admin updates, timeline, guest customers, calendar, archive/restore, confirmed deletion, stale-delete protection and access isolation.",
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : "Event verification failed.");
  process.exitCode = 1;
} finally {
  try {
    await cleanup();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "Cleanup failed.");
    process.exitCode = 1;
  }
}
