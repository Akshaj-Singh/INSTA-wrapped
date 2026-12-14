import { config } from '../config.js';
import { copy } from '../copy.js';

const folders = new Set(
  'your_instagram_activity messages inbox archived_threads filtered_threads message_requests pending_requests chats likes comments saved story_interactions media content connections followers_and_following preferences ads_information ads_and_topics personal_information profile_information activity other_activity stories posts'.split(
    ' ',
  ),
);
const files =
  /^(message|liked_posts|liked_comments|post_comments|reels_comments|saved_posts|saved_collections|story_likes|polls|emoji_sliders|posts|stories|followers|following|recommended_topics|videos_watched|posts_viewed|personal_information|profile_information|account_information|relationships_following|recently_deleted_content)(?:_\d{1,5})?\.json$/i;
const keys = new Set(
  'participants messages name title thread_path sender_name timestamp_ms timestamp content photos videos audio_files share link share_text original_content_owner reactions reaction actor call_duration uri creation_timestamp type is_unsent is_geoblocked_for_viewer is_still_participant gifs sticker files users bumped_message metadata media media_owner media_map_data string_map_data string_list_data media_list_data href value label_values label dict key data text items likes_media_likes likes_comment_likes saved_saved_media comments_media_comments relationships_following relationships_followers profile_user personal_information profile_information username story_activities_story_likes topics recommended_topics videos_watched posts_viewed ads_information account_history relationships_close_friends Name Username Comment Time Author Owner Date'.split(
    ' ',
  ),
);

export function safe(path) {
  return (
    path.length <= 2048 &&
    !/[\\:\x00-\x1f\x7f]/.test(path) &&
    !path.split('/').some((x) => !x || x === '..' || x === '.')
  );
}
export function describe(path, ids) {
  const parts = path.split('/'),
    file = parts.pop();
  const chat = /^message_\d+\.json$/i.test(file);
  function alias(kind, key) {
    const id = kind + '/' + key;
    if (!ids.has(id)) ids.set(id, kind + '_' + String(ids.size + 1).padStart(3, '0'));
    return ids.get(id);
  }
  const dir = parts.map((x, i) =>
    chat && i === parts.length - 1
      ? alias('thread', parts.join('/'))
      : folders.has(x)
        ? x
        : alias('folder', parts.slice(0, i + 1).join('/')),
  );
  const known = files.test(file);
  return { path: [...dir, known ? file : alias('file', path) + '.json'].join('/'), known, chat };
}

// Aggregate types across array elements without ever serialising a leaf value.
export function shape(root) {
  const rows = new Map();
  let limited = false;
  function visit(obj, path, depth) {
    if (depth > config.maxDepth || rows.size >= config.maxFields) {
      limited = true;
      return;
    }
    const type = obj === null ? 'null' : Array.isArray(obj) ? 'array' : typeof obj;
    if (!rows.has(path)) rows.set(path, new Set());
    rows.get(path).add(type);
    if (type === 'array') {
      for (const item of obj) {
        visit(item, path + '[]', depth + 1);
        if (limited) break;
      }
    } else if (type === 'object') {
      for (const key of Object.keys(obj)) {
        visit(obj[key], path + '.' + (keys.has(key) ? key : '[' + copy.hidden + ']'), depth + 1);
        if (limited) break;
      }
    }
  }
  visit(root, '$', 0);
  return {
    limited,
    body: [...rows]
      .map(([field, types]) => field + ' : ' + [...types].sort().join(' | '))
      .sort()
      .join('\n'),
  };
}
