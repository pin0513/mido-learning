import assert from "node:assert/strict";
import test from "node:test";
import { config } from "../../middleware";
import { isLandingEnabled } from "./flags";
import { DISCIPLINE_HOME_INTERNAL_PATH, isLegacyHomeQuery, KP_DISCIPLINE_HOME_PATH, LANDING_INTERNAL_PATH, rebaseHomeHref } from "./landing";

const KEYS = ["KP_ENABLED", "KP_HOME_ENABLED", "KP_LANDING_ENABLED"] as const;

function withEnv(values: Partial<Record<(typeof KEYS)[number], string>>, run: () => void) {
  const previous = new Map(KEYS.map((key) => [key, process.env[key]]));
  for (const key of KEYS) {
    const value = values[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    run();
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("三分天下首頁要 KP_ENABLED、KP_HOME_ENABLED、KP_LANDING_ENABLED 都是 true 才算開", () => {
  withEnv({}, () => assert.equal(isLandingEnabled(), false));
  withEnv({ KP_LANDING_ENABLED: "true" }, () => assert.equal(isLandingEnabled(), false));
  withEnv({ KP_ENABLED: "true", KP_LANDING_ENABLED: "true" }, () => assert.equal(isLandingEnabled(), false));
  withEnv({ KP_ENABLED: "true", KP_HOME_ENABLED: "true" }, () => assert.equal(isLandingEnabled(), false));
  withEnv({ KP_ENABLED: "true", KP_HOME_ENABLED: "true", KP_LANDING_ENABLED: "false" }, () => assert.equal(isLandingEnabled(), false));
  withEnv({ KP_ENABLED: "true", KP_HOME_ENABLED: "true", KP_LANDING_ENABLED: "true" }, () => assert.equal(isLandingEnabled(), true));
});

test("學門總圖的網址在 /kp/ 底下，middleware 攔得到；內部頁也在 matcher 裡", () => {
  assert.match(KP_DISCIPLINE_HOME_PATH, /^\/kp\/[a-z0-9-]+$/);
  assert.ok(config.matcher.includes("/kp/:path*"));
  assert.ok(config.matcher.includes(DISCIPLINE_HOME_INTERNAL_PATH));
  assert.ok(config.matcher.includes(LANDING_INTERNAL_PATH));
});

test("base 是 / 時連結原樣不動", () => {
  for (const href of ["/", "/?d=math", "/?view=task", "/kp/map", "#main"]) assert.equal(rebaseHomeHref(href, "/"), href);
});

test("搬家後只換學門總圖的連結", () => {
  const base = KP_DISCIPLINE_HOME_PATH;
  assert.equal(rebaseHomeHref("/", base), base);
  assert.equal(rebaseHomeHref("/?d=math&kp=ma.pattern%40es", base), `${base}?d=math&kp=ma.pattern%40es`);
  assert.equal(rebaseHomeHref("/?view=task", base), `${base}?view=task`);
  assert.equal(rebaseHomeHref("/kp/pm.leader/es", base), "/kp/pm.leader/es");
  assert.equal(rebaseHomeHref("/components", base), "/components");
});

test("舊的學門總圖連結：帶 d、b、kp、view 任何一個", () => {
  assert.equal(isLegacyHomeQuery(new URLSearchParams("d=math")), true);
  assert.equal(isLegacyHomeQuery(new URLSearchParams("view=task")), true);
  assert.equal(isLegacyHomeQuery(new URLSearchParams("kp=ph.parts%40es")), true);
  assert.equal(isLegacyHomeQuery(new URLSearchParams("b=basic")), true);
  assert.equal(isLegacyHomeQuery(new URLSearchParams("")), false);
  assert.equal(isLegacyHomeQuery(new URLSearchParams("utm_source=line")), false);
});
