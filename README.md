# BG Remove + 400x400 Photo Tool

Ye website photo ka background remove karegi, automatic pure white background lagayegi, image ko 400x400 px banayegi, hamesha JPG download degi aur 190 KB ke andar compress karegi. Product photo ke liye ready output milega.

## Setup

1. Is folder ko GitHub repo me upload karo.
2. Vercel par repo import karo.
3. Vercel > Project Settings > Environment Variables me add karo:
   - Name: `REMOVEBG_API_KEY`
   - Value: apni remove.bg API key
4. Deploy karo.

## GitHub Pages ke liye

Agar frontend GitHub Pages par host karna hai, `script.js` me ye line change karo:

```js
const API_URL = '/api/remove-bg';
```

Isko apne Vercel backend URL se replace karo:

```js
const API_URL = 'https://your-project.vercel.app/api/remove-bg';
```

## Free Mode Note

- Ye project remove.bg API ke normal/free monthly credits se chalega.
- Code me paid HD/50MP mode use nahi kiya gaya hai.
- remove.bg API key ko kabhi bhi frontend HTML/JS me direct mat daalna.
- Final download hamesha `photo-400x400.jpg` naam se JPG file hogi.
- Background transparent nahi rahega; automatic white background `#ffffff` lagega.
