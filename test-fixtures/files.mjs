import { readFile, readdir, writeFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const readText = (path, encoding = "utf8") => readFile(path, encoding);
export const listDirectory = (path, options) => readdir(path, options);
export const writeText = (path, text) => writeFile(path, text);
export const makeDirectory = (path) => mkdir(path);
export const temporaryRoot = () => tmpdir();
export const createTemporaryDirectory = (prefix) => mkdtemp(join(tmpdir(), prefix));
export const removeDirectory = (path) => rm(path, { recursive: true, force: true });
