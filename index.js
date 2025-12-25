import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, readdir } from "node:fs/promises";
import { Jimp } from "jimp";

const _filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_filename);
const ImageDIR = path.join(_dirname, "uploads-images");
const ImageDirPath = path.join(_dirname, "images");

async function imageprossing(imagePath, filename) {
  const outputDir = path.join(ImageDIR, filename.split(".")[0]);
  await mkdir(outputDir, { recursive: true });
  const image = await Jimp.read(imagePath);
  const allImages = [
    {
      name: "thumbnail",
      prosssopration: async () => {
        const imageclone = image.clone();
        imageclone.resize({ w: 200, h: 200 });
        await imageclone.write(path.join(outputDir, "thumbnail.jpg"));
      },
    },
    {
      name: "smailImage",
      prosssopration: async () => {
        const imageclone = image.clone();
        imageclone.resize({ w: 80, h: 80 });
        await imageclone.write(path.join(outputDir, "smailImage.jpg"));
      },
    },
    {
      name: "mediumImage",
      prosssopration: async () => {
        const imageclone = image.clone();
        imageclone.resize({ w: 500, h: 500 });
        await imageclone.write(path.join(outputDir, "mediumImage.jpg"));
      },
    },
    {
      name: "largeImage",
      prosssopration: async () => {
        const imageclone = image.clone();
        imageclone.resize({ w: 1000, h: 1000 });
        await imageclone.write(path.join(outputDir, "largeImage.jpg"));
      },
    },
    {
      name: "greyscaleImage",
      prosssopration: async () => {
        const imageclone = image.clone();
        imageclone.greyscale();
        await imageclone.write(path.join(outputDir, "greyscaleImage.jpg"));
      },
    },
    {
      name: "blurImage",
      prosssopration: async () => {
        const imageclone = image.clone();
        imageclone.blur(50);
        await imageclone.write(path.join(outputDir, "blurImage.jpg"));
      },
    },
  ];
  for (const task of allImages) {
    await task.prosssopration();
  }
}

async function main() {
  const startTime = Date.now();
  const files = await readdir(ImageDirPath);
  const imageFile = files.filter((file) =>
    /\.(jpg|jpeg|png|webp|gif)$/.test(file)
  );
  for (let i = 0; i < imageFile.length; i++) {
    const file = imageFile[i];
    await imageprossing(path.join(ImageDirPath, file), file);
    console.log(`Image ${file} processed`);
  }
  const endTime = Date.now();
  console.log("=".repeat(30));
  console.log("Normal Execution");
  console.log("=".repeat(30));
  console.log(
    `Time taken: ${endTime - startTime} ms ( ${
      (endTime - startTime) / 1000
    } seconds)`
  );
  console.log(
    `Average Time: per image ${(endTime - startTime) / imageFile.length} ms ( ${
      (endTime - startTime) / imageFile.length / 1000
    } seconds)`
  );

  console.log("=".repeat(30));
}

main();
