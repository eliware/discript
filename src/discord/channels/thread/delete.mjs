export default function createDeleteGroup2Part2({
  requireChannelPermission,
  channel,
  requireApproval,
  dryRun,
}) {
  return {
    delete: async (threadId, operationOptions = {}) => {
      requireChannelPermission(channel.id, "ManageThreads");
      requireApproval("Deleting a thread", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return { dryRun: true, threadId: String(threadId), deleted: true };
      const thread = channel.threads?.cache?.get(String(threadId));
      if (!thread?.delete)
        throw Object.assign(new Error(`Thread deletion is unavailable: ${threadId}`), {
          code: "THREADS_UNSUPPORTED",
          exitCode: 1,
        });
      await thread.delete();
      return { id: String(threadId), deleted: true };
    },
  };
}
