#!/usr/bin/env bun
import { Command } from "commander";
import chalk from "chalk";
import { configCmd } from "./src/commands/config.ts";
import {
  listCmd,
  searchCmd,
  showCmd,
  chatCmd,
  replyCmd,
  noteCmd,
  resolveCmd,
  unresolveCmd,
  metaCmd,
  readCmd,
  assignCmd,
} from "./src/commands/conversations.ts";
import { peopleCmd, personCmd } from "./src/commands/people.ts";
import { operatorsCmd } from "./src/commands/operators.ts";
import { websiteCmd } from "./src/commands/website.ts";

const program = new Command()
  .name("crisp")
  .description("CLI for Crisp customer messaging")
  .version("1.0.0")
  .option("--json", "Output as JSON (for AI/scripting)");

// Config
program.addCommand(configCmd);

// Conversations
program.addCommand(listCmd);
program.addCommand(searchCmd);
program.addCommand(showCmd);
program.addCommand(chatCmd);
program.addCommand(replyCmd);
program.addCommand(noteCmd);
program.addCommand(resolveCmd);
program.addCommand(unresolveCmd);
program.addCommand(metaCmd);
program.addCommand(readCmd);
program.addCommand(assignCmd);

// People
program.addCommand(peopleCmd);
program.addCommand(personCmd);

// Operators
program.addCommand(operatorsCmd);

// Website
program.addCommand(websiteCmd);

program.parseAsync(process.argv).catch((err) => {
  console.error(chalk.red(err.message));
  process.exit(1);
});
