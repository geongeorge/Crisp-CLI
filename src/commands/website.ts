import { Command } from "commander";
import chalk from "chalk";
import * as api from "../lib/api.ts";
import { isJson, json } from "../lib/output.ts";

export const websiteCmd = new Command("website")
  .description("Show website info")
  .action(async function (this: Command) {
    const info = await api.getWebsite();
    if (isJson(this)) return json(info);
    console.log(chalk.bold("Name:    "), info.name || chalk.dim("—"));
    console.log(chalk.bold("Domain:  "), info.domain || chalk.dim("—"));
    console.log(chalk.bold("ID:      "), info.website_id || chalk.dim("—"));
    console.log(chalk.bold("Created: "), info.created_at ? new Date(info.created_at as string).toLocaleString() : chalk.dim("—"));
  });
