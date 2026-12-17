#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Command } from "commander";
import { parse } from "yaml";
import pkg from "../../package.json" with { type: "json" };
import { run } from "../cmd-helpers.js";

// A skill's SKILL.md must start with YAML front matter holding name and description, or claude.ai refuses it.
function checkFrontMatter(skillDir: string): string | undefined {
    const file = path.join(skillDir, "SKILL.md");
    if (!existsSync(file)) return "no SKILL.md";
    const match = /^---\n([\s\S]*?)\n---\n/.exec(readFileSync(file, "utf8"));
    if (!match) return "no front matter in SKILL.md";
    try {
        const data = parse(match[1]!);
        if (!data?.name || !data?.description) return "front matter needs name and description";
        // claude.ai refuses a description with anything that looks like an XML tag, such as <name>.
        if (/<[^>]*>/.test(String(data.description))) return "description cannot contain XML tags (use [name], not <name>)";
    } catch (error) {
        return `malformed YAML front matter in SKILL.md: ${(error as Error).message.split("\n")[0]}`;
    }
    return undefined;
}

// This file runs from <root>/.dist/cmd/, so the package root is two folders up. The plugin icon lives in <root>/plugin/.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const pluginDir = path.join(root, "plugin");
const icon = path.join(pluginDir, "icon.png");

const program = new Command();
program
    .name("ai-zip")
    .description(" pack the skills of AI/skills and .env4/skills into one plugin named swarm: ./swarm.plugin.zip ")
    .version(pkg.version)
    .argument("[output]", "the plugin zip to write", "swarm.plugin.zip")
    .option("-s, --skills <dirs...>", "folders of skill folders (the first folder wins when a skill name repeats)", [path.join(root, "AI", "skills"), path.join(root, ".env4", "skills")])
    .action((output: string, options: { skills: string[] }) => {
        const skillsDirs = options.skills.map(dir => path.resolve(dir));
        const missing = skillsDirs.find(dir => !existsSync(dir));
        if (missing) {
            console.error(`not found: ${missing}`);
            process.exitCode = 1;
            return;
        }
        // The plugin is staged in a temp folder: .claude-plugin/plugin.json + skills/<skill>/.
        const stage = mkdtempSync(path.join(os.tmpdir(), "swarm-plugin-"));
        mkdirSync(path.join(stage, ".claude-plugin"), { recursive: true });
        // plugin.json, marketplace.json and icon.png are kept in <root>/plugin/ and copied as they are; only the version follows package.json.
        const withVersion = (file: string) => {
            const data = JSON.parse(readFileSync(path.join(pluginDir, file), "utf8"));
            data.version = pkg.version;
            for (const entry of data.plugins ?? []) entry.version = pkg.version;
            writeFileSync(path.join(stage, ".claude-plugin", file), JSON.stringify(data, null, 2) + "\n");
        };
        withVersion("plugin.json");
        // A marketplace of one plugin (this folder), so the unzipped folder can be added with `claude plugin marketplace add`.
        withVersion("marketplace.json");
        cpSync(icon, path.join(stage, ".claude-plugin", "icon.png"));

        let failed = 0;
        let added = 0;
        const seen = new Set<string>();
        for (const [skill, source] of skillsDirs.flatMap(dir => readdirSync(dir).map(name => [name, path.join(dir, name)] as const))) {
            if (!statSync(source).isDirectory() || seen.has(skill)) continue;
            seen.add(skill);
            const problem = checkFrontMatter(source);
            if (problem) {
                console.error(`skipped ${skill}: ${problem}`);
                failed++;
                continue;
            }
            // Links are followed so the real files go in. Logins (.env) never go in; example.env does.
            cpSync(source, path.join(stage, "skills", skill), {
                recursive: true,
                dereference: true,
                filter: src => !/^\.env(\..*)?$/.test(path.basename(src)),
            });
            added++;
        }

        const zipPath = path.resolve(output);
        rmSync(zipPath, { force: true });
        // The manifest goes first in the archive, then the skills.
        execFileSync("zip", ["-r", "-q", "-X", zipPath, ".claude-plugin", "skills"], { cwd: stage, stdio: "inherit" });
        rmSync(stage, { recursive: true, force: true });
        console.log(`${zipPath} (${added} skills)`);
        if (failed) {
            console.error(`${failed} skill(s) skipped, fix them and run again`);
            process.exitCode = 1;
        }
    });

run(program);
