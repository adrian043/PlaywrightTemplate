import path from "path";
import fs from "fs";

const AUTH_STATE_FILE = path.join(process.cwd(), ".auth", "admin.json");

async function globalTeardown(): Promise<void> {
  if (
    process.argv.some((arg) => arg.includes("--project=api")) ||
    process.argv.some((arg) => arg.includes("--project=db"))
  ) {
    return;
  }
  if (fs.existsSync(AUTH_STATE_FILE)) {
    fs.unlinkSync(AUTH_STATE_FILE);
    console.log("Auth state cleared after test run");
  }
}

export default globalTeardown;
