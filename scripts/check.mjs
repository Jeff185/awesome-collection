import { loadData } from "./data.mjs";

const { categories, items } = loadData();
console.log(`数据通过：${categories.length} 个分类，${items.length} 条。`);
