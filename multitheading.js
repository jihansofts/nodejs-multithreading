import { fileURLToPath } from "node:url";
import { readdir } from "node:fs/promises";
import { Worker } from "node:worker_threads";
import path from "node:path";
import os from "node:os";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IMAGE_DIR = path.join(__dirname, "images");
const WORKER_FILE = path.join(__dirname, "worker.js");

// BEST PRACTICE: CPU cores - 1
const MAX_WORKERS = Math.max(1, os.cpus().length - 1);

/**
 * Run a single worker
 */
function runWorker(imagePath, filename) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_FILE, {
      workerData: { imagePath, filename },
    });

    worker.on("message", resolve);
    worker.on("error", reject);
    worker.on("exit", (code) => {
      if (code !== 0) {
        reject(new Error(`Worker exited with code ${code}`));
      }
    });
  });
}

/**
 * Worker Pool Executor
 */
async function runWithWorkerPool(files) {
  const results = [];
  let index = 0;

  async function workerLoop(workerId) {
    while (index < files.length) {
      const currentIndex = index++;
      const file = files[currentIndex];

      console.log(`🧵 Worker ${workerId} → ${file}`);

      const result = await runWorker(path.join(IMAGE_DIR, file), file);

      results[currentIndex] = result;
    }
  }

  const workers = Array.from(
    { length: Math.min(MAX_WORKERS, files.length) },
    (_, i) => workerLoop(i + 1)
  );

  await Promise.all(workers);
  return results;
}

async function main() {
  const startTime = Date.now();

  const files = await readdir(IMAGE_DIR);
  const imageFiles = files.filter((file) =>
    /\.(jpg|jpeg|png|webp|gif)$/i.test(file)
  );

  if (!imageFiles.length) {
    console.log("❌ No images found");
    return;
  }

  console.log("=".repeat(40));
  console.log(`🧠 CPU Cores: ${os.cpus().length}`);
  console.log(`🧵 Max Workers: ${MAX_WORKERS}`);
  console.log(`🖼️  Images: ${imageFiles.length}`);
  console.log("=".repeat(40));

  await runWithWorkerPool(imageFiles);

  const endTime = Date.now();
  // time taken
  const totalMs = endTime - startTime;
  const totalSeconds = (totalMs / 1000).toFixed(3);
  const avgMs = totalMs / imageFiles.length;
  const avgSeconds = (avgMs / 1000).toFixed(4);

  console.log("=".repeat(30));
  console.log("Multithreading Execution");
  console.log("=".repeat(30));
  console.log(`Time taken: ${totalMs} ms ( ${totalSeconds} seconds)`);
  console.log(
    `Average Time: per image ${avgMs.toFixed(1)} ms ( ${avgSeconds} seconds)`
  );
  console.log("=".repeat(30));
}

main();
