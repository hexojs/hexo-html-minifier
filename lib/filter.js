'use strict';
const micromatch = require('micromatch');

let minifyPromise;

async function getMinify() {
  minifyPromise ||= import('html-minifier').then(({ minify }) => minify);
  return minifyPromise;
}

module.exports = async function(str, data) {
  const options = { ...this.config.html_minifier };
  const path = data.path;
  const exclude = options.exclude;

  if (path && exclude && exclude.length) {
    if (micromatch.isMatch(path, exclude)) return str;
  }

  if (options.removeDefaultTypeAttributes === undefined) {
    options.removeDefaultTypeAttributes =
      options.removeScriptTypeAttributes !== false &&
      options.removeStyleLinkTypeAttributes !== false;
  }
  delete options.removeScriptTypeAttributes;
  delete options.removeStyleLinkTypeAttributes;

  try {
    const minify = await getMinify();
    return await minify(str, options);
  } catch (err) {
    throw new Error(`Path: ${path}\n${err}`);
  }
};
