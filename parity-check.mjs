#!/usr/bin/env node
const baseUrl = (process.argv[2] || process.env.LEMONEXIT_SERVER_URL || "").replace(/\/$/, "");
const runActivationCycle = process.argv.includes("--activate");

if (!baseUrl) {
  console.error("Usage: node scripts/parity-check.mjs https://your-server.example [--activate]");
  console.error("The default checks use the demo keys and do not change server state.");
  console.error("Add --activate to also test one activation and deactivation cycle on the demo key.");
  process.exit(1);
}

const VALID_KEY = "11111111-1111-4111-8111-111111111111";
const VALID_INSTANCE = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const LIMIT_KEY = "22222222-2222-4222-8222-222222222222";
const DISABLED_KEY = "33333333-3333-4333-8333-333333333333";

async function post(pathName, fields) {
  const response = await fetch(`${baseUrl}${pathName}`, {
    method: "POST",
    headers: { Accept: "application/json" },
    body: new URLSearchParams(fields),
  });
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

let failures = 0;
function check(name, condition, detail) {
  console.log(`${condition ? "PASS" : "FAIL"} ${name}${condition ? "" : ` (${detail})`}`);
  if (!condition) failures += 1;
}

const valid = await post("/v1/licenses/validate", {
  license_key: VALID_KEY,
  instance_id: VALID_INSTANCE,
});
check("valid key validates", valid.status === 200 && valid.body.valid === true, JSON.stringify(valid.body));
check(
  "meta ids are numbers",
  typeof valid.body.meta?.store_id === "number" &&
    typeof valid.body.meta?.product_id === "number" &&
    typeof valid.body.meta?.variant_id === "number",
  JSON.stringify(valid.body.meta),
);
check(
  "instance id is preserved",
  valid.body.instance?.id === VALID_INSTANCE,
  JSON.stringify(valid.body.instance),
);

const limit = await post("/v1/licenses/activate", {
  license_key: LIMIT_KEY,
  instance_name: "Parity test machine",
});
check(
  "activation limit is enforced",
  limit.status === 400 && limit.body.activated === false,
  JSON.stringify(limit.body),
);

const disabled = await post("/v1/licenses/validate", { license_key: DISABLED_KEY });
check(
  "disabled key stays disabled",
  disabled.status === 400 && disabled.body.valid === false,
  JSON.stringify(disabled.body),
);

const unknown = await post("/v1/licenses/validate", { license_key: "no-such-key" });
check("unknown key is rejected", unknown.status === 404, JSON.stringify(unknown.body));

if (runActivationCycle) {
  const activated = await post("/v1/licenses/activate", {
    license_key: VALID_KEY,
    instance_name: "Parity test machine",
  });
  check(
    "activation returns an instance",
    activated.status === 200 && activated.body.activated === true && Boolean(activated.body.instance?.id),
    JSON.stringify(activated.body),
  );
  if (activated.body.instance?.id) {
    const deactivated = await post("/v1/licenses/deactivate", {
      license_key: VALID_KEY,
      instance_id: activated.body.instance.id,
    });
    check(
      "deactivation removes the instance",
      deactivated.status === 200 && deactivated.body.deactivated === true,
      JSON.stringify(deactivated.body),
    );
  }
}

console.log(failures === 0 ? "All parity checks passed." : `${failures} parity check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
