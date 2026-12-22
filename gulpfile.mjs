import { existsSync, readFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import zip from 'gulp-zip';
import gulp from 'gulp';
import fileInclude from 'gulp-file-include';
import postcss from 'gulp-postcss';
import terser from 'gulp-terser';
import tailwindcss from '@tailwindcss/postcss';
import browserSync from 'browser-sync';
import { each, seoFiles, siteData } from './tools/site.mjs';

const { src, dest, watch, series, parallel } = gulp;
const server = browserSync.create();

const paths = {
  pages: 'src/pages/**/*.html',
  partials: 'src/partials/**/*.html',
  styles: 'src/styles/main.css',
  scripts: 'src/scripts/**/*.js',
  images: 'src/assets/**/*',
  fonts: [
    'node_modules/@fontsource-variable/geist/files/geist-latin{,-ext}-wght-normal.woff2',
    'node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
  ],
  dist: 'dist',
};

export const clean = () => rm(paths.dist, { recursive: true, force: true });

// ── ZIP der Vorlage zum Weitergeben: npm run release ──
const version = readFileSync('VERSION', 'utf8').trim();

export function release() {
  return src(
    ['src/**/*', 'tools/**/*', 'site.config.json', 'CHANGELOG.md', 'gulpfile.mjs', 'package.json', 'package-lock.json', 'README.md', 'LICENSE.md', 'NOTICE.md', 'CONTRIBUTING.md', 'VERSION', 'docs/*.md', 'tests/**/*', '.gitignore', '.editorconfig'],
    { base: '.', dot: true, encoding: false },
  )
    .pipe(each((file) => {
      // Zeilen mit data-demo-only (Links nur für die eigene Demo) nicht mitliefern
      if (file.extname === '.html') {
        const lines = file.contents.toString('utf8').split('\n');
        file.contents = Buffer.from(lines.filter((line) => !line.includes('data-demo-only')).join('\n'));
      }
      file.path = join(file.base, 'chroma', file.relative);
    }))
    .pipe(zip(`chroma-${version}.zip`))
    .pipe(dest('release'));
}

// Hinweiskasten auf jeder Seite der eigenen Demo, ebenfalls nicht im ZIP
const demoNotice = () => each((file) => {
  if (!existsSync('demo/hinweis.snippet')) return;
  const notice = readFileSync('demo/hinweis.snippet', 'utf8');
  file.contents = Buffer.from(file.contents.toString('utf8').replace('</body>', () => `${notice}</body>`));
});

// demo/ überschreibt einzelne Seiten nur auf der eigenen Demo (echtes Impressum) und kommt nicht ins ZIP
const demoPages = () =>
  src('demo/*.html', { allowEmpty: true })
    .pipe(fileInclude({ prefix: '@@', basepath: 'src/partials' }))
    .pipe(siteData())
    .pipe(demoNotice())
    .pipe(dest(paths.dist));

function sitePages() {
  return src(paths.pages)
    .pipe(fileInclude({ prefix: '@@', basepath: 'src/partials' }))
    .pipe(siteData())
    .pipe(demoNotice())
    .pipe(dest(paths.dist))
    .pipe(server.stream());
}

export const html = series(sitePages, demoPages, seoFiles);

export function styles() {
  return src(paths.styles)
    .pipe(postcss([tailwindcss({ optimize: true })]))
    .pipe(dest(`${paths.dist}/css`))
    .pipe(server.stream({ match: '**/*.css' }));
}

export function scripts() {
  return src(paths.scripts)
    .pipe(terser())
    .pipe(dest(`${paths.dist}/js`))
    .pipe(server.stream());
}

// encoding: false – sonst beschädigt Gulp 5 Binärdateien
export const images = () =>
  src(paths.images, { encoding: false }).pipe(dest(`${paths.dist}/assets`));

export const fonts = () =>
  src(paths.fonts, { encoding: false }).pipe(dest(`${paths.dist}/assets/fonts`));

function serve(done) {
  server.init({ server: paths.dist, port: 3000, open: false, notify: false, ui: false });

  // HTML-Änderungen bauen auch das CSS neu, damit neue Utility-Klassen ankommen
  watch([paths.pages, paths.partials, 'demo/*', 'site.config.json'], series(styles, html));
  watch('src/styles/**/*.css', styles);
  watch(paths.scripts, series(styles, scripts));
  watch(paths.images, images);
  done();
}

export const build = series(clean, parallel(html, styles, scripts, images, fonts));
export default series(build, serve);
