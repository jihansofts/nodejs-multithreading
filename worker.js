import { workerData, parentPort } from "node:worker_threads";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, readdir } from "node:fs/promises";
import { Jimp } from "jimp";

const _filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_filename);
const ImageDIR = path.join(_dirname, "parallel-images");
const ImageDirPath = path.join(_dirname, "images");

async function prossingImage() {
  const { imagePath, filename } = workerData;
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
  try {
    for (const { name, prosssopration } of allImages) {
      await prosssopration();
      parentPort.postMessage({ name, filename });
    }
  } catch (error) {
    console.log(error);
  }
}

prossingImage();
