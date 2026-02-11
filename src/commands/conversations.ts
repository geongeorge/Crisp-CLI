import { Command } from "commander";
import chalk from "chalk";
import * as api from "../lib/api.ts";
import { formatConversationList, formatConversationDetail, formatMessages, formatMeta } from "../lib/format.ts";
import { isJson, json } from "../lib/output.ts";

export const listCmd = new Command("list")
  .alias("ls")
  .description("List conversations")
  .option("-p, --page <n>", "Page number", "1")
  .option("-s, --search <query>", "Search text")
  .option("--unread", "Only unread")
  .option("--resolved", "Only resolved")
  .option("--unresolved", "Only unresolved")
  .option("--assigned <user_id>", "Assigned to user")
  .option("--unassigned", "Unassigned only")
  .option("--newest", "Sort by newest created")
  .option("--updated", "Sort by recently updated")
  .action(async function (this: Command, opts) {
    const data = await api.listConversations({
      page: parseInt(opts.page),
      search_query: opts.search,
      search_type: opts.search ? "text" : undefined,
      filter_unread: opts.unread,
      filter_resolved: opts.resolved,
      filter_not_resolved: opts.unresolved,
      filter_assigned: opts.assigned,
      filter_unassigned: opts.unassigned,
      order_date_created: opts.newest,
      order_date_updated: opts.updated,
    });
    if (isJson(this)) return json(data);
    console.log(formatConversationList(data));
    console.log(chalk.dim(`\n${data.length} conversations (page ${opts.page})`));
  });

export const searchCmd = new Command("search")
  .description("Search conversations")
  .argument("<query>", "Search query")
  .option("-p, --page <n>", "Page number", "1")
  .action(async function (this: Command, query, opts) {
    const data = await api.listConversations({
      page: parseInt(opts.page),
      search_query: query,
      search_type: "text",
    });
    if (isJson(this)) return json(data);
    console.log(formatConversationList(data));
    console.log(chalk.dim(`\n${data.length} results (page ${opts.page})`));
  });

export const showCmd = new Command("show")
  .description("Show conversation details")
  .argument("<session_id>", "Session ID (or prefix)")
  .action(async function (this: Command, sessionId) {
    const sid = await resolveSessionId(sessionId);
    const convo = await api.getConversation(sid);
    if (isJson(this)) return json(convo);
    console.log(formatConversationDetail(convo));
  });

export const chatCmd = new Command("chat")
  .description("View messages in a conversation")
  .argument("<session_id>", "Session ID (or prefix)")
  .option("-n, --count <n>", "Number of message batches to load", "1")
  .option("--before <timestamp>", "Load messages before timestamp")
  .action(async function (this: Command, sessionId, opts) {
    const sid = await resolveSessionId(sessionId);
    const convo = await api.getConversation(sid);

    let allMessages: api.Message[] = [];
    let before = opts.before ? parseInt(opts.before) : undefined;
    const batches = parseInt(opts.count);

    for (let i = 0; i < batches; i++) {
      const msgs = await api.getMessages(sid, before);
      if (!msgs.length) break;
      allMessages = [...msgs, ...allMessages];
      before = msgs[0]!.timestamp;
    }

    if (isJson(this)) return json({ session_id: sid, meta: convo.meta, messages: allMessages });

    const name = convo.meta?.nickname || convo.meta?.email || "anonymous";
    console.log(chalk.bold(`── ${name} ──`) + chalk.dim(` (${sid})`));
    console.log();
    console.log(formatMessages(allMessages));
  });

export const replyCmd = new Command("reply")
  .description("Send a message in a conversation")
  .argument("<session_id>", "Session ID (or prefix)")
  .argument("<message>", "Message text")
  .action(async function (this: Command, sessionId, message) {
    const sid = await resolveSessionId(sessionId);
    const result = await api.sendMessage(sid, message, "text", "operator");
    if (isJson(this)) return json({ session_id: sid, fingerprint: result.fingerprint, status: "sent" });
    console.log(chalk.green("Message sent."));
  });

export const noteCmd = new Command("note")
  .description("Add a private note to a conversation")
  .argument("<session_id>", "Session ID (or prefix)")
  .argument("<message>", "Note text")
  .action(async function (this: Command, sessionId, message) {
    const sid = await resolveSessionId(sessionId);
    const result = await api.sendMessage(sid, message, "note", "operator");
    if (isJson(this)) return json({ session_id: sid, fingerprint: result.fingerprint, status: "sent" });
    console.log(chalk.green("Note added."));
  });

export const resolveCmd = new Command("resolve")
  .description("Resolve a conversation")
  .argument("<session_id>", "Session ID (or prefix)")
  .action(async function (this: Command, sessionId) {
    const sid = await resolveSessionId(sessionId);
    await api.setState(sid, "resolved");
    if (isJson(this)) return json({ session_id: sid, state: "resolved" });
    console.log(chalk.green("Conversation resolved."));
  });

export const unresolveCmd = new Command("unresolve")
  .description("Unresolve a conversation (mark unresolved)")
  .argument("<session_id>", "Session ID (or prefix)")
  .action(async function (this: Command, sessionId) {
    const sid = await resolveSessionId(sessionId);
    await api.setState(sid, "unresolved");
    if (isJson(this)) return json({ session_id: sid, state: "unresolved" });
    console.log(chalk.green("Conversation marked unresolved."));
  });

export const metaCmd = new Command("meta")
  .description("View or update conversation metadata")
  .argument("<session_id>", "Session ID (or prefix)")
  .option("--set-nickname <name>", "Set nickname")
  .option("--set-email <email>", "Set email")
  .option("--set-phone <phone>", "Set phone")
  .option("--set-subject <subject>", "Set subject")
  .option("--add-segment <segment>", "Add a segment tag")
  .option("--set-note <note>", "Set data note field")
  .action(async function (this: Command, sessionId, opts) {
    const sid = await resolveSessionId(sessionId);

    const hasUpdate =
      opts.setNickname || opts.setEmail || opts.setPhone || opts.setSubject || opts.addSegment || opts.setNote;

    if (hasUpdate) {
      const update: Partial<api.ConversationMeta> = {};
      if (opts.setNickname) update.nickname = opts.setNickname;
      if (opts.setEmail) update.email = opts.setEmail;
      if (opts.setPhone) update.phone = opts.setPhone;
      if (opts.setSubject) update.subject = opts.setSubject;

      if (opts.addSegment) {
        const current = await api.getMeta(sid);
        const segments = current.segments || [];
        if (!segments.includes(opts.addSegment)) {
          segments.push(opts.addSegment);
        }
        update.segments = segments;
      }

      if (opts.setNote) {
        const current = await api.getMeta(sid);
        const data = (current.data || {}) as Record<string, unknown>;
        data.note = opts.setNote;
        update.data = data;
      }

      await api.updateMeta(sid, update);
    }

    const meta = await api.getMeta(sid);
    if (isJson(this)) return json(meta);
    if (hasUpdate) console.log(chalk.green("Metadata updated."));
    console.log(formatMeta(meta as unknown as Record<string, unknown>));
  });

export const readCmd = new Command("read")
  .description("Mark conversation as read")
  .argument("<session_id>", "Session ID (or prefix)")
  .action(async function (this: Command, sessionId) {
    const sid = await resolveSessionId(sessionId);
    await api.markRead(sid);
    if (isJson(this)) return json({ session_id: sid, status: "read" });
    console.log(chalk.green("Marked as read."));
  });

export const assignCmd = new Command("assign")
  .description("Assign conversation to an operator")
  .argument("<session_id>", "Session ID (or prefix)")
  .argument("<user_id>", "Operator user ID")
  .action(async function (this: Command, sessionId, userId) {
    const sid = await resolveSessionId(sessionId);
    await api.assignConversation(sid, userId);
    if (isJson(this)) return json({ session_id: sid, assigned: userId });
    console.log(chalk.green("Conversation assigned."));
  });

// Resolve a potentially shortened session ID by listing recent conversations
async function resolveSessionId(input: string): Promise<string> {
  // If it looks like a full UUID, use as-is
  if (input.length > 16) return input;

  // Otherwise search through recent conversations for a prefix match
  const convos = await api.listConversations({ page: 1 });
  const match = convos.find((c) => c.session_id.startsWith(input));
  if (!match) {
    console.error(chalk.red(`No conversation found matching "${input}". Use a longer prefix or full ID.`));
    process.exit(1);
  }
  return match.session_id;
}
