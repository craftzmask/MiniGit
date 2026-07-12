import * as fs from "fs";
import zlib from "node:zlib";

const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case "init":
    fs.mkdirSync(".git", { recursive: true });
    fs.mkdirSync(".git/objects", { recursive: true });
    fs.mkdirSync(".git/refs", { recursive: true });
    fs.writeFileSync(".git/HEAD", "ref: refs/heads/main\n");
    console.log("Initialized git directory");
    break;
  case "cat-file":
    try {
      const dir = args[2].slice(0, 2);
      const filename = args[2].slice(2);
      const compressedContent = fs.readFileSync(
        `.git/objects/${dir}/${filename}`,
      );
      const blob = zlib.inflateSync(compressedContent);
      const nullIndex = blob.indexOf("\0");
      const content = blob.subarray(nullIndex + 1).toString("utf8");
      process.stdout.write(content);
    } catch (err) {
      console.error("An error occurred:", err);
      process.exitCode = 1;
    }
    break;
  default:
    throw new Error(`Unknown command ${command}`);
}
