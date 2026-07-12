import * as fs from "fs";
import zlib from "node:zlib";
import { createHash } from "crypto";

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
    } catch (error) {
      console.error("An error occurred:", error);
      process.exitCode = 1;
    }
    break;
  case "hash-object":
    try {
      const isWrittenFlagged = args[1] === "-w";
      const filename = isWrittenFlagged ? args[2] : args[1];

      const content = fs.readFileSync(filename, "utf8");
      const blobContent = `blob ${content.length}\0${content}`;
      const shaComputed = createHash("sha1").update(blobContent).digest("hex");

      if (isWrittenFlagged) {
        const dir = shaComputed.slice(0, 2);
        const name = shaComputed.slice(2);
        const baseDir = `.git/objects/${dir}`;

        if (!fs.existsSync(baseDir)) {
          fs.mkdirSync(baseDir, { recursive: true });
        }

        const hashedContent = zlib.deflateSync(blobContent);
        fs.writeFileSync(`${baseDir}/${name}`, hashedContent);
      }

      process.stdout.write(shaComputed);
    } catch (error) {
      console.error("An error occurred:", error);
      process.exitCode = 1;
    }
    break;
  default:
    throw new Error(`Unknown command ${command}`);
}
