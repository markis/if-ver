var assert = require("assert");
var ifVer = require("./index");

var compare = ifVer.ifVersion;
var operators = ["-eq", "-ne", "-gt", "-ge", "-lt", "-le"];
function check(a, b, expected) {
  operators.forEach(function (op, i) {
    assert.strictEqual(compare(a, op, b), expected[i], [a, op, b].join(" "));
  });
}

check("v4", "4.0.0", [true, false, false, true, false, true]);
check("0.4.1", "v0.4.1", [true, false, false, true, false, true]);
[
  ["3.99.99", "4"],
  ["4.1", "4.2"],
  ["4.1", "4.10"],
  ["4.1.9", "4.2.0"],
  ["0.4.0", "0.4.1"],
].forEach(function (pair) {
  check(pair[0], pair[1], [false, true, false, false, true, true]);
  check(pair[1], pair[0], [false, true, true, true, false, false]);
});

[
  "",
  "asdf",
  "4abc",
  "1..2",
  "1.",
  "01",
  "1.2.3.4",
  "1.2.3-rc.1",
  "1.2.3+build",
  "9007199254740992",
].forEach(function (bad) {
  function invalid(err) {
    return err instanceof Error && err.message.indexOf('"' + bad + '"') !== -1;
  }
  assert.throws(function () {
    compare(bad, "-eq", "4");
  }, invalid);
  assert.throws(function () {
    compare("4", "-eq", bad);
  }, invalid);
});
assert.throws(function () {
  compare("4", "asdf", "4");
}, /Invalid comparison operator "asdf"/);

// execFile predates spawnSync and works on Node 0.6.
var runtime = process.version.split(/[-+]/)[0];
var cases = [
  [["index.js", "-eq", runtime], 0],
  [["index.js", "-ne", runtime], 1],
  [["index.js"], 2, "Expected"],
  [["index.js", "-lt", "4", "extra"], 2, "Expected"],
  [["index.js", "-bad", "4"], 2, "Invalid comparison"],
  [["index.js", "-eq", "4abc"], 2, '"4abc"'],
  [["-e", "require('./index')"], 0],
  [["-e", "process.argv[1] = '/app/index.js'; require('./index')"], 0],
];

function next() {
  if (!cases.length) {
    console.log("All tests pass");
    return;
  }
  var test = cases.shift();
  require("child_process").execFile(
    process.execPath,
    test[0],
    { cwd: __dirname },
    function (err, stdout, stderr) {
      assert.strictEqual(
        err ? err.code : 0,
        test[1],
        test[0].join(" ") + ": " + stderr
      );
      assert.strictEqual(stdout, "");
      if (test[2]) {
        assert.ok(stderr.indexOf(test[2]) !== -1, stderr);
        assert.ok(stderr.indexOf("Usage: if-ver") !== -1, stderr);
      } else {
        assert.strictEqual(stderr, "");
      }
      next();
    }
  );
}

next();
