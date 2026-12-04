import { randomBytes, pbkdf2Sync, createCipheriv } from "node:crypto";
import { writeFileSync } from "node:fs";

const token = process.env.NOTION_MONEY_TOKEN;
const password = process.env.MONEY_PASSWORD;

const database = "4255f1ba-3020-8090-940a-000b22f127df";

if (!token || !password) {
  throw new Error("Missing GitHub Secrets");
}

const rows = [];
let cursor;

do {
  const response = await fetch(
    `https://api.notion.com/v1/data_sources/${database}/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": "2025-09-03",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        page_size: 100,
        ...(cursor ? { start_cursor: cursor } : {})
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Notion API error: ${response.status}`);
  }

  const result = await response.json();
  rows.push(...result.results);
  cursor = result.has_more ? result.next_cursor : null;
} while (cursor);

function getCurrency(currency) {
  const matches = rows.filter(row =>
    row.properties["Mata uang"].title
      .map(t => t.plain_text)
      .join("")
      .trim()
      .toUpperCase() === currency
  );

  if (matches.length !== 1) {
    throw new Error(`Check ${currency} rows`);
  }

  return matches[0].properties;
}

function number(properties, name) {
  const value = properties[name]?.formula?.number;

  if (!Number.isFinite(value)) {
    throw new Error(`Invalid formula: ${name}`);
  }

  return value;
}

const amd = getCurrency("AMD");
const idr = getCurrency("IDR");

const data = {
  amd: {
    balance: number(amd, "Saldo akhir"),
    income: number(amd, "Income"),
    expense: number(amd, "Expense")
  },
  idr: {
    balance: number(idr, "Saldo akhir"),
    income: number(idr, "Income"),
    expense: number(idr, "Expense")
  },
  saving: {
    total: number(idr, "Total Alokasi"),
    remaining: number(idr, "Uang Sisa")
  },
  updatedAt: new Date().toISOString()
};

// Encrypt financial data
const salt = randomBytes(16);
const iv = randomBytes(12);
const iterations = 600000;

const key = pbkdf2Sync(
  password, salt, iterations, 32, "sha256"
);

const cipher = createCipheriv("aes-256-gcm", key, iv);

const encrypted = Buffer.concat([
  cipher.update(JSON.stringify(data), "utf8"),
  cipher.final(),
  cipher.getAuthTag()
]);

writeFileSync(
  new URL("./money.json", import.meta.url),
  JSON.stringify({
    salt: salt.toString("base64"),
    iv: iv.toString("base64"),
    iterations,
    data: encrypted.toString("base64")
  })
);

console.log("Money data encrypted successfully!");
