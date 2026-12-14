import { text } from './encoding.js';
import { timeOf } from './dates.js';
import { list } from './common.js';
export function classify(m, s) {
  if (m.is_unsent || /^(?:.* )?unsent a message[.]?$/i.test(s)) return 'unsent';
  if (
    m.call_duration != null ||
    /^(?:.* )?(?:started a (?:video |audio )?call|missed a call|video chat ended)[.]?$/i.test(s)
  )
    return 'call';
  if (
    /^(?:(?:you|.+?) )?(?:liked a message|reacted .+ to (?:your |a )?message|removed a reaction.*)[.!]?$/iu.test(
      s,
    )
  )
    return 'reaction';
  if (
    m.type === 'system' ||
    /^(?:.+ (?:named the group|changed the (?:group|theme|nickname)|added .+ to the group|left the group|joined the chat|removed .+ from the group|turned (?:on|off) disappearing messages)|you are now connected|message unavailable|attachment unavailable)/i.test(
      s,
    )
  )
    return 'system';
  if (m.share || m.reels) {
    const url = text(m.share?.link);
    if (url && /instagram\.com\/(?:stories|direct|explore)\//i.test(url)) return 'attachment';
    if (
      url &&
      !/(?:instagram\.com|instagr\.am)\/(?:[^/]+\/)?(?:p|reels?|tv|share)\//i.test(url) &&
      !m.share?.original_content_owner &&
      !m.reels
    )
      return 'attachment';
    return 'share';
  }
  for (const [key, type] of Object.entries({
    photos: 'photo',
    videos: 'video',
    audio_files: 'voice',
    gifs: 'gif',
    files: 'file',
    sticker: 'sticker',
  }))
    if (m[key]?.length || (key === 'sticker' && m.sticker)) return type;
  return s ? 'text' : 'system';
}
export function messages(data, id) {
  const people = new Set(
      list(data?.participants)
        .map((p) => text(p?.name))
        .filter(Boolean),
    ),
    items = [];
  for (const m of list(data?.messages)) {
    const sender = text(m?.sender_name),
      time = timeOf(m?.timestamp_ms ?? m?.timestamp);
    if (!sender || !time) continue;
    const s = text(m.content),
      type = classify(m, s);
    if (['system', 'call', 'unsent', 'reaction'].includes(type)) continue;
    people.add(sender);
    items.push({
      sender,
      time,
      type,
      text: type === 'text' ? s : '',
      reactions: list(m.reactions).map((r) => [text(r?.actor), text(r?.reaction)]),
      sharedOwner: text(m.share?.original_content_owner),
      media:
        m.share?.link || m.photos?.[0]?.uri || m.videos?.[0]?.uri || m.audio_files?.[0]?.uri || '',
    });
  }
  return { id, title: text(data?.title), people, items };
}
