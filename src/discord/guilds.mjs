import createIdMethodsGroup1Part1 from "./guilds/id-methods.mjs";
import createStickersMethodsGroup1Part2 from "./guilds/stickers-methods.mjs";
import createChannelsGroup1Part3 from "./guilds/channels.mjs";
import createGuildMembersApi from "./guild/members.mjs";
import createGuildRolesApi from "./guild/roles.mjs";
import createGuildEmojisApi from "./guild/emojis.mjs";
import createGuildStickersApi from "./guild/stickers.mjs";
import createGuildScheduledEventsApi from "./guild/scheduledEvents.mjs";
import createGuildInvitesApi from "./guild/invites.mjs";
import createGuildChannelsApi from "./guild/channels.mjs";

export default function createGuildsApi({
  client,
  dryRun,
  loadVoiceModule,
  mapCache,
  normalizeChannel,
  normalizeMessage,
  normalizeWebhook,
  normalizeOverwrite,
  resolveMessage,
  settingsReason,
  requireApproval,
  requirePermission,
  requireManageableRole,
  requireManageableMember,
  requireChannelPermission,
}) {
  return {
    list: () => client.guilds.cache.map((guild) => ({ id: guild.id, name: guild.name })),
    get: (id) => {
      const guild = client.guilds.cache.get(String(id));
      if (!guild)
        throw Object.assign(new Error(`Guild not found: ${id}`), {
          code: "GUILD_NOT_FOUND",
          exitCode: 1,
        });
      return {
        ...createIdMethodsGroup1Part1({
          guild,
          createGuildMembersApi,
          client,
          dryRun,
          loadVoiceModule,
          mapCache,
          normalizeChannel,
          normalizeMessage,
          normalizeWebhook,
          normalizeOverwrite,
          resolveMessage,
          settingsReason,
          requireApproval,
          requirePermission,
          requireManageableRole,
          requireManageableMember,
          requireChannelPermission,
          createGuildRolesApi,
          createGuildEmojisApi,
        }),
        ...createStickersMethodsGroup1Part2({
          createGuildStickersApi,
          guild,
          client,
          dryRun,
          loadVoiceModule,
          mapCache,
          normalizeChannel,
          normalizeMessage,
          normalizeWebhook,
          normalizeOverwrite,
          resolveMessage,
          settingsReason,
          requireApproval,
          requirePermission,
          requireManageableRole,
          requireManageableMember,
          requireChannelPermission,
          createGuildScheduledEventsApi,
          createGuildInvitesApi,
        }),
        ...createChannelsGroup1Part3({
          createGuildChannelsApi,
          guild,
          client,
          dryRun,
          loadVoiceModule,
          mapCache,
          normalizeChannel,
          normalizeMessage,
          normalizeWebhook,
          normalizeOverwrite,
          resolveMessage,
          settingsReason,
          requireApproval,
          requirePermission,
          requireManageableRole,
          requireManageableMember,
          requireChannelPermission,
        }),
      };
    },
  };
}
