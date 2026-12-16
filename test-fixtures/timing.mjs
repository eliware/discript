import { setTimeout as schedule } from "node:timers";
import { setTimeout as wait } from "node:timers/promises";

export const delay = (milliseconds) => wait(milliseconds);
export { schedule };
