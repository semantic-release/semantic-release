import test from "ava";

import hideSensitive from "../lib/hide-sensitive.js";

test("Git identity environment variables are not masked", (t) => {
  const hide = hideSensitive({
    GIT_AUTHOR_NAME: "Jane Doe",
    GIT_AUTHOR_EMAIL: "jane@example.com",
    GIT_COMMITTER_NAME: "Jane Doe",
    GIT_COMMITTER_EMAIL: "jane@example.com",
    CUSTOM_AUTH_TOKEN: "secret-value",
  });

  t.is(hide("Jane Doe <jane@example.com> secret-value"), "Jane Doe <jane@example.com> [secure]");
});

test("Author variables are not masked, authorization variables are", (t) => {
  const hide = hideSensitive({
    CI_COMMIT_AUTHOR: "jdoe-author",
    CI_COMMIT_AUTHOR_EMAIL: "jdoe@example.com",
    CI_COMMIT_AUTHOR_AVATAR: "https://example.com/avatar.png",
    CI_PIPELINE_AUTHOR: "pipeline-author",
    CI_PREV_COMMIT_AUTHOR_EMAIL: "prev@example.com",
    HTTP_AUTHORIZATION: "Bearer abc123",
    NPM_AUTH: "auth-value",
  });

  t.is(
    hide("jdoe-author jdoe@example.com https://example.com/avatar.png pipeline-author prev@example.com"),
    "jdoe-author jdoe@example.com https://example.com/avatar.png pipeline-author prev@example.com"
  );
  t.is(hide("Bearer abc123 auth-value"), "[secure] [secure]");
});
