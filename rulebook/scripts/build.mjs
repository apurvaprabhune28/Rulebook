import {copyFile,mkdir} from "node:fs/promises";

const output=new URL("../public/",import.meta.url);
await mkdir(output,{recursive:true});
const assets=["index.html","style.css","hero-prism.jpg","account.js","app.js","content.js"];
await Promise.all(assets.map(name=>copyFile(new URL("../"+name,import.meta.url),new URL(name,output))));
