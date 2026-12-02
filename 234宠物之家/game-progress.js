/* Connect a game's own checkpoint format to account storage. */
window.GameProgress = {
  async open(module) {
    const storage = await PetAccount.open(module);
    const key = 'pet234:game:' + module;
    return {
      read(slot='main') {
        try { return JSON.parse(storage.getItem(key+':'+slot)); } catch { return null; }
      },
      write(data, slot='main') { try { storage.setItem(key+':'+slot,JSON.stringify(data)); } catch { /* Account storage reports quota and session changes. */ } },
      flush() { PetAccount.flushBeforeExit(module); }
    };
  }
};
