import Conf from "conf";

interface CrispConfig {
  identifier: string;
  key: string;
  website_id: string;
}

const config = new Conf<CrispConfig>({
  projectName: "crisp-cli",
  schema: {
    identifier: { type: "string", default: "" },
    key: { type: "string", default: "" },
    website_id: { type: "string", default: "" },
  },
});

export function getConfig(): CrispConfig {
  return {
    identifier: config.get("identifier"),
    key: config.get("key"),
    website_id: config.get("website_id"),
  };
}

export function setConfig(values: Partial<CrispConfig>) {
  if (values.identifier !== undefined) config.set("identifier", values.identifier);
  if (values.key !== undefined) config.set("key", values.key);
  if (values.website_id !== undefined) config.set("website_id", values.website_id);
}

export function configPath(): string {
  return config.path;
}

export function requireConfig(): CrispConfig {
  const cfg = getConfig();
  if (!cfg.identifier || !cfg.key || !cfg.website_id) {
    console.error("Not configured. Run: crisp config --identifier <id> --key <key> --website-id <id>");
    process.exit(1);
  }
  return cfg;
}
