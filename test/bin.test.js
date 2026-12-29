import test from "ava";
import * as td from "testdouble";

test.afterEach.always(() => {
  td.reset();
});

test("Wait for Git version validation before running the CLI", async (t) => {
  const { promise: gitVersion, resolve: resolveGitVersion } = Promise.withResolvers();
  const { promise: gitCheckStarted, resolve: startGitCheck } = Promise.withResolvers();
  await td.replaceEsm("execa", {
    execa: () => {
      startGitCheck();
      return gitVersion;
    },
  });
  const { default: cli } = await td.replaceEsm("../cli.js");
  td.when(cli()).thenResolve(process.exitCode);

  const entrypoint = import("../bin/semantic-release.js");
  await gitCheckStarted;
  const callsBeforeGitValidation = td.explain(cli).calls.length;

  resolveGitVersion({ stdout: "git version 2.7.1" });
  await entrypoint;
  t.is(callsBeforeGitValidation, 0);
  td.verify(cli());
});
