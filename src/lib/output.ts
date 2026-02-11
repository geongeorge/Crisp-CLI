import type { Command } from "commander";

export function isJson(cmd: Command): boolean {
  return cmd.optsWithGlobals().json === true;
}

export function json(data: unknown): void {
  console.log(JSON.stringify(data, null, 2));
}
