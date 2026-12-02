import semanticReleaseCore, { resolveConfig, getLogger, resolveEnvCi } from "@semantic-release/core";
import * as marked from "marked";
import { SEMANTIC_RELEASE_DEFAULT_CONFIG } from "./lib/definitions/constants.js";

import pkg from "./package.json" with { type: "json" };

let markedOptionsSet = false;
async function terminalOutput(text) {
  if (!markedOptionsSet) {
    const { default: TerminalRenderer } = await import("marked-terminal"); // eslint-disable-line node/no-unsupported-features/es-syntax
    marked.setOptions({ renderer: new TerminalRenderer() });
    markedOptionsSet = true;
  }

  return marked.parse(text);
}

export default async (
  cliOptions = {},
  { cwd = process.cwd(), env = process.env, stdout = process.stdout, stderr = process.stderr } = {}
) => {
  const envCiResult = resolveEnvCi({ env, cwd });
  const { isCi, branch, prBranch, isPr } = envCiResult;
  const ciBranch = isPr ? prBranch : branch;

  const context = {
    cwd,
    env,
    stdout,
    stderr,
    envCi: envCiResult,
  };

  context.logger = getLogger(context);

  context.logger.log(`Running ${pkg.name} version ${pkg.version}`);

  const { options: resolvedOptions, plugins } = await resolveConfig(context, cliOptions, {
    baseConfig: SEMANTIC_RELEASE_DEFAULT_CONFIG,
    buildPlugins: true,
  });

  const noCi = Boolean(resolvedOptions.noCi);

  if (isCi && isPr && !noCi) {
    context.logger.log("This run was triggered by a pull request and therefore a new version won't be published.");
    return false;
  }

  if (!isCi && !resolvedOptions.dryRun && !noCi) {
    resolvedOptions.dryRun = true;
    context.logger.warn("This run was not triggered in a known CI environment, running in dry-run mode.");
  }

  context.options = resolvedOptions;

  const result = await semanticReleaseCore({ context, plugins, formatOutput: terminalOutput });

  return result;
};
