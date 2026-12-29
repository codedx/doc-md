var assert = require('assert'),
	fs = require('fs'),
	os = require('os'),
	path = require('path'),
	htmlUtils = require('../tasks/lib/htmlUtils');

var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'doc-md-'));
var file = path.join(dir, 'section.md');

function render(source, normalize) {
	fs.writeFileSync(file, source);
	return htmlUtils.buildAndLinkHtml(
		{docDir: dir, normalizeHeaders: normalize},
		{file: 'section.md'}, 2
	).markdown;
}

try {
	var section = '# Intro\r\rBody\r\r## Details\r\rMore';
	assert.strictEqual(render(section, true), render(section.replace(/\r/g, '\n'), true));
	assert.strictEqual(render(section, false), section);

	var mixed = 'Title\r===\r\rSubtitle\r---\r\n\r\n# End\n\nOne\r\nTwo';
	var result = render(mixed, true);
	assert.deepStrictEqual(result.split(/\r?\n/).filter(Boolean),
		['## Title', '### Subtitle', '## End', 'One', 'Two']);
	assert.ok(result.endsWith('One\r\nTwo'));
} finally {
	if (fs.existsSync(file)) fs.unlinkSync(file);
	fs.rmdirSync(dir);
}
