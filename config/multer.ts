import multer from 'multer';
import { s3 } from "../config/s3_bucket.js";



const storage = multer.memoryStorage();
export const upload = multer({storage : storage})




export const uploadToS3 = async (type : string, file:any) => {

    const params:any = {
      Bucket: process.env.AWS_S3_BUCKET_NAME, 
      Key: `${type}/${file.originalname}`, 
      Body: file.buffer, 
      ContentType: file.mimetype,
    };
  
    try {
      const data = await s3.upload(params).promise();
      console.log(data)
      return data.Location; 
    } catch (err) {
      throw err; 
    }
  };