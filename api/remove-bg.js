import formidable from 'formidable';
import fs from 'fs';
import sharp from 'sharp';

export const config = {
  api: {
    bodyParser: false,
  },
};

function parseForm(req) {
  const form = formidable({ multiples: false });
  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      else resolve({ fields, files });
    });
  });
}

async function compressTo190KB(buffer) {
  let quality = 92;
  let output = null;

  while (quality >= 35) {
    output = await sharp(buffer)
      .resize(400, 400, { fit: 'cover', position: 'center' })
      .flatten({ background: '#ffffff' }) // Product photo ke liye white background
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();

    if (output.length <= 190 * 1024) break;
    quality -= 7;
  }

  return output;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).send('Only POST allowed');
  }

  try {
    if (!process.env.REMOVEBG_API_KEY) {
      return res.status(500).send('REMOVEBG_API_KEY missing in Vercel environment variables');
    }

    const { files } = await parseForm(req);
    const imageFile = Array.isArray(files.image) ? files.image[0] : files.image;

    if (!imageFile) {
      return res.status(400).send('Image file missing');
    }

    const imageBuffer = fs.readFileSync(imageFile.filepath);
    const formData = new FormData();
    formData.append('image_file', new Blob([imageBuffer]), imageFile.originalFilename || 'image.jpg');
    // Free/API normal mode: only standard remove.bg API call, no paid HD/50MP mode.
    formData.append('size', 'auto');
    // Ask remove.bg for JPG output. Backend also converts final image to JPG.
    formData.append('format', 'jpg');
    // remove.bg se white background ke sath JPG output mang rahe hain.
    formData.append('bg_color', 'ffffff');

    const bgRes = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': process.env.REMOVEBG_API_KEY,
      },
      body: formData,
    });

    if (!bgRes.ok) {
      const errorText = await bgRes.text();
      return res.status(bgRes.status).send(errorText);
    }

    const removedBuffer = Buffer.from(await bgRes.arrayBuffer());
    const finalBuffer = await compressTo190KB(removedBuffer);

    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Content-Disposition', 'attachment; filename="photo-400x400.jpg"');
    return res.status(200).send(finalBuffer);
  } catch (error) {
    return res.status(500).send(error.message || 'Server error');
  }
}
