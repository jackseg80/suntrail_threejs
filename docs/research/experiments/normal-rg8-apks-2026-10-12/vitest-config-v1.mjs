// Exact initial test configuration; retained to explain the missing PWA virtual module.
import { defineConfig } from 'vitest/config';
import { main, plugins } from './assembly.mjs';
export default defineConfig({root:main,plugins:plugins('candidate'),test:{environment:'happy-dom',globals:true,setupFiles:[main+'/src/test/setup.ts'],include:['src/**/*.test.ts'],pool:'forks',maxWorkers:1,clearMocks:true}});
