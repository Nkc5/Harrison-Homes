;
import { config } from "dotenv";
import AWS from 'aws-sdk';
config();

AWS.config.update({
    accessKeyId: process.env.ACCESS_KEY,
    secretAccessKey: process.env.SECRET_ACCESS_KEY,
    region: 'us-west-1' 
  });

 export const s3 = new AWS.S3();