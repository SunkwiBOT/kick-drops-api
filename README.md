<div align="center">
  <h1>
    <a href="https://kick-alerts.com/api"><img src=".github/assets/logo.svg" alt="Kick Alerts logo" width="128" height="128"></a>
    <br/>
    Kick Drops API
  </h1>
  🎁 A free public API of every <b><a href="https://kick.com/drops">Kick Drops</a></b> campaign and global emote, refreshed every minute
  <br/><br/>
  <a href="https://kick-alerts.com">Website 🌐</a> &emsp; <a href="https://kick-alerts.com/api">Documentation ✨</a> &emsp; <a href="https://kick-alerts.com/api/keys">API keys 🔑</a> &emsp; <a href="https://discord.com/application-directory/1074725940325793902">Kick Alerts 🔔</a> &emsp; <a href="https://github.com/SunkwiBOT/kick-miner">Kick Miner ⛏️</a>
</div>

<br/>

<p align="center">
  <a href="https://api.kick-alerts.com/health"><img src="https://img.shields.io/website?url=https%3A%2F%2Fapi.kick-alerts.com%2Fhealth&label=API&up_message=online&down_message=offline" alt="API status" /></a>
  <a href="https://github.com/SunkwiBOT/kick-drops-api"><img src="https://komarev.com/ghpvc/?username=SunkwiBOT&repo=kick-drops-api&label=Repository%20Views&color=brightgreen&style=flat" alt="Repository views" /></a>
  <a href="https://github.com/SunkwiBOT/kick-drops-api/stargazers"><img src="https://img.shields.io/github/stars/SunkwiBOT/kick-drops-api?style=flat" alt="GitHub stars" /></a>
</p>

## About

The [Kick Alerts](https://kick-alerts.com) API lists every Kick Drops
campaign and every global Kick emote with detailed information, on
`https://api.kick-alerts.com`:
[`GET /drops/campaigns`](#-api-endpoints) and
[`GET /emotes`](#-api-endpoints). Each answers a JSON object with named
keys: the list, the time of the last Kick scan and your remaining allowance.

**Features**

- Every Kick Drops campaign, active or upcoming, one flat list with each
  campaign's category inside, each with its `webUrl` on kick-alerts.com.
- The channels live now for each campaign, read once a minute from Kick's
  official API.
- Every global Kick emote, with its picture.
- Drops refreshed every 60 seconds, emotes every 5 minutes, with the time of
  the last scan.
- No sign-up needed; an API key raises the limit
  ([Rate Limits and API Keys](#-rate-limits-and-api-keys)).
- An `ETag` on every answer: while the list has not changed, asking again
  answers a free `304 Not Modified` ([ETag and free `304`](#-etag-and-free-304)).
- The history of every campaign, Drop and emote: each version and what
  changed ([History](#-history)).
- A reference with a console to try every route:
  [kick-alerts.com/api](https://kick-alerts.com/api), and its
  [OpenAPI 3.1 document](https://api.kick-alerts.com/openapi.json).

> **Legacy hosts**: the old paths keep answering, in their old shapes, for
> the clients built on them: `https://dropsalerts.com/api/kick/drops` and
> `/api/kick/emotes` until 27 November 2027, and the same paths on
> `https://drops.sunkwi.com` with no end date set. Use
> `https://api.kick-alerts.com` for anything new.

> **Note**: This API is used in [Kick Alerts 🔔](https://discord.com/application-directory/1074725940325793902), a Discord bot that allows users to:
>
> - Receive notifications when a Kick streamer goes live.
> - Get alerts about available Kick Drops.

You can invite the bot to your Discord server using the following links:

- [Discord.com](https://discord.com/application-directory/1074725940325793902)
- [Top.gg](https://top.gg/bot/1074725940325793902)

---

## ⛏️ Kick Miner

<p align="center">
  <a href="https://github.com/SunkwiBOT/kick-miner"><img src="https://raw.githubusercontent.com/SunkwiBOT/kick-miner/main/ui/public/app-icon.png" alt="Kick Miner logo" width="80" height="80"></a>
</p>

[**Kick Miner**](https://github.com/SunkwiBOT/kick-miner)
farms Kick Drops, channel points and gamification challenges on as many
accounts as you want, with no browser and no Kick tab open. Its list of Drops
campaigns comes from this API.

- **Open source** (MIT).
- Several accounts at once.
- A desktop app for Windows, macOS and Linux, or a Docker image (`amd64`,
  `arm64`) with the same web dashboard, for a home server or a Raspberry Pi.

<p align="center">
  <a href="https://github.com/SunkwiBOT/kick-miner/releases/latest"><strong>Download</strong></a> &emsp; <a href="https://github.com/users/SunkwiBOT/packages/container/package/kick-miner">Docker</a> &emsp; <a href="https://github.com/SunkwiBOT/kick-miner">GitHub</a>
</p>

---

## 🌐 API Endpoints

Both routes are backed by Kick data. Drops are refreshed every 60 seconds,
emotes every 5 minutes.

| Endpoint                                                                | Response body                                         | Refresh interval |
| ----------------------------------------------------------------------- | ----------------------------------------------------- | ---------------- |
| [`GET /drops/campaigns`](https://api.kick-alerts.com/drops/campaigns)   | [`KickDropsResponseType`](#kick-drops-response-type)   | 60 seconds       |
| [`GET /emotes`](https://api.kick-alerts.com/emotes)                     | [`KickEmotesResponseType`](#kick-emotes-response-type) | 5 minutes        |

Every answer is a JSON object with named keys, never a bare array:

| Key                 | Content                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `campaigns` (drops) | One item per Drops campaign, active or upcoming, its category in `category` and its Drops in `drops`.                           |
| `emotes` (emotes)   | One item per global emote, by name.                                                                                             |
| `refreshedAt`       | Time of the last successful Kick scan (ISO 8601), `null` before the first one.                                                  |
| `rateLimit`         | Your allowance on this route after this call: `limit`, `remaining`, and `resetAt`, when the whole allowance is back (ISO 8601). |

An empty list is a valid answer: no campaign is running.

### 🎁 `GET /drops/campaigns`

Every active Drops campaign and every one Kick has announced but not started
yet. A campaign's `status` is `UPCOMING` before its `startAt`, then `ACTIVE`,
read at the time of the call: keep the `ACTIVE` ones for what can be earned
now.

Each campaign carries its `category`, its organization (`owner`, `null` when
unknown), the channels that count (`channels`: `isRestricted` and the
`allowed` ones, by `slug`), the page to link a Kick account
(`accountLinkUrl`), and its `drops`: the watch time each asks
(`requiredMinutes`), its picture and its `kind` (`IN_GAME_ITEM`, `BADGE`,
`EMOTE` or `UNKNOWN`).

`liveChannels` lists the channels live now for the campaign, read once a
minute, and `liveChannelsReadAt` when that list was last read (`null` before
its first successful read). Each channel has `slug`, `displayName`,
`profileImageUrl`, `title`, `startedAt` and `viewers`.

<!-- prettier-ignore -->
```jsonc
// GET https://api.kick-alerts.com/drops/campaigns
{
  "campaigns": [
    {
      "id": "…",
      "name": "…",
      "status": "ACTIVE",
      "startAt": "2026-12-01T00:00:00.000Z",
      "endAt": "2026-12-31T23:59:59.000Z",
      "category": { "id": "…", "name": "…", "slug": "…", "imageUrl": "…" },
      "owner": { "name": "…" },
      "accountLinkUrl": "…",
      "channels": { "isRestricted": true, "allowed": [{ "slug": "example", "displayName": "Example" }] },
      "drops": [
        { "id": "…", "name": "…", "kind": "IN_GAME_ITEM", "imageUrl": "…", "requiredMinutes": 120 }
      ],
      "webUrl": "https://kick-alerts.com/…",
      "liveChannels": [
        {
          "slug": "example",
          "displayName": "Example",
          "profileImageUrl": "…",
          "title": "…",
          "startedAt": "2026-12-20T03:00:00.000Z",
          "viewers": 4200
        }
      ],
      "liveChannelsReadAt": "2026-12-20T04:16:00.000Z",
      "firstSeenAt": "2026-11-30T12:00:00.000Z",
      "version": 1,
      "changedAt": "2026-11-30T12:00:00.000Z"
    }
  ],
  "refreshedAt": "2026-12-20T04:16:01.662Z",
  "rateLimit": { "limit": 1, "remaining": 0, "resetAt": "2026-12-20T04:31:01.000Z" }
}
```

### 😀 `GET /emotes`

Every global Kick emote, as Kick lists it now: its `id`, its `name` (typed
in chat), its one picture (`imageUrl`, a GIF when Kick drew it animated),
`subscribersOnly`, and the date this API first saw it (`firstSeenAt`).

<!-- prettier-ignore -->
```jsonc
// GET https://api.kick-alerts.com/emotes
{
  "emotes": [
    {
      "id": "…",
      "name": "…",
      "imageUrl": "https://files.kick.com/emotes/…/fullsize",
      "subscribersOnly": false,
      "firstSeenAt": null,
      "version": 1,
      "changedAt": "2026-12-07T12:00:00.000Z"
    }
  ],
  "refreshedAt": "2026-12-20T04:15:00.002Z",
  "rateLimit": { "limit": 1, "remaining": 0, "resetAt": "2026-12-20T04:30:00.000Z" }
}
```

### 🔢 `version` and `changedAt`

Every Drops campaign and emote carries two more fields:

- `version` starts at 1 and goes up by one **only when the item's content
  really changes**. A scan that reads the same data again never changes it,
  and neither do the fields that move on their own: `liveChannels`,
  `liveChannelsReadAt`, `status`, `webUrl` and `firstSeenAt`.
- `changedAt` is when the current `version` was first served (ISO 8601).

To tell whether a campaign really changed, compare its `version` with the
one you stored, instead of hashing the whole object: you get no false
« updated » alerts.

### 📜 History

Every element keeps each of its versions: `GET /history/drops/campaigns`,
`/history/drops` and `/history/emotes`, the element named in the query
(`?id=`). Each version has its `snapshot` and `changes`, the fields that
differ from the version before it (`path`, `before`, `after`). Pages hold 20
versions, newest first (`limit` up to 50); send `nextCursor` back as `cursor`
for the older ones. Each element's history has its own counter. Details in
the [reference](https://kick-alerts.com/api).

---

## 🔑 Rate Limits and API Keys

Each route has its own counter.

| Client                                                                     | Limit, per route                  | Counted per                                    |
| -------------------------------------------------------------------------- | --------------------------------- | ---------------------------------------------- |
| Anonymous (no key)                                                         | **1 request every 15 minutes**    | IP address (an IPv6 address counts as its /64) |
| Free API key                                                               | **1 request per minute**          | API key                                        |
| API key of an account with the premium pass                                | **10 requests per minute**        | API key                                        |
| Official app signed in to the site (the miners, the alerts extension)      | **1 request every 2 minutes**     | Sign-in (one per installation)                 |

The premium pass comes with a subscription to the bots' Twitch channel (any
tier), a subscription to Kick Alerts' premium channel, or a pass bought on the
site, for as long as it runs. The higher limit applies to every key of the
account.

The drops are refreshed every 60 seconds, the emotes every 5 minutes: calling
more often returns the same answer.

**Create an API key** at [kick-alerts.com/api/keys](https://kick-alerts.com/api/keys):
sign in to kick-alerts.com, then create a key named after your bot or site
(it starts with `kak_`; 3 active keys, 10 with the premium pass). Copy it
when it is shown, only once. Send it with every request, in one of these
headers:

```http
X-API-Key: kak_...
Authorization: Bearer kak_...
```

Keep your key on your server: never ship it in a browser or a mobile app.

Every answer carries its limit, in its headers and in its `rateLimit` field:

```http
RateLimit-Limit: 1
RateLimit-Remaining: 0
RateLimit-Reset: 874
RateLimit-Policy: 1;w=900
```

`RateLimit-Reset` counts the seconds until the whole allowance is back;
`rateLimit.resetAt` gives the same moment as a date. `RateLimit-Policy` is
`<limit>;w=<window in seconds>`: poll every window divided by the limit.

Past the limit, the API answers `429 Too Many Requests` with a `Retry-After`
header (seconds to wait) and a
[`KickAlertsApiErrorType`](#kick-alerts-api-error-type) body. A refused call
still counts: wait for `Retry-After` before calling again.

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 874

{ "code": "RATE_LIMITED" }
```

A key that is unknown, revoked or disabled is not refused: the call counts as
anonymous, against the limit of your IP address, and the answer carries
`X-API-Key-Status: invalid`. Past that limit, the code is
`INVALID_API_KEY_RATE_LIMITED`: fix the key.

### 🔁 ETag and free `304`

Every answer carries an `ETag` header, the tag of its list, changing roughly
every minute as `liveChannels` refresh, not only when the rest of the data
changes. Send it back in `If-None-Match`: while the list has not changed, the
API answers `304 Not Modified`, with no body, and the call does not count
against your limit. To know which items really changed in a new answer,
compare their [`version`](#-version-and-changedat).

```http
GET /drops/campaigns HTTP/1.1
Host: api.kick-alerts.com
X-API-Key: kak_...
If-None-Match: <the ETag of your last answer>

HTTP/1.1 304 Not Modified
```

Poll with `If-None-Match`: you only spend your allowance when the list changes.

### ⚠️ Errors

Every error answers a `{ "code": "..." }` body
([`KickAlertsApiErrorType`](#kick-alerts-api-error-type)): build on `code`,
never on a message.

| Status | `code`                         | Meaning                                                                                                                                                         |
| ------ | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `401`  | `NOT_AUTHENTICATED`            | An access token was sent, and it is unknown, expired or revoked: refresh it, or sign in again. An API key never gets this answer.                               |
| `404`  | `NOT_FOUND`                    | The route does not exist.                                                                                                                                       |
| `429`  | `RATE_LIMITED`                 | Too many requests on this route: wait the seconds given by `Retry-After`.                                                                                       |
| `429`  | `INVALID_API_KEY_RATE_LIMITED` | Too many requests, and the `X-API-Key` header holds an unknown, revoked or disabled key: the call counted as anonymous. Fix the key, or wait for `Retry-After`. |
| `500`  | `INTERNAL_SERVER_ERROR`        | The server failed: retry later.                                                                                                                                 |
| `503`  | `SERVICE_UNAVAILABLE`          | No list is loaded yet, right after a restart of the API (nothing is spent): retry after `Retry-After`.                                                          |

---

## 📋 Request Examples

### curl

```sh
# Anonymous: 1 request every 15 minutes per route
curl https://api.kick-alerts.com/drops/campaigns

# With an API key
curl -H "X-API-Key: $KICK_ALERTS_API_KEY" https://api.kick-alerts.com/drops/campaigns

# With the headers: ETag, RateLimit-*
curl -i -H "X-API-Key: $KICK_ALERTS_API_KEY" https://api.kick-alerts.com/drops/campaigns

# A free 304 while the list has not changed
curl -i -H "X-API-Key: $KICK_ALERTS_API_KEY" -H "If-None-Match: $ETAG" https://api.kick-alerts.com/drops/campaigns

# The global Kick emotes
curl -H "X-API-Key: $KICK_ALERTS_API_KEY" https://api.kick-alerts.com/emotes
```

### TypeScript `fetch`

The types come from [`types.ts`](types.ts).

#### Fetch Kick Drops campaigns

```ts
const response = await fetch("https://api.kick-alerts.com/drops/campaigns", {
  headers: {
    "X-API-Key": process.env.KICK_ALERTS_API_KEY ?? "",
  },
});

if (response.status === 429) {
  const seconds = Number(response.headers.get("Retry-After"));

  throw new Error(`Rate limited, retry in ${seconds} s`);
}

if (!response.ok) {
  const error = (await response.json()) as KickAlertsApiErrorType;

  throw new Error(`HTTP error: ${response.status} (${error.code})`);
}

const { campaigns, refreshedAt, rateLimit } =
  (await response.json()) as KickDropsResponseType;

console.log(`${campaigns.length} campaign(s), scan of ${refreshedAt}`);

// The list holds the upcoming campaigns too: `ACTIVE` ones can be earned now.
const active = campaigns.filter((campaign) => campaign.status === "ACTIVE");

for (const campaign of active) {
  const minutes = Math.max(...campaign.drops.map((drop) => drop.requiredMinutes));

  console.log(`${campaign.category.name}: ${campaign.name}, ${minutes} min, until ${campaign.endAt}`);
}

console.log(
  `${rateLimit.remaining}/${rateLimit.limit} left, full again at ${rateLimit.resetAt}`,
);
```

#### Poll for changes with the `ETag`

```ts
let etag: string | null = null;
let latest: KickDropsResponseType | null = null;

const refreshDrops = async (): Promise<KickDropsResponseType | null> => {
  const response = await fetch("https://api.kick-alerts.com/drops/campaigns", {
    headers: {
      "X-API-Key": process.env.KICK_ALERTS_API_KEY ?? "",
      ...(etag ? { "If-None-Match": etag } : {}),
    },
  });

  // Nothing changed since the last answer: free, keep your copy.
  if (response.status === 304) {
    return latest;
  }

  if (!response.ok) {
    const error = (await response.json()) as KickAlertsApiErrorType;

    throw new Error(`HTTP error: ${response.status} (${error.code})`);
  }

  etag = response.headers.get("ETag");
  latest = (await response.json()) as KickDropsResponseType;

  return latest;
};
```

#### Tell which campaigns really changed with `version`

```ts
const knownVersions = new Map<string, number>();

const changedCampaigns = ({ campaigns }: KickDropsResponseType) =>
  campaigns.filter((campaign) => {
    const known = knownVersions.get(campaign.id);

    knownVersions.set(campaign.id, campaign.version ?? 0);

    // New campaign, or its content changed: live channels never count.
    return known !== campaign.version;
  });
```

---

## 📦 JSON Snapshots in This Repository

[`drops.json`](drops.json) and [`emotes.json`](emotes.json) are snapshots of
`GET /drops/campaigns` and `GET /emotes`, in the same flat format
([`KickDropsSnapshotType`](types.ts) and [`KickEmotesSnapshotType`](types.ts)).
A GitHub Actions workflow fetches them every 15 minutes and commits them only
when their content changes, so:

- `refreshedAt` is the scan the snapshot comes from, not the latest scan;
- `rateLimit` is absent: it would be the workflow's own allowance;
- `liveChannels` and `liveChannelsReadAt` are absent: they move on their own,
  and keeping them would make the workflow commit every run even when no
  campaign changed;
- each campaign's `status` is the one at the time of the snapshot: an
  `UPCOMING` campaign whose `startAt` has passed since then has started;
- `version` and `changedAt` are kept;
- a run the API refuses (`429`) or cannot answer (`5xx`, no answer in time)
  keeps the last snapshot and tries again 15 minutes later.

The Git history of this repository is the archive: `git log -p drops.json`
shows every real change.

Read them from GitHub when a delay of a few minutes is fine:

```sh
curl https://raw.githubusercontent.com/SunkwiBOT/kick-drops-api/main/drops.json
curl https://raw.githubusercontent.com/SunkwiBOT/kick-drops-api/main/emotes.json
```

---

## 🗂️ API Response Types

Every type is in [`types.ts`](types.ts), built from the API's
[OpenAPI 3.1 document](https://api.kick-alerts.com/openapi.json), each field
with its description.

<a id="kick-drops-response-type"></a>

### `KickDropsResponseType`

The answer of `GET /drops/campaigns`: `campaigns` (`KickDropCampaignType[]`,
each with its `category` (`KickCategoryType`), its `drops`
(`KickDropType[]`) and its `liveChannels` (`KickLiveChannelType[]`)),
`refreshedAt` and `rateLimit` (`RateLimitType`).

<a id="kick-emotes-response-type"></a>

### `KickEmotesResponseType`

The answer of `GET /emotes`: `emotes` (`KickEmoteType[]`), `refreshedAt` and
`rateLimit`.

<a id="kick-alerts-api-error-type"></a>

### `KickAlertsApiErrorType`

```ts
type KickAlertsApiErrorCode =
  | "NOT_AUTHENTICATED"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INVALID_API_KEY_RATE_LIMITED"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL_SERVER_ERROR";

/** Body of every error answer. */
type KickAlertsApiErrorType = {
  code: KickAlertsApiErrorCode;
};
```
