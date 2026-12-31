import { loadData, loadInspirations, loadMaterials, loadTiktok } from "./data.mjs";

const { categories, items } = loadData();
const inspirations = loadInspirations();
const materials = loadMaterials();
const tiktok = loadTiktok();
console.log(`数据通过：${categories.length} 个分类，${items.length} 条仓库，${inspirations.length} 条 X 灵感，${materials.length} 条 B站素材，${tiktok.length} 条 TikTok 素材。`);
