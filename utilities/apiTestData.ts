import fs from "fs";
import path from "path";

/**
 * Loads test-data/api/<env>.json. The environment is picked from API_ENV (e.g. "dev"), or
 * defaults to "dev". Each environment has its own file because ids, users and known server
 * bugs differ between environments.
 *
 * An entry may carry a "skip" field with a reason: the test then skips itself, e.g.
 *   test.skip(!!testData.example.skip, testData.example.skip);
 * Delete the field to run (and fail) the test again.
 */
export interface ApiTestData {
  [endpoint: string]: { skip?: string; [key: string]: unknown };
}

export function loadApiTestData(env = process.env.API_ENV || "dev"): ApiTestData {
  const file = path.join(process.cwd(), "test-data", "api", `${env}.json`);
  if (!fs.existsSync(file)) {
    throw new Error(`No API test data for environment "${env}": expected ${file}`);
  }
  return JSON.parse(fs.readFileSync(file, "utf-8")) as ApiTestData;
}
