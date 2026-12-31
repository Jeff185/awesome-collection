import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HTTP = /^https:\/\/\S+$/;

export function loadData() {
  const categories = yaml.load(readFileSync(join(root, "data/categories.yaml"), "utf8"));
  const items = yaml.load(readFileSync(join(root, "data/items.yaml"), "utf8"));
  if (Array.isArray(items)) {
    for (const item of items) {
      if (item && typeof item === "object") item.added = asDate(item.added);
    }
  }
  const errors = validate(categories, items);
  if (errors.length) {
    const error = new Error(errors.map((line) => `- ${line}`).join("\n"));
    error.errors = errors;
    throw error;
  }
  return { categories, items: numberItems(items) };
}

export function validate(categories, items) {
  const errors = [];
  if (!Array.isArray(categories) || categories.length === 0) {
    errors.push("categories.yaml 需要至少一个分类");
    return errors;
  }
  if (!Array.isArray(items) || items.length === 0) {
    errors.push("items.yaml 需要至少一条");
    return errors;
  }

  const categoryIds = new Set();
  for (const category of categories) {
    if (!category || typeof category !== "object") {
      errors.push("分类必须是映射");
      continue;
    }
    if (!ID.test(category.id || "")) errors.push(`分类 id 不合法: ${category.id}`);
    if (categoryIds.has(category.id)) errors.push(`分类 id 重复: ${category.id}`);
    categoryIds.add(category.id);
    if (!text(category.name)) errors.push(`分类 ${category.id} 缺少 name`);
    if (!text(category.blurb)) errors.push(`分类 ${category.id} 缺少 blurb`);
  }

  const itemIds = new Set();
  const urls = new Set();
  for (const item of items) {
    const label = item && item.id ? item.id : "(无 id)";
    if (!item || typeof item !== "object") {
      errors.push("条目必须是映射");
      continue;
    }
    if (!ID.test(item.id || "")) errors.push(`条目 id 不合法: ${label}`);
    if (itemIds.has(item.id)) errors.push(`条目 id 重复: ${item.id}`);
    itemIds.add(item.id);
    if (!text(item.title)) errors.push(`${label} 缺少 title`);
    if (!HTTP.test(item.url || "")) errors.push(`${label} 的 url 必须是 https 链接`);
    if (urls.has(item.url)) errors.push(`${label} 的 url 与另一条重复`);
    urls.add(item.url);
    if (!categoryIds.has(item.category)) errors.push(`${label} 的 category 不在分类表里: ${item.category}`);
    if (!Array.isArray(item.tags) || item.tags.length === 0 || item.tags.some((tag) => !text(tag))) {
      errors.push(`${label} 的 tags 至少要有一个词`);
    }
    if (!text(item.note)) errors.push(`${label} 缺少 note`);
    if (text(item.note) && item.note.length > 80) errors.push(`${label} 的 note 超过 80 字，卡片会撑得不齐`);
    if (!text(item.agent_prompt)) errors.push(`${label} 缺少 agent_prompt`);
    if (text(item.agent_prompt) && item.agent_prompt.length > 900) {
      errors.push(`${label} 的 agent_prompt 超过 900 字`);
    }
    if (!DATE.test(item.added || "")) errors.push(`${label} 的 added 需要 YYYY-MM-DD`);
    if (!text(item.preview)) errors.push(`${label} 缺少 preview`);
    if (text(item.preview) && !HTTP.test(item.preview) && !String(item.preview).startsWith("assets/")) {
      errors.push(`${label} 的 preview 需要 https 链接，或 assets/ 开头的仓库路径`);
    }
    if (text(item.preview) && String(item.preview).startsWith("assets/") && !existsSync(join(root, item.preview))) {
      errors.push(`${label} 的预览图不存在: ${item.preview}`);
    }
    if (item.video != null && item.video !== "" && !HTTP.test(item.video)) {
      errors.push(`${label} 的 video 必须是 https 链接`);
    }
  }
  return errors;
}

function numberItems(items) {
  return items.map((item, index) => ({
    ...item,
    preview: item.preview || "",
    video: item.video || "",
    number: String(index + 1).padStart(2, "0"),
  }));
}

function text(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function loadInspirations() {
  return loadNumbered("data/x-inspirations.yaml", validateInspirations);
}

export function loadMaterials() {
  return loadNumbered("data/bili-materials.yaml", validateMaterials);
}

export function loadTiktok() {
  return loadNumbered("data/tiktok-materials.yaml", validateTiktok);
}

function loadNumbered(relativePath, validate) {
  const file = join(root, relativePath);
  const entries = yaml.load(readFileSync(file, "utf8")) || [];
  if (Array.isArray(entries)) {
    for (const entry of entries) {
      if (entry && typeof entry === "object") entry.added = asDate(entry.added);
    }
  }
  const errors = validate(entries);
  if (errors.length) {
    const error = new Error(errors.map((line) => `- ${line}`).join("\n"));
    error.errors = errors;
    throw error;
  }
  return entries
    .slice()
    .sort((a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : b.number - a.number))
    .map((entry) => ({
      ...entry,
      label: `No.${String(entry.number).padStart(3, "0")}`,
    }));
}

function validateInspirations(entries) {
  const errors = [];
  if (!Array.isArray(entries)) {
    errors.push("x-inspirations.yaml 需要是列表");
    return errors;
  }
  const numbers = new Set();
  for (const entry of entries) {
    const label = entry && entry.number != null ? `No.${entry.number}` : "(无编号)";
    if (!entry || typeof entry !== "object") {
      errors.push("X 灵感条目必须是映射");
      continue;
    }
    if (!Number.isInteger(entry.number) || entry.number < 1) errors.push(`${label} 的 number 需要是从 1 开始的整数`);
    if (numbers.has(entry.number)) errors.push(`编号重复: ${entry.number}`);
    numbers.add(entry.number);
    if (!HTTP.test(entry.url || "")) errors.push(`${label} 的 url 必须是 https 链接`);
    if (!text(entry.author)) errors.push(`${label} 缺少 author`);
    if (!text(entry.handle)) errors.push(`${label} 缺少 handle`);
    if (!DATE.test(entry.added || "")) errors.push(`${label} 的 added 需要 YYYY-MM-DD`);
    if (!text(entry.image) || !String(entry.image).startsWith("assets/x/")) {
      errors.push(`${label} 的 image 需要是 assets/x/ 里的文件`);
    } else if (!existsSync(join(root, entry.image))) {
      errors.push(`${label} 的图片不存在: ${entry.image}`);
    }
    if (!text(entry.summary)) errors.push(`${label} 缺少 summary`);
    if (text(entry.summary) && entry.summary.length > 160) errors.push(`${label} 的 summary 超过 160 字`);
    if (!text(entry.agent_prompt)) errors.push(`${label} 缺少 agent_prompt`);
    if (text(entry.agent_prompt) && entry.agent_prompt.length > 1200) errors.push(`${label} 的 agent_prompt 超过 1200 字`);
  }
  return errors;
}

function validateMaterials(entries) {
  const errors = [];
  if (!Array.isArray(entries)) {
    errors.push("bili-materials.yaml 需要是列表");
    return errors;
  }
  const numbers = new Set();
  for (const entry of entries) {
    const label = entry && entry.number != null ? `No.${entry.number}` : "(无编号)";
    if (!entry || typeof entry !== "object") {
      errors.push("B站素材条目必须是映射");
      continue;
    }
    if (!Number.isInteger(entry.number) || entry.number < 1) errors.push(`${label} 的 number 需要是从 1 开始的整数`);
    if (numbers.has(entry.number)) errors.push(`编号重复: ${entry.number}`);
    numbers.add(entry.number);
    if (!HTTP.test(entry.url || "")) errors.push(`${label} 的 url 必须是 https 链接`);
    if (!text(entry.title)) errors.push(`${label} 缺少 title`);
    if (!text(entry.uploader)) errors.push(`${label} 缺少 uploader`);
    if (!/^\d+$/.test(String(entry.uid || ""))) errors.push(`${label} 的 uid 需要是数字`);
    if (!DATE.test(entry.added || "")) errors.push(`${label} 的 added 需要 YYYY-MM-DD`);
    if (!text(entry.image) || !String(entry.image).startsWith("assets/bili/")) {
      errors.push(`${label} 的 image 需要是 assets/bili/ 里的文件`);
    } else if (!existsSync(join(root, entry.image))) {
      errors.push(`${label} 的图片不存在: ${entry.image}`);
    }
    if (!text(entry.clip)) errors.push(`${label} 缺少 clip`);
    if (!text(entry.purpose)) errors.push(`${label} 缺少 purpose`);
    if (!text(entry.summary)) errors.push(`${label} 缺少 summary`);
    if (text(entry.summary) && entry.summary.length > 220) errors.push(`${label} 的 summary 超过 220 字`);
    if (!text(entry.agent_prompt)) errors.push(`${label} 缺少 agent_prompt`);
    if (text(entry.agent_prompt) && entry.agent_prompt.length > 1200) errors.push(`${label} 的 agent_prompt 超过 1200 字`);
  }
  return errors;
}

function validateTiktok(entries) {
  const errors = [];
  if (!Array.isArray(entries)) {
    errors.push("tiktok-materials.yaml 需要是列表");
    return errors;
  }
  const numbers = new Set();
  for (const entry of entries) {
    const label = entry && entry.number != null ? `No.${entry.number}` : "(无编号)";
    if (!entry || typeof entry !== "object") {
      errors.push("TikTok 素材条目必须是映射");
      continue;
    }
    if (!Number.isInteger(entry.number) || entry.number < 1) errors.push(`${label} 的 number 需要是从 1 开始的整数`);
    if (numbers.has(entry.number)) errors.push(`编号重复: ${entry.number}`);
    numbers.add(entry.number);
    if (!HTTP.test(entry.url || "")) errors.push(`${label} 的 url 必须是 https 链接`);
    if (!text(entry.author)) errors.push(`${label} 缺少 author`);
    if (!text(entry.handle)) errors.push(`${label} 缺少 handle`);
    if (!DATE.test(entry.added || "")) errors.push(`${label} 的 added 需要 YYYY-MM-DD`);
    if (!text(entry.image) || !String(entry.image).startsWith("assets/tiktok/")) {
      errors.push(`${label} 的 image 需要是 assets/tiktok/ 里的文件`);
    } else if (!existsSync(join(root, entry.image))) {
      errors.push(`${label} 的图片不存在: ${entry.image}`);
    }
    if (!text(entry.purpose)) errors.push(`${label} 缺少 purpose`);
    if (!text(entry.summary)) errors.push(`${label} 缺少 summary`);
    if (text(entry.summary) && entry.summary.length > 160) errors.push(`${label} 的 summary 超过 160 字`);
    if (!text(entry.agent_prompt)) errors.push(`${label} 缺少 agent_prompt`);
    if (text(entry.agent_prompt) && entry.agent_prompt.length > 1200) errors.push(`${label} 的 agent_prompt 超过 1200 字`);
  }
  return errors;
}

function asDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, "0");
    const day = String(value.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  return value;
}
