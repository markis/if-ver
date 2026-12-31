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

// stub out the process methods and
// run code as though it was from the command line
// just to get complete code coverage

process.stderr.write = process.exit = function () {};

process.argv = ["", "./index.js", "-gt", "0.1"];
ifVer.run();

process.argv = ["", "./index.js", "-lt", "1000000"];
ifVer.run();

process.argv = ["", "./index.js", "-eq", "0.1"];
ifVer.run();

process.argv = ["", "./index.js"];
ifVer.run();

// if the script got here, then all tests passed
console.log("All tests pass");
