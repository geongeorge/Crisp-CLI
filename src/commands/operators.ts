import { Command } from "commander";
import chalk from "chalk";
import * as api from "../lib/api.ts";
import { isJson, json } from "../lib/output.ts";

export const operatorsCmd = new Command("operators")
  .description("List operators on the website")
  .action(async function (this: Command) {
    const ops = await api.listOperators();
    if (isJson(this)) return json(ops);
    if (!ops.length) {
      console.log(chalk.dim("No operators found."));
      return;
    }
    for (const entry of ops) {
      const op = (entry as any).details || entry;
      const name = [op.first_name, op.last_name].filter(Boolean).join(" ") || chalk.dim("unnamed");
      const avail = op.availability === "online" ? chalk.green("online") : chalk.dim(op.availability || "offline");
      const role = chalk.dim(`(${op.role})`);
      console.log(`${chalk.dim(op.user_id?.slice(0, 8) || "?")} ${chalk.bold(name)} ${op.email || ""} ${avail} ${role}`);
    }
  });
