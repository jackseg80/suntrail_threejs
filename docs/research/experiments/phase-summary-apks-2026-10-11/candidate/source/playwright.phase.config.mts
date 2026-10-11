import {defineConfig,devices} from '@playwright/test';
export default defineConfig({testDir:'./e2e',testMatch:'**/*.{spec,test}.ts',fullyParallel:false,workers:1,retries:0,
 outputDir:'../smoke-results',reporter:[['json',{outputFile:'../smoke.json'}]],
 projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}],
 use:{baseURL:'http://127.0.0.1:5192',serviceWorkers:'block',trace:'off',screenshot:'only-on-failure'},
 webServer:{command:'node D:/Python/suntrail_threejs/node_modules/vite/bin/vite.js preview --base / --host 127.0.0.1 --port 5192 --strictPort',
 url:'http://127.0.0.1:5192/app.html',reuseExistingServer:false,timeout:60000}});
