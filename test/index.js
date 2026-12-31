'use strict';

const should = require('chai').should(); // eslint-disable-line

describe('hexo-html-minifier', () => {
  let minify;
  const ctx = {
    config: {
      html_minifier: {
        collapseBooleanAttributes: true,
        collapseWhitespace: true,
        ignoreCustomComments: [/^\s*more/],
        removeComments: true,
        removeEmptyAttributes: true,
        removeScriptTypeAttributes: true,
        removeStyleLinkTypeAttributes: true,
        minifyJS: true,
        minifyCSS: true
      }
    }
  };
  const h = require('../lib/filter').bind(ctx);
  const defaultCfg = JSON.parse(JSON.stringify(ctx.config));
  const input = '<p id="">foo</p>';
  const path = 'index.html';

  before(async () => {
    ({ minify } = await import('html-minifier'));
  });

  beforeEach(() => {
    ctx.config = JSON.parse(JSON.stringify(defaultCfg));
  });

  it('default', async () => {
    const result = await h(input, { path });
    result.should.eql('<p>foo</p>');
  });

  it('option', async () => {
    ctx.config.html_minifier.removeEmptyAttributes = false;
    const result = await h(input, { path });
    result.should.eql(input);
  });

  it('exclude', async () => {
    ctx.config.html_minifier.exclude = '**/*.min.html';
    const result = await h(input, { path: 'foo/bar.min.html' });
    result.should.eql(input);
  });

  it('removes default type attributes', async () => {
    const result = await h(
      '<script type="text/javascript"></script><style type="text/css"></style><link type="text/css">',
      { path }
    );
    result.should.eql('<script></script><style></style><link>');
  });

  it('honors legacy script type opt-out', async () => {
    ctx.config.html_minifier.removeScriptTypeAttributes = false;
    const result = await h(
      '<script type="text/javascript"></script><style type="text/css"></style><link type="text/css">',
      { path }
    );
    result.should.eql(
      '<script type="text/javascript"></script><style type="text/css"></style><link type="text/css">'
    );
  });

  it('invalid input', async () => {
    const invalid = '<html><>?:"{}|_+</html>';
    let expected;

    try {
      await minify(invalid);
    } catch (err) {
      expected = err;
    }

    try {
      await h(invalid, { path });
      should.fail();
    } catch (err) {
      err.message.should.eql(`Path: ${path}\n${expected}`);
    }
  });
});
