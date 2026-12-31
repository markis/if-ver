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

function execute(args, status, message) {
  var result = require("child_process").spawnSync(process.execPath, args, {
    cwd: __dirname,
    encoding: "utf8",
  });
  assert.ifError(result.error);
  assert.strictEqual(
    result.status,
    status,
    args.join(" ") + ": " + result.stderr
  );
  assert.strictEqual(result.stdout, "");
  if (message) {
    assert.ok(result.stderr.includes(message), result.stderr);
    assert.ok(result.stderr.includes("Usage: if-ver"), result.stderr);
  } else {
    assert.strictEqual(result.stderr, "");
  }
}

execute(["index.js", "-eq", process.version], 0);
execute(["index.js", "-ne", process.version], 1);
execute(["index.js"], 2, "Expected");
execute(["index.js", "-lt", "4", "extra"], 2, "Expected");
execute(["index.js", "-bad", "4"], 2, "Invalid comparison");
execute(["index.js", "-eq", "4abc"], 2, '"4abc"');
execute(["-e", "require('./index')"], 0);
execute(["-e", "process.argv[1] = '/app/index.js'; require('./index')"], 0);

console.log("All tests pass");
