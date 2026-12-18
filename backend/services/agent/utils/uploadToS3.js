import { PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { getS3 } from "../config/s3.js";
export async function uploadToS3(buffer, extension, ContentType) {
  const s3 = getS3();
  const object = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: randomUUID() + "." + extension,
  };
  await s3.send(new PutObjectCommand({ ...object, Body: buffer, ContentType }));
  const url = await getSignedUrl(s3, new GetObjectCommand(object), {
    expiresIn: 600,
  });
  return {
    content:
      "[Download " +
      extension.toUpperCase() +
      "](" +
      url +
      ")\n\nLink expires in 10 minutes.",
    images: ContentType.startsWith("image/") ? [url] : [],
  };
}
