import { AsyncLocalStorage } from 'node:async_hooks';

const importContext = new AsyncLocalStorage();

export function runMasterWorkbookWrite(migration, write) {
  return importContext.run(migration === true, write);
}

export function isMasterWorkbookMigration() {
  return importContext.getStore() === true;
}
