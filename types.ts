// The contract of https://api.kick-alerts.com, from its OpenAPI reference: https://api.kick-alerts.com/openapi.json

/** One item of `campaigns`: a Kick Drops campaign. */
export type KickDropCampaignType = {
  /** Where to link a Kick account for this campaign, or `null`. */
  accountLinkUrl: string | null;
  /** Category of the campaign. */
  category: KickCategoryType;
  /** The channels that count. */
  channels: {
    /** The channels that count when `isRestricted`; empty otherwise. */
    allowed: {
      /** The channel's display name, `null` when Kick gave none. */
      displayName: string | null;
      /** The channel's slug on Kick. */
      slug: string;
    }[];
    /** `true`: only `allowed` count; `false`: every channel of the category (Kick's own global campaign). */
    isRestricted: boolean;
  };
  /** The campaign's drops. */
  drops: KickDropType[];
  /** End of the campaign. */
  endAt: string;
  /** When this API first saw the campaign, `null` for the first list. */
  firstSeenAt: string | null;
  /** Kick id of the campaign. */
  id: string;
  /** This campaign's live channels, refreshed once a minute, independent from the campaign scan. */
  liveChannels: KickLiveChannelType[];
  /** When `liveChannels` was last read, `null` before the first successful read. */
  liveChannelsReadAt: string | null;
  /** The campaign's name. */
  name: string;
  /** The organization running the campaign, or `null`. */
  owner: {
    /** Name of the organization. */
    name: string;
  } | null;
  /** Start of the campaign. */
  startAt: string;
  /** Read from the dates at the time of the request, never from Kick's own string: `UPCOMING` before `startAt`, then `ACTIVE`. */
  status: "UPCOMING" | "ACTIVE" | "EXPIRED" | "UNKNOWN";
  /** The campaign's page on kick-alerts.com. */
  webUrl: string;
  /** When this `version` was first served. For an item already served before this field existed: its first recorded change. */
  changedAt?: string;
  /** Starts at 1 and goes up by one only when the content of this item really changes: a scan that reads the same data again never changes it, and its live channels, `webUrl`, `firstSeenAt` and the status read from its dates never count. */
  version?: number;
};

/** A Kick category. */
export type KickCategoryType = {
  /** Kick id of the category. */
  id: string;
  /** Category artwork on Kick, or `null`. */
  imageUrl: string | null;
  /** The category's name. */
  name: string;
  /** The category's slug on Kick. */
  slug: string;
};

/** A drop of a Kick Drops campaign, in `drops`. */
export type KickDropType = {
  /** Kick id of the drop, needed to claim it. */
  id: string;
  /** The reward's image, or `null`. */
  imageUrl: string | null;
  /** What the reward is, mapped from Kick's own `in_app_reward_type`; `UNKNOWN` when Kick does not say. */
  kind: "BADGE" | "EMOTE" | "IN_GAME_ITEM" | "UNKNOWN";
  /** The drop's name. */
  name: string;
  /** Minutes of watch time required, Kick's own `required_units`. */
  requiredMinutes: number;
};

/** A live channel of an active Kick Drops campaign, read from Kick's official API. */
export type KickLiveChannelType = {
  /** The channel's display name. */
  displayName: string;
  /** The channel's avatar, or `null`. */
  profileImageUrl: string | null;
  /** The channel's slug on Kick. */
  slug: string;
  /** Time the live started, or `null`. */
  startedAt: string | null;
  /** The stream's title, or `null`. */
  title: string | null;
  /** Current viewer count. */
  viewers: number;
};

/** Your limit on this route after this call, as the `RateLimit-*` headers tell it. */
export type RateLimitType = {
  /** Requests allowed per window on this route. */
  limit: number;
  /** Requests still allowed in the current window. */
  remaining: number;
  /** When the whole limit is back. */
  resetAt: string;
};

/** One item of `emotes`: one global emote, as Kick lists it now. */
export type KickEmoteType = {
  /** When this API first saw the emote. `null` for the emotes already there at its first read. */
  firstSeenAt: string | null;
  /** Kick's id of the emote. */
  id: string;
  /** Its one picture, a GIF when Kick drew it animated: Kick gives no separate sizes and no animated flag. */
  imageUrl: string;
  /** The name typed in chat. */
  name: string;
  /** Whether the emote is reserved to Kick's own subscribers. */
  subscribersOnly: boolean;
  /** When this `version` was first served. For an item already served before this field existed: its first recorded change. */
  changedAt?: string;
  /** Starts at 1 and goes up by one only when the content of this item really changes: a scan that reads the same data again never changes it, and its live channels, `webUrl`, `firstSeenAt` and the status read from its dates never count. */
  version?: number;
};

/** Answer of `GET https://api.kick-alerts.com/drops/campaigns`: every active or upcoming Kick Drops campaign, one item per campaign in `campaigns`, its category in `category`. */
export type KickDropsResponseType = {
  /** The active and upcoming campaigns, in the order of the last scan. An empty array is a valid answer. */
  campaigns: KickDropCampaignType[];
  /** Time of the last successful Kick Drops scan, `null` before the first one. */
  refreshedAt: string | null;
  rateLimit: RateLimitType;
};

/** Answer of `GET https://api.kick-alerts.com/emotes`: Kick's global custom emotes, one item per emote in `emotes`, with their picture. */
export type KickEmotesResponseType = {
  /** The global emotes, by name. An empty array is a valid answer. */
  emotes: KickEmoteType[];
  /** Time of the last successful read of Kick's emotes, `null` before the first one. */
  refreshedAt: string | null;
  rateLimit: RateLimitType;
};

/** `drops.json`: the answer of `/drops/campaigns` without `rateLimit` and each campaign's live channels. */
export type KickDropsSnapshotType = Omit<KickDropsResponseType, "campaigns" | "rateLimit"> & {
  campaigns: Omit<KickDropCampaignType, "liveChannels" | "liveChannelsReadAt">[];
};

/** `emotes.json`: the answer of `/emotes` without `rateLimit`. */
export type KickEmotesSnapshotType = Omit<KickEmotesResponseType, "rateLimit">;

/**
 * Stable error code: build on it, never on a message.
 * - `NOT_AUTHENTICATED` (401): an access token was sent, and it is unknown, expired or revoked.
 * - `NOT_FOUND` (404): the route does not exist.
 * - `RATE_LIMITED` (429): too many requests on this route: wait for `Retry-After`.
 * - `INVALID_API_KEY_RATE_LIMITED` (429): too many requests, and the key sent is unknown, revoked or disabled: the call counted as anonymous.
 * - `SERVICE_UNAVAILABLE` (503): no list is loaded yet (right after a restart of the API; nothing is spent): retry after `Retry-After`.
 * - `INTERNAL_SERVER_ERROR` (500): the server failed: retry later.
 */
export type KickAlertsApiErrorCode =
  | "NOT_AUTHENTICATED"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INVALID_API_KEY_RATE_LIMITED"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL_SERVER_ERROR";

/** Body of every error answer. */
export type KickAlertsApiErrorType = {
  code: KickAlertsApiErrorCode;
};
