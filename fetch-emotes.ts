import { fetchEmotes, toEmotesSnapshot, writeSnapshot } from "./snapshot";

// A refused or failed call keeps emotes.json as it is and exits 0; an answer
// off the contract or a broken write exits non-zero.
const answer = await fetchEmotes();

if (answer) {
  const written = writeSnapshot("emotes.json", toEmotesSnapshot(answer));

  console.log(
    `emotes.json ${written ? "updated" : "unchanged"}: [${answer.emotes.length}] emote(s), read of [${answer.refreshedAt ?? "unknown"}]`,
  );
}
