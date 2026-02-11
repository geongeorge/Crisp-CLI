import chalk from "chalk";
import type { Conversation, Message } from "./api.ts";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function stateColor(state: string): string {
  switch (state) {
    case "resolved":
      return chalk.green(state);
    case "pending":
      return chalk.yellow(state);
    case "unresolved":
      return chalk.red(state);
    default:
      return state;
  }
}

function truncate(s: string, len: number): string {
  if (s.length <= len) return s;
  return s.slice(0, len - 1) + "…";
}

export function formatConversationList(convos: Conversation[]): string {
  if (!convos.length) return chalk.dim("No conversations found.");

  const lines: string[] = [];
  for (const c of convos) {
    const name = c.meta?.nickname || c.meta?.email || chalk.dim("anonymous");
    const state = stateColor(c.state);
    const unread = c.unread?.operator ? chalk.red(` [${c.unread.operator} unread]`) : "";
    const segments = c.meta?.segments?.length ? chalk.cyan(` #${c.meta.segments.join(" #")}`) : "";
    const subject = c.meta?.subject ? chalk.dim(` — ${truncate(c.meta.subject, 50)}`) : "";
    const updated = timeAgo(c.updated_at);
    const sid = chalk.dim(c.session_id.split("-")[0] || c.session_id.slice(0, 12));

    lines.push(`${sid} ${state} ${chalk.bold(String(name))}${unread}${segments}${subject} ${chalk.dim(updated)}`);
  }
  return lines.join("\n");
}

export function formatConversationDetail(c: Conversation): string {
  const lines: string[] = [];
  lines.push(chalk.bold("Session: ") + c.session_id);
  lines.push(chalk.bold("State:   ") + stateColor(c.state));
  lines.push(chalk.bold("Name:    ") + (c.meta?.nickname || chalk.dim("—")));
  lines.push(chalk.bold("Email:   ") + (c.meta?.email || chalk.dim("—")));
  if (c.meta?.phone) lines.push(chalk.bold("Phone:   ") + c.meta.phone);
  if (c.meta?.subject) lines.push(chalk.bold("Subject: ") + c.meta.subject);
  if (c.meta?.segments?.length) lines.push(chalk.bold("Segments:") + " " + c.meta.segments.map((s) => chalk.cyan(`#${s}`)).join(" "));
  if (c.assigned?.user_id) lines.push(chalk.bold("Assigned:") + " " + c.assigned.user_id);
  lines.push(chalk.bold("Created: ") + new Date(c.created_at).toLocaleString());
  lines.push(chalk.bold("Updated: ") + new Date(c.updated_at).toLocaleString());
  if (c.unread?.operator) lines.push(chalk.bold("Unread:  ") + chalk.red(String(c.unread.operator)));
  if (c.meta?.device?.geolocation) {
    const geo = c.meta.device.geolocation as { country?: string; city?: string };
    if (geo.country) lines.push(chalk.bold("Location:") + ` ${geo.city || ""}, ${geo.country}`);
  }
  return lines.join("\n");
}

export function formatMessages(messages: Message[]): string {
  if (!messages.length) return chalk.dim("No messages.");

  const lines: string[] = [];
  for (const m of messages) {
    const time = new Date(m.timestamp).toLocaleString();
    const sender = m.from === "operator" ? chalk.blue(m.user?.nickname || "operator") : chalk.green(m.user?.nickname || "visitor");

    let content: string;
    if (m.type === "note") {
      content = chalk.yellow(`[NOTE] ${m.content}`);
    } else if (m.type === "event") {
      const eventContent = typeof m.content === "object" ? (m.content as { text?: string }).text || JSON.stringify(m.content) : String(m.content);
      content = chalk.dim(`⟡ ${eventContent}`);
    } else if (m.type === "file" || m.type === "animation" || m.type === "audio") {
      const fileContent = m.content as { name?: string; url?: string; type?: string };
      content = `📎 ${fileContent?.name || "file"} ${chalk.dim(fileContent?.url || "")}`;
    } else {
      content = String(m.content || "");
    }

    const edited = m.edited ? chalk.dim(" (edited)") : "";
    const automated = m.automated ? chalk.dim(" 🤖") : "";

    lines.push(`${chalk.dim(time)} ${sender}${automated}${edited}`);
    lines.push(`  ${content}`);
  }
  return lines.join("\n");
}

export function formatMeta(meta: Record<string, unknown>): string {
  const lines: string[] = [];
  for (const [key, val] of Object.entries(meta)) {
    if (val === null || val === undefined) continue;
    if (typeof val === "object" && !Array.isArray(val)) {
      lines.push(chalk.bold(`${key}:`));
      for (const [k2, v2] of Object.entries(val as Record<string, unknown>)) {
        lines.push(`  ${k2}: ${typeof v2 === "object" ? JSON.stringify(v2) : String(v2)}`);
      }
    } else if (Array.isArray(val)) {
      lines.push(chalk.bold(`${key}:`) + " " + val.map((v) => (typeof v === "string" ? chalk.cyan(v) : JSON.stringify(v))).join(", "));
    } else {
      lines.push(chalk.bold(`${key}:`) + " " + String(val));
    }
  }
  return lines.join("\n");
}
