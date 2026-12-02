#!/usr/bin/env node
// @ts-check
// Shared Renovate post-upgrade runner: `node <this file> <task>`, run by a preset's `postUpgradeTasks`.
//
// It runs in the repository checkout Renovate is updating (the working directory), while this file is read
// from a renovate-config checkout that the Renovate worker mounts. The logic and the task list live in
// post-upgrade-runner.mjs.
import { main } from './post-upgrade-runner.mjs';

process.exitCode = main(process.argv.slice(2), process.cwd());
