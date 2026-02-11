import { Command } from "commander";
import chalk from "chalk";
import * as api from "../lib/api.ts";

export const websiteCmd = new Command("website")
  .description("Show website info")
  .action(async () => {
    const info = await api.getWebsite();
    console.log(chalk.bold("Name:    "), info.name || chalk.dim("—"));
    console.log(chalk.bold("Domain:  "), info.domain || chalk.dim("—"));
    console.log(chalk.bold("ID:      "), info.website_id || chalk.dim("—"));
    console.log(chalk.bold("Created: "), info.created_at ? new Date(info.created_at as string).toLocaleString() : chalk.dim("—"));
  });
