import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import dts from 'vite-plugin-dts';
import electron from 'vite-plugin-electron/simple';
import { viteStaticCopy } from 'vite-plugin-static-copy';

const packageManifest = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'packages/package.json'), 'utf8'));
const packageExternalSet = new Set([
  ...Object.keys(packageManifest.dependencies ?? {}),
  ...Object.keys(packageManifest.peerDependencies ?? {}),
]);

const external = id => Array.from(packageExternalSet).some(name => id === name || id.startsWith(`${name}/`));

const preserveModulesOutput = {
  preserveModules: true,
  preserveModulesRoot: 'packages',
  entryFileNames: '[name].js',
};

const buildLib = {
  outDir: 'dist',
  lib: {
    entry: path.resolve(__dirname, 'packages/index.js'),
    formats: ['es'],
  },
  rolldownOptions: {
    treeshake: false,
    external,
    output: preserveModulesOutput,
  },
};

// website 与 electron 按依赖来源分组，便于浏览器并行下载与长期缓存。
const splitChunks = {
  output: {
    manualChunks(id) {
      if (id.includes('element-plus')) return 'element-plus';
      if (id.includes('/vue/') || id.includes('@vue/')) return 'vue';
      if (id.includes('leafer') || id.includes('css-line-break')) return 'renderer';
      if (id.includes('/packages/')) return 'card-lib';
      return undefined;
    },
  },
};

const buildWebsite = {
  outDir: 'docs',
  rollupOptions: splitChunks,
};

const buildElectron = {
  outDir: 'dist',
  rollupOptions: splitChunks,
};

const buildConfigMap = {
  lib: buildLib,
  website: buildWebsite,
  electron: buildElectron,
};

export default defineConfig(({ mode }) => {
  const buildTarget = mode === 'lib' ? 'lib' : mode === 'electron' ? 'electron' : 'website';
  const isLib = buildTarget === 'lib';

  return {
    base: './',
    define: {
      'import.meta.env.VITE_APP_REVISION': JSON.stringify(process.env.GITHUB_SHA || ''),
    },
    publicDir: 'public',
    plugins: [
      vue(),
      // Electron 主进程与预加载脚本
      ...(mode === 'electron' ? [
        electron({
          main: {
            entry: 'electron/main.mjs',
          },
          preload: {
            input: 'electron/preload.mjs',
          },
        }),
      ] : []),
      // Web 与 Electron 的字体加载器均只读取 woff2，保留资源目录结构。
      ...(!isLib ? [viteStaticCopy({
        targets: [
          { src: ['src/assets/yugioh-card/**/*', '!**/*.ttf'], dest: 'assets' },
        ],
      })] : []),
      ...(isLib ? [viteStaticCopy({
        targets: [
          { src: ['packages/package.json', 'packages/LICENSE'], dest: '.', rename: { stripBase: 1 } },
          { src: 'LICENSE', dest: '.', rename: 'LICENSE-AGPL' },
          { src: ['LICENSE-MIT', 'CHANGELOG.md', 'guides/*'], dest: '.' },
          {
            src: 'README*.md', dest: '.',
            // npm 包根目录放渲染库的 MIT 许可，仓库根目录放编辑器的 AGPL 许可。
            transform: text => text.replaceAll('](LICENSE)', '](LICENSE-AGPL)').replaceAll('](packages/LICENSE)', '](LICENSE)'),
          },
        ],
      }), dts({
        tsconfigPath: path.resolve(__dirname, 'tsconfig.dts.json'),
        include: ['packages/**/*.js'],
        outDir: 'dist',
        entryRoot: 'packages',
        copyDtsFiles: false,
        insertTypesEntry: false,
        skipDiagnostics: false,
      })] : []),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        // file:packages 的安装副本可能滞后，编辑器和渲染测试应始终使用同一份源码。
        'yugioh-card': path.resolve(__dirname, 'packages'),
      },
    },
    server: {
      proxy: {
        '/ygotoken-img': {
          target: 'http://www.ygotoken.com/images',
          changeOrigin: true,
          rewrite: path => path.replace(/^\/ygotoken-img/, ''),
        },
        '/ygotoken-api': {
          target: 'http://www.ygotoken.com',
          changeOrigin: true,
          rewrite: path => path.replace(/^\/ygotoken-api/, ''),
        },
      },
    },
    build: buildConfigMap[buildTarget],
  };
});
