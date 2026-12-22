# Lemon Squeezy License Key Migration Traps

Moving license keys away from Lemon Squeezy looks simple until old customers try to activate, renew or restore a purchase. These five traps cause most of the silent failures.

## 1. Numeric identifiers in the meta field

Keep every numeric identifier stored in the meta field exactly as it was. If your new system turns numbers into text or drops leading zeros, lookups can fail even though the key itself looks correct. Compare a sample of old and new records field by field before you switch traffic.

## 2. Activation instance identifiers

Preserve the identifier of each existing activation instance. Apps often send that identifier on every validation request, so generating a fresh one can make a valid installation look like a new device and exhaust the activation limit.

## 3. Subscription expiry after a move to Stripe

Check what expiry date each migrated subscription receives in Stripe. A wrong period end can end access early or keep cancelled customers active, so test renewal, cancellation and failed payment cases with real dates from the old system.

## 4. PayPal subscriptions and external variant links

Do not assume every subscription moved with the card payments. PayPal subscriptions can be left behind, and external variant links can still point buyers to an old checkout. List both before launch and decide where each customer should renew or buy.

## 5. Apps that still call the old address

Ship an app update that calls the new validation address before you retire the old one. Older builds in the wild will keep calling the old address, so keep it answering or redirecting until those versions fade out.

LemonExit is our own project for handling this kind of migration and you can find it at https://lemonexit.pages.dev.

Disclosure: I also built LemonExit, a local app with your own license server for existing keys: https://lemonexit.pages.dev

## Free repository versus paid LemonExit

This free repository contains only the migration notes above and `parity-check.mjs`, a read only checker that compares an old and a new license endpoint for the same key. It does not contain a license server, an importer, deployment code, or paid LemonExit code, and it does not move production data for you.

LemonExit is the separate paid product for sellers who want the archive, audit, and continuity tooling described on its site instead of building and operating that migration themselves. Disclosure: I build and sell LemonExit. See https://lemonexit.pages.dev/?ref=gh


LemonExit Archive is 19 USD until January 1. Continuity is 60 USD holiday price, normally 79 USD. https://lemonexit.pages.dev/?ref=gh
