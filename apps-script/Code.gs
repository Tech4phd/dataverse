// GENERATED FILE. DO NOT EDIT.
(function (global, factory) {
  function preferDefault(exports) {
    return exports.default || exports;
  }
  if (typeof define === "function" && define.amd) {
    define(["crypto"], function (_crypto) {
      var exports = {};
      factory(exports, _crypto);
      return preferDefault(exports);
    });
  } else if (typeof exports === "object") {
    factory(exports, require("crypto"));
    if (typeof module === "object") module.exports = preferDefault(exports);
  } else {
    (function () {
      var exports = {};
      factory(exports, global.crypto);
      global.bcrypt = preferDefault(exports);
    })();
  }
})(
  typeof globalThis !== "undefined"
    ? globalThis
    : typeof self !== "undefined"
      ? self
      : this,
  function (_exports, _crypto) {
    "use strict";

    Object.defineProperty(_exports, "__esModule", {
      value: true,
    });
    _exports.compare = compare;
    _exports.compareSync = compareSync;
    _exports.decodeBase64 = decodeBase64;
    _exports.default = void 0;
    _exports.encodeBase64 = encodeBase64;
    _exports.genSalt = genSalt;
    _exports.genSaltSync = genSaltSync;
    _exports.getRounds = getRounds;
    _exports.getSalt = getSalt;
    _exports.hash = hash;
    _exports.hashSync = hashSync;
    _exports.setRandomFallback = setRandomFallback;
    _exports.truncates = truncates;
    _crypto = _interopRequireDefault(_crypto);
    function _interopRequireDefault(e) {
      return e && e.__esModule ? e : { default: e };
    }
    /*
   Copyright (c) 2012 Nevins Bartolomeo <nevins.bartolomeo@gmail.com>
   Copyright (c) 2012 Shane Girish <shaneGirish@gmail.com>
   Copyright (c) 2025 Daniel Wirtz <dcode@dcode.io>

   Redistribution and use in source and binary forms, with or without
   modification, are permitted provided that the following conditions
   are met:
   1. Redistributions of source code must retain the above copyright
   notice, this list of conditions and the following disclaimer.
   2. Redistributions in binary form must reproduce the above copyright
   notice, this list of conditions and the following disclaimer in the
   documentation and/or other materials provided with the distribution.
   3. The name of the author may not be used to endorse or promote products
   derived from this software without specific prior written permission.

   THIS SOFTWARE IS PROVIDED BY THE AUTHOR ``AS IS'' AND ANY EXPRESS OR
   IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES
   OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED.
   IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY DIRECT, INDIRECT,
   INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT
   NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
   DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
   THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
   (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
   THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
   */

    // The Node.js crypto module is used as a fallback for the Web Crypto API. When
    // building for the browser, inclusion of the crypto module should be disabled,
    // which the package hints at in its package.json for bundlers that support it.

    /**
     * The random implementation to use as a fallback.
     * @type {?function(number):!Array.<number>}
     * @inner
     */
    var randomFallback = null;

    /**
     * Generates cryptographically secure random bytes.
     * @function
     * @param {number} len Bytes length
     * @returns {!Array.<number>} Random bytes
     * @throws {Error} If no random implementation is available
     * @inner
     */
    function randomBytes(len) {
      // Web Crypto API. Globally available in the browser and in Node.js >=23.
      try {
        return crypto.getRandomValues(new Uint8Array(len));
      } catch {}
      // Node.js crypto module for non-browser environments.
      try {
        return _crypto.default.randomBytes(len);
      } catch {}
      // Custom fallback specified with `setRandomFallback`.
      if (!randomFallback) {
        throw Error(
          "Neither WebCryptoAPI nor a crypto module is available. Use bcrypt.setRandomFallback to set an alternative",
        );
      }
      return randomFallback(len);
    }

    /**
     * Sets the pseudo random number generator to use as a fallback if neither node's `crypto` module nor the Web Crypto
     *  API is available. Please note: It is highly important that the PRNG used is cryptographically secure and that it
     *  is seeded properly!
     * @param {?function(number):!Array.<number>} random Function taking the number of bytes to generate as its
     *  sole argument, returning the corresponding array of cryptographically secure random byte values.
     * @see http://nodejs.org/api/crypto.html
     * @see http://www.w3.org/TR/WebCryptoAPI/
     */
    function setRandomFallback(random) {
      randomFallback = random;
    }

    /**
     * Synchronously generates a salt.
     * @param {number=} rounds Number of rounds to use, defaults to 10 if omitted
     * @param {number=} seed_length Not supported.
     * @returns {string} Resulting salt
     * @throws {Error} If a random fallback is required but not set
     */
    function genSaltSync(rounds, seed_length) {
      rounds = rounds || GENSALT_DEFAULT_LOG2_ROUNDS;
      if (typeof rounds !== "number")
        throw Error(
          "Illegal arguments: " + typeof rounds + ", " + typeof seed_length,
        );
      if (rounds < 4) rounds = 4;
      else if (rounds > 31) rounds = 31;
      var salt = [];
      salt.push("$2b$");
      if (rounds < 10) salt.push("0");
      salt.push(rounds.toString());
      salt.push("$");
      salt.push(base64_encode(randomBytes(BCRYPT_SALT_LEN), BCRYPT_SALT_LEN)); // May throw
      return salt.join("");
    }

    /**
     * Asynchronously generates a salt.
     * @param {(number|function(Error, string=))=} rounds Number of rounds to use, defaults to 10 if omitted
     * @param {(number|function(Error, string=))=} seed_length Not supported.
     * @param {function(Error, string=)=} callback Callback receiving the error, if any, and the resulting salt
     * @returns {!Promise} If `callback` has been omitted
     * @throws {Error} If `callback` is present but not a function
     */
    function genSalt(rounds, seed_length, callback) {
      if (typeof seed_length === "function")
        (callback = seed_length), (seed_length = undefined); // Not supported.
      if (typeof rounds === "function")
        (callback = rounds), (rounds = undefined);
      if (typeof rounds === "undefined") rounds = GENSALT_DEFAULT_LOG2_ROUNDS;
      else if (typeof rounds !== "number")
        throw Error("illegal arguments: " + typeof rounds);
      function _async(callback) {
        nextTick(function () {
          // Pretty thin, but salting is fast enough
          try {
            callback(null, genSaltSync(rounds));
          } catch (err) {
            callback(err);
          }
        });
      }
      if (callback) {
        if (typeof callback !== "function")
          throw Error("Illegal callback: " + typeof callback);
        _async(callback);
      } else
        return new Promise(function (resolve, reject) {
          _async(function (err, res) {
            if (err) {
              reject(err);
              return;
            }
            resolve(res);
          });
        });
    }

    /**
     * Synchronously generates a hash for the given password.
     * @param {string} password Password to hash
     * @param {(number|string)=} salt Salt length to generate or salt to use, default to 10
     * @returns {string} Resulting hash
     */
    function hashSync(password, salt) {
      if (typeof salt === "undefined") salt = GENSALT_DEFAULT_LOG2_ROUNDS;
      if (typeof salt === "number") salt = genSaltSync(salt);
      if (typeof password !== "string" || typeof salt !== "string")
        throw Error(
          "Illegal arguments: " + typeof password + ", " + typeof salt,
        );
      return _hash(password, salt);
    }

    /**
     * Asynchronously generates a hash for the given password.
     * @param {string} password Password to hash
     * @param {number|string} salt Salt length to generate or salt to use
     * @param {function(Error, string=)=} callback Callback receiving the error, if any, and the resulting hash
     * @param {function(number)=} progressCallback Callback successively called with the percentage of rounds completed
     *  (0.0 - 1.0), maximally once per `MAX_EXECUTION_TIME = 100` ms.
     * @returns {!Promise} If `callback` has been omitted
     * @throws {Error} If `callback` is present but not a function
     */
    function hash(password, salt, callback, progressCallback) {
      function _async(callback) {
        if (typeof password === "string" && typeof salt === "number")
          genSalt(salt, function (err, salt) {
            _hash(password, salt, callback, progressCallback);
          });
        else if (typeof password === "string" && typeof salt === "string")
          _hash(password, salt, callback, progressCallback);
        else
          nextTick(
            callback.bind(
              this,
              Error(
                "Illegal arguments: " + typeof password + ", " + typeof salt,
              ),
            ),
          );
      }
      if (callback) {
        if (typeof callback !== "function")
          throw Error("Illegal callback: " + typeof callback);
        _async(callback);
      } else
        return new Promise(function (resolve, reject) {
          _async(function (err, res) {
            if (err) {
              reject(err);
              return;
            }
            resolve(res);
          });
        });
    }

    /**
     * Compares two strings of the same length in constant time.
     * @param {string} known Must be of the correct length
     * @param {string} unknown Must be the same length as `known`
     * @returns {boolean}
     * @inner
     */
    function safeStringCompare(known, unknown) {
      var diff = known.length ^ unknown.length;
      for (var i = 0; i < known.length; ++i) {
        diff |= known.charCodeAt(i) ^ unknown.charCodeAt(i);
      }
      return diff === 0;
    }

    /**
     * Synchronously tests a password against a hash.
     * @param {string} password Password to compare
     * @param {string} hash Hash to test against
     * @returns {boolean} true if matching, otherwise false
     * @throws {Error} If an argument is illegal
     */
    function compareSync(password, hash) {
      if (typeof password !== "string" || typeof hash !== "string")
        throw Error(
          "Illegal arguments: " + typeof password + ", " + typeof hash,
        );
      if (hash.length !== 60) return false;
      return safeStringCompare(
        hashSync(password, hash.substring(0, hash.length - 31)),
        hash,
      );
    }

    /**
     * Asynchronously tests a password against a hash.
     * @param {string} password Password to compare
     * @param {string} hashValue Hash to test against
     * @param {function(Error, boolean)=} callback Callback receiving the error, if any, otherwise the result
     * @param {function(number)=} progressCallback Callback successively called with the percentage of rounds completed
     *  (0.0 - 1.0), maximally once per `MAX_EXECUTION_TIME = 100` ms.
     * @returns {!Promise} If `callback` has been omitted
     * @throws {Error} If `callback` is present but not a function
     */
    function compare(password, hashValue, callback, progressCallback) {
      function _async(callback) {
        if (typeof password !== "string" || typeof hashValue !== "string") {
          nextTick(
            callback.bind(
              this,
              Error(
                "Illegal arguments: " +
                  typeof password +
                  ", " +
                  typeof hashValue,
              ),
            ),
          );
          return;
        }
        if (hashValue.length !== 60) {
          nextTick(callback.bind(this, null, false));
          return;
        }
        hash(
          password,
          hashValue.substring(0, 29),
          function (err, comp) {
            if (err) callback(err);
            else callback(null, safeStringCompare(comp, hashValue));
          },
          progressCallback,
        );
      }
      if (callback) {
        if (typeof callback !== "function")
          throw Error("Illegal callback: " + typeof callback);
        _async(callback);
      } else
        return new Promise(function (resolve, reject) {
          _async(function (err, res) {
            if (err) {
              reject(err);
              return;
            }
            resolve(res);
          });
        });
    }

    /**
     * Gets the number of rounds used to encrypt the specified hash.
     * @param {string} hash Hash to extract the used number of rounds from
     * @returns {number} Number of rounds used
     * @throws {Error} If `hash` is not a string
     */
    function getRounds(hash) {
      if (typeof hash !== "string")
        throw Error("Illegal arguments: " + typeof hash);
      return parseInt(hash.split("$")[2], 10);
    }

    /**
     * Gets the salt portion from a hash. Does not validate the hash.
     * @param {string} hash Hash to extract the salt from
     * @returns {string} Extracted salt part
     * @throws {Error} If `hash` is not a string or otherwise invalid
     */
    function getSalt(hash) {
      if (typeof hash !== "string")
        throw Error("Illegal arguments: " + typeof hash);
      if (hash.length !== 60)
        throw Error("Illegal hash length: " + hash.length + " != 60");
      return hash.substring(0, 29);
    }

    /**
     * Tests if a password will be truncated when hashed, that is its length is
     * greater than 72 bytes when converted to UTF-8.
     * @param {string} password The password to test
     * @returns {boolean} `true` if truncated, otherwise `false`
     */
    function truncates(password) {
      if (typeof password !== "string")
        throw Error("Illegal arguments: " + typeof password);
      return utf8Length(password) > 72;
    }

    /**
     * Continues with the callback after yielding to the event loop.
     * @function
     * @param {function(...[*])} callback Callback to execute
     * @inner
     */
    var nextTick =
      typeof setImmediate === "function"
        ? setImmediate
        : typeof scheduler === "object" &&
            typeof scheduler.postTask === "function"
          ? scheduler.postTask.bind(scheduler)
          : function () { throw new Error("Async bcrypt is unavailable in Apps Script."); };

    /** Calculates the byte length of a string encoded as UTF8. */
    function utf8Length(string) {
      var len = 0,
        c = 0;
      for (var i = 0; i < string.length; ++i) {
        c = string.charCodeAt(i);
        if (c < 128) len += 1;
        else if (c < 2048) len += 2;
        else if (
          (c & 0xfc00) === 0xd800 &&
          (string.charCodeAt(i + 1) & 0xfc00) === 0xdc00
        ) {
          ++i;
          len += 4;
        } else len += 3;
      }
      return len;
    }

    /** Converts a string to an array of UTF8 bytes. */
    function utf8Array(string) {
      var offset = 0,
        c1,
        c2;
      var buffer = new Array(utf8Length(string));
      for (var i = 0, k = string.length; i < k; ++i) {
        c1 = string.charCodeAt(i);
        if (c1 < 128) {
          buffer[offset++] = c1;
        } else if (c1 < 2048) {
          buffer[offset++] = (c1 >> 6) | 192;
          buffer[offset++] = (c1 & 63) | 128;
        } else if (
          (c1 & 0xfc00) === 0xd800 &&
          ((c2 = string.charCodeAt(i + 1)) & 0xfc00) === 0xdc00
        ) {
          c1 = 0x10000 + ((c1 & 0x03ff) << 10) + (c2 & 0x03ff);
          ++i;
          buffer[offset++] = (c1 >> 18) | 240;
          buffer[offset++] = ((c1 >> 12) & 63) | 128;
          buffer[offset++] = ((c1 >> 6) & 63) | 128;
          buffer[offset++] = (c1 & 63) | 128;
        } else {
          buffer[offset++] = (c1 >> 12) | 224;
          buffer[offset++] = ((c1 >> 6) & 63) | 128;
          buffer[offset++] = (c1 & 63) | 128;
        }
      }
      return buffer;
    }

    // A base64 implementation for the bcrypt algorithm. This is partly non-standard.

    /**
     * bcrypt's own non-standard base64 dictionary.
     * @type {!Array.<string>}
     * @const
     * @inner
     **/
    var BASE64_CODE =
      "./ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".split(
        "",
      );

    /**
     * @type {!Array.<number>}
     * @const
     * @inner
     **/
    var BASE64_INDEX = [
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1,
      -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 0, 1, 54, 55, 56, 57, 58, 59, 60,
      61, 62, 63, -1, -1, -1, -1, -1, -1, -1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
      12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, -1, -1,
      -1, -1, -1, -1, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41,
      42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, -1, -1, -1, -1, -1,
    ];

    /**
     * Encodes a byte array to base64 with up to len bytes of input.
     * @param {!Array.<number>} b Byte array
     * @param {number} len Maximum input length
     * @returns {string}
     * @inner
     */
    function base64_encode(b, len) {
      var off = 0,
        rs = [],
        c1,
        c2;
      if (len <= 0 || len > b.length) throw Error("Illegal len: " + len);
      while (off < len) {
        c1 = b[off++] & 0xff;
        rs.push(BASE64_CODE[(c1 >> 2) & 0x3f]);
        c1 = (c1 & 0x03) << 4;
        if (off >= len) {
          rs.push(BASE64_CODE[c1 & 0x3f]);
          break;
        }
        c2 = b[off++] & 0xff;
        c1 |= (c2 >> 4) & 0x0f;
        rs.push(BASE64_CODE[c1 & 0x3f]);
        c1 = (c2 & 0x0f) << 2;
        if (off >= len) {
          rs.push(BASE64_CODE[c1 & 0x3f]);
          break;
        }
        c2 = b[off++] & 0xff;
        c1 |= (c2 >> 6) & 0x03;
        rs.push(BASE64_CODE[c1 & 0x3f]);
        rs.push(BASE64_CODE[c2 & 0x3f]);
      }
      return rs.join("");
    }

    /**
     * Decodes a base64 encoded string to up to len bytes of output.
     * @param {string} s String to decode
     * @param {number} len Maximum output length
     * @returns {!Array.<number>}
     * @inner
     */
    function base64_decode(s, len) {
      var off = 0,
        slen = s.length,
        olen = 0,
        rs = [],
        c1,
        c2,
        c3,
        c4,
        o,
        code;
      if (len <= 0) throw Error("Illegal len: " + len);
      while (off < slen - 1 && olen < len) {
        code = s.charCodeAt(off++);
        c1 = code < BASE64_INDEX.length ? BASE64_INDEX[code] : -1;
        code = s.charCodeAt(off++);
        c2 = code < BASE64_INDEX.length ? BASE64_INDEX[code] : -1;
        if (c1 == -1 || c2 == -1) break;
        o = (c1 << 2) >>> 0;
        o |= (c2 & 0x30) >> 4;
        rs.push(String.fromCharCode(o));
        if (++olen >= len || off >= slen) break;
        code = s.charCodeAt(off++);
        c3 = code < BASE64_INDEX.length ? BASE64_INDEX[code] : -1;
        if (c3 == -1) break;
        o = ((c2 & 0x0f) << 4) >>> 0;
        o |= (c3 & 0x3c) >> 2;
        rs.push(String.fromCharCode(o));
        if (++olen >= len || off >= slen) break;
        code = s.charCodeAt(off++);
        c4 = code < BASE64_INDEX.length ? BASE64_INDEX[code] : -1;
        o = ((c3 & 0x03) << 6) >>> 0;
        o |= c4;
        rs.push(String.fromCharCode(o));
        ++olen;
      }
      var res = [];
      for (off = 0; off < olen; off++) res.push(rs[off].charCodeAt(0));
      return res;
    }

    /**
     * @type {number}
     * @const
     * @inner
     */
    var BCRYPT_SALT_LEN = 16;

    /**
     * @type {number}
     * @const
     * @inner
     */
    var GENSALT_DEFAULT_LOG2_ROUNDS = 10;

    /**
     * @type {number}
     * @const
     * @inner
     */
    var BLOWFISH_NUM_ROUNDS = 16;

    /**
     * @type {number}
     * @const
     * @inner
     */
    var MAX_EXECUTION_TIME = 100;

    /**
     * @type {Array.<number>}
     * @const
     * @inner
     */
    var P_ORIG = [
      0x243f6a88, 0x85a308d3, 0x13198a2e, 0x03707344, 0xa4093822, 0x299f31d0,
      0x082efa98, 0xec4e6c89, 0x452821e6, 0x38d01377, 0xbe5466cf, 0x34e90c6c,
      0xc0ac29b7, 0xc97c50dd, 0x3f84d5b5, 0xb5470917, 0x9216d5d9, 0x8979fb1b,
    ];

    /**
     * @type {Array.<number>}
     * @const
     * @inner
     */
    var S_ORIG = [
      0xd1310ba6, 0x98dfb5ac, 0x2ffd72db, 0xd01adfb7, 0xb8e1afed, 0x6a267e96,
      0xba7c9045, 0xf12c7f99, 0x24a19947, 0xb3916cf7, 0x0801f2e2, 0x858efc16,
      0x636920d8, 0x71574e69, 0xa458fea3, 0xf4933d7e, 0x0d95748f, 0x728eb658,
      0x718bcd58, 0x82154aee, 0x7b54a41d, 0xc25a59b5, 0x9c30d539, 0x2af26013,
      0xc5d1b023, 0x286085f0, 0xca417918, 0xb8db38ef, 0x8e79dcb0, 0x603a180e,
      0x6c9e0e8b, 0xb01e8a3e, 0xd71577c1, 0xbd314b27, 0x78af2fda, 0x55605c60,
      0xe65525f3, 0xaa55ab94, 0x57489862, 0x63e81440, 0x55ca396a, 0x2aab10b6,
      0xb4cc5c34, 0x1141e8ce, 0xa15486af, 0x7c72e993, 0xb3ee1411, 0x636fbc2a,
      0x2ba9c55d, 0x741831f6, 0xce5c3e16, 0x9b87931e, 0xafd6ba33, 0x6c24cf5c,
      0x7a325381, 0x28958677, 0x3b8f4898, 0x6b4bb9af, 0xc4bfe81b, 0x66282193,
      0x61d809cc, 0xfb21a991, 0x487cac60, 0x5dec8032, 0xef845d5d, 0xe98575b1,
      0xdc262302, 0xeb651b88, 0x23893e81, 0xd396acc5, 0x0f6d6ff3, 0x83f44239,
      0x2e0b4482, 0xa4842004, 0x69c8f04a, 0x9e1f9b5e, 0x21c66842, 0xf6e96c9a,
      0x670c9c61, 0xabd388f0, 0x6a51a0d2, 0xd8542f68, 0x960fa728, 0xab5133a3,
      0x6eef0b6c, 0x137a3be4, 0xba3bf050, 0x7efb2a98, 0xa1f1651d, 0x39af0176,
      0x66ca593e, 0x82430e88, 0x8cee8619, 0x456f9fb4, 0x7d84a5c3, 0x3b8b5ebe,
      0xe06f75d8, 0x85c12073, 0x401a449f, 0x56c16aa6, 0x4ed3aa62, 0x363f7706,
      0x1bfedf72, 0x429b023d, 0x37d0d724, 0xd00a1248, 0xdb0fead3, 0x49f1c09b,
      0x075372c9, 0x80991b7b, 0x25d479d8, 0xf6e8def7, 0xe3fe501a, 0xb6794c3b,
      0x976ce0bd, 0x04c006ba, 0xc1a94fb6, 0x409f60c4, 0x5e5c9ec2, 0x196a2463,
      0x68fb6faf, 0x3e6c53b5, 0x1339b2eb, 0x3b52ec6f, 0x6dfc511f, 0x9b30952c,
      0xcc814544, 0xaf5ebd09, 0xbee3d004, 0xde334afd, 0x660f2807, 0x192e4bb3,
      0xc0cba857, 0x45c8740f, 0xd20b5f39, 0xb9d3fbdb, 0x5579c0bd, 0x1a60320a,
      0xd6a100c6, 0x402c7279, 0x679f25fe, 0xfb1fa3cc, 0x8ea5e9f8, 0xdb3222f8,
      0x3c7516df, 0xfd616b15, 0x2f501ec8, 0xad0552ab, 0x323db5fa, 0xfd238760,
      0x53317b48, 0x3e00df82, 0x9e5c57bb, 0xca6f8ca0, 0x1a87562e, 0xdf1769db,
      0xd542a8f6, 0x287effc3, 0xac6732c6, 0x8c4f5573, 0x695b27b0, 0xbbca58c8,
      0xe1ffa35d, 0xb8f011a0, 0x10fa3d98, 0xfd2183b8, 0x4afcb56c, 0x2dd1d35b,
      0x9a53e479, 0xb6f84565, 0xd28e49bc, 0x4bfb9790, 0xe1ddf2da, 0xa4cb7e33,
      0x62fb1341, 0xcee4c6e8, 0xef20cada, 0x36774c01, 0xd07e9efe, 0x2bf11fb4,
      0x95dbda4d, 0xae909198, 0xeaad8e71, 0x6b93d5a0, 0xd08ed1d0, 0xafc725e0,
      0x8e3c5b2f, 0x8e7594b7, 0x8ff6e2fb, 0xf2122b64, 0x8888b812, 0x900df01c,
      0x4fad5ea0, 0x688fc31c, 0xd1cff191, 0xb3a8c1ad, 0x2f2f2218, 0xbe0e1777,
      0xea752dfe, 0x8b021fa1, 0xe5a0cc0f, 0xb56f74e8, 0x18acf3d6, 0xce89e299,
      0xb4a84fe0, 0xfd13e0b7, 0x7cc43b81, 0xd2ada8d9, 0x165fa266, 0x80957705,
      0x93cc7314, 0x211a1477, 0xe6ad2065, 0x77b5fa86, 0xc75442f5, 0xfb9d35cf,
      0xebcdaf0c, 0x7b3e89a0, 0xd6411bd3, 0xae1e7e49, 0x00250e2d, 0x2071b35e,
      0x226800bb, 0x57b8e0af, 0x2464369b, 0xf009b91e, 0x5563911d, 0x59dfa6aa,
      0x78c14389, 0xd95a537f, 0x207d5ba2, 0x02e5b9c5, 0x83260376, 0x6295cfa9,
      0x11c81968, 0x4e734a41, 0xb3472dca, 0x7b14a94a, 0x1b510052, 0x9a532915,
      0xd60f573f, 0xbc9bc6e4, 0x2b60a476, 0x81e67400, 0x08ba6fb5, 0x571be91f,
      0xf296ec6b, 0x2a0dd915, 0xb6636521, 0xe7b9f9b6, 0xff34052e, 0xc5855664,
      0x53b02d5d, 0xa99f8fa1, 0x08ba4799, 0x6e85076a, 0x4b7a70e9, 0xb5b32944,
      0xdb75092e, 0xc4192623, 0xad6ea6b0, 0x49a7df7d, 0x9cee60b8, 0x8fedb266,
      0xecaa8c71, 0x699a17ff, 0x5664526c, 0xc2b19ee1, 0x193602a5, 0x75094c29,
      0xa0591340, 0xe4183a3e, 0x3f54989a, 0x5b429d65, 0x6b8fe4d6, 0x99f73fd6,
      0xa1d29c07, 0xefe830f5, 0x4d2d38e6, 0xf0255dc1, 0x4cdd2086, 0x8470eb26,
      0x6382e9c6, 0x021ecc5e, 0x09686b3f, 0x3ebaefc9, 0x3c971814, 0x6b6a70a1,
      0x687f3584, 0x52a0e286, 0xb79c5305, 0xaa500737, 0x3e07841c, 0x7fdeae5c,
      0x8e7d44ec, 0x5716f2b8, 0xb03ada37, 0xf0500c0d, 0xf01c1f04, 0x0200b3ff,
      0xae0cf51a, 0x3cb574b2, 0x25837a58, 0xdc0921bd, 0xd19113f9, 0x7ca92ff6,
      0x94324773, 0x22f54701, 0x3ae5e581, 0x37c2dadc, 0xc8b57634, 0x9af3dda7,
      0xa9446146, 0x0fd0030e, 0xecc8c73e, 0xa4751e41, 0xe238cd99, 0x3bea0e2f,
      0x3280bba1, 0x183eb331, 0x4e548b38, 0x4f6db908, 0x6f420d03, 0xf60a04bf,
      0x2cb81290, 0x24977c79, 0x5679b072, 0xbcaf89af, 0xde9a771f, 0xd9930810,
      0xb38bae12, 0xdccf3f2e, 0x5512721f, 0x2e6b7124, 0x501adde6, 0x9f84cd87,
      0x7a584718, 0x7408da17, 0xbc9f9abc, 0xe94b7d8c, 0xec7aec3a, 0xdb851dfa,
      0x63094366, 0xc464c3d2, 0xef1c1847, 0x3215d908, 0xdd433b37, 0x24c2ba16,
      0x12a14d43, 0x2a65c451, 0x50940002, 0x133ae4dd, 0x71dff89e, 0x10314e55,
      0x81ac77d6, 0x5f11199b, 0x043556f1, 0xd7a3c76b, 0x3c11183b, 0x5924a509,
      0xf28fe6ed, 0x97f1fbfa, 0x9ebabf2c, 0x1e153c6e, 0x86e34570, 0xeae96fb1,
      0x860e5e0a, 0x5a3e2ab3, 0x771fe71c, 0x4e3d06fa, 0x2965dcb9, 0x99e71d0f,
      0x803e89d6, 0x5266c825, 0x2e4cc978, 0x9c10b36a, 0xc6150eba, 0x94e2ea78,
      0xa5fc3c53, 0x1e0a2df4, 0xf2f74ea7, 0x361d2b3d, 0x1939260f, 0x19c27960,
      0x5223a708, 0xf71312b6, 0xebadfe6e, 0xeac31f66, 0xe3bc4595, 0xa67bc883,
      0xb17f37d1, 0x018cff28, 0xc332ddef, 0xbe6c5aa5, 0x65582185, 0x68ab9802,
      0xeecea50f, 0xdb2f953b, 0x2aef7dad, 0x5b6e2f84, 0x1521b628, 0x29076170,
      0xecdd4775, 0x619f1510, 0x13cca830, 0xeb61bd96, 0x0334fe1e, 0xaa0363cf,
      0xb5735c90, 0x4c70a239, 0xd59e9e0b, 0xcbaade14, 0xeecc86bc, 0x60622ca7,
      0x9cab5cab, 0xb2f3846e, 0x648b1eaf, 0x19bdf0ca, 0xa02369b9, 0x655abb50,
      0x40685a32, 0x3c2ab4b3, 0x319ee9d5, 0xc021b8f7, 0x9b540b19, 0x875fa099,
      0x95f7997e, 0x623d7da8, 0xf837889a, 0x97e32d77, 0x11ed935f, 0x16681281,
      0x0e358829, 0xc7e61fd6, 0x96dedfa1, 0x7858ba99, 0x57f584a5, 0x1b227263,
      0x9b83c3ff, 0x1ac24696, 0xcdb30aeb, 0x532e3054, 0x8fd948e4, 0x6dbc3128,
      0x58ebf2ef, 0x34c6ffea, 0xfe28ed61, 0xee7c3c73, 0x5d4a14d9, 0xe864b7e3,
      0x42105d14, 0x203e13e0, 0x45eee2b6, 0xa3aaabea, 0xdb6c4f15, 0xfacb4fd0,
      0xc742f442, 0xef6abbb5, 0x654f3b1d, 0x41cd2105, 0xd81e799e, 0x86854dc7,
      0xe44b476a, 0x3d816250, 0xcf62a1f2, 0x5b8d2646, 0xfc8883a0, 0xc1c7b6a3,
      0x7f1524c3, 0x69cb7492, 0x47848a0b, 0x5692b285, 0x095bbf00, 0xad19489d,
      0x1462b174, 0x23820e00, 0x58428d2a, 0x0c55f5ea, 0x1dadf43e, 0x233f7061,
      0x3372f092, 0x8d937e41, 0xd65fecf1, 0x6c223bdb, 0x7cde3759, 0xcbee7460,
      0x4085f2a7, 0xce77326e, 0xa6078084, 0x19f8509e, 0xe8efd855, 0x61d99735,
      0xa969a7aa, 0xc50c06c2, 0x5a04abfc, 0x800bcadc, 0x9e447a2e, 0xc3453484,
      0xfdd56705, 0x0e1e9ec9, 0xdb73dbd3, 0x105588cd, 0x675fda79, 0xe3674340,
      0xc5c43465, 0x713e38d8, 0x3d28f89e, 0xf16dff20, 0x153e21e7, 0x8fb03d4a,
      0xe6e39f2b, 0xdb83adf7, 0xe93d5a68, 0x948140f7, 0xf64c261c, 0x94692934,
      0x411520f7, 0x7602d4f7, 0xbcf46b2e, 0xd4a20068, 0xd4082471, 0x3320f46a,
      0x43b7d4b7, 0x500061af, 0x1e39f62e, 0x97244546, 0x14214f74, 0xbf8b8840,
      0x4d95fc1d, 0x96b591af, 0x70f4ddd3, 0x66a02f45, 0xbfbc09ec, 0x03bd9785,
      0x7fac6dd0, 0x31cb8504, 0x96eb27b3, 0x55fd3941, 0xda2547e6, 0xabca0a9a,
      0x28507825, 0x530429f4, 0x0a2c86da, 0xe9b66dfb, 0x68dc1462, 0xd7486900,
      0x680ec0a4, 0x27a18dee, 0x4f3ffea2, 0xe887ad8c, 0xb58ce006, 0x7af4d6b6,
      0xaace1e7c, 0xd3375fec, 0xce78a399, 0x406b2a42, 0x20fe9e35, 0xd9f385b9,
      0xee39d7ab, 0x3b124e8b, 0x1dc9faf7, 0x4b6d1856, 0x26a36631, 0xeae397b2,
      0x3a6efa74, 0xdd5b4332, 0x6841e7f7, 0xca7820fb, 0xfb0af54e, 0xd8feb397,
      0x454056ac, 0xba489527, 0x55533a3a, 0x20838d87, 0xfe6ba9b7, 0xd096954b,
      0x55a867bc, 0xa1159a58, 0xcca92963, 0x99e1db33, 0xa62a4a56, 0x3f3125f9,
      0x5ef47e1c, 0x9029317c, 0xfdf8e802, 0x04272f70, 0x80bb155c, 0x05282ce3,
      0x95c11548, 0xe4c66d22, 0x48c1133f, 0xc70f86dc, 0x07f9c9ee, 0x41041f0f,
      0x404779a4, 0x5d886e17, 0x325f51eb, 0xd59bc0d1, 0xf2bcc18f, 0x41113564,
      0x257b7834, 0x602a9c60, 0xdff8e8a3, 0x1f636c1b, 0x0e12b4c2, 0x02e1329e,
      0xaf664fd1, 0xcad18115, 0x6b2395e0, 0x333e92e1, 0x3b240b62, 0xeebeb922,
      0x85b2a20e, 0xe6ba0d99, 0xde720c8c, 0x2da2f728, 0xd0127845, 0x95b794fd,
      0x647d0862, 0xe7ccf5f0, 0x5449a36f, 0x877d48fa, 0xc39dfd27, 0xf33e8d1e,
      0x0a476341, 0x992eff74, 0x3a6f6eab, 0xf4f8fd37, 0xa812dc60, 0xa1ebddf8,
      0x991be14c, 0xdb6e6b0d, 0xc67b5510, 0x6d672c37, 0x2765d43b, 0xdcd0e804,
      0xf1290dc7, 0xcc00ffa3, 0xb5390f92, 0x690fed0b, 0x667b9ffb, 0xcedb7d9c,
      0xa091cf0b, 0xd9155ea3, 0xbb132f88, 0x515bad24, 0x7b9479bf, 0x763bd6eb,
      0x37392eb3, 0xcc115979, 0x8026e297, 0xf42e312d, 0x6842ada7, 0xc66a2b3b,
      0x12754ccc, 0x782ef11c, 0x6a124237, 0xb79251e7, 0x06a1bbe6, 0x4bfb6350,
      0x1a6b1018, 0x11caedfa, 0x3d25bdd8, 0xe2e1c3c9, 0x44421659, 0x0a121386,
      0xd90cec6e, 0xd5abea2a, 0x64af674e, 0xda86a85f, 0xbebfe988, 0x64e4c3fe,
      0x9dbc8057, 0xf0f7c086, 0x60787bf8, 0x6003604d, 0xd1fd8346, 0xf6381fb0,
      0x7745ae04, 0xd736fccc, 0x83426b33, 0xf01eab71, 0xb0804187, 0x3c005e5f,
      0x77a057be, 0xbde8ae24, 0x55464299, 0xbf582e61, 0x4e58f48f, 0xf2ddfda2,
      0xf474ef38, 0x8789bdc2, 0x5366f9c3, 0xc8b38e74, 0xb475f255, 0x46fcd9b9,
      0x7aeb2661, 0x8b1ddf84, 0x846a0e79, 0x915f95e2, 0x466e598e, 0x20b45770,
      0x8cd55591, 0xc902de4c, 0xb90bace1, 0xbb8205d0, 0x11a86248, 0x7574a99e,
      0xb77f19b6, 0xe0a9dc09, 0x662d09a1, 0xc4324633, 0xe85a1f02, 0x09f0be8c,
      0x4a99a025, 0x1d6efe10, 0x1ab93d1d, 0x0ba5a4df, 0xa186f20f, 0x2868f169,
      0xdcb7da83, 0x573906fe, 0xa1e2ce9b, 0x4fcd7f52, 0x50115e01, 0xa70683fa,
      0xa002b5c4, 0x0de6d027, 0x9af88c27, 0x773f8641, 0xc3604c06, 0x61a806b5,
      0xf0177a28, 0xc0f586e0, 0x006058aa, 0x30dc7d62, 0x11e69ed7, 0x2338ea63,
      0x53c2dd94, 0xc2c21634, 0xbbcbee56, 0x90bcb6de, 0xebfc7da1, 0xce591d76,
      0x6f05e409, 0x4b7c0188, 0x39720a3d, 0x7c927c24, 0x86e3725f, 0x724d9db9,
      0x1ac15bb4, 0xd39eb8fc, 0xed545578, 0x08fca5b5, 0xd83d7cd3, 0x4dad0fc4,
      0x1e50ef5e, 0xb161e6f8, 0xa28514d9, 0x6c51133c, 0x6fd5c7e7, 0x56e14ec4,
      0x362abfce, 0xddc6c837, 0xd79a3234, 0x92638212, 0x670efa8e, 0x406000e0,
      0x3a39ce37, 0xd3faf5cf, 0xabc27737, 0x5ac52d1b, 0x5cb0679e, 0x4fa33742,
      0xd3822740, 0x99bc9bbe, 0xd5118e9d, 0xbf0f7315, 0xd62d1c7e, 0xc700c47b,
      0xb78c1b6b, 0x21a19045, 0xb26eb1be, 0x6a366eb4, 0x5748ab2f, 0xbc946e79,
      0xc6a376d2, 0x6549c2c8, 0x530ff8ee, 0x468dde7d, 0xd5730a1d, 0x4cd04dc6,
      0x2939bbdb, 0xa9ba4650, 0xac9526e8, 0xbe5ee304, 0xa1fad5f0, 0x6a2d519a,
      0x63ef8ce2, 0x9a86ee22, 0xc089c2b8, 0x43242ef6, 0xa51e03aa, 0x9cf2d0a4,
      0x83c061ba, 0x9be96a4d, 0x8fe51550, 0xba645bd6, 0x2826a2f9, 0xa73a3ae1,
      0x4ba99586, 0xef5562e9, 0xc72fefd3, 0xf752f7da, 0x3f046f69, 0x77fa0a59,
      0x80e4a915, 0x87b08601, 0x9b09e6ad, 0x3b3ee593, 0xe990fd5a, 0x9e34d797,
      0x2cf0b7d9, 0x022b8b51, 0x96d5ac3a, 0x017da67d, 0xd1cf3ed6, 0x7c7d2d28,
      0x1f9f25cf, 0xadf2b89b, 0x5ad6b472, 0x5a88f54c, 0xe029ac71, 0xe019a5e6,
      0x47b0acfd, 0xed93fa9b, 0xe8d3c48d, 0x283b57cc, 0xf8d56629, 0x79132e28,
      0x785f0191, 0xed756055, 0xf7960e44, 0xe3d35e8c, 0x15056dd4, 0x88f46dba,
      0x03a16125, 0x0564f0bd, 0xc3eb9e15, 0x3c9057a2, 0x97271aec, 0xa93a072a,
      0x1b3f6d9b, 0x1e6321f5, 0xf59c66fb, 0x26dcf319, 0x7533d928, 0xb155fdf5,
      0x03563482, 0x8aba3cbb, 0x28517711, 0xc20ad9f8, 0xabcc5167, 0xccad925f,
      0x4de81751, 0x3830dc8e, 0x379d5862, 0x9320f991, 0xea7a90c2, 0xfb3e7bce,
      0x5121ce64, 0x774fbe32, 0xa8b6e37e, 0xc3293d46, 0x48de5369, 0x6413e680,
      0xa2ae0810, 0xdd6db224, 0x69852dfd, 0x09072166, 0xb39a460a, 0x6445c0dd,
      0x586cdecf, 0x1c20c8ae, 0x5bbef7dd, 0x1b588d40, 0xccd2017f, 0x6bb4e3bb,
      0xdda26a7e, 0x3a59ff45, 0x3e350a44, 0xbcb4cdd5, 0x72eacea8, 0xfa6484bb,
      0x8d6612ae, 0xbf3c6f47, 0xd29be463, 0x542f5d9e, 0xaec2771b, 0xf64e6370,
      0x740e0d8d, 0xe75b1357, 0xf8721671, 0xaf537d5d, 0x4040cb08, 0x4eb4e2cc,
      0x34d2466a, 0x0115af84, 0xe1b00428, 0x95983a1d, 0x06b89fb4, 0xce6ea048,
      0x6f3f3b82, 0x3520ab82, 0x011a1d4b, 0x277227f8, 0x611560b1, 0xe7933fdc,
      0xbb3a792b, 0x344525bd, 0xa08839e1, 0x51ce794b, 0x2f32c9b7, 0xa01fbac9,
      0xe01cc87e, 0xbcc7d1f6, 0xcf0111c3, 0xa1e8aac7, 0x1a908749, 0xd44fbd9a,
      0xd0dadecb, 0xd50ada38, 0x0339c32a, 0xc6913667, 0x8df9317c, 0xe0b12b4f,
      0xf79e59b7, 0x43f5bb3a, 0xf2d519ff, 0x27d9459c, 0xbf97222c, 0x15e6fc2a,
      0x0f91fc71, 0x9b941525, 0xfae59361, 0xceb69ceb, 0xc2a86459, 0x12baa8d1,
      0xb6c1075e, 0xe3056a0c, 0x10d25065, 0xcb03a442, 0xe0ec6e0e, 0x1698db3b,
      0x4c98a0be, 0x3278e964, 0x9f1f9532, 0xe0d392df, 0xd3a0342b, 0x8971f21e,
      0x1b0a7441, 0x4ba3348c, 0xc5be7120, 0xc37632d8, 0xdf359f8d, 0x9b992f2e,
      0xe60b6f47, 0x0fe3f11d, 0xe54cda54, 0x1edad891, 0xce6279cf, 0xcd3e7e6f,
      0x1618b166, 0xfd2c1d05, 0x848fd2c5, 0xf6fb2299, 0xf523f357, 0xa6327623,
      0x93a83531, 0x56cccd02, 0xacf08162, 0x5a75ebb5, 0x6e163697, 0x88d273cc,
      0xde966292, 0x81b949d0, 0x4c50901b, 0x71c65614, 0xe6c6c7bd, 0x327a140a,
      0x45e1d006, 0xc3f27b9a, 0xc9aa53fd, 0x62a80f00, 0xbb25bfe2, 0x35bdd2f6,
      0x71126905, 0xb2040222, 0xb6cbcf7c, 0xcd769c2b, 0x53113ec0, 0x1640e3d3,
      0x38abbd60, 0x2547adf0, 0xba38209c, 0xf746ce76, 0x77afa1c5, 0x20756060,
      0x85cbfe4e, 0x8ae88dd8, 0x7aaaf9b0, 0x4cf9aa7e, 0x1948c25c, 0x02fb8a8c,
      0x01c36ae4, 0xd6ebe1f9, 0x90d4f869, 0xa65cdea0, 0x3f09252d, 0xc208e69f,
      0xb74e6132, 0xce77e25b, 0x578fdfe3, 0x3ac372e6,
    ];

    /**
     * @type {Array.<number>}
     * @const
     * @inner
     */
    var C_ORIG = [
      0x4f727068, 0x65616e42, 0x65686f6c, 0x64657253, 0x63727944, 0x6f756274,
    ];

    /**
     * @param {Array.<number>} lr
     * @param {number} off
     * @param {Array.<number>} P
     * @param {Array.<number>} S
     * @returns {Array.<number>}
     * @inner
     */
    function _encipher(lr, off, P, S) {
      // This is our bottleneck: 1714/1905 ticks / 90% - see profile.txt
      var n,
        l = lr[off],
        r = lr[off + 1];
      l ^= P[0];

      /*
      for (var i=0, k=BLOWFISH_NUM_ROUNDS-2; i<=k;)
          // Feistel substitution on left word
          n  = S[l >>> 24],
          n += S[0x100 | ((l >> 16) & 0xff)],
          n ^= S[0x200 | ((l >> 8) & 0xff)],
          n += S[0x300 | (l & 0xff)],
          r ^= n ^ P[++i],
          // Feistel substitution on right word
          n  = S[r >>> 24],
          n += S[0x100 | ((r >> 16) & 0xff)],
          n ^= S[0x200 | ((r >> 8) & 0xff)],
          n += S[0x300 | (r & 0xff)],
          l ^= n ^ P[++i];
      */

      //The following is an unrolled version of the above loop.
      //Iteration 0
      n = S[l >>> 24];
      n += S[0x100 | ((l >> 16) & 0xff)];
      n ^= S[0x200 | ((l >> 8) & 0xff)];
      n += S[0x300 | (l & 0xff)];
      r ^= n ^ P[1];
      n = S[r >>> 24];
      n += S[0x100 | ((r >> 16) & 0xff)];
      n ^= S[0x200 | ((r >> 8) & 0xff)];
      n += S[0x300 | (r & 0xff)];
      l ^= n ^ P[2];
      //Iteration 1
      n = S[l >>> 24];
      n += S[0x100 | ((l >> 16) & 0xff)];
      n ^= S[0x200 | ((l >> 8) & 0xff)];
      n += S[0x300 | (l & 0xff)];
      r ^= n ^ P[3];
      n = S[r >>> 24];
      n += S[0x100 | ((r >> 16) & 0xff)];
      n ^= S[0x200 | ((r >> 8) & 0xff)];
      n += S[0x300 | (r & 0xff)];
      l ^= n ^ P[4];
      //Iteration 2
      n = S[l >>> 24];
      n += S[0x100 | ((l >> 16) & 0xff)];
      n ^= S[0x200 | ((l >> 8) & 0xff)];
      n += S[0x300 | (l & 0xff)];
      r ^= n ^ P[5];
      n = S[r >>> 24];
      n += S[0x100 | ((r >> 16) & 0xff)];
      n ^= S[0x200 | ((r >> 8) & 0xff)];
      n += S[0x300 | (r & 0xff)];
      l ^= n ^ P[6];
      //Iteration 3
      n = S[l >>> 24];
      n += S[0x100 | ((l >> 16) & 0xff)];
      n ^= S[0x200 | ((l >> 8) & 0xff)];
      n += S[0x300 | (l & 0xff)];
      r ^= n ^ P[7];
      n = S[r >>> 24];
      n += S[0x100 | ((r >> 16) & 0xff)];
      n ^= S[0x200 | ((r >> 8) & 0xff)];
      n += S[0x300 | (r & 0xff)];
      l ^= n ^ P[8];
      //Iteration 4
      n = S[l >>> 24];
      n += S[0x100 | ((l >> 16) & 0xff)];
      n ^= S[0x200 | ((l >> 8) & 0xff)];
      n += S[0x300 | (l & 0xff)];
      r ^= n ^ P[9];
      n = S[r >>> 24];
      n += S[0x100 | ((r >> 16) & 0xff)];
      n ^= S[0x200 | ((r >> 8) & 0xff)];
      n += S[0x300 | (r & 0xff)];
      l ^= n ^ P[10];
      //Iteration 5
      n = S[l >>> 24];
      n += S[0x100 | ((l >> 16) & 0xff)];
      n ^= S[0x200 | ((l >> 8) & 0xff)];
      n += S[0x300 | (l & 0xff)];
      r ^= n ^ P[11];
      n = S[r >>> 24];
      n += S[0x100 | ((r >> 16) & 0xff)];
      n ^= S[0x200 | ((r >> 8) & 0xff)];
      n += S[0x300 | (r & 0xff)];
      l ^= n ^ P[12];
      //Iteration 6
      n = S[l >>> 24];
      n += S[0x100 | ((l >> 16) & 0xff)];
      n ^= S[0x200 | ((l >> 8) & 0xff)];
      n += S[0x300 | (l & 0xff)];
      r ^= n ^ P[13];
      n = S[r >>> 24];
      n += S[0x100 | ((r >> 16) & 0xff)];
      n ^= S[0x200 | ((r >> 8) & 0xff)];
      n += S[0x300 | (r & 0xff)];
      l ^= n ^ P[14];
      //Iteration 7
      n = S[l >>> 24];
      n += S[0x100 | ((l >> 16) & 0xff)];
      n ^= S[0x200 | ((l >> 8) & 0xff)];
      n += S[0x300 | (l & 0xff)];
      r ^= n ^ P[15];
      n = S[r >>> 24];
      n += S[0x100 | ((r >> 16) & 0xff)];
      n ^= S[0x200 | ((r >> 8) & 0xff)];
      n += S[0x300 | (r & 0xff)];
      l ^= n ^ P[16];
      lr[off] = r ^ P[BLOWFISH_NUM_ROUNDS + 1];
      lr[off + 1] = l;
      return lr;
    }

    /**
     * @param {Array.<number>} data
     * @param {number} offp
     * @returns {{key: number, offp: number}}
     * @inner
     */
    function _streamtoword(data, offp) {
      for (var i = 0, word = 0; i < 4; ++i)
        (word = (word << 8) | (data[offp] & 0xff)),
          (offp = (offp + 1) % data.length);
      return {
        key: word,
        offp: offp,
      };
    }

    /**
     * @param {Array.<number>} key
     * @param {Array.<number>} P
     * @param {Array.<number>} S
     * @inner
     */
    function _key(key, P, S) {
      var offset = 0,
        lr = [0, 0],
        plen = P.length,
        slen = S.length,
        sw;
      for (var i = 0; i < plen; i++)
        (sw = _streamtoword(key, offset)),
          (offset = sw.offp),
          (P[i] = P[i] ^ sw.key);
      for (i = 0; i < plen; i += 2)
        (lr = _encipher(lr, 0, P, S)), (P[i] = lr[0]), (P[i + 1] = lr[1]);
      for (i = 0; i < slen; i += 2)
        (lr = _encipher(lr, 0, P, S)), (S[i] = lr[0]), (S[i + 1] = lr[1]);
    }

    /**
     * Expensive key schedule Blowfish.
     * @param {Array.<number>} data
     * @param {Array.<number>} key
     * @param {Array.<number>} P
     * @param {Array.<number>} S
     * @inner
     */
    function _ekskey(data, key, P, S) {
      var offp = 0,
        lr = [0, 0],
        plen = P.length,
        slen = S.length,
        sw;
      for (var i = 0; i < plen; i++)
        (sw = _streamtoword(key, offp)),
          (offp = sw.offp),
          (P[i] = P[i] ^ sw.key);
      offp = 0;
      for (i = 0; i < plen; i += 2)
        (sw = _streamtoword(data, offp)),
          (offp = sw.offp),
          (lr[0] ^= sw.key),
          (sw = _streamtoword(data, offp)),
          (offp = sw.offp),
          (lr[1] ^= sw.key),
          (lr = _encipher(lr, 0, P, S)),
          (P[i] = lr[0]),
          (P[i + 1] = lr[1]);
      for (i = 0; i < slen; i += 2)
        (sw = _streamtoword(data, offp)),
          (offp = sw.offp),
          (lr[0] ^= sw.key),
          (sw = _streamtoword(data, offp)),
          (offp = sw.offp),
          (lr[1] ^= sw.key),
          (lr = _encipher(lr, 0, P, S)),
          (S[i] = lr[0]),
          (S[i + 1] = lr[1]);
    }

    /**
     * Internaly crypts a string.
     * @param {Array.<number>} b Bytes to crypt
     * @param {Array.<number>} salt Salt bytes to use
     * @param {number} rounds Number of rounds
     * @param {function(Error, Array.<number>=)=} callback Callback receiving the error, if any, and the resulting bytes. If
     *  omitted, the operation will be performed synchronously.
     *  @param {function(number)=} progressCallback Callback called with the current progress
     * @returns {!Array.<number>|undefined} Resulting bytes if callback has been omitted, otherwise `undefined`
     * @inner
     */
    function _crypt(b, salt, rounds, callback, progressCallback) {
      var cdata = C_ORIG.slice(),
        clen = cdata.length,
        err;

      // Validate
      if (rounds < 4 || rounds > 31) {
        err = Error("Illegal number of rounds (4-31): " + rounds);
        if (callback) {
          nextTick(callback.bind(this, err));
          return;
        } else throw err;
      }
      if (salt.length !== BCRYPT_SALT_LEN) {
        err = Error(
          "Illegal salt length: " + salt.length + " != " + BCRYPT_SALT_LEN,
        );
        if (callback) {
          nextTick(callback.bind(this, err));
          return;
        } else throw err;
      }
      rounds = (1 << rounds) >>> 0;
      var P,
        S,
        i = 0,
        j;

      //Use typed arrays when available - huge speedup!
      if (typeof Int32Array === "function") {
        P = new Int32Array(P_ORIG);
        S = new Int32Array(S_ORIG);
      } else {
        P = P_ORIG.slice();
        S = S_ORIG.slice();
      }
      _ekskey(salt, b, P, S);

      /**
       * Calcualtes the next round.
       * @returns {Array.<number>|undefined} Resulting array if callback has been omitted, otherwise `undefined`
       * @inner
       */
      function next() {
        if (progressCallback) progressCallback(i / rounds);
        if (i < rounds) {
          var start = Date.now();
          for (; i < rounds; ) {
            i = i + 1;
            _key(b, P, S);
            _key(salt, P, S);
            if (Date.now() - start > MAX_EXECUTION_TIME) break;
          }
        } else {
          for (i = 0; i < 64; i++)
            for (j = 0; j < clen >> 1; j++) _encipher(cdata, j << 1, P, S);
          var ret = [];
          for (i = 0; i < clen; i++)
            ret.push(((cdata[i] >> 24) & 0xff) >>> 0),
              ret.push(((cdata[i] >> 16) & 0xff) >>> 0),
              ret.push(((cdata[i] >> 8) & 0xff) >>> 0),
              ret.push((cdata[i] & 0xff) >>> 0);
          if (callback) {
            callback(null, ret);
            return;
          } else return ret;
        }
        if (callback) nextTick(next);
      }

      // Async
      if (typeof callback !== "undefined") {
        next();

        // Sync
      } else {
        var res;
        while (true)
          if (typeof (res = next()) !== "undefined") return res || [];
      }
    }

    /**
     * Internally hashes a password.
     * @param {string} password Password to hash
     * @param {?string} salt Salt to use, actually never null
     * @param {function(Error, string=)=} callback Callback receiving the error, if any, and the resulting hash. If omitted,
     *  hashing is performed synchronously.
     *  @param {function(number)=} progressCallback Callback called with the current progress
     * @returns {string|undefined} Resulting hash if callback has been omitted, otherwise `undefined`
     * @inner
     */
    function _hash(password, salt, callback, progressCallback) {
      var err;
      if (typeof password !== "string" || typeof salt !== "string") {
        err = Error("Invalid string / salt: Not a string");
        if (callback) {
          nextTick(callback.bind(this, err));
          return;
        } else throw err;
      }

      // Validate the salt
      var minor, offset;
      if (salt.charAt(0) !== "$" || salt.charAt(1) !== "2") {
        err = Error("Invalid salt version: " + salt.substring(0, 2));
        if (callback) {
          nextTick(callback.bind(this, err));
          return;
        } else throw err;
      }
      if (salt.charAt(2) === "$")
        (minor = String.fromCharCode(0)), (offset = 3);
      else {
        minor = salt.charAt(2);
        if (
          (minor !== "a" && minor !== "b" && minor !== "y") ||
          salt.charAt(3) !== "$"
        ) {
          err = Error("Invalid salt revision: " + salt.substring(2, 4));
          if (callback) {
            nextTick(callback.bind(this, err));
            return;
          } else throw err;
        }
        offset = 4;
      }

      // Extract number of rounds
      if (salt.charAt(offset + 2) > "$") {
        err = Error("Missing salt rounds");
        if (callback) {
          nextTick(callback.bind(this, err));
          return;
        } else throw err;
      }
      var r1 = parseInt(salt.substring(offset, offset + 1), 10) * 10,
        r2 = parseInt(salt.substring(offset + 1, offset + 2), 10),
        rounds = r1 + r2,
        real_salt = salt.substring(offset + 3, offset + 25);
      password += minor >= "a" ? "\x00" : "";
      var passwordb = utf8Array(password),
        saltb = base64_decode(real_salt, BCRYPT_SALT_LEN);

      /**
       * Finishes hashing.
       * @param {Array.<number>} bytes Byte array
       * @returns {string}
       * @inner
       */
      function finish(bytes) {
        var res = [];
        res.push("$2");
        if (minor >= "a") res.push(minor);
        res.push("$");
        if (rounds < 10) res.push("0");
        res.push(rounds.toString());
        res.push("$");
        res.push(base64_encode(saltb, saltb.length));
        res.push(base64_encode(bytes, C_ORIG.length * 4 - 1));
        return res.join("");
      }

      // Sync
      if (typeof callback == "undefined")
        return finish(_crypt(passwordb, saltb, rounds));
      // Async
      else {
        _crypt(
          passwordb,
          saltb,
          rounds,
          function (err, bytes) {
            if (err) callback(err, null);
            else callback(null, finish(bytes));
          },
          progressCallback,
        );
      }
    }

    /**
     * Encodes a byte array to base64 with up to len bytes of input, using the custom bcrypt alphabet.
     * @function
     * @param {!Array.<number>} bytes Byte array
     * @param {number} length Maximum input length
     * @returns {string}
     */
    function encodeBase64(bytes, length) {
      return base64_encode(bytes, length);
    }

    /**
     * Decodes a base64 encoded string to up to len bytes of output, using the custom bcrypt alphabet.
     * @function
     * @param {string} string String to decode
     * @param {number} length Maximum output length
     * @returns {!Array.<number>}
     */
    function decodeBase64(string, length) {
      return base64_decode(string, length);
    }
    var _default = (_exports.default = {
      setRandomFallback,
      genSaltSync,
      genSalt,
      hashSync,
      hash,
      compareSync,
      compare,
      getRounds,
      getSalt,
      truncates,
      encodeBase64,
      decodeBase64,
    });
  },
);

const schema = {"registers":[{"tab":"OPD","title":"Outpatient department","description":"Consultations, examinations and treatment","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Type of Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/ Village","type":"text"},{"id":"c11","label":"Houshold Number/ Union","type":"text"}]},{"title":"Assessment","fields":[{"id":"c12","label":"Camp/Upazila","type":"text"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"BP","sheetLabel":"BP"},{"id":"muac","label":"MUAC (mm)","type":"number","min":0},{"id":"c16","label":"Respiratory Rate","type":"number","min":0},{"id":"c17","label":"Pulse Rate","type":"number","min":0},{"id":"c18","label":"Temp","type":"number","min":0},{"id":"c19","label":"Under-5 Weight(kg)","type":"number","min":0},{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"}]},{"title":"Diagnosis and care","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text"},{"id":"c24","label":"Secondary Diagnosis","type":"text"},{"id":"c25","label":"Disease-01","type":"select","options":"disease"},{"id":"c26","label":"Disease-02","type":"select","options":"disease"},{"id":"c27","label":"Disease-03","type":"select","options":"disease"},{"id":"c28","label":"Disease-04","type":"select","options":"disease"},{"id":"cvdChoice","label":"CVD Risk Percentage (Non Lab Based)","type":"select","options":"cvdChoice"},{"id":"c29","label":"CVD Risk Percentage (Non Lab Based)","type":"number","min":0,"max":100,"displayLabel":"CVD risk (%)","when":"cvdChoice"},{"id":"c30","label":"Medication","type":"textarea"},{"id":"c31","label":"Follow up outcome/Date","type":"textarea","when":"c8","whenValue":"FC"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"}]}],"ageField":"c4"},{"tab":"NCD","title":"Noncommunicable diseases","description":"Assessments, counselling and follow-up","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Type of Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/Village","type":"text"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"c12","label":"Camp/ Upazila","type":"text"}]},{"title":"Assessment","fields":[{"id":"c13","label":"Person with Disability","type":"select","options":"yesno"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability"},{"id":"c15","label":"BP","type":"text"},{"id":"c16","label":"RR","type":"number","min":0},{"id":"c17","label":"PR","type":"number","min":0},{"id":"c18","label":"Temp","type":"number","min":0},{"id":"c19","label":"Patient Complaint","type":"textarea"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c20","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c21","label":"Lab Investigation/ Examination findings","type":"textarea"}]},{"title":"Diagnosis and risk","fields":[{"id":"c22","label":"Primary Diagnosis","type":"text"},{"id":"c23","label":"Disease-01","type":"select","options":"ncd"},{"id":"c24","label":"Disease-02","type":"select","options":"ncd"},{"id":"c25","label":"Disease-03","type":"select","options":"ncd"},{"id":"c26","label":"Disease-04","type":"select","options":"ncd"},{"id":"c27","label":"CVD Risk Percentage          (Lab Based)","type":"number","min":0,"max":100},{"id":"cvdChoice","label":"CVD Risk Percentage (Non Lab Based)","type":"select","options":"cvdChoice"},{"id":"c28","label":"CVD Risk Percentage          (Non Lab Based)","type":"number","min":0,"max":100,"displayLabel":"CVD risk (%)","when":"cvdChoice"}]},{"title":"Follow-up and treatment","fields":[{"id":"c29","label":"Lifestyle counselling provided","type":"select","options":"binary"},{"id":"c30","label":"Follow-up RBS (mmol/L)","type":"number","min":0},{"id":"c31","label":"Stopped tobacco","type":"select","options":"binary"},{"id":"c32","label":"Medication taken yesterday","type":"select","options":"binary"},{"id":"c33","label":"Change in medication","type":"select","options":"binary"},{"id":"c34","label":"Uninterrupted NCD treatment","type":"select","options":"binary"},{"id":"c35","label":"Medication","type":"textarea"},{"id":"c36","label":"Follow-up outcome / date","type":"textarea","when":"c8","whenValue":"FC"},{"id":"c37","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c38","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c39","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c40","label":"Remarks","type":"textarea"}]},{"title":"Lifestyle and measurements","fields":[{"id":"c41","label":"Current use of Tobacco","type":"select","options":"tobacco"},{"id":"c42","label":"Current Use of Added Salt","type":"select","options":"binary"},{"id":"c43","label":"Weight (kg)","type":"number","min":0},{"id":"c44","label":"Height (cm)","type":"number","min":0},{"id":"c45","label":"BMI (kg/m²)","type":"calculated","min":0},{"id":"c46","label":"Assessment RBS (mmol/L)","type":"number","min":0},{"id":"c47","label":"Serum creatinine (mg/dL)","type":"number","min":0}]}],"ageField":"c4"},{"tab":"Referred In","title":"Referred in","description":"Incoming referrals and services received","groups":[{"title":"Referral and identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Client ID / referral form number","type":"text"},{"id":"c3","label":"Date","type":"date","required":true,"past":true},{"id":"c4","label":"Time","type":"time"},{"id":"c5","label":"Name Of Patient","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c6","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c7","label":"Sex","type":"select","options":"sex","required":true},{"id":"c8","label":"Contact (Number)","type":"text"},{"id":"c9","label":"Sub-block/ Village","type":"text"},{"id":"c10","label":"Houshold Number/ Union","type":"text"},{"id":"c11","label":"Camp/Upazila","type":"text"}]},{"title":"Receiving details","fields":[{"id":"c12","label":"Diagnosis at Initiating Facility","type":"text"},{"id":"c13","label":"Summary of Service Received at Initiating Facility","type":"textarea"},{"id":"c14","label":"Referred From","type":"text","required":true}]}],"ageField":"c6"},{"tab":"Referred Out","title":"Referred out","description":"Outgoing referrals and follow-up outcomes","groups":[{"title":"Referral and identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Number on Referral Form","type":"text"},{"id":"c3","label":"OPD Register Serial","type":"text"},{"id":"c4","label":"Date","type":"date","required":true,"past":true},{"id":"c5","label":"Time","type":"time"},{"id":"c6","label":"Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c7","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c8","label":"Sex","type":"select","options":"sex","required":true},{"id":"c9","label":"Sub-block/ Village","type":"text"},{"id":"c10","label":"Houshold Number/ Union","type":"text"},{"id":"c11","label":"Camp/ Upazila","type":"text"}]},{"title":"Transfer and follow-up","fields":[{"id":"c12","label":"Patient Complaint","type":"textarea"},{"id":"c13","label":"Name of Attendents & Contact Number","type":"text"},{"id":"c14","label":"Reason Of Refer","type":"select","required":true,"options":"referral"},{"id":"c15","label":"Refer Hospital","type":"text","required":true},{"id":"c16","label":"F/U Outcome","type":"textarea"},{"id":"c17","label":"Remarks","type":"textarea"}]}],"ageField":"c7"},{"tab":"PWD","title":"Persons with disabilities","description":"Disability register and consultations","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN","type":"text"},{"id":"c7","label":"Progress ID/ NID","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/ Village","type":"text"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"c12","label":"Camp/Upazila","type":"text"}]},{"title":"Consultation details","fields":[{"id":"c13","label":"Chief Complains","type":"textarea","displayLabel":"Patient Complaint"},{"id":"c14","label":"Types of Disability","type":"select","options":"disability","required":true},{"id":"c15","label":"Remarks","type":"textarea"},{"id":"c16","label":"Clinician On Day","type":"select","options":"clinician","searchable":true}]}],"ageField":"c4"},{"tab":"Circumcision","title":"Circumcision","description":"Procedure register and follow-up","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"AGE","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"MOHA / Progress ID / NID","type":"text"},{"id":"c8","label":"Address","type":"textarea"},{"id":"c9","label":"Person with Disability","type":"select","options":"yesno"}]},{"title":"Assessment and treatment","fields":[{"id":"c10","label":"RR","type":"number","min":0},{"id":"c11","label":"PR","type":"number","min":0},{"id":"c12","label":"Temp","type":"number","min":0},{"id":"c13","label":"Patient Complaint","type":"textarea"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c14","label":"Past/Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c15","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c16","label":"Diagnosis","type":"text"},{"id":"c17","label":"Medication","type":"textarea"}]},{"title":"Referral and follow-up","fields":[{"id":"c18","label":"Referral Reason","type":"text"},{"id":"c19","label":"Referred From","type":"text"},{"id":"c20","label":"Referred To","type":"text"},{"id":"c21","label":"Follow up outcome","type":"textarea"},{"id":"c22","label":"Clinical site","type":"text","fixed":"MCH"},{"id":"c23","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c24","label":"Registrar","type":"select","options":"registrar","searchable":true}]}],"ageField":"c4"},{"tab":"Hep-C","title":"Hepatitis C","description":"Treatment and follow-up milestones","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"1st Visit Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age (years)","type":"age","min":0,"max":125,"required":true,"displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"MOHA / Progress ID / NID","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Community","type":"select","options":"community"},{"id":"c10","label":"Address","type":"textarea"},{"id":"c11","label":"Camp No","type":"text"},{"id":"c12","label":"Person with Disability","type":"select","options":"yesno"}]},{"title":"Assessment and treatment","fields":[{"id":"c13","label":"BP","type":"text"},{"id":"c14","label":"RR","type":"number","min":0},{"id":"c15","label":"PR","type":"number","min":0},{"id":"c16","label":"Temp","type":"number","min":0},{"id":"c17","label":"Patient Complaint","type":"textarea"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c18","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c19","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c20","label":"CVD Risk % (>40 Years old)","type":"number","min":0,"max":100},{"id":"c21","label":"Primary Diagnosis","type":"text"},{"id":"c22","label":"Secondary Diagnosis","type":"text"},{"id":"c23","label":"Medication","type":"textarea"},{"id":"c24","label":"Regimen Weeks","type":"number","min":0}]},{"title":"Follow-up visits","fields":[{"id":"c25","label":"1st Follow-Up Visit","type":"date"},{"id":"c26","label":"2nd Follow-Up Visit","type":"date"},{"id":"c27","label":"3rd Follow-Up Visit","type":"date"},{"id":"c28","label":"12 Weeks Completed Dose Receive Date","type":"date"},{"id":"c29","label":"4th Follow-Up Visit","type":"date"},{"id":"c30","label":"5th Follow-Up Visit","type":"date"},{"id":"c31","label":"6th Follow-Up Visit","type":"date"},{"id":"c32","label":"24 Weeks Completed Dose Receive Date","type":"date"},{"id":"c33","label":"Post-assessment sample collection","type":"date","displayLabel":"Post-Assessment Sample Collection Date"},{"id":"c34","label":"Post-assessment report on EWARS","type":"select","displayLabel":"Post-Assessment Report on EWRS","options":"ewars"}]},{"title":"Treatment outcome","fields":[{"id":"c35","label":"Treatment Status","type":"select","options":"treatment"},{"id":"c36","label":"Clinical site","type":"text","fixed":"MCH"},{"id":"c37","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c38","label":"Remarks","type":"textarea"}]}],"ageField":"c4"}],"options":{"sex":[{"value":"Boy","label":"Boy"},{"value":"Girl","label":"Girl"},{"value":"Male","label":"Male"},{"value":"Female","label":"Female"},{"value":"GDP","label":"GDP"}],"disability":[{"value":"Vision","label":"Vision"},{"value":"Hearing","label":"Hearing"},{"value":"Mobility / Walking","label":"Mobility / Walking"},{"value":"Cognition / Remembering","label":"Cognition / Remembering"},{"value":"Self-care","label":"Self-care"},{"value":"Communication","label":"Communication"},{"value":"Not applicable","label":"Not applicable"}],"disease":[{"value":"URTI","label":"URTI"},{"value":"Pneumonia","label":"Pneumonia"},{"value":"LRTI","label":"LRTI"},{"value":"Skin diseases","label":"Skin diseases"},{"value":"Acute watery diarrhoea","label":"Acute watery diarrhoea"},{"value":"Gastroenteric problems/PUD","label":"Gastroenteric problems/PUD"},{"value":"Musculoskeletal problem","label":"Musculoskeletal problem"},{"value":"Generalised weakness","label":"Generalised weakness"},{"value":"Urinary tract infection","label":"Urinary tract infection"},{"value":"Others","label":"Others"},{"value":"Measles / rubella","label":"Measles / rubella"},{"value":"Hepatobiliary Diseases","label":"Hepatobiliary Diseases"},{"value":"Eye infection","label":"Eye infection"},{"value":"Eye problem- Acute Eye Injury","label":"Eye problem- Acute Eye Injury"},{"value":"Eye problem Other","label":"Eye problem Other"},{"value":"Ear infection","label":"Ear infection"},{"value":"Intestinal parasitosis","label":"Intestinal parasitosis"},{"value":"Gynaecological disease","label":"Gynaecological disease"},{"value":"Physical assault (Non-GBV)","label":"Physical assault (Non-GBV)"},{"value":"Chicken Pox","label":"Chicken Pox"},{"value":"Dengue (Suspected)","label":"Dengue (Suspected)"},{"value":"Dengue (Confirmed)","label":"Dengue (Confirmed)"},{"value":"Acute bloody diarrhoea","label":"Acute bloody diarrhoea"},{"value":"Mumps","label":"Mumps"},{"value":"Abscess","label":"Abscess"},{"value":"Arthritis","label":"Arthritis"},{"value":"Acute Conditions","label":"Acute Conditions"},{"value":"Dental related complaint","label":"Dental related complaint"},{"value":"Diarrhoea: other","label":"Diarrhoea: other"},{"value":"Acute flaccid paralysis","label":"Acute flaccid paralysis"},{"value":"Meningitis","label":"Meningitis"},{"value":"Acute jaundice syndrome","label":"Acute jaundice syndrome"},{"value":"Hemorrhagic fever","label":"Hemorrhagic fever"},{"value":"Neonatal tetanus","label":"Neonatal tetanus"},{"value":"Tetanus (Adult)","label":"Tetanus (Adult)"},{"value":"Malaria (Suspected)","label":"Malaria (Suspected)"},{"value":"Malaria (Confirmed)","label":"Malaria (Confirmed)"},{"value":"Unexplained fever>38.5oC (101oF)","label":"Unexplained fever>38.5oC (101oF)"},{"value":"SAM with complications","label":"SAM with complications"},{"value":"SAM without complications","label":"SAM without complications"},{"value":"Injuries / Wounds","label":"Injuries / Wounds"},{"value":"Accidents (Including Road accidents)","label":"Accidents (Including Road accidents)"},{"value":"Acute encephalitis syndrome","label":"Acute encephalitis syndrome"},{"value":"AIDS (suspected or confirmed)","label":"AIDS (suspected or confirmed)"},{"value":"Allergic reaction","label":"Allergic reaction"},{"value":"Anaemia","label":"Anaemia"},{"value":"Bites (Dogs)","label":"Bites (Dogs)"},{"value":"Bites (Snake)","label":"Bites (Snake)"},{"value":"Bites (Others)","label":"Bites (Others)"},{"value":"Burns","label":"Burns"},{"value":"Cancer","label":"Cancer"},{"value":"Cardiovascular Disease","label":"Cardiovascular Disease"},{"value":"Cerebrovascular Diseases","label":"Cerebrovascular Diseases"},{"value":"Epilepsy","label":"Epilepsy"},{"value":"Headache/ unspecific Symptom","label":"Headache/ unspecific Symptom"},{"value":"MAM with Complication","label":"MAM with Complication"},{"value":"MAM without complications","label":"MAM without complications"},{"value":"Pertussis","label":"Pertussis"},{"value":"Renal Diseases","label":"Renal Diseases"},{"value":"STI","label":"STI"},{"value":"Suspected COVID-19","label":"Suspected COVID-19"},{"value":"Thyroid Diseases","label":"Thyroid Diseases"},{"value":"Tuberculosis (Known case)","label":"Tuberculosis (Known case)"},{"value":"Tuberculosis (Suspected)","label":"Tuberculosis (Suspected)"},{"value":"Typhoid fever (suspected)","label":"Typhoid fever (suspected)"},{"value":"Wound Infection (Post Operative)","label":"Wound Infection (Post Operative)"},{"value":"Cholera","label":"Cholera"},{"value":"Chronic Condition","label":"Chronic Condition"},{"value":"Congenital Diseases","label":"Congenital Diseases"},{"value":"Diphtheria","label":"Diphtheria"},{"value":"Alcohol or other substance use disorder","label":"Alcohol or other substance use disorder"},{"value":"Dementia or delirium","label":"Dementia or delirium"},{"value":"Epilepsy or seizure","label":"Epilepsy or seizure"},{"value":"Developmental disorder or intellectual disability","label":"Developmental disorder or intellectual disability"},{"value":"Medically unexplained somatic complaint","label":"Medically unexplained somatic complaint"},{"value":"Moderate to severe emotional disorder","label":"Moderate to severe emotional disorder"},{"value":"Psychosis (including bipolar disorder)","label":"Psychosis (including bipolar disorder)"},{"value":"Self-harm or suicidal thoughts/Suicide","label":"Self-harm or suicidal thoughts/Suicide"},{"value":"Other psychological complaint","label":"Other psychological complaint"},{"value":"Not Applicable","label":"Not Applicable"}],"ncd":[{"value":"COPD","label":"COPD"},{"value":"Asthma","label":"Asthma"},{"value":"Diabetes (DM)","label":"Diabetes (DM)"},{"value":"Hypertension (HTN)","label":"Hypertension (HTN)"},{"value":"Cardiovascular Disease","label":"Cardiovascular Disease"},{"value":"Not Applicable","label":"Not Applicable"}],"yesno":[{"value":"Yes","label":"Yes"},{"value":"No","label":"No"}],"binary":[{"value":"Yes","label":"Yes"},{"value":"No","label":"No"},{"value":"NM","label":"NM"}],"tobacco":[{"value":"Yes","label":"Yes"},{"value":"No","label":"No"}],"referral":[{"value":"Diagnostic Testing","label":"Diagnostic Testing"},{"value":"Surgical Service","label":"Surgical Service"},{"value":"Medical Service","label":"Medical Service"},{"value":"N/A","label":"N/A"}],"status":[{"value":"Red","label":"Red · High priority"},{"value":"Yellow","label":"Yellow · Medium priority"},{"value":"Green","label":"Green · Low priority"}],"consultation":[{"value":"NC","label":"New consultation (NC)"},{"value":"FC","label":"Follow-up consultation (FC)"}],"community":[{"value":"RC","label":"Rohingya community (RC)"},{"value":"HC","label":"Host community (HC)"}],"clinician":[{"value":"Dr. Sadia Afsana Tahin","label":"Dr. Sadia Afsana Tahin"},{"value":"Dr. Mamunur Rashid","label":"Dr. Mamunur Rashid"},{"value":"Dr. Rashedul Islam","label":"Dr. Rashedul Islam"},{"value":"Dr. Sadman Sifat","label":"Dr. Sadman Sifat"},{"value":"Dr. Rozi Nahar","label":"Dr. Rozi Nahar"},{"value":"Dr. Sonalika Mahmud","label":"Dr. Sonalika Mahmud"},{"value":"Dr. Mumtahina Mumu","label":"Dr. Mumtahina Mumu"},{"value":"Dr. Sagar Sharma","label":"Dr. Sagar Sharma"},{"value":"Dr. Mahbuba Akter","label":"Dr. Mahbuba Akter"},{"value":"MA Fazlul Hoque","label":"MA Fazlul Hoque"},{"value":"MA Noor Nobi","label":"MA Noor Nobi"},{"value":"MA Riyanka Sarker","label":"MA Riyanka Sarker"},{"value":"MA Salma Akter","label":"MA Salma Akter"},{"value":"MA Shohel Rana","label":"MA Shohel Rana"},{"value":"Nurse Jayson Baskey","label":"Nurse Jayson Baskey"},{"value":"Dr. Russel Uddin","label":"Dr. Russel Uddin"},{"value":"Nur. Tory Khatun","label":"Nur. Tory Khatun"},{"value":"Nur. Tona Chakma","label":"Nur. Tona Chakma"},{"value":"OT Inc. Md Akramuzzaman","label":"OT Inc. Md Akramuzzaman"},{"value":"Nur. Noel Mandol","label":"Nur. Noel Mandol"},{"value":"MA Abu Saleh","label":"MA Abu Saleh"},{"value":"MA Nasir Uddin","label":"MA Nasir Uddin"},{"value":"Nurse Tamil Hossain","label":"Nurse Tamil Hossain"},{"value":"Dr. Bipasha Chambugong","label":"Dr. Bipasha Chambugong"},{"value":"Dr. Md Rabiul Hasan Khandaker","label":"Dr. Md Rabiul Hasan Khandaker"},{"value":"Dr. Laila Alam","label":"Dr. Laila Alam"},{"value":"Dr. Rehena Sultana Keya","label":"Dr. Rehena Sultana Keya"},{"value":"Dr. Namira Rahman","label":"Dr. Namira Rahman"},{"value":"MA Naeem Ahmed","label":"MA Naeem Ahmed"},{"value":"Dr. Fatema Binte Maksud","label":"Dr. Fatema Binte Maksud"},{"value":"Dr. Fatema Rahman","label":"Dr. Fatema Rahman"},{"value":"Dr. Tahmina Akter","label":"Dr. Tahmina Akter"},{"value":"Dr. Sumaiya Zinnat Prova","label":"Dr. Sumaiya Zinnat Prova"},{"value":"Dr. Mehedi Hasan","label":"Dr. Mehedi Hasan"},{"value":"Dr. Nafiul Alam","label":"Dr. Nafiul Alam"},{"value":"Dr. Shohag","label":"Dr. Shohag"},{"value":"Dr. Abu Mahmud Rayhan","label":"Dr. Abu Mahmud Rayhan"},{"value":"Dr. Ohidul Islam","label":"Dr. Ohidul Islam"},{"value":"Dr. Raihan Zannat","label":"Dr. Raihan Zannat"},{"value":"Dr. Priunka Dutta","label":"Dr. Priunka Dutta"},{"value":"Dr. Debasree Das","label":"Dr. Debasree Das"},{"value":"Dr. Md Tajwar Rahman Khan","label":"Dr. Md Tajwar Rahman Khan"},{"value":"MA Joyonto Biswas","label":"MA Joyonto Biswas"}],"registrar":[{"value":"Biswajit Chandra Paul","label":"Biswajit Chandra Paul"},{"value":"Harun Rashid","label":"Harun Rashid"},{"value":"Hridoy Karmakar","label":"Hridoy Karmakar"},{"value":"Omme Sufina","label":"Omme Sufina"},{"value":"Raihan Riaz","label":"Raihan Riaz"},{"value":"Saiful Islam","label":"Saiful Islam"},{"value":"Shah Imran Nayem","label":"Shah Imran Nayem"},{"value":"Tonmoy Dey","label":"Tonmoy Dey"},{"value":"Var Mawi Kim","label":"Var Mawi Kim"},{"value":"Younus Arfat","label":"Younus Arfat"},{"value":"Zamal Uddin Babul","label":"Zamal Uddin Babul"}],"cvdChoice":[{"value":"Yes","label":"Yes"},{"value":"Not Applicable","label":"Not Applicable"}],"ewars":[{"value":"Reported","label":"Reported"},{"value":"Not Reported Yet","label":"Not Reported Yet"}],"treatment":[{"value":"Ongoing","label":"Ongoing"},{"value":"Completed","label":"Completed"}]}};

function fieldsFor(register) {
  return register.groups.flatMap(group => group.fields);
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function ageFromBirth(dob, today, unit) {
  const [year, month, day] = today.split('-').map(Number);
  const [birthYear, birthMonth, birthDay] = dob.split('-').map(Number);
  const months = (year - birthYear) * 12 + month - birthMonth;
  const age = unit === 'years' ? Math.floor(months / 12) : months;
  const matchingMonth = unit === 'months' || month === birthMonth;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return String(age - (matchingMonth && day < Math.min(birthDay, daysInMonth) ? 1 : 0));
}

function birthFromAge(age, today, unit) {
  const [year, month, day] = today.split('-').map(Number);
  const target = new Date(Date.UTC(year, month - 1 - Number(age) * (unit === 'years' ? 12 : 1), 1));
  const monthEnd = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, monthEnd));
  return target.toISOString().slice(0, 10);
}

function patientIdValid(value) {
  return typeof value === 'string' && /^PHD-[A-F0-9]{32}$/.test(value);
}

function sexOptions(age, unit) {
  if (age === '' || age == null || !/^\d+(?:\.0+)?$/.test(String(age)) ||
      !['years', 'months'].includes(unit)) return [];
  const adult = Number(age) >= (unit === 'years' ? 19 : 228);
  return schema.options.sex.filter(option => (adult ? ['Male', 'Female', 'GDP'] : ['Boy', 'Girl', 'GDP']).includes(option.value));
}

function conditionalValue(field) {
  return field.whenValue || 'Yes';
}

function checkRecord(register, input, today) {
  const values = {};
  const errors = {};
  const warnings = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { values, errors: { record: 'Enter a valid record.' }, warnings };
  }
  const unit = input[register.ageField + 'unit'];
  const suppliedDob = input.dobMode === 'age' ? '' : input.dob;
  const validDob = validDate(suppliedDob) && suppliedDob <= today;
  if (validDob && ['years', 'months'].includes(unit)) {
    input = { ...input, [register.ageField]: ageFromBirth(suppliedDob, today, unit) };
  } else if (input.dobMode === 'age') {
    input = { ...input, dob: '' };
  }
  for (const field of fieldsFor(register)) {
    if (['calculated', 'serial'].includes(field.type)) continue;
    if (field.when && input[field.when] !== conditionalValue(field)) continue;
    const raw = field.fixed ?? input[field.id] ?? '';
    if (typeof raw !== 'string') {
      errors[field.id] = 'Enter a valid value.';
      continue;
    }
    const value = raw.trim();
    values[field.id] = value;
    if (!value) {
      if (field.required || (field.when && !field.whenValue)) errors[field.id] = 'This field is required.';
      continue;
    }
    if (value.length > (field.type === 'textarea' ? 2000 : 250)) {
      errors[field.id] = 'This entry is too long.';
    } else if (field.type === 'patientId') {
      values[field.id] = value.toUpperCase();
      if (!patientIdValid(values[field.id])) errors[field.id] = 'Enter a valid Dataverse Patient ID.';
    } else if (field.type === 'select' && !schema.options[field.options].some(option => option.value === value)) {
      errors[field.id] = 'Choose an option from the list.';
    } else if (field.type === 'number' || field.type === 'age') {
      const number = Number(value);
      const max = field.type === 'age' && unit === 'months' ? 125 * 12 : field.max;
      if (!/^\d+(\.\d+)?$/.test(value) || (field.type === 'age' && !Number.isInteger(number)) || !Number.isFinite(number) || number < field.min || number > (max ?? 1000000)) {
        errors[field.id] = max === undefined ? 'Enter a valid non-negative number.' : 'Enter a number between ' + field.min + ' and ' + max + '.';
      } else if (field.type === 'age' && !['years', 'months'].includes(unit)) {
        errors[field.id] = 'Select years or months.';
      } else {
        values[field.id] = field.type === 'age' ? number + ' ' + unit : number;
      }
    } else if (field.type === 'date') {
      if (!validDate(value)) {
        errors[field.id] = 'Enter a valid date.';
      } else if (field.past && value > today) {
        errors[field.id] = 'This date cannot be in the future.';
      }
    } else if (field.type === 'time' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
      errors[field.id] = 'Enter a valid time.';
    }
  }
  const age = String(input[register.ageField] ?? '').trim();
  const sexField = fieldsFor(register).find(field => field.options === 'sex');
  if (sexField && values[sexField.id] && !errors[register.ageField] &&
      !sexOptions(age, unit).some(option => option.value === values[sexField.id])) {
    errors[sexField.id] = 'Choose a sex option that matches the patient’s age.';
  }
  if (!validDob && values[register.ageField] && !errors[register.ageField] && !errors.dob) {
    values.dob = birthFromAge(age, today, unit);
    values.dobSource = 'Estimated from age';
  } else if (validDob) {
    values.dobSource = 'Reported';
  }
  const consultation = fieldsFor(register).find(field => field.options === 'consultation');
  if (consultation && values[consultation.id] === 'FC' && !values.patientId) {
    errors.patientId = 'Enter the Patient ID from an earlier visit for this follow-up.';
  }
  if (['OPD', 'NCD'].includes(register.tab)) {
    if (values.c13 === 'Yes' && (!values.c14 || values.c14 === 'Not applicable')) {
      errors.c14 = 'Choose the applicable disability type.';
    }
    if (values.c13 === 'No' && values.c14 && values.c14 !== 'Not applicable') {
      errors.c14 = 'Use Not applicable when disability is marked No.';
    }
    const firstDisease = register.tab === 'OPD' ? 25 : 23;
    const codes = Array.from({length: 4}, (_, index) => values['c' + (firstDisease + index)])
      .filter(code => code && code !== 'Not Applicable');
    if (new Set(codes).size < codes.length) warnings.push('One or more disease codes repeat.');
    if (register.tab === 'OPD' && values.c4 && !errors.c4) {
      const months = Number(input.c4) * (input.c4unit === 'years' ? 12 : 1);
      if (months < 60 && !values.c19) warnings.push('Review the weight entry for this under-five patient.');
    }
  }
  if (register.tab === 'NCD' && values.c43 > 0 && values.c44 > 0) {
    values.c45 = Math.round(values.c43 / (values.c44 / 100) ** 2 * 10) / 10;
  }
  if (register.tab === 'Hep-C') {
    let previous = values.c2;
    for (let index = 25; index <= 32; index++) {
      const id = 'c' + index;
      if (!values[id] || errors[id]) continue;
      if (previous && values[id] < previous) errors[id] = 'Use a date on or after the previous recorded milestone.';
      previous = values[id];
    }
  }
  return { values, errors, warnings };
}

const sessionSeconds = 1800;
const dummyPasswordHash = '$2b$12$OAKriZ9YLSAxA1Nl/OjNgu2tHIquql9v5CaSAJz/vUMTbHvtbXACy';

function propertyJson_(name) {
  const content = PropertiesService.getScriptProperties().getProperty(name);
  return content ? JSON.parse(content) : null;
}

function account_(userId) {
  const account = propertyJson_('USER.' + userId);
  return account?.enabled === true &&
    typeof account.role === 'string' && /^[a-z][a-z0-9_-]{0,39}$/.test(account.role) &&
    typeof account.hash === 'string' && /^\$2b\$12\$[./A-Za-z0-9]{53}$/.test(account.hash)
    ? account : null;
}

function rolePermissions_(name) {
  const role = propertyJson_('ROLE.' + name);
  if (!role && ['assistant-officer-mis', 'officer-mis', 'program-team'].includes(name)) {
    const entry = name === 'assistant-officer-mis';
    return Object.fromEntries(schema.registers.map(register => [
      register.tab, { read: entry ? 'none' : 'all', write: entry }
    ]));
  }
  if (!role || typeof role.registers !== 'object' || !role.registers) return Object.create(null);
  const permissions = Object.create(null);
  for (const register of schema.registers) {
    const rule = role.registers[register.tab];
    if (rule && ['own', 'all', 'none'].includes(rule.read) && typeof rule.write === 'boolean') {
      permissions[register.tab] = { read: rule.read, write: rule.write };
    }
  }
  return permissions;
}

function digest_(value) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value));
}

function throttleLogin_(userId) {
  const cache = CacheService.getScriptCache();
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const now = Date.now();
    const budgets = [
      { key: 'login:all:' + Math.floor(now / 60000), max: 60, seconds: 60 },
      { key: 'login:user:' + digest_(userId) + ':' + Math.floor(now / 900000), max: 8, seconds: 900 }
    ];
    const counts = budgets.map(budget => Number(cache.get(budget.key) || 0));
    if (budgets.some((budget, index) => counts[index] >= budget.max)) return false;
    budgets.forEach((budget, index) => cache.put(budget.key, String(counts[index] + 1), budget.seconds));
    return true;
  } finally {
    lock.releaseLock();
  }
}

function login(userId, password) {
  if (typeof userId !== 'string' || typeof password !== 'string' || password.length > 72) return null;
  userId = userId.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(userId) || !password || globalThis.bcrypt.truncates(password)) return null;
  if (!throttleLogin_(userId)) return null;
  const account = account_(userId);
  if (!globalThis.bcrypt.compareSync(password, account?.hash || dummyPasswordHash) || !account) return null;
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty('SESSION_SECRET');
  if (!secret || !/^[a-f0-9]{64}$/.test(secret) || !settings.getProperty('SPREADSHEET_ID')) {
    throw new Error('Staff access has not been configured.');
  }
  const permissions = rolePermissions_(account.role);
  if (!Object.values(permissions).some(rule => rule.write || rule.read !== 'none')) return null;
  const entropy = Utilities.getUuid() + Utilities.getUuid() + Date.now();
  const token = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(entropy, secret)).replace(/=+$/, '');
  const expires = Date.now() + sessionSeconds * 1000;
  CacheService.getScriptCache().put('session:' + digest_(token), JSON.stringify({
    userId, expires, role: account.role, version: digest_(secret + account.hash)
  }), sessionSeconds);
  return { token, userId, role: account.role, permissions, expires };
}

function operator_(token, tab, action) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error('Sign in again.');
  const cached = CacheService.getScriptCache().get('session:' + digest_(token));
  if (!cached) throw new Error('Sign in again.');
  const session = JSON.parse(cached);
  const account = account_(session.userId);
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty('SESSION_SECRET');
  if (!account || !secret || session.expires <= Date.now() || session.role !== account.role ||
      session.version !== digest_(secret + account.hash)) throw new Error('Sign in again.');
  const permissions = rolePermissions_(account.role);
  const permission = permissions[tab];
  const allowed = action === 'search' ? Object.values(permissions).some(rule => rule.read !== 'none') :
    permission && (action === 'write' ? permission.write : permission.read !== 'none');
  if (!allowed) {
    throw new Error('Access denied for this register.');
  }
  const spreadsheetId = settings.getProperty('SPREADSHEET_ID');
  if (!spreadsheetId) throw new Error('The PHD data store has not been configured.');
  return { userId: session.userId, spreadsheetId, readScope: permission?.read, permissions };
}

function logout(token) {
  if (typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token)) {
    CacheService.getScriptCache().remove('session:' + digest_(token));
  }
}

const dataverseHtml = [
  "<!doctype html>",
  "<html lang=\"en\">",
  "<head>",
  "<meta charset=\"utf-8\">",
  "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">",
  "<base target=\"_top\">",
  "<title>PHD Dataverse</title>",
  "<style>",
  ":root{color-scheme:dark;--background:#071928;--surface:#0c2637;--line:#254556;--ink:#f3fafc;--muted:#adc5cd;--mint:#80efd4;--error:#ffb5af;font-family:Inter,system-ui,sans-serif}",
  "*{box-sizing:border-box}body{margin:0;color:var(--ink);background:radial-gradient(ellipse at 79% 7%,#124959 0%,transparent 48%),var(--background);min-height:100vh}",
  "button,input,select,textarea{font:inherit}button,a,input,select,textarea{outline-offset:4px}a{color:var(--mint)}button{cursor:pointer;color:inherit}button:disabled{cursor:wait;opacity:.65}[hidden]{display:none!important}",
  ".shell{width:min(1180px,calc(100% - 64px));margin:auto}header{min-height:84px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--line)}.brand{display:flex;align-items:center;gap:13px;color:var(--ink);text-decoration:none;font-weight:730}.monogram{display:grid;place-items:center;background:#0a5374;color:#fff;border-radius:8px;width:51px;height:44px;font-size:18px;font-weight:500;letter-spacing:-.06em}.brand small{display:block;color:var(--muted);font-weight:450;font-size:11px;margin-top:3px}nav{display:flex;align-items:center;gap:20px}nav a{text-decoration:none;color:var(--muted);font-size:14px}nav a:hover{color:var(--ink)}",
  ".hero{min-height:485px;padding:72px 0 62px;display:grid;grid-template-columns:1.35fr 1fr;gap:55px;align-items:center;position:relative}.hero::before{content:'';position:absolute;inset:24px 0;z-index:-1;background-image:radial-gradient(#86e4dd55 1px,transparent 1px);background-size:23px 23px;mask-image:linear-gradient(90deg,transparent 35%,black);animation:drift 12s ease-in-out infinite alternate}@keyframes drift{to{transform:translateY(12px);opacity:.55}}",
  ".eyebrow{display:flex;align-items:center;gap:10px;color:var(--mint);font-weight:700;letter-spacing:.15em;text-transform:uppercase;font-size:11px}.eyebrow:before{content:'';background:var(--mint);width:8px;height:8px;border-radius:50%;box-shadow:0 0 13px var(--mint)}h1{font-size:clamp(46px,6vw,88px);letter-spacing:-.075em;line-height:.99;margin:20px 0 24px}h1 span{color:var(--mint)}.hero p{max-width:470px;font-size:17px;line-height:1.7}.muted,p{color:var(--muted)}",
  ".button{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 17px;border-radius:9px;border:1px solid var(--line);font-weight:700;text-decoration:none;background:#153746;color:var(--ink);transition:background .2s,transform .2s}.button:hover{transform:translateY(-2px);background:#20505e}.primary{background:var(--mint);color:#062c2a;border-color:transparent}.primary:hover{background:#a4ffe9}",
  ".login{justify-self:end;width:min(100%,385px);background:linear-gradient(145deg,#173f50dd,#0a2537ed);border:1px solid #447080;padding:28px;border-radius:24px;box-shadow:0 25px 70px #020d17a0;backdrop-filter:blur(14px);animation:appear .65s ease-out both}@keyframes appear{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}",
  ".logo{display:inline-block;padding:11px 12px 12px;background:#0b5373;color:white;border-radius:8px;font-family:Arial,sans-serif}.logo b{display:block;font-weight:400;font-size:44px;line-height:.94;letter-spacing:.02em}.logo span{display:block;font-size:9px;line-height:1.18;letter-spacing:.08em;margin-top:6px}.login h2{margin:20px 0 6px}.login p{font-size:14px;margin:0 0 18px}.login .button{width:100%}.login .secondary{margin-top:8px}",
  "h2{letter-spacing:-.035em;margin:0 0 8px;font-size:30px}.section-head{display:flex;align-items:end;justify-content:space-between;gap:20px;margin:0 0 20px}.section-head p{margin:0}.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.card{padding:19px;text-align:left;border:1px solid var(--line);border-radius:15px;background:linear-gradient(145deg,#102c3e,#0b2131);min-height:130px;transition:.22s transform,.22s border-color,.22s background}.card:hover,.card:focus-visible{transform:translateY(-4px);border-color:var(--mint);background:#153c4a}.card span{display:block}.card .code{font-size:11px;font-weight:750;color:var(--mint);letter-spacing:.07em;text-transform:uppercase;margin-bottom:12px}.card strong{display:block;font-size:16px}.card .muted{font-size:13px;margin-top:5px;line-height:1.4}",
  "footer{border-top:1px solid var(--line);margin-top:45px;padding:22px 0 34px;color:var(--muted);font-size:13px}#workspace,#guide{padding-top:32px}.workspace-head{margin-bottom:24px}.layout{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:18px;align-items:start}.panel{background:#102c3b;border:1px solid var(--line);border-radius:16px;padding:20px;margin:0 0 16px;min-width:0}.panel legend{padding:0 8px;font-weight:700;color:var(--mint)}.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px}.field{display:flex;flex-direction:column;gap:6px;min-width:0;font-size:14px}.field.wide{grid-column:1/-1}input,select,textarea{width:100%;border:1px solid #456576;border-radius:8px;background:#081e2d;color:var(--ink);min-height:42px;padding:9px}textarea{min-height:78px;resize:vertical}.age{display:flex;gap:6px}.age input{min-width:0}.age select{width:105px;flex-shrink:0}.field small,.errors{color:var(--error)}.field [aria-invalid=true]{border-color:var(--error)}.quality{position:sticky;top:16px}.quality p,.quality li{font-size:14px;line-height:1.5}.quality ul{padding-left:20px}.actions{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.notice{margin-top:12px;color:var(--mint)}.guide-data{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:18px}.guide-data details{min-width:0}.guide-data summary{cursor:pointer;color:var(--mint)}.login-fields{display:grid;gap:12px;margin:16px 0}.records-list details{margin:10px 0;padding:12px;border:1px solid var(--line);border-radius:8px}.records-list summary{cursor:pointer}.records-list dl{display:grid;grid-template-columns:minmax(100px,1fr) 2fr;gap:8px}.records-list dd{margin:0;overflow-wrap:anywhere;white-space:pre-wrap}.records-list dt{color:var(--muted)}",
  ".records-dialog{color:var(--ink);width:min(760px,calc(100% - 24px));max-height:calc(100dvh - 24px);margin:auto;overflow:auto}.records-dialog::backdrop{background:#06131bd9;backdrop-filter:blur(5px)}.records-dialog-header{display:flex;align-items:start;justify-content:space-between;gap:12px}.records-dialog-header h2{margin:0}",
  ".submission-dialog{width:min(500px,calc(100% - 24px));background:linear-gradient(145deg,#173f50ef,#0a2537f5);box-shadow:0 25px 70px #020d17a0;backdrop-filter:blur(14px)}.submission-dialog dt{color:var(--muted);margin-top:10px}.submission-dialog dd{margin:2px 0;overflow-wrap:anywhere}.submission-dialog h2{color:var(--mint)}#dob-hint{color:var(--muted)}#patient-search-form{align-items:end}",
  "@media(max-width:850px){.hero{gap:25px}.cards{grid-template-columns:repeat(2,1fr)}.layout{grid-template-columns:1fr}.quality{position:static;grid-row:1}.guide-data{grid-template-columns:repeat(2,1fr)}}",
  "@media(max-width:600px){.shell{width:calc(100% - 32px)}.hero{grid-template-columns:1fr;padding:40px 0;gap:22px}.login{justify-self:start;width:100%}.brand small{display:none}nav{gap:12px}.card{padding:12px}.guide-data,.fields{grid-template-columns:1fr}.section-head{align-items:start;flex-direction:column}.panel{padding:13px}}",
  "@media(prefers-reduced-motion:reduce){*,*::before{animation:none!important;transition:none!important;scroll-behavior:auto!important}}",
  "</style>",
  "</head>",
  "<body>",
  "<div class=\"shell\">",
  "<header><a class=\"brand\" href=\"#\" id=\"home\"><span class=\"monogram\" aria-hidden=\"true\">PHD</span><span>PHD Dataverse<small>Partners in Health and Development</small></span></a><nav aria-label=\"Main navigation\"><a href=\"#registers\" id=\"register-link\" hidden>Registers</a><a href=\"#guide\" id=\"guide-link\">Guide</a><button class=\"button\" id=\"logout\" type=\"button\" hidden>Sign out</button></nav></header>",
  "<main>",
  "<div id=\"landing\">",
  "<section class=\"hero\">",
  "<div><div class=\"eyebrow\">Health information system</div><h1>Clinical data.<br><span>Better records.</span></h1><p>Capture consultations, referrals and follow-up care in one workspace with validation as you type.</p><a class=\"button\" href=\"#registers\" id=\"explore\">Staff sign-in <span aria-hidden=\"true\">↓</span></a></div>",
  "<section class=\"login\" aria-labelledby=\"login-title\">",
  "<div class=\"logo\" role=\"img\" aria-label=\"PHD, Partners in Health and Development\"><b>PHD</b><span>Partners in<br>Health and<br>Development</span></div>",
  "<h2 id=\"login-title\" tabindex=\"-1\">Staff sign-in</h2><p id=\"login-description\">Sign in with your PHD Dataverse account.</p>",
  "<form id=\"login-form\" hidden>",
  "<div class=\"login-fields\">",
  "<label class=\"field\">User ID<input id=\"user-id\" name=\"username\" autocomplete=\"username\" required maxlength=\"64\" autocapitalize=\"none\" spellcheck=\"false\"></label>",
  "<label class=\"field\">Password<input type=\"password\" id=\"password\" name=\"password\" autocomplete=\"current-password\" required maxlength=\"72\"></label>",
  "</div>",
  "<button type=\"submit\" class=\"button primary\" id=\"login\">Sign in</button>",
  "</form>",
  "<button type=\"button\" class=\"button primary\" id=\"login-redirect\" hidden>Open staff sign-in <span aria-hidden=\"true\">↗</span></button>",
  "<div id=\"login-status\" class=\"notice\" role=\"status\"></div>",
  "</section>",
  "</section>",
  "<section id=\"registers\" hidden><div class=\"section-head\"><div><h2>Clinical registers</h2><p>Select a register to open its form.</p></div><a id=\"guide-section-link\" href=\"#guide\">View the coding guide ↗</a></div><div class=\"cards\" id=\"cards\"></div></section>",
  "</div>",
  "<section id=\"workspace\" hidden aria-labelledby=\"form-title\">",
  "<div class=\"workspace-head\"><button type=\"button\" class=\"button\" id=\"back\">← All registers</button><p id=\"mode\" class=\"eyebrow\"></p><h2 id=\"form-title\" tabindex=\"-1\"></h2><p id=\"form-description\"></p></div>",
  "<div class=\"layout\" id=\"entry-layout\"><form id=\"record-form\" novalidate><p id=\"draft-status\" class=\"muted\" role=\"status\"></p><div id=\"form-fields\"></div><div class=\"actions\"><button class=\"button primary\" id=\"save\" type=\"submit\">Submit to Server</button><button class=\"button\" id=\"clear\" type=\"button\">Clear Form</button></div><div class=\"notice\" id=\"save-status\" role=\"status\"></div></form>",
  "<aside class=\"panel quality\"><h2>Data quality</h2><p id=\"progress\"></p><p id=\"quality-status\" role=\"status\" aria-live=\"polite\"></p><ul id=\"warnings\"></ul></aside></div>",
  "<button type=\"button\" class=\"button\" id=\"open-records\" hidden>View saved records</button>",
  "<dialog class=\"panel records-dialog\" id=\"record-dialog\" aria-labelledby=\"records-title\">",
  "<div class=\"records-dialog-header\"><h2 id=\"records-title\">Saved records</h2><form method=\"dialog\"><button class=\"button\" autofocus>Close</button></form></div>",
  "<form id=\"patient-search-form\" class=\"actions\"><label class=\"field\">Find visits by Patient ID<input id=\"patient-search\" placeholder=\"PHD-…\" maxlength=\"36\" autocomplete=\"off\"></label><button class=\"button\" type=\"submit\">Search</button></form>",
  "<p id=\"records-status\" role=\"status\"></p>",
  "<div class=\"records-list\" id=\"records-list\"></div><button type=\"button\" class=\"button\" id=\"load-records\">Load records</button>",
  "</dialog>",
  "</section>",
  "<dialog class=\"panel records-dialog submission-dialog\" id=\"submission-dialog\" aria-labelledby=\"submission-title\">",
  "<h2 id=\"submission-title\">Submitted successfully</h2>",
  "<dl><dt>Patient ID</dt><dd id=\"submission-id\"></dd><dt>Register serial</dt><dd id=\"submission-serial\"></dd><dt>Receipt</dt><dd id=\"submission-receipt\"></dd></dl>",
  "<p>Select Clear Form when you’re ready to enter another record.</p>",
  "<form method=\"dialog\"><button class=\"button primary\" autofocus>Done</button></form>",
  "</dialog>",
  "<section id=\"guide\" hidden><button type=\"button\" class=\"button\" id=\"guide-back\">← Back</button><h2 tabindex=\"-1\" id=\"guide-title\" style=\"margin-top:20px\">Register coding guide</h2><p>Reference lists from the workbook Guide. Community uses RC for Rohingya and HC for Host, matching the Guide dropdown codes.</p><div class=\"guide-data\" id=\"guide-data\"></div><div class=\"panel\"><h3>Age reporting bands</h3><p>0–11 months, 12–59 months, 5–9 years, 10–14 years, 15–17 years, 18–19 years, 20–59 years, and 60 years or older.</p></div></section>",
  "</main>",
  "<footer>Partners in Health and Development · Clinical information system</footer>",
  "</div>",
  "<script>",
  "const schema = {\"registers\":[{\"tab\":\"OPD\",\"title\":\"Outpatient department\",\"description\":\"Consultations, examinations and treatment\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Sub-block/ Village\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"}]},{\"title\":\"Assessment\",\"fields\":[{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\"},{\"id\":\"c13\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Type of Disability\",\"type\":\"select\",\"options\":\"disability\"},{\"id\":\"c15\",\"label\":\"BP / MUAC (mm)\",\"type\":\"text\",\"displayLabel\":\"BP\",\"sheetLabel\":\"BP\"},{\"id\":\"muac\",\"label\":\"MUAC (mm)\",\"type\":\"number\",\"min\":0},{\"id\":\"c16\",\"label\":\"Respiratory Rate\",\"type\":\"number\",\"min\":0},{\"id\":\"c17\",\"label\":\"Pulse Rate\",\"type\":\"number\",\"min\":0},{\"id\":\"c18\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c19\",\"label\":\"Under-5 Weight(kg)\",\"type\":\"number\",\"min\":0},{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"}]},{\"title\":\"Diagnosis and care\",\"fields\":[{\"id\":\"c23\",\"label\":\"Primary Diagnosis\",\"type\":\"text\"},{\"id\":\"c24\",\"label\":\"Secondary Diagnosis\",\"type\":\"text\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\"},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\"},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\"},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\"},{\"id\":\"cvdChoice\",\"label\":\"CVD Risk Percentage (Non Lab Based)\",\"type\":\"select\",\"options\":\"cvdChoice\"},{\"id\":\"c29\",\"label\":\"CVD Risk Percentage (Non Lab Based)\",\"type\":\"number\",\"min\":0,\"max\":100,\"displayLabel\":\"CVD risk (%)\",\"when\":\"cvdChoice\"},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\"},{\"id\":\"c31\",\"label\":\"Follow up outcome/Date\",\"type\":\"textarea\",\"when\":\"c8\",\"whenValue\":\"FC\"},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}],\"ageField\":\"c4\"},{\"tab\":\"NCD\",\"title\":\"Noncommunicable diseases\",\"description\":\"Assessments, counselling and follow-up\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Sub-block/Village\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c12\",\"label\":\"Camp/ Upazila\",\"type\":\"text\"}]},{\"title\":\"Assessment\",\"fields\":[{\"id\":\"c13\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Type of Disability\",\"type\":\"select\",\"options\":\"disability\"},{\"id\":\"c15\",\"label\":\"BP\",\"type\":\"text\"},{\"id\":\"c16\",\"label\":\"RR\",\"type\":\"number\",\"min\":0},{\"id\":\"c17\",\"label\":\"PR\",\"type\":\"number\",\"min\":0},{\"id\":\"c18\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c19\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c20\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c21\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"}]},{\"title\":\"Diagnosis and risk\",\"fields\":[{\"id\":\"c22\",\"label\":\"Primary Diagnosis\",\"type\":\"text\"},{\"id\":\"c23\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"ncd\"},{\"id\":\"c24\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"ncd\"},{\"id\":\"c25\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"ncd\"},{\"id\":\"c26\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"ncd\"},{\"id\":\"c27\",\"label\":\"CVD Risk Percentage          (Lab Based)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"cvdChoice\",\"label\":\"CVD Risk Percentage (Non Lab Based)\",\"type\":\"select\",\"options\":\"cvdChoice\"},{\"id\":\"c28\",\"label\":\"CVD Risk Percentage          (Non Lab Based)\",\"type\":\"number\",\"min\":0,\"max\":100,\"displayLabel\":\"CVD risk (%)\",\"when\":\"cvdChoice\"}]},{\"title\":\"Follow-up and treatment\",\"fields\":[{\"id\":\"c29\",\"label\":\"Lifestyle counselling provided\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c30\",\"label\":\"Follow-up RBS (mmol/L)\",\"type\":\"number\",\"min\":0},{\"id\":\"c31\",\"label\":\"Stopped tobacco\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c32\",\"label\":\"Medication taken yesterday\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c33\",\"label\":\"Change in medication\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c34\",\"label\":\"Uninterrupted NCD treatment\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c35\",\"label\":\"Medication\",\"type\":\"textarea\"},{\"id\":\"c36\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"when\":\"c8\",\"whenValue\":\"FC\"},{\"id\":\"c37\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c38\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c39\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c40\",\"label\":\"Remarks\",\"type\":\"textarea\"}]},{\"title\":\"Lifestyle and measurements\",\"fields\":[{\"id\":\"c41\",\"label\":\"Current use of Tobacco\",\"type\":\"select\",\"options\":\"tobacco\"},{\"id\":\"c42\",\"label\":\"Current Use of Added Salt\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c43\",\"label\":\"Weight (kg)\",\"type\":\"number\",\"min\":0},{\"id\":\"c44\",\"label\":\"Height (cm)\",\"type\":\"number\",\"min\":0},{\"id\":\"c45\",\"label\":\"BMI (kg/m²)\",\"type\":\"calculated\",\"min\":0},{\"id\":\"c46\",\"label\":\"Assessment RBS (mmol/L)\",\"type\":\"number\",\"min\":0},{\"id\":\"c47\",\"label\":\"Serum creatinine (mg/dL)\",\"type\":\"number\",\"min\":0}]}],\"ageField\":\"c4\"},{\"tab\":\"Referred In\",\"title\":\"Referred in\",\"description\":\"Incoming referrals and services received\",\"groups\":[{\"title\":\"Referral and identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Client ID / referral form number\",\"type\":\"text\"},{\"id\":\"c3\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c4\",\"label\":\"Time\",\"type\":\"time\"},{\"id\":\"c5\",\"label\":\"Name Of Patient\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c6\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c7\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c8\",\"label\":\"Contact (Number)\",\"type\":\"text\"},{\"id\":\"c9\",\"label\":\"Sub-block/ Village\",\"type\":\"text\"},{\"id\":\"c10\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Camp/Upazila\",\"type\":\"text\"}]},{\"title\":\"Receiving details\",\"fields\":[{\"id\":\"c12\",\"label\":\"Diagnosis at Initiating Facility\",\"type\":\"text\"},{\"id\":\"c13\",\"label\":\"Summary of Service Received at Initiating Facility\",\"type\":\"textarea\"},{\"id\":\"c14\",\"label\":\"Referred From\",\"type\":\"text\",\"required\":true}]}],\"ageField\":\"c6\"},{\"tab\":\"Referred Out\",\"title\":\"Referred out\",\"description\":\"Outgoing referrals and follow-up outcomes\",\"groups\":[{\"title\":\"Referral and identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Number on Referral Form\",\"type\":\"text\"},{\"id\":\"c3\",\"label\":\"OPD Register Serial\",\"type\":\"text\"},{\"id\":\"c4\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c5\",\"label\":\"Time\",\"type\":\"time\"},{\"id\":\"c6\",\"label\":\"Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c7\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c8\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c9\",\"label\":\"Sub-block/ Village\",\"type\":\"text\"},{\"id\":\"c10\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Camp/ Upazila\",\"type\":\"text\"}]},{\"title\":\"Transfer and follow-up\",\"fields\":[{\"id\":\"c12\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"c13\",\"label\":\"Name of Attendents & Contact Number\",\"type\":\"text\"},{\"id\":\"c14\",\"label\":\"Reason Of Refer\",\"type\":\"select\",\"required\":true,\"options\":\"referral\"},{\"id\":\"c15\",\"label\":\"Refer Hospital\",\"type\":\"text\",\"required\":true},{\"id\":\"c16\",\"label\":\"F/U Outcome\",\"type\":\"textarea\"},{\"id\":\"c17\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}],\"ageField\":\"c7\"},{\"tab\":\"PWD\",\"title\":\"Persons with disabilities\",\"description\":\"Disability register and consultations\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID/ NID\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Sub-block/ Village\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\"}]},{\"title\":\"Consultation details\",\"fields\":[{\"id\":\"c13\",\"label\":\"Chief Complains\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"c14\",\"label\":\"Types of Disability\",\"type\":\"select\",\"options\":\"disability\",\"required\":true},{\"id\":\"c15\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"c16\",\"label\":\"Clinician On Day\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true}]}],\"ageField\":\"c4\"},{\"tab\":\"Circumcision\",\"title\":\"Circumcision\",\"description\":\"Procedure register and follow-up\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"AGE\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"MOHA / Progress ID / NID\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Address\",\"type\":\"textarea\"},{\"id\":\"c9\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"}]},{\"title\":\"Assessment and treatment\",\"fields\":[{\"id\":\"c10\",\"label\":\"RR\",\"type\":\"number\",\"min\":0},{\"id\":\"c11\",\"label\":\"PR\",\"type\":\"number\",\"min\":0},{\"id\":\"c12\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c13\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Past/Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c15\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c16\",\"label\":\"Diagnosis\",\"type\":\"text\"},{\"id\":\"c17\",\"label\":\"Medication\",\"type\":\"textarea\"}]},{\"title\":\"Referral and follow-up\",\"fields\":[{\"id\":\"c18\",\"label\":\"Referral Reason\",\"type\":\"text\"},{\"id\":\"c19\",\"label\":\"Referred From\",\"type\":\"text\"},{\"id\":\"c20\",\"label\":\"Referred To\",\"type\":\"text\"},{\"id\":\"c21\",\"label\":\"Follow up outcome\",\"type\":\"textarea\"},{\"id\":\"c22\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"},{\"id\":\"c23\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c24\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true}]}],\"ageField\":\"c4\"},{\"tab\":\"Hep-C\",\"title\":\"Hepatitis C\",\"description\":\"Treatment and follow-up milestones\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"1st Visit Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age (years)\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true,\"displayLabel\":\"Age\"},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"MOHA / Progress ID / NID\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Address\",\"type\":\"textarea\"},{\"id\":\"c11\",\"label\":\"Camp No\",\"type\":\"text\"},{\"id\":\"c12\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"}]},{\"title\":\"Assessment and treatment\",\"fields\":[{\"id\":\"c13\",\"label\":\"BP\",\"type\":\"text\"},{\"id\":\"c14\",\"label\":\"RR\",\"type\":\"number\",\"min\":0},{\"id\":\"c15\",\"label\":\"PR\",\"type\":\"number\",\"min\":0},{\"id\":\"c16\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c17\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c18\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c19\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c20\",\"label\":\"CVD Risk % (>40 Years old)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"c21\",\"label\":\"Primary Diagnosis\",\"type\":\"text\"},{\"id\":\"c22\",\"label\":\"Secondary Diagnosis\",\"type\":\"text\"},{\"id\":\"c23\",\"label\":\"Medication\",\"type\":\"textarea\"},{\"id\":\"c24\",\"label\":\"Regimen Weeks\",\"type\":\"number\",\"min\":0}]},{\"title\":\"Follow-up visits\",\"fields\":[{\"id\":\"c25\",\"label\":\"1st Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c26\",\"label\":\"2nd Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c27\",\"label\":\"3rd Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c28\",\"label\":\"12 Weeks Completed Dose Receive Date\",\"type\":\"date\"},{\"id\":\"c29\",\"label\":\"4th Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c30\",\"label\":\"5th Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c31\",\"label\":\"6th Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c32\",\"label\":\"24 Weeks Completed Dose Receive Date\",\"type\":\"date\"},{\"id\":\"c33\",\"label\":\"Post-assessment sample collection\",\"type\":\"date\",\"displayLabel\":\"Post-Assessment Sample Collection Date\"},{\"id\":\"c34\",\"label\":\"Post-assessment report on EWARS\",\"type\":\"select\",\"displayLabel\":\"Post-Assessment Report on EWRS\",\"options\":\"ewars\"}]},{\"title\":\"Treatment outcome\",\"fields\":[{\"id\":\"c35\",\"label\":\"Treatment Status\",\"type\":\"select\",\"options\":\"treatment\"},{\"id\":\"c36\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"},{\"id\":\"c37\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c38\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}],\"ageField\":\"c4\"}],\"options\":{\"sex\":[{\"value\":\"Boy\",\"label\":\"Boy\"},{\"value\":\"Girl\",\"label\":\"Girl\"},{\"value\":\"Male\",\"label\":\"Male\"},{\"value\":\"Female\",\"label\":\"Female\"},{\"value\":\"GDP\",\"label\":\"GDP\"}],\"disability\":[{\"value\":\"Vision\",\"label\":\"Vision\"},{\"value\":\"Hearing\",\"label\":\"Hearing\"},{\"value\":\"Mobility / Walking\",\"label\":\"Mobility / Walking\"},{\"value\":\"Cognition / Remembering\",\"label\":\"Cognition / Remembering\"},{\"value\":\"Self-care\",\"label\":\"Self-care\"},{\"value\":\"Communication\",\"label\":\"Communication\"},{\"value\":\"Not applicable\",\"label\":\"Not applicable\"}],\"disease\":[{\"value\":\"URTI\",\"label\":\"URTI\"},{\"value\":\"Pneumonia\",\"label\":\"Pneumonia\"},{\"value\":\"LRTI\",\"label\":\"LRTI\"},{\"value\":\"Skin diseases\",\"label\":\"Skin diseases\"},{\"value\":\"Acute watery diarrhoea\",\"label\":\"Acute watery diarrhoea\"},{\"value\":\"Gastroenteric problems/PUD\",\"label\":\"Gastroenteric problems/PUD\"},{\"value\":\"Musculoskeletal problem\",\"label\":\"Musculoskeletal problem\"},{\"value\":\"Generalised weakness\",\"label\":\"Generalised weakness\"},{\"value\":\"Urinary tract infection\",\"label\":\"Urinary tract infection\"},{\"value\":\"Others\",\"label\":\"Others\"},{\"value\":\"Measles / rubella\",\"label\":\"Measles / rubella\"},{\"value\":\"Hepatobiliary Diseases\",\"label\":\"Hepatobiliary Diseases\"},{\"value\":\"Eye infection\",\"label\":\"Eye infection\"},{\"value\":\"Eye problem- Acute Eye Injury\",\"label\":\"Eye problem- Acute Eye Injury\"},{\"value\":\"Eye problem Other\",\"label\":\"Eye problem Other\"},{\"value\":\"Ear infection\",\"label\":\"Ear infection\"},{\"value\":\"Intestinal parasitosis\",\"label\":\"Intestinal parasitosis\"},{\"value\":\"Gynaecological disease\",\"label\":\"Gynaecological disease\"},{\"value\":\"Physical assault (Non-GBV)\",\"label\":\"Physical assault (Non-GBV)\"},{\"value\":\"Chicken Pox\",\"label\":\"Chicken Pox\"},{\"value\":\"Dengue (Suspected)\",\"label\":\"Dengue (Suspected)\"},{\"value\":\"Dengue (Confirmed)\",\"label\":\"Dengue (Confirmed)\"},{\"value\":\"Acute bloody diarrhoea\",\"label\":\"Acute bloody diarrhoea\"},{\"value\":\"Mumps\",\"label\":\"Mumps\"},{\"value\":\"Abscess\",\"label\":\"Abscess\"},{\"value\":\"Arthritis\",\"label\":\"Arthritis\"},{\"value\":\"Acute Conditions\",\"label\":\"Acute Conditions\"},{\"value\":\"Dental related complaint\",\"label\":\"Dental related complaint\"},{\"value\":\"Diarrhoea: other\",\"label\":\"Diarrhoea: other\"},{\"value\":\"Acute flaccid paralysis\",\"label\":\"Acute flaccid paralysis\"},{\"value\":\"Meningitis\",\"label\":\"Meningitis\"},{\"value\":\"Acute jaundice syndrome\",\"label\":\"Acute jaundice syndrome\"},{\"value\":\"Hemorrhagic fever\",\"label\":\"Hemorrhagic fever\"},{\"value\":\"Neonatal tetanus\",\"label\":\"Neonatal tetanus\"},{\"value\":\"Tetanus (Adult)\",\"label\":\"Tetanus (Adult)\"},{\"value\":\"Malaria (Suspected)\",\"label\":\"Malaria (Suspected)\"},{\"value\":\"Malaria (Confirmed)\",\"label\":\"Malaria (Confirmed)\"},{\"value\":\"Unexplained fever>38.5oC (101oF)\",\"label\":\"Unexplained fever>38.5oC (101oF)\"},{\"value\":\"SAM with complications\",\"label\":\"SAM with complications\"},{\"value\":\"SAM without complications\",\"label\":\"SAM without complications\"},{\"value\":\"Injuries / Wounds\",\"label\":\"Injuries / Wounds\"},{\"value\":\"Accidents (Including Road accidents)\",\"label\":\"Accidents (Including Road accidents)\"},{\"value\":\"Acute encephalitis syndrome\",\"label\":\"Acute encephalitis syndrome\"},{\"value\":\"AIDS (suspected or confirmed)\",\"label\":\"AIDS (suspected or confirmed)\"},{\"value\":\"Allergic reaction\",\"label\":\"Allergic reaction\"},{\"value\":\"Anaemia\",\"label\":\"Anaemia\"},{\"value\":\"Bites (Dogs)\",\"label\":\"Bites (Dogs)\"},{\"value\":\"Bites (Snake)\",\"label\":\"Bites (Snake)\"},{\"value\":\"Bites (Others)\",\"label\":\"Bites (Others)\"},{\"value\":\"Burns\",\"label\":\"Burns\"},{\"value\":\"Cancer\",\"label\":\"Cancer\"},{\"value\":\"Cardiovascular Disease\",\"label\":\"Cardiovascular Disease\"},{\"value\":\"Cerebrovascular Diseases\",\"label\":\"Cerebrovascular Diseases\"},{\"value\":\"Epilepsy\",\"label\":\"Epilepsy\"},{\"value\":\"Headache/ unspecific Symptom\",\"label\":\"Headache/ unspecific Symptom\"},{\"value\":\"MAM with Complication\",\"label\":\"MAM with Complication\"},{\"value\":\"MAM without complications\",\"label\":\"MAM without complications\"},{\"value\":\"Pertussis\",\"label\":\"Pertussis\"},{\"value\":\"Renal Diseases\",\"label\":\"Renal Diseases\"},{\"value\":\"STI\",\"label\":\"STI\"},{\"value\":\"Suspected COVID-19\",\"label\":\"Suspected COVID-19\"},{\"value\":\"Thyroid Diseases\",\"label\":\"Thyroid Diseases\"},{\"value\":\"Tuberculosis (Known case)\",\"label\":\"Tuberculosis (Known case)\"},{\"value\":\"Tuberculosis (Suspected)\",\"label\":\"Tuberculosis (Suspected)\"},{\"value\":\"Typhoid fever (suspected)\",\"label\":\"Typhoid fever (suspected)\"},{\"value\":\"Wound Infection (Post Operative)\",\"label\":\"Wound Infection (Post Operative)\"},{\"value\":\"Cholera\",\"label\":\"Cholera\"},{\"value\":\"Chronic Condition\",\"label\":\"Chronic Condition\"},{\"value\":\"Congenital Diseases\",\"label\":\"Congenital Diseases\"},{\"value\":\"Diphtheria\",\"label\":\"Diphtheria\"},{\"value\":\"Alcohol or other substance use disorder\",\"label\":\"Alcohol or other substance use disorder\"},{\"value\":\"Dementia or delirium\",\"label\":\"Dementia or delirium\"},{\"value\":\"Epilepsy or seizure\",\"label\":\"Epilepsy or seizure\"},{\"value\":\"Developmental disorder or intellectual disability\",\"label\":\"Developmental disorder or intellectual disability\"},{\"value\":\"Medically unexplained somatic complaint\",\"label\":\"Medically unexplained somatic complaint\"},{\"value\":\"Moderate to severe emotional disorder\",\"label\":\"Moderate to severe emotional disorder\"},{\"value\":\"Psychosis (including bipolar disorder)\",\"label\":\"Psychosis (including bipolar disorder)\"},{\"value\":\"Self-harm or suicidal thoughts/Suicide\",\"label\":\"Self-harm or suicidal thoughts/Suicide\"},{\"value\":\"Other psychological complaint\",\"label\":\"Other psychological complaint\"},{\"value\":\"Not Applicable\",\"label\":\"Not Applicable\"}],\"ncd\":[{\"value\":\"COPD\",\"label\":\"COPD\"},{\"value\":\"Asthma\",\"label\":\"Asthma\"},{\"value\":\"Diabetes (DM)\",\"label\":\"Diabetes (DM)\"},{\"value\":\"Hypertension (HTN)\",\"label\":\"Hypertension (HTN)\"},{\"value\":\"Cardiovascular Disease\",\"label\":\"Cardiovascular Disease\"},{\"value\":\"Not Applicable\",\"label\":\"Not Applicable\"}],\"yesno\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"No\",\"label\":\"No\"}],\"binary\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"No\",\"label\":\"No\"},{\"value\":\"NM\",\"label\":\"NM\"}],\"tobacco\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"No\",\"label\":\"No\"}],\"referral\":[{\"value\":\"Diagnostic Testing\",\"label\":\"Diagnostic Testing\"},{\"value\":\"Surgical Service\",\"label\":\"Surgical Service\"},{\"value\":\"Medical Service\",\"label\":\"Medical Service\"},{\"value\":\"N/A\",\"label\":\"N/A\"}],\"status\":[{\"value\":\"Red\",\"label\":\"Red · High priority\"},{\"value\":\"Yellow\",\"label\":\"Yellow · Medium priority\"},{\"value\":\"Green\",\"label\":\"Green · Low priority\"}],\"consultation\":[{\"value\":\"NC\",\"label\":\"New consultation (NC)\"},{\"value\":\"FC\",\"label\":\"Follow-up consultation (FC)\"}],\"community\":[{\"value\":\"RC\",\"label\":\"Rohingya community (RC)\"},{\"value\":\"HC\",\"label\":\"Host community (HC)\"}],\"clinician\":[{\"value\":\"Dr. Sadia Afsana Tahin\",\"label\":\"Dr. Sadia Afsana Tahin\"},{\"value\":\"Dr. Mamunur Rashid\",\"label\":\"Dr. Mamunur Rashid\"},{\"value\":\"Dr. Rashedul Islam\",\"label\":\"Dr. Rashedul Islam\"},{\"value\":\"Dr. Sadman Sifat\",\"label\":\"Dr. Sadman Sifat\"},{\"value\":\"Dr. Rozi Nahar\",\"label\":\"Dr. Rozi Nahar\"},{\"value\":\"Dr. Sonalika Mahmud\",\"label\":\"Dr. Sonalika Mahmud\"},{\"value\":\"Dr. Mumtahina Mumu\",\"label\":\"Dr. Mumtahina Mumu\"},{\"value\":\"Dr. Sagar Sharma\",\"label\":\"Dr. Sagar Sharma\"},{\"value\":\"Dr. Mahbuba Akter\",\"label\":\"Dr. Mahbuba Akter\"},{\"value\":\"MA Fazlul Hoque\",\"label\":\"MA Fazlul Hoque\"},{\"value\":\"MA Noor Nobi\",\"label\":\"MA Noor Nobi\"},{\"value\":\"MA Riyanka Sarker\",\"label\":\"MA Riyanka Sarker\"},{\"value\":\"MA Salma Akter\",\"label\":\"MA Salma Akter\"},{\"value\":\"MA Shohel Rana\",\"label\":\"MA Shohel Rana\"},{\"value\":\"Nurse Jayson Baskey\",\"label\":\"Nurse Jayson Baskey\"},{\"value\":\"Dr. Russel Uddin\",\"label\":\"Dr. Russel Uddin\"},{\"value\":\"Nur. Tory Khatun\",\"label\":\"Nur. Tory Khatun\"},{\"value\":\"Nur. Tona Chakma\",\"label\":\"Nur. Tona Chakma\"},{\"value\":\"OT Inc. Md Akramuzzaman\",\"label\":\"OT Inc. Md Akramuzzaman\"},{\"value\":\"Nur. Noel Mandol\",\"label\":\"Nur. Noel Mandol\"},{\"value\":\"MA Abu Saleh\",\"label\":\"MA Abu Saleh\"},{\"value\":\"MA Nasir Uddin\",\"label\":\"MA Nasir Uddin\"},{\"value\":\"Nurse Tamil Hossain\",\"label\":\"Nurse Tamil Hossain\"},{\"value\":\"Dr. Bipasha Chambugong\",\"label\":\"Dr. Bipasha Chambugong\"},{\"value\":\"Dr. Md Rabiul Hasan Khandaker\",\"label\":\"Dr. Md Rabiul Hasan Khandaker\"},{\"value\":\"Dr. Laila Alam\",\"label\":\"Dr. Laila Alam\"},{\"value\":\"Dr. Rehena Sultana Keya\",\"label\":\"Dr. Rehena Sultana Keya\"},{\"value\":\"Dr. Namira Rahman\",\"label\":\"Dr. Namira Rahman\"},{\"value\":\"MA Naeem Ahmed\",\"label\":\"MA Naeem Ahmed\"},{\"value\":\"Dr. Fatema Binte Maksud\",\"label\":\"Dr. Fatema Binte Maksud\"},{\"value\":\"Dr. Fatema Rahman\",\"label\":\"Dr. Fatema Rahman\"},{\"value\":\"Dr. Tahmina Akter\",\"label\":\"Dr. Tahmina Akter\"},{\"value\":\"Dr. Sumaiya Zinnat Prova\",\"label\":\"Dr. Sumaiya Zinnat Prova\"},{\"value\":\"Dr. Mehedi Hasan\",\"label\":\"Dr. Mehedi Hasan\"},{\"value\":\"Dr. Nafiul Alam\",\"label\":\"Dr. Nafiul Alam\"},{\"value\":\"Dr. Shohag\",\"label\":\"Dr. Shohag\"},{\"value\":\"Dr. Abu Mahmud Rayhan\",\"label\":\"Dr. Abu Mahmud Rayhan\"},{\"value\":\"Dr. Ohidul Islam\",\"label\":\"Dr. Ohidul Islam\"},{\"value\":\"Dr. Raihan Zannat\",\"label\":\"Dr. Raihan Zannat\"},{\"value\":\"Dr. Priunka Dutta\",\"label\":\"Dr. Priunka Dutta\"},{\"value\":\"Dr. Debasree Das\",\"label\":\"Dr. Debasree Das\"},{\"value\":\"Dr. Md Tajwar Rahman Khan\",\"label\":\"Dr. Md Tajwar Rahman Khan\"},{\"value\":\"MA Joyonto Biswas\",\"label\":\"MA Joyonto Biswas\"}],\"registrar\":[{\"value\":\"Biswajit Chandra Paul\",\"label\":\"Biswajit Chandra Paul\"},{\"value\":\"Harun Rashid\",\"label\":\"Harun Rashid\"},{\"value\":\"Hridoy Karmakar\",\"label\":\"Hridoy Karmakar\"},{\"value\":\"Omme Sufina\",\"label\":\"Omme Sufina\"},{\"value\":\"Raihan Riaz\",\"label\":\"Raihan Riaz\"},{\"value\":\"Saiful Islam\",\"label\":\"Saiful Islam\"},{\"value\":\"Shah Imran Nayem\",\"label\":\"Shah Imran Nayem\"},{\"value\":\"Tonmoy Dey\",\"label\":\"Tonmoy Dey\"},{\"value\":\"Var Mawi Kim\",\"label\":\"Var Mawi Kim\"},{\"value\":\"Younus Arfat\",\"label\":\"Younus Arfat\"},{\"value\":\"Zamal Uddin Babul\",\"label\":\"Zamal Uddin Babul\"}],\"cvdChoice\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"Not Applicable\",\"label\":\"Not Applicable\"}],\"ewars\":[{\"value\":\"Reported\",\"label\":\"Reported\"},{\"value\":\"Not Reported Yet\",\"label\":\"Not Reported Yet\"}],\"treatment\":[{\"value\":\"Ongoing\",\"label\":\"Ongoing\"},{\"value\":\"Completed\",\"label\":\"Completed\"}]}};",
  "",
  "function fieldsFor(register) {",
  "  return register.groups.flatMap(group => group.fields);",
  "}",
  "",
  "function validDate(value) {",
  "  if (typeof value !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;",
  "  const date = new Date(value + 'T00:00:00Z');",
  "  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;",
  "}",
  "",
  "function ageFromBirth(dob, today, unit) {",
  "  const [year, month, day] = today.split('-').map(Number);",
  "  const [birthYear, birthMonth, birthDay] = dob.split('-').map(Number);",
  "  const months = (year - birthYear) * 12 + month - birthMonth;",
  "  const age = unit === 'years' ? Math.floor(months / 12) : months;",
  "  const matchingMonth = unit === 'months' || month === birthMonth;",
  "  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();",
  "  return String(age - (matchingMonth && day < Math.min(birthDay, daysInMonth) ? 1 : 0));",
  "}",
  "",
  "function birthFromAge(age, today, unit) {",
  "  const [year, month, day] = today.split('-').map(Number);",
  "  const target = new Date(Date.UTC(year, month - 1 - Number(age) * (unit === 'years' ? 12 : 1), 1));",
  "  const monthEnd = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();",
  "  target.setUTCDate(Math.min(day, monthEnd));",
  "  return target.toISOString().slice(0, 10);",
  "}",
  "",
  "function patientIdValid(value) {",
  "  return typeof value === 'string' && /^PHD-[A-F0-9]{32}$/.test(value);",
  "}",
  "",
  "function sexOptions(age, unit) {",
  "  if (age === '' || age == null || !/^\\d+(?:\\.0+)?$/.test(String(age)) ||",
  "      !['years', 'months'].includes(unit)) return [];",
  "  const adult = Number(age) >= (unit === 'years' ? 19 : 228);",
  "  return schema.options.sex.filter(option => (adult ? ['Male', 'Female', 'GDP'] : ['Boy', 'Girl', 'GDP']).includes(option.value));",
  "}",
  "",
  "function conditionalValue(field) {",
  "  return field.whenValue || 'Yes';",
  "}",
  "",
  "function checkRecord(register, input, today) {",
  "  const values = {};",
  "  const errors = {};",
  "  const warnings = [];",
  "  if (!input || typeof input !== 'object' || Array.isArray(input)) {",
  "    return { values, errors: { record: 'Enter a valid record.' }, warnings };",
  "  }",
  "  const unit = input[register.ageField + 'unit'];",
  "  const suppliedDob = input.dobMode === 'age' ? '' : input.dob;",
  "  const validDob = validDate(suppliedDob) && suppliedDob <= today;",
  "  if (validDob && ['years', 'months'].includes(unit)) {",
  "    input = { ...input, [register.ageField]: ageFromBirth(suppliedDob, today, unit) };",
  "  } else if (input.dobMode === 'age') {",
  "    input = { ...input, dob: '' };",
  "  }",
  "  for (const field of fieldsFor(register)) {",
  "    if (['calculated', 'serial'].includes(field.type)) continue;",
  "    if (field.when && input[field.when] !== conditionalValue(field)) continue;",
  "    const raw = field.fixed ?? input[field.id] ?? '';",
  "    if (typeof raw !== 'string') {",
  "      errors[field.id] = 'Enter a valid value.';",
  "      continue;",
  "    }",
  "    const value = raw.trim();",
  "    values[field.id] = value;",
  "    if (!value) {",
  "      if (field.required || (field.when && !field.whenValue)) errors[field.id] = 'This field is required.';",
  "      continue;",
  "    }",
  "    if (value.length > (field.type === 'textarea' ? 2000 : 250)) {",
  "      errors[field.id] = 'This entry is too long.';",
  "    } else if (field.type === 'patientId') {",
  "      values[field.id] = value.toUpperCase();",
  "      if (!patientIdValid(values[field.id])) errors[field.id] = 'Enter a valid Dataverse Patient ID.';",
  "    } else if (field.type === 'select' && !schema.options[field.options].some(option => option.value === value)) {",
  "      errors[field.id] = 'Choose an option from the list.';",
  "    } else if (field.type === 'number' || field.type === 'age') {",
  "      const number = Number(value);",
  "      const max = field.type === 'age' && unit === 'months' ? 125 * 12 : field.max;",
  "      if (!/^\\d+(\\.\\d+)?$/.test(value) || (field.type === 'age' && !Number.isInteger(number)) || !Number.isFinite(number) || number < field.min || number > (max ?? 1000000)) {",
  "        errors[field.id] = max === undefined ? 'Enter a valid non-negative number.' : 'Enter a number between ' + field.min + ' and ' + max + '.';",
  "      } else if (field.type === 'age' && !['years', 'months'].includes(unit)) {",
  "        errors[field.id] = 'Select years or months.';",
  "      } else {",
  "        values[field.id] = field.type === 'age' ? number + ' ' + unit : number;",
  "      }",
  "    } else if (field.type === 'date') {",
  "      if (!validDate(value)) {",
  "        errors[field.id] = 'Enter a valid date.';",
  "      } else if (field.past && value > today) {",
  "        errors[field.id] = 'This date cannot be in the future.';",
  "      }",
  "    } else if (field.type === 'time' && !/^([01]\\d|2[0-3]):[0-5]\\d$/.test(value)) {",
  "      errors[field.id] = 'Enter a valid time.';",
  "    }",
  "  }",
  "  const age = String(input[register.ageField] ?? '').trim();",
  "  const sexField = fieldsFor(register).find(field => field.options === 'sex');",
  "  if (sexField && values[sexField.id] && !errors[register.ageField] &&",
  "      !sexOptions(age, unit).some(option => option.value === values[sexField.id])) {",
  "    errors[sexField.id] = 'Choose a sex option that matches the patient’s age.';",
  "  }",
  "  if (!validDob && values[register.ageField] && !errors[register.ageField] && !errors.dob) {",
  "    values.dob = birthFromAge(age, today, unit);",
  "    values.dobSource = 'Estimated from age';",
  "  } else if (validDob) {",
  "    values.dobSource = 'Reported';",
  "  }",
  "  const consultation = fieldsFor(register).find(field => field.options === 'consultation');",
  "  if (consultation && values[consultation.id] === 'FC' && !values.patientId) {",
  "    errors.patientId = 'Enter the Patient ID from an earlier visit for this follow-up.';",
  "  }",
  "  if (['OPD', 'NCD'].includes(register.tab)) {",
  "    if (values.c13 === 'Yes' && (!values.c14 || values.c14 === 'Not applicable')) {",
  "      errors.c14 = 'Choose the applicable disability type.';",
  "    }",
  "    if (values.c13 === 'No' && values.c14 && values.c14 !== 'Not applicable') {",
  "      errors.c14 = 'Use Not applicable when disability is marked No.';",
  "    }",
  "    const firstDisease = register.tab === 'OPD' ? 25 : 23;",
  "    const codes = Array.from({length: 4}, (_, index) => values['c' + (firstDisease + index)])",
  "      .filter(code => code && code !== 'Not Applicable');",
  "    if (new Set(codes).size < codes.length) warnings.push('One or more disease codes repeat.');",
  "    if (register.tab === 'OPD' && values.c4 && !errors.c4) {",
  "      const months = Number(input.c4) * (input.c4unit === 'years' ? 12 : 1);",
  "      if (months < 60 && !values.c19) warnings.push('Review the weight entry for this under-five patient.');",
  "    }",
  "  }",
  "  if (register.tab === 'NCD' && values.c43 > 0 && values.c44 > 0) {",
  "    values.c45 = Math.round(values.c43 / (values.c44 / 100) ** 2 * 10) / 10;",
  "  }",
  "  if (register.tab === 'Hep-C') {",
  "    let previous = values.c2;",
  "    for (let index = 25; index <= 32; index++) {",
  "      const id = 'c' + index;",
  "      if (!values[id] || errors[id]) continue;",
  "      if (previous && values[id] < previous) errors[id] = 'Use a date on or after the previous recorded milestone.';",
  "      previous = values[id];",
  "    }",
  "  }",
  "  return { values, errors, warnings };",
  "}",
  "",
  "const deploymentUrl = \"\";",
  "const byId = id => document.getElementById(id);",
  "const appsScriptFrame = Boolean(window.google?.script?.run);",
  "let signInReady = appsScriptFrame;",
  "let backendVersion = appsScriptFrame ? 3 : 0;",
  "let backendUrl = deploymentUrl;",
  "",
  "async function loadBackendUrl() {",
  "  try {",
  "    const response = await fetch('deployment.json', { cache: 'no-store', signal: AbortSignal.timeout(5000) });",
  "    if (!response.ok) return;",
  "    const { appsScriptUrl } = await response.json();",
  "    if (typeof appsScriptUrl === 'string' &&",
  "        /^https:\\/\\/script\\.google\\.com\\/(?:a\\/[^/]+\\/)?(?:macros\\/)?s\\/[\\w-]+\\/exec$/.test(appsScriptUrl)) {",
  "      backendUrl = appsScriptUrl;",
  "    }",
  "  } catch {",
  "    // Builds that omit deployment.json use their configured deployment URL.",
  "  }",
  "}",
  "",
  "async function callBackend(action, ...args) {",
  "  if (appsScriptFrame) {",
  "    return new Promise((resolve, reject) => {",
  "      const run = google.script.run.withSuccessHandler(resolve).withFailureHandler(reject);",
  "      run[action](...args);",
  "    });",
  "  }",
  "  // A simple cross-origin request lets Apps Script redirect the response to ContentService.",
  "  const response = await fetch(backendUrl, {",
  "    method: 'POST',",
  "    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },",
  "    credentials: 'omit',",
  "    cache: 'no-store',",
  "    referrerPolicy: 'no-referrer',",
  "    body: JSON.stringify({ action, args }),",
  "    signal: AbortSignal.timeout(30000)",
  "  });",
  "  if (!response.ok) throw new Error('Dataverse is unavailable.');",
  "  const result = await response.json();",
  "  if (result.ok !== true) throw new Error(result.error || 'Dataverse is unavailable.');",
  "  return result.data;",
  "}",
  "const form = byId('record-form');",
  "let operator = null;",
  "let active;",
  "let requestId;",
  "let saving = false;",
  "let submitted = false;",
  "let dobMode = 'age';",
  "let draftKey;",
  "let draftWrites = Promise.resolve();",
  "let restoringDraft = false;",
  "let patientSearch = '';",
  "let expiresTimer;",
  "let recordsCursor;",
  "let recordsRequest;",
  "let currentSection = 'landing';",
  "const touched = new Set();",
  "",
  "function node(tag, text, className) {",
  "  const element = document.createElement(tag);",
  "  if (text) element.textContent = text;",
  "  if (className) element.className = className;",
  "  return element;",
  "}",
  "",
  "function show(section) {",
  "  if (saving) return;",
  "  currentSection = section;",
  "  for (const id of ['landing', 'workspace', 'guide']) byId(id).hidden = id !== section;",
  "  if (section === 'workspace') byId('form-title').focus();",
  "  if (section === 'guide') byId('guide-title').focus();",
  "}",
  "",
  "function optionList(select, options, blank = true) {",
  "  if (blank) select.add(new Option('Select…', ''));",
  "  options.forEach(option => select.add(new Option(option.label, option.value)));",
  "}",
  "",
  "function renderField(field) {",
  "  const wrapper = node('div', '', 'field' + (field.type === 'textarea' ? ' wide' : ''));",
  "  const label = node('label', (field.displayLabel || field.label) + (field.required ? ' *' : ''));",
  "  label.htmlFor = field.id;",
  "  wrapper.append(label);",
  "  const select = field.type === 'select';",
  "  const control = node(select ? 'select' : field.type === 'textarea' ? 'textarea' : 'input');",
  "  control.id = control.name = field.id;",
  "  control.required = Boolean(field.required);",
  "  control.setAttribute('aria-describedby', 'error-' + field.id);",
  "  if (select) {",
  "    const options = schema.options[field.options];",
  "    optionList(control, options);",
  "    if (field.searchable) {",
  "      const search = node('input');",
  "      search.type = 'search';",
  "      search.placeholder = field.options === 'clinician' ? 'Search clinicians' : 'Search registrars';",
  "      search.setAttribute('aria-label', search.placeholder);",
  "      search.setAttribute('aria-controls', field.id);",
  "      search.autocomplete = 'off';",
  "      search.addEventListener('input', () => {",
  "        const terms = search.value.trim().toLowerCase().split(/\\s+/).filter(Boolean);",
  "        const selected = control.value;",
  "        const matches = options.filter(option => option.value === selected ||",
  "          terms.every(term => option.label.toLowerCase().includes(term)));",
  "        control.replaceChildren();",
  "        optionList(control, matches);",
  "        control.value = selected;",
  "      });",
  "      wrapper.append(search);",
  "    }",
  "  }",
  "  if (control.tagName === 'INPUT') {",
  "    control.type = ['date', 'time'].includes(field.type) ? field.type : 'text';",
  "    if (['age', 'number'].includes(field.type)) control.inputMode = 'decimal';",
  "    control.maxLength = 250;",
  "    if (field.fixed) {",
  "      control.value = field.fixed;",
  "      control.readOnly = true;",
  "    }",
  "    if (field.type === 'serial') {",
  "      control.readOnly = true;",
  "      control.placeholder = 'Assigned on submission';",
  "    }",
  "    if (field.type === 'patientId') control.placeholder = 'Enter an existing ID or leave blank for a new patient';",
  "    if (field.type === 'calculated') {",
  "      control.readOnly = true;",
  "      control.placeholder = 'Calculated from weight and height';",
  "    }",
  "  }",
  "  if (control.tagName === 'TEXTAREA') control.maxLength = 2000;",
  "  if (field.type === 'age') {",
  "    const pair = node('div', '', 'age');",
  "    const unit = node('select');",
  "    unit.name = field.id + 'unit';",
  "    unit.setAttribute('aria-label', 'Age unit');",
  "    optionList(unit, [{value:'years',label:'Years'},{value:'months',label:'Months'}], false);",
  "    pair.append(control, unit);",
  "    wrapper.append(pair);",
  "  } else {",
  "    wrapper.append(control);",
  "  }",
  "  const error = node('small');",
  "  error.id = 'error-' + field.id;",
  "  if (field.id === 'dob') {",
  "    const hint = node('small');",
  "    hint.id = 'dob-hint';",
  "    wrapper.append(hint);",
  "  }",
  "  wrapper.append(error);",
  "  return wrapper;",
  "}",
  "",
  "const draftPrefix = 'phd-draft-v1:';",
  "const encoder = new TextEncoder();",
  "",
  "function bytesToText(bytes) {",
  "  return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));",
  "}",
  "",
  "function textToBytes(value) {",
  "  return Uint8Array.from(atob(value), character => character.charCodeAt(0));",
  "}",
  "",
  "async function unlockDrafts(userId, password) {",
  "  const storageKey = draftPrefix + 'salt:' + userId;",
  "  let salt = localStorage.getItem(storageKey);",
  "  if (!salt) {",
  "    salt = bytesToText(crypto.getRandomValues(new Uint8Array(16)));",
  "    localStorage.setItem(storageKey, salt);",
  "  }",
  "  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);",
  "  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: textToBytes(salt), iterations: 600000, hash: 'SHA-256' },",
  "    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);",
  "}",
  "",
  "function draftLocation() {",
  "  return draftPrefix + operator.userId + ':' + active.tab;",
  "}",
  "",
  "function persistDraft(data) {",
  "  if (!draftKey || !operator || submitted || restoringDraft) return;",
  "  const key = draftKey;",
  "  const location = draftLocation();",
  "  const payload = JSON.stringify({ data, requestId, dobMode });",
  "  draftWrites = draftWrites.then(async () => {",
  "    const iv = crypto.getRandomValues(new Uint8Array(12));",
  "    const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: encoder.encode(location) }, key, encoder.encode(payload));",
  "    localStorage.setItem(location, JSON.stringify({ iv: bytesToText(iv), data: bytesToText(new Uint8Array(encrypted)) }));",
  "  }).catch(() => {",
  "    if (operator && draftLocation() === location) byId('draft-status').textContent = 'Draft could not be saved in this browser.';",
  "  });",
  "}",
  "",
  "function removeDraft(location) {",
  "  draftWrites = draftWrites.then(() => localStorage.removeItem(location)).catch(() => {});",
  "  return draftWrites;",
  "}",
  "",
  "async function restoreDraft() {",
  "  if (!draftKey) return;",
  "  const location = draftLocation();",
  "  const session = operator;",
  "  const marker = requestId;",
  "  restoringDraft = true;",
  "  try {",
  "    await draftWrites;",
  "    if (session !== operator || marker !== requestId) return;",
  "    const raw = localStorage.getItem(location);",
  "    if (!raw) return;",
  "    const saved = JSON.parse(raw);",
  "    const bytes = await crypto.subtle.decrypt({",
  "      name: 'AES-GCM', iv: textToBytes(saved.iv), additionalData: encoder.encode(location)",
  "    }, draftKey, textToBytes(saved.data));",
  "    if (session !== operator || marker !== requestId) return;",
  "    const draft = JSON.parse(new TextDecoder().decode(bytes));",
  "    for (const [name, value] of Object.entries(draft.data)) {",
  "      const control = form.elements.namedItem(name);",
  "      if (!control || control.readOnly || typeof value !== 'string') continue;",
  "      const field = fieldsFor(active).find(item => item.id === name);",
  "      const legacyResponse = { '1 Yes': 'Yes', '0 No': 'No', Smoking: 'Yes', Smokeless: 'Yes' };",
  "      control.value = ['binary', 'tobacco'].includes(field?.options) &&",
  "        Object.hasOwn(legacyResponse, value) ? legacyResponse[value] : value;",
  "    }",
  "    requestId = draft.requestId;",
  "    dobMode = draft.dobMode === 'reported' ? 'reported' : 'age';",
  "    byId('draft-status').textContent = 'Draft restored from this browser.';",
  "  } catch {",
  "    if (session === operator && marker === requestId) byId('draft-status').textContent = 'This browser draft could not be restored.';",
  "  } finally {",
  "    restoringDraft = false;",
  "  }",
  "}",
  "",
  "async function renderRegister(register, restore = true) {",
  "  const permission = operator?.permissions[register.tab];",
  "  if (saving || restoringDraft || !permission || (!permission.write && permission.read === 'none')) return;",
  "  active = register;",
  "  requestId = crypto.randomUUID();",
  "  submitted = false;",
  "  dobMode = 'age';",
  "  byId('save').disabled = backendVersion < 3;",
  "  byId('draft-status').textContent = draftKey ? 'Drafts are saved in this browser.' : 'Browser draft storage is unavailable.';",
  "  touched.clear();",
  "  byId('form-title').textContent = register.title;",
  "  byId('form-description').textContent = register.description;",
  "  byId('mode').textContent = 'Staff workspace · ' + operator.userId;",
  "  byId('entry-layout').hidden = !permission.write;",
  "  byId('open-records').hidden = permission.read === 'none';",
  "  byId('records-list').replaceChildren();",
  "  byId('records-status').textContent = '';",
  "  byId('load-records').disabled = false;",
  "  byId('load-records').textContent = 'Load records';",
  "  recordsCursor = null;",
  "  recordsRequest = null;",
  "  byId('save-status').textContent = backendVersion < 3 ? 'Draft entry is available. The updated server is required to submit.' : '';",
  "  if (!permission.write) {",
  "    byId('form-fields').replaceChildren();",
  "    show('workspace');",
  "    openRecords();",
  "    return;",
  "  }",
  "  byId('form-fields').replaceChildren(...register.groups.map(group => {",
  "    const panel = node('fieldset', '', 'panel');",
  "    panel.append(node('legend', group.title));",
  "    const grid = node('div', '', 'fields');",
  "    grid.append(...group.fields.map(renderField));",
  "    panel.append(grid);",
  "    return panel;",
  "  }));",
  "  const session = operator;",
  "  if (restore) await restoreDraft();",
  "  if (session !== operator) return;",
  "  refresh();",
  "  show('workspace');",
  "}",
  "",
  "function readForm() {",
  "  const data = Object.fromEntries(new FormData(form));",
  "  delete data.c1;",
  "  for (const field of fieldsFor(active)) if (field.fixed) delete data[field.id];",
  "  if (dobMode === 'age') delete data.dob;",
  "  return { ...data, dobMode };",
  "}",
  "",
  "function displayErrors(errors, all) {",
  "  for (const field of fieldsFor(active)) {",
  "    const error = all || touched.has(field.id) ? errors[field.id] : '';",
  "    byId('error-' + field.id).textContent = error || '';",
  "    byId(field.id).setAttribute('aria-invalid', Boolean(error));",
  "  }",
  "}",
  "",
  "function refresh(all = false) {",
  "  const today = new Intl.DateTimeFormat('sv-SE', { timeZone:'Asia/Dhaka' }).format(new Date());",
  "  for (const field of fieldsFor(active)) {",
  "    if (!field.when) continue;",
  "    const control = byId(field.id);",
  "    control.disabled = byId(field.when).value !== conditionalValue(field);",
  "    control.closest('.field').hidden = control.disabled;",
  "  }",
  "  const data = readForm();",
  "  let result = checkRecord(active, data, today);",
  "  const sexField = fieldsFor(active).find(field => field.options === 'sex');",
  "  const sex = byId(sexField.id);",
  "  const ageValue = result.errors[active.ageField] || result.errors.dob",
  "    ? '' : String(result.values[active.ageField] || '').split(' ')[0];",
  "  const options = sexOptions(ageValue, data[active.ageField + 'unit']);",
  "  const available = Array.from(sex.options).slice(1).map(option => option.value).join();",
  "  if (available !== options.map(option => option.value).join()) {",
  "    const selected = sex.value;",
  "    sex.replaceChildren();",
  "    optionList(sex, options);",
  "    if (options.some(option => option.value === selected)) sex.value = selected;",
  "    else if (selected) {",
  "      data[sexField.id] = '';",
  "      result = checkRecord(active, data, today);",
  "      touched.add(sexField.id);",
  "    }",
  "  }",
  "  sex.disabled = !options.length;",
  "  const required = fieldsFor(active).filter(field => field.required);",
  "  const completed = required.filter(field => result.values[field.id] && !result.errors[field.id]).length;",
  "  const count = Object.keys(result.errors).length;",
  "  byId('progress').textContent = completed + ' of ' + required.length + ' required fields complete';",
  "  byId('quality-status').textContent = count ? count + ' field' + (count === 1 ? ' needs' : 's need') + ' attention.' : 'Required checks passed.';",
  "  byId('warnings').replaceChildren(...result.warnings.map(warning => node('li', warning)));",
  "  const age = byId(active.ageField);",
  "  age.readOnly = dobMode === 'reported';",
  "  if (age.readOnly) age.value = String(result.values[active.ageField] ?? '').split(' ')[0];",
  "  if (dobMode === 'age') byId('dob').value = result.values.dob || '';",
  "  byId('dob-hint').textContent = result.values.dobSource === 'Estimated from age' ?",
  "    'Estimated from entered age. Replace it with the actual date if known.' : '';",
  "  if (active.tab === 'NCD') byId('c45').value = result.values.c45 ?? '';",
  "  displayErrors(result.errors, all);",
  "  return result;",
  "}",
  "",
  "form.addEventListener('keydown', event => {",
  "  if (event.key !== 'Enter' || event.defaultPrevented || event.isComposing ||",
  "      event.altKey || event.ctrlKey || event.metaKey) return;",
  "",
  "  const field = event.target;",
  "  if (!field.matches('input, select, textarea')) return;",
  "  if (event.shiftKey && field.matches('textarea')) return;",
  "  event.preventDefault();",
  "  if (event.shiftKey || event.repeat) return;",
  "",
  "  const fields = Array.from(form.querySelectorAll('input, select, textarea'))",
  "    .filter(control => !control.matches(':disabled, [readonly], [type=\"hidden\"]') && control.getClientRects().length);",
  "  const index = fields.indexOf(field);",
  "  if (index >= 0) (fields[index + 1] ?? byId('save')).focus();",
  "});",
  "",
  "form.addEventListener('input', event => {",
  "  if (saving || submitted || restoringDraft) return;",
  "  const name = event.target.name;",
  "  if (name === 'dob') dobMode = event.target.value ? 'reported' : 'age';",
  "  touched.add(name.replace(/unit$/, ''));",
  "  byId('save-status').textContent = backendVersion < 3 ? 'Draft entry is available. The updated server is required to submit.' : '';",
  "  refresh();",
  "  persistDraft(readForm());",
  "});",
  "",
  "byId('clear').addEventListener('click', async () => {",
  "  if (saving || restoringDraft || !operator || !active) return;",
  "  if (!submitted && Object.entries(readForm()).some(([name, value]) => name !== 'dobMode' && !name.endsWith('unit') && value) &&",
  "      !window.confirm('Clear the current form and its saved draft?')) return;",
  "  const register = active;",
  "  const session = operator;",
  "  await removeDraft(draftLocation());",
  "  if (session === operator && register === active) renderRegister(register, false);",
  "});",
  "",
  "form.addEventListener('submit', event => {",
  "  event.preventDefault();",
  "  if (saving || submitted || restoringDraft || backendVersion < 3) return;",
  "  const result = refresh(true);",
  "  const firstError = Object.keys(result.errors)[0];",
  "  if (firstError) {",
  "    byId(firstError)?.focus();",
  "    return;",
  "  }",
  "  if (!operator?.permissions[active.tab]?.write) return;",
  "  const session = operator;",
  "  const data = readForm();",
  "  const location = draftLocation();",
  "  persistDraft(data);",
  "  saving = true;",
  "  form.querySelectorAll('fieldset, button').forEach(control => control.disabled = true);",
  "  byId('save-status').textContent = 'Saving…';",
  "  const complete = () => {",
  "    saving = false;",
  "    form.querySelectorAll('fieldset, button').forEach(control => control.disabled = false);",
  "  };",
  "  callBackend('saveRecord', session.token, active.tab, data, requestId).then(response => {",
  "    if (operator !== session) return;",
  "    complete();",
  "    if (response.errors) {",
  "      displayErrors(response.errors, true);",
  "      byId(Object.keys(response.errors)[0])?.focus();",
  "      byId('save-status').textContent = 'Review the highlighted fields.';",
  "      return;",
  "    }",
  "    if (response.ok !== true || !response.patientId || !response.serial) throw new Error('Unconfirmed submission.');",
  "    submitted = true;",
  "    removeDraft(location);",
  "    byId('c1').value = response.serial;",
  "    byId('patientId').value = response.patientId;",
  "    form.querySelectorAll('fieldset').forEach(fieldset => fieldset.disabled = true);",
  "    byId('save').disabled = true;",
  "    byId('save-status').textContent = 'Submitted successfully. Select Clear Form to start a new record.';",
  "    byId('submission-id').textContent = response.patientId;",
  "    byId('submission-serial').textContent = response.serial;",
  "    byId('submission-receipt').textContent = response.id;",
  "    byId('submission-dialog').showModal();",
  "  }).catch(error => {",
  "    if (operator !== session) return;",
  "    complete();",
  "    if (!handleExpired(error)) {",
  "      byId('save-status').textContent = 'Saving could not be confirmed. Retry this submission or contact your PHD administrator.';",
  "    }",
  "  });",
  "});",
  "",
  "function openLanding(event) {",
  "  event?.preventDefault();",
  "  show('landing');",
  "}",
  "",
  "let beforeGuide = 'landing';",
  "function openGuide(event) {",
  "  event.preventDefault();",
  "  if (saving) return;",
  "  beforeGuide = currentSection;",
  "  show('guide');",
  "}",
  "",
  "byId('home').addEventListener('click', openLanding);",
  "function goToRegisters(event) {",
  "  openLanding(event);",
  "  byId('registers').scrollIntoView();",
  "}",
  "byId('register-link').addEventListener('click', goToRegisters);",
  "byId('explore').addEventListener('click', event => {",
  "  if (operator) goToRegisters(event);",
  "  else {",
  "    event.preventDefault();",
  "    byId('login-title').focus();",
  "  }",
  "});",
  "byId('guide-link').addEventListener('click', openGuide);",
  "byId('guide-section-link').addEventListener('click', openGuide);",
  "byId('guide-back').addEventListener('click', () => show(beforeGuide));",
  "byId('back').addEventListener('click', goToRegisters);",
  "",
  "function handleExpired(error) {",
  "  if (!String(error?.message).includes('Sign in again.')) return false;",
  "  endSession('Your session ended. Sign in again.');",
  "  return true;",
  "}",
  "",
  "function endSession(message) {",
  "  const token = operator?.token;",
  "  operator = null;",
  "  draftKey = null;",
  "  active = null;",
  "  saving = false;",
  "  clearTimeout(expiresTimer);",
  "  byId('record-dialog').close();",
  "  byId('submission-dialog').close();",
  "  for (const id of ['submission-id', 'submission-serial', 'submission-receipt']) byId(id).textContent = '';",
  "  byId('form-fields').replaceChildren();",
  "  byId('records-list').replaceChildren();",
  "  byId('cards').replaceChildren();",
  "  byId('registers').hidden = true;",
  "  byId('register-link').hidden = true;",
  "  byId('logout').hidden = true;",
  "  byId('login-form').hidden = false;",
  "  byId('login-status').textContent = message;",
  "  byId('explore').textContent = 'Staff sign-in ↓';",
  "  show('landing');",
  "  byId('user-id').focus();",
  "  if (token) callBackend('logout', token).catch(() => {});",
  "}",
  "",
  "byId('logout').addEventListener('click', () => endSession('You are signed out.'));",
  "byId('login-form').hidden = !signInReady;",
  "if (!signInReady) {",
  "  byId('login-status').textContent = 'Connecting to staff sign-in…';",
  "  loadBackendUrl().then(() => {",
  "    if (!backendUrl) throw new Error('Backend URL required.');",
  "    return callBackend('status');",
  "  }).then(status => {",
  "    if (![2, 3].includes(status?.version)) throw new Error('Backend update required.');",
  "    backendVersion = status.version;",
  "    signInReady = true;",
  "    byId('login-form').hidden = false;",
  "    byId('login-status').textContent = '';",
  "  }).catch(() => {",
  "    byId('login-status').textContent = backendUrl",
  "      ? 'Website sign-in is unavailable. You can open the existing staff portal.'",
  "      : 'Staff sign-in will open after the PHD administrator connects Apps Script.';",
  "    byId('login-redirect').hidden = !backendUrl;",
  "  });",
  "}",
  "byId('login-redirect').addEventListener('click', () => window.location.assign(backendUrl));",
  "",
  "byId('login-form').addEventListener('submit', event => {",
  "  event.preventDefault();",
  "  if (!signInReady || operator) return;",
  "  const userId = byId('user-id').value;",
  "  const password = byId('password').value;",
  "  byId('password').value = '';",
  "  byId('login').disabled = true;",
  "  byId('login-status').textContent = 'Signing in…';",
  "  callBackend('login', userId, password).then(async session => {",
  "    if (!session) {",
  "      byId('login').disabled = false;",
  "      byId('login-status').textContent = 'Sign-in failed. Check your User ID and password or try again later.';",
  "      byId('password').focus();",
  "      return;",
  "    }",
  "    try { draftKey = await unlockDrafts(session.userId, password); }",
  "    catch { draftKey = null; }",
  "    byId('login').disabled = false;",
  "    operator = session;",
  "    expiresTimer = setTimeout(() => endSession('Your session ended. Sign in again.'), Math.max(0, session.expires - Date.now()));",
  "    byId('login-form').hidden = true;",
  "    byId('login-status').textContent = 'Signed in as ' + session.userId + ' · ' + session.role;",
  "    byId('logout').hidden = false;",
  "    byId('registers').hidden = false;",
  "    byId('register-link').hidden = false;",
  "    byId('explore').textContent = 'Open assigned registers ↓';",
  "    for (const register of schema.registers) {",
  "      const permission = session.permissions[register.tab];",
  "      if (!permission || (!permission.write && permission.read === 'none')) continue;",
  "      const card = node('button', '', 'card');",
  "      card.type = 'button';",
  "      const access = [permission.write && 'Entry', permission.read !== 'none' && 'Read'].filter(Boolean).join(' · ');",
  "      card.append(node('span', register.tab + ' · ' + access, 'code'), node('strong', register.title), node('span', register.description, 'muted'));",
  "      card.addEventListener('click', () => {",
  "        if (active !== register) renderRegister(register);",
  "        else {",
  "          show('workspace');",
  "          if (!permission.write) openRecords();",
  "        }",
  "      });",
  "      byId('cards').append(card);",
  "    }",
  "    byId('registers').scrollIntoView();",
  "    byId('cards').querySelector('button')?.focus({ preventScroll: true });",
  "  }).catch(() => {",
  "    byId('login').disabled = false;",
  "    byId('login-status').textContent = 'Sign-in is unavailable. Try again or contact your PHD administrator.';",
  "  });",
  "});",
  "",
  "function openRecords() {",
  "  if (!active || !operator || operator.permissions[active.tab]?.read === 'none') return;",
  "  const dialog = byId('record-dialog');",
  "  if (dialog.open) return;",
  "  byId('records-title').textContent = active.title + ' records';",
  "  byId('patient-search').value = '';",
  "  patientSearch = '';",
  "  dialog.showModal();",
  "  byId('load-records').click();",
  "}",
  "",
  "byId('open-records').addEventListener('click', openRecords);",
  "byId('record-dialog').addEventListener('close', () => {",
  "  if (byId('record-dialog').open) return;",
  "  recordsRequest = null;",
  "  recordsCursor = null;",
  "  byId('records-list').replaceChildren();",
  "  byId('records-status').textContent = '';",
  "  byId('load-records').disabled = false;",
  "  byId('load-records').textContent = 'Load records';",
  "});",
  "",
  "byId('patient-search-form').addEventListener('submit', event => {",
  "  event.preventDefault();",
  "  const field = byId('patient-search');",
  "  const value = field.value.trim().toUpperCase();",
  "  if (value && !patientIdValid(value)) {",
  "    byId('records-status').textContent = 'Enter a complete Dataverse Patient ID.';",
  "    field.focus();",
  "    return;",
  "  }",
  "  patientSearch = value;",
  "  recordsCursor = null;",
  "  byId('records-list').replaceChildren();",
  "  byId('load-records').disabled = false;",
  "  byId('load-records').click();",
  "});",
  "",
  "byId('load-records').addEventListener('click', () => {",
  "  const session = operator;",
  "  const register = active;",
  "  const button = byId('load-records');",
  "  if (!session || !register || !byId('record-dialog').open || session.permissions[register.tab].read === 'none') return;",
  "  const request = Symbol();",
  "  recordsRequest = request;",
  "  button.disabled = true;",
  "  byId('records-status').textContent = 'Loading…';",
  "  const query = patientSearch",
  "    ? callBackend('findPatientRecords', session.token, patientSearch, recordsCursor)",
  "    : callBackend('listRecords', session.token, register.tab, recordsCursor);",
  "  query.then(page => {",
  "    if (operator !== session || request !== recordsRequest) return;",
  "    for (const record of page.records) {",
  "      const source = schema.registers.find(item => item.tab === record.tab) || register;",
  "      const fields = fieldsFor(source);",
  "      const details = node('details');",
  "      details.append(node('summary', source.tab + ' · Register serial ' + record.values.c1 + ' · ' + record.submitted));",
  "      const list = node('dl');",
  "      list.append(node('dt', 'Submitted by'), node('dd', record.operator));",
  "      if (record.flags) list.append(node('dt', 'DQA flags'), node('dd', record.flags));",
  "      fields.forEach(field => {",
  "        if (record.values[field.id]) list.append(node('dt', field.displayLabel || field.label), node('dd', record.values[field.id]));",
  "      });",
  "      if (record.values.dobSource) list.append(node('dt', 'Date of birth source'), node('dd', record.values.dobSource));",
  "      details.append(list);",
  "      byId('records-list').append(details);",
  "    }",
  "    recordsCursor = page.next;",
  "    button.disabled = page.next === null;",
  "    button.textContent = page.next === null ? 'No more records' : 'Load older records';",
  "    byId('records-status').textContent = page.records.length ? '' : page.next === null ? 'No more matching records.' : 'No matching records on this page.';",
  "  }).catch(error => {",
  "    if (operator !== session || request !== recordsRequest || handleExpired(error)) return;",
  "    button.disabled = false;",
  "    byId('records-status').textContent = 'Records could not be loaded.';",
  "  });",
  "});",
  "",
  "const guideSections = {",
  "  status:'Patient status', consultation:'Consultation', community:'Community', sex:'Sex',",
  "  disability:'Disability types', disease:'General disease codes', ncd:'NCD disease codes',",
  "  tobacco:'Tobacco use', referral:'Referral reason', binary:'NCD responses'",
  "};",
  "for (const [key, title] of Object.entries(guideSections)) {",
  "  const detail = node('details', '', 'panel');",
  "  const list = node('ul');",
  "  list.append(...schema.options[key].map(option => node('li', option.label)));",
  "  detail.append(node('summary', title), list);",
  "  byId('guide-data').append(detail);",
  "}",
  "",
  "</script>",
  "</body>",
  "</html>",
  ""
].join("\n");

function doGet() {
  return HtmlService.createHtmlOutput(dataverseHtml).setTitle('PHD Dataverse');
}

// The Dataverse website calls this endpoint without a Google browser session.
function doPost(event) {
  let result;
  try {
    const body = event?.postData?.contents;
    if (typeof body !== 'string' || body.length > 128000) throw new Error('Invalid request.');
    const { action, args } = JSON.parse(body);
    if (!Array.isArray(args)) throw new Error('Invalid request.');
    let data;
    switch (action) {
      case 'status': data = { version: 3 }; break;
      case 'login': data = login(args[0], args[1]); break;
      case 'logout': logout(args[0]); data = null; break;
      case 'saveRecord': data = saveRecord(args[0], args[1], args[2], args[3]); break;
      case 'listRecords': data = listRecords(args[0], args[1], args[2]); break;
      case 'findPatientRecords': data = findPatientRecords(args[0], args[1], args[2]); break;
      default: throw new Error('Invalid request.');
    }
    result = { ok: true, data };
  } catch (error) {
    const expired = error.message === 'Sign in again.';
    result = { ok: false, error: expired ? 'Sign in again.' : 'Dataverse could not complete the request.' };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function saveRecord(token, tab, input, requestId) {
  const operator = operator_(token, tab, 'write');
  const register = schema.registers.find(item => item.tab === tab);
  if (!register || typeof requestId !== 'string' || !/^[\da-f-]{36}$/i.test(requestId)) {
    throw new Error('Invalid register or submission ID.');
  }
  const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');
  const result = checkRecord(register, input, today);
  if (Object.keys(result.errors).length) return { errors: result.errors };
  const workbook = SpreadsheetApp.openById(operator.spreadsheetId);
  const fields = sheetFields_(register);
  const headers = headers_(register);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = workbook.getSheetByName(tab) || workbook.insertSheet(tab);
    const isEmpty = !sheet.getLastRow();
    const existingColumns = sheet.getLastColumn();
    if (isEmpty) sheet.setFrozenRows(1);
    else verifyHeaders_(sheet, headers, register);
    const missingColumns = headers.length - sheet.getMaxColumns();
    if (missingColumns > 0) sheet.insertColumnsAfter(sheet.getMaxColumns(), missingColumns);
    const bp = fields.findIndex(field => field.sheetLabel === 'BP');
    if (!isEmpty && bp >= 0) {
      const header = sheet.getRange(1, bp + 6);
      if (header.getValue() === fields[bp].label) header.setValue('BP');
    }
    if (existingColumns < headers.length) {
      const newHeaders = headers.slice(existingColumns);
      sheet.getRange(1, existingColumns + 1, 1, newHeaders.length).setValues([newHeaders]).setFontWeight('bold');
    }
    const count = sheet.getLastRow() - 1;
    if (count > 0) {
      const prior = sheet.getRange(2, 1, count, 1).createTextFinder(requestId)
        .matchCase(true).matchEntireCell(true).findNext();
      if (prior) {
        const row = sheet.getRange(prior.getRow(), 1, 1, headers.length).getValues()[0];
        if (row[2] !== operator.userId) throw new Error('Invalid submission ID.');
        return { ok: true, id: requestId, serial: row[5], patientId: row[headers.indexOf('Patient ID')] };
      }
    }
    const suppliedId = result.values.patientId;
    if (suppliedId && !schema.registers.some(item => {
      const existing = workbook.getSheetByName(item.tab);
      return existing && patientRows_(existing, item, suppliedId).length > 0;
    })) return { errors: { patientId: 'Patient ID was not found. Check an earlier receipt or leave blank for a new patient.' } };

    const patientId = suppliedId || 'PHD-' + Utilities.getUuid().replace(/-/g, '').toUpperCase();
    const previous = count ? sheet.getRange(2, 6, count, 1).getValues() : [];
    const highest = previous.reduce((max, [value]) =>
      Number.isSafeInteger(Number(value)) ? Math.max(max, Number(value)) : max, 0);
    const serial = highest + 1;
    if (!Number.isSafeInteger(serial)) throw new Error('Register serial limit reached.');
    Object.assign(result.values, { c1: serial, patientId });
    const cell = value => typeof value === 'string' && value !== '' ? "'" + value : (value ?? '');
    sheet.appendRow([requestId, new Date(), operator.userId, cell(result.warnings.join(' | ')), String(serial),
      ...fields.map(field => cell(result.values[field.id]))]);
    SpreadsheetApp.flush();
    return { ok: true, id: requestId, serial, patientId };
  } finally {
    lock.releaseLock();
  }
}

function sheetFields_(register) {
  const fields = fieldsFor(register);
  const original = fields.filter(field => /^c\d+$/.test(field.id));
  const added = fields.filter(field => !/^c\d+$/.test(field.id) && field.id !== 'muac');
  return [...original, ...added, { id: 'dobSource', label: 'Date of birth source' }, ...fields.filter(field => field.id === 'muac')];
}

function headers_(register) {
  return ['Submission ID', 'Submitted at', 'Submitted by', 'DQA flags', 'Serial key', ...sheetFields_(register).map(field => field.sheetLabel || field.label)];
}

function verifyHeaders_(sheet, headers, register) {
  const last = sheet.getLastColumn();
  const actual = sheet.getRange(1, 1, 1, Math.min(last, headers.length)).getValues()[0];
  const originalLength = 5 + fieldsFor(register).filter(field => /^c\d+$/.test(field.id)).length;
  const fields = sheetFields_(register);
  if (actual.length < originalLength || actual.some((header, index) =>
    header !== headers[index] && !(fields[index - 5]?.sheetLabel && header === fields[index - 5].label))) {
    throw new Error('This tab has unexpected headers. Contact your PHD administrator.');
  }
}

function patientRows_(sheet, register, patientId) {
  const column = headers_(register).indexOf('Patient ID') + 1;
  if (sheet.getLastColumn() < column || sheet.getLastRow() < 2) return [];
  if (sheet.getRange(1, column).getValue() !== 'Patient ID') return [];
  return sheet.getRange(2, column, sheet.getLastRow() - 1, 1).createTextFinder(patientId)
    .matchCase(true).matchEntireCell(true).findAll().map(cell => cell.getRow());
}

function recordFromRow_(register, row) {
  const payload = Object.fromEntries(sheetFields_(register).map((field, index) => [field.id, row[index + 5] || '']));
  return { tab: register.tab, receipt: row[0], submitted: row[1], operator: row[2], flags: row[3], values: payload };
}

function listRecords(token, tab, cursor) {
  const operator = operator_(token, tab, 'read');
  const register = schema.registers.find(item => item.tab === tab);
  const sheet = SpreadsheetApp.openById(operator.spreadsheetId).getSheetByName(tab);
  if (!sheet || sheet.getLastRow() < 2) return { records: [], next: null };
  const headers = headers_(register);
  verifyHeaders_(sheet, headers, register);
  if (cursor !== null && (!Number.isSafeInteger(cursor) || cursor < 2)) throw new Error('Invalid page.');
  const end = Math.min(cursor ?? sheet.getLastRow(), sheet.getLastRow());
  const begin = Math.max(2, end - 49);
  const records = sheet.getRange(begin, 1, end - begin + 1, Math.min(headers.length, sheet.getLastColumn())).getDisplayValues()
    .reverse().filter(row => row[0] && (operator.readScope === 'all' || row[2] === operator.userId))
    .map(row => recordFromRow_(register, row));
  return { records, next: begin > 2 ? begin - 1 : null };
}

// Search every register the signed-in reviewer may read, without returning other patients' rows.
function findPatientRecords(token, patientId, cursor) {
  if (!patientIdValid(patientId)) throw new Error('Invalid Patient ID.');
  if (cursor !== null && (!Number.isSafeInteger(cursor?.index) || cursor.index < 0 ||
      !Number.isSafeInteger(cursor.row) || cursor.row < 2)) throw new Error('Invalid page.');
  const operator = operator_(token, null, 'search');
  const workbook = SpreadsheetApp.openById(operator.spreadsheetId);
  const records = [];
  for (let index = cursor?.index ?? 0; index < schema.registers.length; index++) {
    const register = schema.registers[index];
    const rule = operator.permissions[register.tab];
    if (!rule || rule.read === 'none') continue;
    const sheet = workbook.getSheetByName(register.tab);
    if (!sheet) continue;
    const rows = patientRows_(sheet, register, patientId)
      .filter(row => index !== cursor?.index || row <= cursor.row).sort((a, b) => b - a);
    if (!rows.length) continue;
    const headers = headers_(register);
    verifyHeaders_(sheet, headers, register);
    for (const rowNumber of rows) {
      const row = sheet.getRange(rowNumber, 1, 1, Math.min(headers.length, sheet.getLastColumn())).getDisplayValues()[0];
      if (!row[0] || (rule.read === 'own' && row[2] !== operator.userId)) continue;
      if (records.length === 50) return { records, next: { index, row: rowNumber } };
      records.push(recordFromRow_(register, row));
    }
  }
  return { records, next: null };
}
