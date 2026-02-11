import { Command } from "commander";
import chalk from "chalk";
import { getConfig, setConfig, configPath } from "../lib/config.ts";

export const configCmd = new Command("config")
  .description("Configure Crisp API credentials")
  .option("--identifier <id>", "Plugin identifier")
  .option("--key <key>", "Plugin secret key")
  .option("--website-id <id>", "Website ID")
  .option("--show", "Show current config")
  .action((opts) => {
    if (opts.show) {
      const cfg = getConfig();
      console.log(chalk.bold("Config file:"), configPath());
      console.log(chalk.bold("Identifier: "), cfg.identifier || chalk.dim("(not set)"));
      console.log(chalk.bold("Key:        "), cfg.key ? "****" + cfg.key.slice(-4) : chalk.dim("(not set)"));
      console.log(chalk.bold("Website ID: "), cfg.website_id || chalk.dim("(not set)"));
      return;
    }

    if (!opts.identifier && !opts.key && !opts.websiteId) {
      console.log("Usage: crisp config --identifier <id> --key <key> --website-id <id>");
      console.log("       crisp config --show");
      return;
    }

    setConfig({
      identifier: opts.identifier,
      key: opts.key,
      website_id: opts.websiteId,
    });
    console.log(chalk.green("Config saved."), chalk.dim(configPath()));
  });
