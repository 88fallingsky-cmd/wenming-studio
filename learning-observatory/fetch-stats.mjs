
import { writeFile } from "node:fs/promises";

const databases = {
  skills: "42b5f1ba-3020-80fe-a06d-000b3827a73e",
  logs: "42b5f1ba-3020-80f2-8303-000bc1a1262f",
  library: "42b5f1ba-3020-80f3-943c-000bbc63447b"
};

async function query(id) {
  let results = [];
  let cursor;

  do {
    const response = await fetch(
      `https://api.notion.com/v1/data_sources/${id}/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.NOTION_LEARNING_TOKEN}`,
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
      throw new Error(`Notion API: ${response.status}`);
    }

    const data = await response.json();
    results.push(...data.results);
    cursor = data.has_more ? data.next_cursor : null;
  } while (cursor);

  return results;
}

const [skills, logs, library] = await Promise.all([
  query(databases.skills),
  query(databases.logs),
  query(databases.library)
]);

const validSkills = skills.filter(
  p => p.properties.Progress?.number != null
);

const validLogs = logs.filter(
  p => p.properties.Date?.date?.start
);

const projects = library.filter(
  p => p.properties.Type?.select?.name === "Project" &&
  p.properties.Title?.title?.some(t => t.plain_text.trim())
);

const progress = validSkills.length
  ? validSkills.reduce(
      (sum, p) => sum + p.properties.Progress.number, 0
    ) / validSkills.length * 100
  : 0;

const stats = {
  skills: validSkills.length,
  logs: validLogs.length,
  projects: projects.length,
  progress: Number(progress.toFixed(1)),
  updatedAt: new Date().toISOString()
};

await writeFile(
  new URL("./stats.json", import.meta.url),
  JSON.stringify(stats, null, 2)
);

console.log(stats);
