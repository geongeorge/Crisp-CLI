import { Command } from "commander";
import chalk from "chalk";
import * as api from "../lib/api.ts";
import { isJson, json } from "../lib/output.ts";

export const peopleCmd = new Command("people")
  .description("List people/contacts")
  .option("-p, --page <n>", "Page number", "1")
  .action(async function (this: Command, opts) {
    const people = await api.listPeople(parseInt(opts.page));
    if (isJson(this)) return json(people);
    if (!people.length) {
      console.log(chalk.dim("No people found."));
      return;
    }
    for (const p of people) {
      const name = p.person?.nickname || chalk.dim("unnamed");
      const email = p.email || "";
      const id = chalk.dim(p.people_id.slice(0, 8));
      console.log(`${id} ${chalk.bold(String(name))} ${email}`);
    }
    console.log(chalk.dim(`\n${people.length} contacts (page ${opts.page})`));
  });

export const personCmd = new Command("person")
  .description("View a person/contact profile")
  .argument("<people_id>", "People ID")
  .action(async function (this: Command, peopleId) {
    const person = await api.getPerson(peopleId);
    if (isJson(this)) return json(person);
    console.log(JSON.stringify(person, null, 2));
  });
