import { existsSync, readFileSync, writeFileSync } from "node:fs";

import type {
  KickDropsResponseType,
  KickDropsSnapshotType,
  KickEmotesResponseType,
  KickEmotesSnapshotType,
} from "./types";

const API_URL = "https://api.kick-alerts.com";
const REQUEST_TIMEOUT_MS = 30_000;

/**
 * The answer of `path`, or `null` when the API cannot answer right now
 * (a refused call, a server error, no answer in time): the run then keeps the
 * last snapshot and succeeds, as the next run fetches again. An answer that
 * does not have the contract's shape throws.
 */
const fetchAnswer = async <T>(path: string, keys: readonly string[]): Promise<T | null> => {
  const url = `${API_URL}${path}`;
  // Optional: a key from kick-alerts.com/api/keys lifts the anonymous
  // limit of 1 request every 15 minutes per route.
  const apiKey = process.env.KICK_ALERTS_API_KEY;
  let response: Response;

  try {
    response = await fetch(url, {
      headers: apiKey
        ? {
            "X-API-Key": apiKey,
          }
        : {},
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (e: unknown) {
    console.log(`::notice title=GET ${path} skipped::No answer (${e instanceof Error ? e.message : String(e)}): the last snapshot stays.`);

    return null;
  }

  if (response.status === 429 || response.status >= 500) {
    console.log(`::notice title=GET ${path} skipped::Answered ${response.status} (Retry-After: ${response.headers.get("Retry-After") ?? "none"}): the last snapshot stays.`);

    return null;
  }

  if (!response.ok) {
    throw new Error(`GET ${url} answered ${response.status} ${await response.text()}`);
  }

  const answer = (await response.json()) as Record<string, unknown>;
  const actualKeys = Object.keys(answer).sort();
  const lists = keys.filter((key) => key !== "refreshedAt" && key !== "rateLimit");

  if (
    actualKeys.join() !== [...keys].sort().join() ||
    lists.some((key) => !Array.isArray(answer[key])) ||
    (answer.refreshedAt !== null && typeof answer.refreshedAt !== "string")
  ) {
    throw new Error(`GET ${url} no longer answers the contract: keys [${actualKeys.join(", ")}], expected [${keys.join(", ")}]`);
  }

  return answer as T;
};

export const fetchDrops = () =>
  fetchAnswer<KickDropsResponseType>("/drops/campaigns", ["campaigns", "refreshedAt", "rateLimit"]);

export const fetchEmotes = () =>
  fetchAnswer<KickEmotesResponseType>("/emotes", ["emotes", "refreshedAt", "rateLimit"]);

// `rateLimit` is the runner's own allowance, and live channels move on their
// own: kept, they would make the workflow commit every run even when nothing
// changed.

export const toDropsSnapshot = ({
  campaigns,
  refreshedAt,
}: KickDropsResponseType): KickDropsSnapshotType => ({
  campaigns: campaigns.map(
    ({ liveChannels: _liveChannels, liveChannelsReadAt: _liveChannelsReadAt, ...campaign }) =>
      campaign,
  ),
  refreshedAt,
});

export const toEmotesSnapshot = ({
  emotes,
  refreshedAt,
}: KickEmotesResponseType): KickEmotesSnapshotType => ({
  emotes,
  refreshedAt,
});

type Snapshot = {
  refreshedAt: string | null;
};

const withoutRefreshedAt = ({ refreshedAt: _refreshedAt, ...rest }: Snapshot) =>
  JSON.stringify(rest);

const readSnapshot = (file: string): Snapshot | null => {
  if (!existsSync(file)) {
    return null;
  }

  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
};

/**
 * Writes the snapshot to `file` unless only `refreshedAt` changed: a file
 * rewritten for it alone would make the workflow commit every run.
 * Returns whether the file was written.
 */
export const writeSnapshot = (file: string, snapshot: Snapshot): boolean => {
  const previous = readSnapshot(file);

  if (previous && withoutRefreshedAt(previous) === withoutRefreshedAt(snapshot)) {
    return false;
  }

  writeFileSync(file, `${JSON.stringify(snapshot, null, 2)}\n`);

  return true;
};
