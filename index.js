#!/usr/bin/env node

function run() {
  try {
    if (isExecuting()) {
      var params = getParams();
      if (params && params.comparison && params.version) {
        process.exit(
          ifVersion(process.version, params.comparison, params.version) ? 0 : 1
        );
      } else {
        throw "No parameters specified";
      }
    }
  } catch (e) {
    process.stderr.write(e + "\n\n");
    printHelp();
  }
}

/**
 * Print usage message and exit
 */
function printHelp() {
  var fs = require("fs");
  var path = require("path");
  fs.readFile(
    path.resolve(__dirname, "./usage.txt"),
    "utf-8",
    function (err, contents) {
      process.stderr.write(contents + "\n");
      process.exit(0);
    }
  );
}

/**
 * Is the script executing or is this being 'required' into another script
 *
 * @returns {boolean}
 */
function isExecuting() {
  var scriptName = "/index.js";
  var binName = "/if-ver";
  var script = process.argv[1];
  return (
    (script &&
      script.substr(script.length - scriptName.length) === scriptName) ||
    script.substr(script.length - binName.length) === binName
  );
}

/**
 * @typedef {Object} Params - If-Ver Parameters
 * @property {string} comparison - Comparison operator - gt, eq, lt, etc.
 * @property {string} version - Semantic version - 4, 8.5.0, etc.
 */

/**
 * Check and convert process.argv into valid parameters
 *
 * @returns {Params}
 */
function getParams() {
  var args = process.argv;
  var params = {
    comparison: "",
    version: "",
  };

  if (args.length == 4) {
    params.comparison = args[2];
    params.version = args[3];
  }

  return params;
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

run();

module.exports = {
  ifVersion: ifVersion,
  run: run,
};
