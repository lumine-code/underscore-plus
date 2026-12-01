const assert = require("node:assert/strict");
const { beforeEach, describe, it } = require("node:test");

var _;

_ = require("../lib/underscore-plus.js");

describe("underscore extensions", function () {
  it("exposes writable CommonJS methods for spies and test doubles", function () {
    var descriptor, originalDebounce, replacement;
    descriptor = Object.getOwnPropertyDescriptor(_, "debounce");
    assert.equal(descriptor.writable, true);
    originalDebounce = _.debounce;
    replacement = function () {};
    _.debounce = replacement;
    assert.equal(_.debounce, replacement);
    return (_.debounce = originalDebounce);
  });
  describe("::adviseBefore(object, methodName, advice)", function () {
    var calls, object;
    [object, calls] = [];
    beforeEach(function () {
      calls = [];
      return (object = {
        method: function (...args) {
          return calls.push(["original", this, args]);
        },
      });
    });
    it("calls the given function before the advised method", function () {
      _.adviseBefore(object, "method", function (...args) {
        return calls.push(["advice", this, args]);
      });
      object.method(1, 2, 3);
      assert.deepEqual(calls, [
        ["advice", object, [1, 2, 3]],
        ["original", object, [1, 2, 3]],
      ]);
    });
    it("cancels the original method's invocation if the advice returns false", function () {
      _.adviseBefore(object, "method", function () {
        return false;
      });
      object.method(1, 2, 3);
      assert.deepEqual(calls, []);
    });
  });
  describe("::endsWith(string, ending)", function () {
    it("returns whether the given string ends with the given suffix", function () {
      assert.ok(_.endsWith("test.txt", ".txt"));
      assert.ok(_.endsWith("test.txt", "txt"));
      assert.ok(_.endsWith("test.txt", "test.txt"));
      assert.ok(_.endsWith("test.txt", ""));
      assert.ok(!_.endsWith("test.txt", ".txt2"));
      assert.ok(!_.endsWith("test.txt", ".tx"));
      assert.ok(!_.endsWith("test.txt", "test"));
    });
  });
  describe("::camelize(string)", function () {
    it("converts `string` to camel case", function () {
      assert.equal(_.camelize("corey_dale_johnson"), "coreyDaleJohnson");
      assert.equal(_.camelize("corey-dale-johnson"), "coreyDaleJohnson");
      assert.equal(_.camelize("corey_dale-johnson"), "coreyDaleJohnson");
      assert.equal(_.camelize("coreyDaleJohnson"), "coreyDaleJohnson");
      assert.equal(_.camelize("CoreyDaleJohnson"), "CoreyDaleJohnson");
    });
  });
  describe("::dasherize(string)", function () {
    it("converts `string` to use dashes", function () {
      assert.equal(_.dasherize("corey_dale_johnson"), "corey-dale-johnson");
      assert.equal(_.dasherize("coreyDaleJohnson"), "corey-dale-johnson");
      assert.equal(_.dasherize("CoreyDaleJohnson"), "corey-dale-johnson");
      assert.equal(_.dasherize("corey-dale-johnson"), "corey-dale-johnson");
    });
  });
  describe("::underscore(string)", function () {
    it("converts `string` to use underscores", function () {
      assert.equal(_.underscore(""), "");
      assert.equal(_.underscore(null), "");
      assert.equal(_.underscore(), "");
      assert.equal(_.underscore("a_b"), "a_b");
      assert.equal(_.underscore("A_b"), "a_b");
      assert.equal(_.underscore("a-b"), "a_b");
      assert.equal(_.underscore("TheOffice"), "the_office");
      assert.equal(_.underscore("theOffice"), "the_office");
      assert.equal(_.underscore("test"), "test");
      assert.equal(_.underscore(" test "), " test ");
      assert.equal(_.underscore("--ParksAndRec"), "__parks_and_rec");
      assert.equal(_.underscore("corey-dale-johnson"), "corey_dale_johnson");
      assert.equal(_.underscore("coreyDaleJohnson"), "corey_dale_johnson");
      assert.equal(_.underscore("CoreyDaleJohnson"), "corey_dale_johnson");
      assert.equal(_.underscore("corey_dale_johnson"), "corey_dale_johnson");
    });
  });
  describe("::spliceWithArray(originalArray, start, length, insertedArray, chunkSize)", function () {
    describe("when the inserted array is smaller than the chunk size", function () {
      it("splices the array in place", function () {
        var array;
        array = ["a", "b", "c"];
        _.spliceWithArray(array, 1, 1, ["v", "w", "x", "y", "z"], 100);
        assert.deepEqual(array, ["a", "v", "w", "x", "y", "z", "c"]);
      });
    });
    describe("when the inserted array is larger than the chunk size", function () {
      it("splices the array in place one chunk at a time (to avoid stack overflows)", function () {
        var array;
        array = ["a", "b", "c"];
        _.spliceWithArray(array, 1, 1, ["v", "w", "x", "y", "z"], 2);
        assert.deepEqual(array, ["a", "v", "w", "x", "y", "z", "c"]);
      });
    });
  });
  describe("::humanizeEventName(eventName)", function () {
    describe("when no namespace exists", function () {
      it("undasherizes and capitalizes the event name", function () {
        assert.equal(_.humanizeEventName("nonamespace"), "Nonamespace");
        assert.equal(_.humanizeEventName("no-name-space"), "No Name Space");
      });
    });
    describe("when a namespaces exists", function () {
      it("space separates the undasherized/capitalized versions of the namespace and event name", function () {
        assert.equal(_.humanizeEventName("space:final-frontier"), "Space: Final Frontier");
        assert.equal(
          _.humanizeEventName("star-trek:the-next-generation"),
          "Star Trek: The Next Generation",
        );
      });
    });
    describe("when a segment is an acronym", function () {
      it("spells it in both halves of the name", function () {
        assert.equal(_.humanizeEventName("pdf-view:open-tex"), "PDF View: Open TeX");
        assert.equal(
          _.humanizeEventName("sqlite-view:execute-query"),
          "SQLite View: Execute Query",
        );
        assert.equal(
          _.humanizeEventName("sofistik-tools:ifc-export"),
          "SOFiSTiK Tools: IFC Export",
        );
        assert.equal(_.humanizeEventName("autoclose-html:toggle"), "Autoclose HTML: Toggle");
        assert.equal(_.humanizeEventName("jupyter-repl"), "Jupyter REPL");
      });
      it("leaves a single domain's jargon to that domain", function () {
        // WPS is SOFiSTiK's, and is spelled by a displayName in the package
        // that owns the command rather than by a word every consumer carries.
        assert.equal(
          _.humanizeEventName("sofistik-tools:calculation-wps"),
          "SOFiSTiK Tools: Calculation Wps",
        );
      });
      it("only matches a whole segment", function () {
        assert.equal(_.humanizeEventName("application:hide"), "Application: Hide");
        assert.equal(_.humanizeEventName("editor:fold-all"), "Editor: Fold All");
      });
    });
  });
  describe("::titleize(string)", function () {
    it("undasherizes and capitalizes each word", function () {
      assert.equal(_.titleize("no-name-space"), "No Name Space");
      assert.equal(_.titleize(""), "");
    });
    it("spells the words with a casing of their own", function () {
      assert.equal(_.titleize("latex-tools"), "LaTeX Tools");
      assert.equal(_.titleize("ide-graphql"), "IDE GraphQL");
      assert.equal(_.titleize("sqlite-view"), "SQLite View");
      assert.equal(_.titleize("vscode-theme"), "VS Code Theme");
    });
  });
  describe("::humanizeKeystroke(keystroke)", function () {
    it("replaces single keystroke", function () {
      assert.deepEqual(_.humanizeKeystroke("cmd-O", "darwin"), "⌘O");
      assert.deepEqual(_.humanizeKeystroke("cmd-O", "linux"), "Cmd+O");
      assert.deepEqual(_.humanizeKeystroke("cmd-shift-up", "darwin"), "⌘⇧↑");
      assert.deepEqual(_.humanizeKeystroke("cmd-shift-up", "linux"), "Cmd+Shift+Up");
      assert.deepEqual(_.humanizeKeystroke("cmd-option-down", "darwin"), "⌘⌥↓");
      assert.deepEqual(_.humanizeKeystroke("cmd-option-down", "linux"), "Cmd+Alt+Down");
      assert.deepEqual(_.humanizeKeystroke("cmd-option-left", "darwin"), "⌘⌥←");
      assert.deepEqual(_.humanizeKeystroke("cmd-option-left", "linux"), "Cmd+Alt+Left");
      assert.deepEqual(_.humanizeKeystroke("cmd-option-right", "darwin"), "⌘⌥→");
      assert.deepEqual(_.humanizeKeystroke("cmd-option-right", "linux"), "Cmd+Alt+Right");
      assert.deepEqual(_.humanizeKeystroke("cmd-o", "darwin"), "⌘O");
      assert.deepEqual(_.humanizeKeystroke("cmd-o", "linux"), "Cmd+O");
      assert.deepEqual(_.humanizeKeystroke("ctrl-2", "darwin"), "⌃2");
      assert.deepEqual(_.humanizeKeystroke("ctrl-2", "linux"), "Ctrl+2");
      assert.deepEqual(_.humanizeKeystroke("cmd-space", "darwin"), "⌘space");
      assert.deepEqual(_.humanizeKeystroke("cmd-space", "linux"), "Cmd+Space");
      assert.deepEqual(_.humanizeKeystroke("cmd-|", "darwin"), "⌘⇧\\");
      assert.deepEqual(_.humanizeKeystroke("cmd-|", "linux"), "Cmd+Shift+\\");
      assert.deepEqual(_.humanizeKeystroke("cmd-}", "darwin"), "⌘⇧]");
      assert.deepEqual(_.humanizeKeystroke("cmd-}", "linux"), "Cmd+Shift+]");
      assert.deepEqual(_.humanizeKeystroke("cmd--", "darwin"), "⌘-");
      assert.deepEqual(_.humanizeKeystroke("cmd--", "linux"), "Cmd+-");
    });
    it("uses only explicit shift modifiers for letters", function () {
      assert.deepEqual(_.humanizeKeystroke("cmd-shift-p", "darwin"), "⌘⇧P");
      assert.deepEqual(_.humanizeKeystroke("cmd-shift-p", "linux"), "Cmd+Shift+P");
    });
    it("replaces multiple keystrokes", function () {
      assert.deepEqual(_.humanizeKeystroke("cmd-o cmd-n", "darwin"), "⌘O ⌘N");
      assert.deepEqual(_.humanizeKeystroke("cmd-o cmd-n", "linux"), "Cmd+O Cmd+N");
      assert.deepEqual(_.humanizeKeystroke("cmd-shift-- cmd-n", "darwin"), "⌘⇧- ⌘N");
      assert.deepEqual(_.humanizeKeystroke("cmd-shift-- cmd-n", "linux"), "Cmd+Shift+- Cmd+N");
      assert.deepEqual(_.humanizeKeystroke("cmd-k right", "darwin"), "⌘K →");
      assert.deepEqual(_.humanizeKeystroke("cmd-k right", "linux"), "Cmd+K Right");
    });
    it("formats function keys", function () {
      assert.deepEqual(_.humanizeKeystroke("cmd-f2", "darwin"), "⌘F2");
      assert.deepEqual(_.humanizeKeystroke("cmd-f2", "linux"), "Cmd+F2");
    });
    it("handles junk input", function () {
      assert.deepEqual(_.humanizeKeystroke(), void 0);
      assert.deepEqual(_.humanizeKeystroke(null), null);
      assert.deepEqual(_.humanizeKeystroke(""), "");
    });
    it("resolves cmdorctrl to cmd symbol on darwin and Ctrl on other platforms", function () {
      assert.deepEqual(_.humanizeKeystroke("cmdorctrl-f", "darwin"), "⌘F");
      assert.deepEqual(_.humanizeKeystroke("cmdorctrl-f", "linux"), "Ctrl+F");
      assert.deepEqual(_.humanizeKeystroke("cmdorctrl-f", "win32"), "Ctrl+F");
      assert.deepEqual(_.humanizeKeystroke("cmdorctrl-shift-f", "darwin"), "⌘⇧F");
      assert.deepEqual(_.humanizeKeystroke("cmdorctrl-shift-f", "linux"), "Ctrl+Shift+F");
    });
  });
  describe("::deepExtend(objects...)", function () {
    it("copies all key/values from each object onto the target", function () {
      var first, result, second;
      first = {
        things: {
          string: "oh",
          boolean: false,
          anotherArray: ["a", "b", "c"],
          object: {
            first: 1,
            second: 2,
          },
        },
      };
      second = {
        things: {
          string: "cool",
          array: [1, 2, 3],
          anotherArray: ["aa", "bb", "cc"],
          object: {
            first: 1,
          },
          newObject: {
            first: "one",
          },
        },
      };
      result = _.deepExtend(first, second);
      assert.equal(result, first);
      assert.deepEqual(result, {
        things: {
          string: "cool",
          boolean: false,
          array: [1, 2, 3],
          anotherArray: ["aa", "bb", "cc"],
          object: {
            first: 1,
            second: 2,
          },
          newObject: {
            first: "one",
          },
        },
      });
      assert.notEqual(result.things.newObject, second.things.newObject);
    });
    it("prefers values from later objects over those from earlier objects", function () {
      var first, second;
      first = {
        things: {
          string: "oh",
        },
        otherThings: ["one", "two"],
      };
      second = {
        things: false,
        otherThings: null,
      };
      assert.deepEqual(_.deepExtend(first, second), {
        things: false,
        otherThings: null,
      });
    });
    it("overrides objects with scalar values", function () {
      assert.deepEqual(
        _.deepExtend(
          {
            a: {
              b: "c",
            },
          },
          {
            a: "d",
          },
        ),
        {
          a: "d",
        },
      );
      assert.deepEqual(
        _.deepExtend(
          {
            a: {
              b: "c",
            },
          },
          {
            a: "d",
          },
          {
            a: {
              e: "f",
            },
          },
        ),
        {
          a: {
            e: "f",
          },
        },
      );
      assert.deepEqual(
        _.deepExtend(
          {
            a: {
              b: "c",
            },
          },
          {
            a: "d",
          },
          {
            a: "e",
          },
        ),
        {
          a: "e",
        },
      );
    });
  });
  describe("::deepContains(array, target)", function () {
    var subject;
    subject = null;
    beforeEach(function () {
      return (subject = [
        {
          one: 1,
          two: {
            three: 3,
          },
        },
        {
          four: 4,
          five: {
            six: 6,
          },
        },
        "omgkittens",
      ]);
    });
    it("returns true for a matching object in the array", function () {
      assert.equal(
        _.deepContains(subject, {
          four: 4,
          five: {
            six: 6,
          },
        }),
        true,
      );
      assert.equal(_.deepContains(subject, "omgkittens"), true);
    });
    it("returns false when it does not find a match in the array", function () {
      assert.equal(
        _.deepContains(subject, {
          four: 4,
          five: {
            six: 7,
          },
        }),
        false,
      );
      assert.equal(_.deepContains(subject, "nope"), false);
    });
  });
  describe("::isSubset(potentialSubset, potentialSuperset)", function () {
    it("returns whether the first argument is a subset of the second", function () {
      assert.ok(_.isSubset([1, 2], [1, 2]));
      assert.ok(_.isSubset([1, 2], [1, 2, 3]));
      assert.ok(_.isSubset([], [1]));
      assert.ok(_.isSubset([], []));
      assert.ok(!_.isSubset([1, 2], [2, 3]));
    });
  });
  describe("::isEqual(a, b)", function () {
    it("returns true when the elements are equal, false otherwise", function () {
      var a, b, domElement1, domElement2;
      assert.equal(_.isEqual(null, null), true);
      assert.equal(_.isEqual("test", "test"), true);
      assert.equal(_.isEqual(3, 3), true);
      assert.equal(
        _.isEqual(
          {
            a: "b",
          },
          {
            a: "b",
          },
        ),
        true,
      );
      assert.equal(_.isEqual([1, "a"], [1, "a"]), true);
      assert.equal(_.isEqual(null, "test"), false);
      assert.equal(_.isEqual(3, 4), false);
      assert.equal(
        _.isEqual(
          {
            a: "b",
          },
          {
            a: "c",
          },
        ),
        false,
      );
      assert.equal(
        _.isEqual(
          {
            a: "b",
          },
          {
            a: "b",
            c: "d",
          },
        ),
        false,
      );
      assert.equal(_.isEqual([1, "a"], [2]), false);
      assert.equal(_.isEqual([1, "a"], [1, "b"]), false);
      a = {
        isEqual: function (other) {
          return other === b;
        },
      };
      b = {
        isEqual: function (other) {
          return other === "test";
        },
      };
      assert.equal(_.isEqual(a, null), false);
      assert.equal(_.isEqual(a, "test"), false);
      assert.equal(_.isEqual(a, b), true);
      assert.equal(_.isEqual(null, b), false);
      assert.equal(_.isEqual("test", b), true);
      assert.equal(_.isEqual(/a/, /a/g), false);
      assert.equal(_.isEqual(/a/, /b/), false);
      assert.equal(_.isEqual(/a/gi, /a/gi), true);
      // Simulate DOM element comparison
      domElement1 = {
        nodeType: 1,
        a: 2,
      };
      domElement2 = {
        nodeType: 1,
        a: 2,
      };
      assert.equal(_.isEqual(domElement1, domElement2), false);
      assert.equal(_.isEqual(domElement2, domElement1), false);
      assert.equal(_.isEqual(domElement1, domElement1), true);
      assert.equal(_.isEqual(domElement2, domElement2), true);
    });
    it("calls custom equality methods with stacks so they can participate in cycle-detection", function () {
      var X, Y, x1, x2, y1, y2;
      X = class X {
        isEqual(b, aStack, bStack) {
          return _.isEqual(this.y, b.y, aStack, bStack);
        }
      };
      Y = class Y {
        isEqual(b, aStack, bStack) {
          return _.isEqual(this.x, b.x, aStack, bStack);
        }
      };
      x1 = new X();
      y1 = new Y();
      x1.y = y1;
      y1.x = x1;
      x2 = new X();
      y2 = new Y();
      x2.y = y2;
      y2.x = x2;
      assert.equal(_.isEqual(x1, x2), true);
    });
    it("only accepts arrays as stack arguments to avoid accidentally calling with other objects", function () {
      assert.doesNotThrow(function () {
        return _.isEqual({}, {}, "junk");
      });
      assert.doesNotThrow(function () {
        return _.isEqual({}, {}, [], "junk");
      });
    });
  });
  describe("::isEqualForProperties(a, b, properties...)", function () {
    it("compares two objects for equality using just the specified properties", function () {
      assert.equal(
        _.isEqualForProperties(
          {
            a: 1,
            b: 2,
            c: 3,
          },
          {
            a: 1,
            b: 2,
            c: 4,
          },
          "a",
          "b",
        ),
        true,
      );
      assert.equal(
        _.isEqualForProperties(
          {
            a: 1,
            b: 2,
            c: 3,
          },
          {
            a: 1,
            b: 2,
            c: 4,
          },
          "a",
          "c",
        ),
        false,
      );
    });
  });
  describe("::capitalize(word)", function () {
    it("capitalizes the word", function () {
      assert.equal(_.capitalize(""), "");
      assert.equal(_.capitalize(null), "");
      assert.equal(_.capitalize(), "");
      assert.equal(_.capitalize("Github"), "GitHub");
      assert.equal(_.capitalize("test"), "Test");
    });
  });
  describe("::dasherize(word)", function () {
    it("dasherizes the word", function () {
      assert.equal(_.dasherize(""), "");
      assert.equal(_.dasherize(null), "");
      assert.equal(_.dasherize(), "");
      assert.equal(_.dasherize("a_b"), "a-b");
      assert.equal(_.dasherize("test"), "test");
    });
  });
  describe("::uncamelcase(string)", function () {
    it("uncamelcases the string", function () {
      assert.equal(_.uncamelcase(""), "");
      assert.equal(_.uncamelcase(null), "");
      assert.equal(_.uncamelcase(), "");
      assert.equal(_.uncamelcase("a_b"), "A b");
      assert.equal(_.uncamelcase("TheOffice"), "The Office");
      assert.equal(_.uncamelcase("theOffice"), "The Office");
      assert.equal(_.uncamelcase("test"), "Test");
      assert.equal(_.uncamelcase(" test "), "Test");
      assert.equal(_.uncamelcase("__ParksAndRec"), "Parks And Rec");
    });
  });
  describe("::valueForKeyPath(object, keyPath)", function () {
    it("retrieves the value at the given key path or undefined if none exists", function () {
      var object;
      object = {
        a: {
          b: {
            c: 2,
          },
        },
      };
      assert.equal(_.valueForKeyPath(object, "a.b.c"), 2);
      assert.deepEqual(_.valueForKeyPath(object, "a.b"), {
        c: 2,
      });
      assert.equal(_.valueForKeyPath(object, "a.x"), undefined);
    });
    it("retrieves the value at the when the key contains a dot", function () {
      var object;
      object = {
        a: {
          b: {
            "c\\.d": 2,
          },
        },
      };
      assert.equal(_.valueForKeyPath(object, "a.b.c\\.d"), 2);
      assert.deepEqual(_.valueForKeyPath(object, "a.b"), {
        "c\\.d": 2,
      });
      assert.equal(_.valueForKeyPath(object, "a.x"), undefined);
    });
    it("returns the object when no key path is given", function () {
      var object;
      object = {
        a: {
          b: {
            "c\\.d": 2,
          },
        },
      };
      assert.equal(_.valueForKeyPath(object, null), object);
      assert.equal(_.valueForKeyPath(object), object);
    });
  });
  describe("::setValueForKeyPath(object, keyPath, value)", function () {
    it("assigns a value at the given key path, creating intermediate objects if needed", function () {
      var object;
      object = {};
      _.setValueForKeyPath(object, "a.b.c", 1);
      _.setValueForKeyPath(object, "d", 2);
      assert.deepEqual(object, {
        a: {
          b: {
            c: 1,
          },
        },
        d: 2,
      });
    });
    it("assigns a value at the given key path when the key has a dot in it", function () {
      var object;
      object = {};
      _.setValueForKeyPath(object, "a.b.c", 1);
      _.setValueForKeyPath(object, "d\\.e", 2);
      assert.deepEqual(object, {
        a: {
          b: {
            c: 1,
          },
        },
        "d\\.e": 2,
      });
    });
  });
  describe("::hasKeyPath(object, keyPath)", function () {
    it("determines whether the given object has properties along the given key path", function () {
      var object;
      object = {
        a: {
          b: {
            c: 2,
          },
          "d\\.e": 3,
        },
      };
      assert.equal(_.hasKeyPath(object, "a"), true);
      assert.equal(_.hasKeyPath(object, "a.b.c"), true);
      assert.equal(_.hasKeyPath(object, "a.b.c.d"), false);
      assert.equal(_.hasKeyPath(object, "a.x"), false);
      assert.equal(_.hasKeyPath(object, "a.d\\.e"), true);
    });
  });
  describe("deepClone(object)", function () {
    it("clones nested object", function () {
      var object;
      object = {
        a: {
          b: "test",
          c: {
            d: function () {
              return console.log("hi");
            },
          },
          e: 3,
          f: [4, "abc"],
        },
      };
      assert.deepEqual(_.deepClone(object), object);
    });
  });
  describe("::escapeRegExp(string)", function () {
    it("returns a regular expression pattern that can will match the given string", function () {
      var check;
      check = function (source) {
        var regex;
        regex = new RegExp(_.escapeRegExp(source));
        assert.equal(source.match(regex)[0], source);
      };
      check("ab");
      check("a[b");
      check("a]b");
      check("a(b");
      check("a)b");
      check("a-b");
      check("[a-b]");
      check("a{2}b{3}");
      check("a|b");
      check("([a-b])");
      check("a?b?");
      return check("a...b...");
    });
    it("returns a pattern that can be used within a character class", function () {
      var regex;
      regex = new RegExp(`[${_.escapeRegExp("a-b")}]`);
      assert.equal("-".match(regex)[0], "-");
    });
  });
});
