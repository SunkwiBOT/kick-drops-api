import { fetchEmotes, toEmotesSnapshot, writeSnapshot } from "./snapshot";

// A failed call throws before anything is written: the script exits
// non-zero and emotes.json keeps its last snapshot.
const answer = await fetchEmotes();
const written = writeSnapshot("emotes.json", toEmotesSnapshot(answer));

console.log(
  `emotes.json ${written ? "updated" : "unchanged"}: [${answer.emotes.length}] emote(s), read of [${answer.refreshedAt ?? "unknown"}]`,
);
