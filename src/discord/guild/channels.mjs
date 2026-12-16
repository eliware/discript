import createListMethodsGroup3Part1 from "./channels/channel/list-create.mjs";
import createGetGroup3Part2 from "./channels/channel/access.mjs";
import createListMethodsGroup2Part1 from "./channels/thread/read-update.mjs";
import createDeleteGroup2Part2 from "./channels/thread/delete.mjs";
import createListMethodsGroup1Part1 from "./channels/webhook/read-create.mjs";
import createUpdateMethodsGroup1Part2 from "./channels/webhook/update-delete.mjs";
export default function createGuildChannelsApi({
  guild,
  client,
  dryRun,
  mapCache,
  normalizeChannel,
  normalizeMessage,
  normalizeWebhook,
  normalizeOverwrite,
  requireApproval,
  requirePermission,
  requireChannelPermission,
}) {
  return {
    ...createListMethodsGroup3Part1({
      guild,
      normalizeChannel,
      normalizeChannelType,
      requirePermission,
      requireApproval,
      dryRun,
      previewChannelOptions,
      channelCreateOptions,
    }),
    ...createGetGroup3Part2({
      guild,
      normalizeChannel,
      requirePermission,
      requireApproval,
      channelUpdateOptions,
      dryRun,
      createListMethodsGroup1Part1,
      mapCache,
      normalizeWebhook,
      requireChannelPermission,
      createUpdateMethodsGroup1Part2,
      client,
      normalizeOverwrite,
      createListMethodsGroup2Part1,
      createDeleteGroup2Part2,
      normalizeMessage,
    }),
  };
}

function normalizeChannelType(type = "text") {
  if (type === undefined || type === null || type === "text") return 0;
  if (type === "voice") return 2;
  if (type === "category") return 4;
  const numeric = Number(type);
  if ([0, 2, 4].includes(numeric)) return numeric;
  throw Object.assign(
    new Error(`Unsupported channel type: ${type}. Use text, voice, or category.`),
    { code: "CHANNEL_TYPE_INVALID", exitCode: 2 },
  );
}

function previewChannelOptions(parent, options) {
  const result = {};
  if (parent !== undefined) result.parentId = parent ?? null;
  if (options.position !== undefined) result.position = Number(options.position);
  return result;
}

function channelCreateOptions(parent, options) {
  const result = {};
  if (parent !== undefined) result.parent = parent || null;
  if (options.position !== undefined) result.position = Number(options.position);
  return result;
}

function channelUpdateOptions(settings, parent) {
  const changes = {};
  if (settings.name) changes.name = String(settings.name);
  if (settings.topic !== undefined)
    changes.topic = settings.topic === null ? null : String(settings.topic);
  if (parent !== undefined || settings.uncategorized === true) changes.parent = parent || null;
  if (settings.position !== undefined) changes.position = Number(settings.position);
  return changes;
}
