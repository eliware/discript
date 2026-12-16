export default function createListMethodsGroup2Part1({
  mapCache,
  channel,
  requireChannelPermission,
  requireApproval,
  dryRun,
}) {
  return {
    list: () =>
      mapCache(channel.threads?.cache, (thread) => ({
        id: thread.id,
        name: thread.name,
        archived: thread.archived ?? false,
      })),
    create: async (name, operationOptions = {}) => {
      requireChannelPermission(channel.id, "CreatePublicThreads");
      requireApproval("Creating a thread", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return { dryRun: true, channelId: channel.id, name, created: true };
      const thread = await channel.threads.create({ name: String(name) });
      return { id: thread.id, name: thread.name, created: true };
    },
    archive: async (threadId, operationOptions = {}) => {
      requireChannelPermission(channel.id, "ManageThreads");
      requireApproval("Archiving a thread", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return { dryRun: true, threadId: String(threadId), archived: true };
      const thread = channel.threads?.cache?.get(String(threadId));
      if (!thread)
        throw Object.assign(new Error(`Thread not found: ${threadId}`), {
          code: "THREAD_NOT_FOUND",
          exitCode: 1,
        });
      await thread.setArchived(true);
      return { id: thread.id, archived: true };
    },
    update: async (threadId, settings = {}, operationOptions = {}) => {
      if (!settings.name)
        throw Object.assign(new Error("Thread update requires name."), {
          code: "NAME_REQUIRED",
          exitCode: 2,
        });
      requireChannelPermission(channel.id, "ManageThreads");
      requireApproval("Updating a thread", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return {
          dryRun: true,
          threadId: String(threadId),
          name: String(settings.name),
          updated: true,
        };
      const thread = channel.threads?.cache?.get(String(threadId));
      if (!thread?.edit)
        throw Object.assign(new Error(`Thread update is unavailable: ${threadId}`), {
          code: "THREADS_UNSUPPORTED",
          exitCode: 1,
        });
      const updated = await thread.edit({ name: String(settings.name) });
      return {
        id: updated.id ?? String(threadId),
        name: updated.name ?? String(settings.name),
        updated: true,
      };
    },
  };
}
