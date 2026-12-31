#!/usr/bin/env node

function run() {
  var args = process.argv.slice(2);
  var runtime = process.version.replace(/[-+].*$/, "");
  var status;
  try {
    if (args.length !== 2) {
      throw new Error("Expected a comparison operator and a version");
    }
    status = ifVersion(runtime, args[0], args[1]) ? 0 : 1;
  } catch (err) {
    status = 2;
    process.stderr.write(err.message + "\n\n");
    try {
      process.stderr.write(
        require("fs").readFileSync(
          require("path").join(__dirname, "usage.txt"),
          "utf8"
        )
      );
    } catch (readError) {
      process.stderr.write(
        "Cannot read usage.txt: " + readError.message + "\n"
      );
    }
  }
  // Early Node releases ignore process.exitCode. Wait for pending stderr
  // writes (notably Windows pipes) before setting their exit status.
  if (/^v0\.([6-9]|10|11)\./.test(runtime)) {
    process.once("exit", function () {
      process.exit(status);
    });
  } else {
    process.exitCode = status;
  }
}

/**
 * Compare two release versions, treating omitted components as zero.
 * @param {string} versionA
 * @param {string} comparison
 * @param {string} versionB
 * @returns {boolean}
 */
function ifVersion(versionA, comparison, versionB) {
  var a = getVersion(versionA);
  var b = getVersion(versionB);
  var order = a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

  switch (comparison) {
    case "-eq":
      return order === 0;
    case "-ne":
      return order !== 0;
    case "-gt":
      return order > 0;
    case "-ge":
      return order >= 0;
    case "-lt":
      return order < 0;
    case "-le":
      return order <= 0;
    default:
      throw new Error('Invalid comparison operator "' + comparison + '"');
  }
}

function getVersion(version) {
  var match = /^v?(0|[1-9]\d*)(?:\.(0|[1-9]\d*))?(?:\.(0|[1-9]\d*))?$/.exec(
    version
  );
  if (match) {
    var parts = [
      Number(match[1]),
      Number(match[2] || 0),
      Number(match[3] || 0),
    ];
    // The pattern guarantees unsigned integers. Node 0.6 lacks isSafeInteger.
    if (
      parts.every(function (part) {
        return part <= 9007199254740991;
      })
    ) {
      return parts;
    }
  }
  throw new Error('"' + version + '" is not a valid release version');
}

if (require.main === module) {
  run();
}

module.exports = {
  ifVersion: ifVersion,
  run: run,
};
