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

const schema = {"registers":[{"tab":"OPD","title":"Outpatient department","description":"Consultations, examinations and treatment","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Type of Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/ Village","type":"text"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Assessment","fields":[{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"BP","sheetLabel":"BP"},{"id":"muac","label":"MUAC (mm)","type":"number","min":0},{"id":"c16","label":"Respiratory Rate","type":"number","min":0},{"id":"c17","label":"Pulse Rate","type":"number","min":0},{"id":"c18","label":"Temp","type":"number","min":0},{"id":"c19","label":"Under-5 Weight(kg)","type":"number","min":0},{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true}]},{"title":"Diagnosis and care","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text"},{"id":"c24","label":"Secondary Diagnosis","type":"text"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"cvdChoice","label":"CVD Risk Percentage (Non Lab Based)","type":"select","options":"cvdChoice"},{"id":"c29","label":"CVD Risk Percentage (Non Lab Based)","type":"number","min":0,"max":100,"displayLabel":"CVD risk (%)","when":"cvdChoice"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c31","label":"Follow up outcome/Date","type":"textarea","when":"c8","whenValue":"FC"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"}]}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"NCD","title":"Noncommunicable diseases","description":"Assessments, counselling and follow-up","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Type of Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/Village","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"c12","label":"Camp/ Upazila","type":"text","campLocation":"camp","communityField":"c9"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Assessment","fields":[{"id":"c13","label":"Person with Disability","type":"select","options":"yesno"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability"},{"id":"c15","label":"BP","type":"text"},{"id":"c16","label":"RR","type":"number","min":0},{"id":"c17","label":"PR","type":"number","min":0},{"id":"c18","label":"Temp","type":"number","min":0},{"id":"c19","label":"Patient Complaint","type":"textarea"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c20","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c21","label":"Lab Investigation/ Examination findings","type":"textarea"}]},{"title":"Diagnosis and risk","fields":[{"id":"c22","label":"Primary Diagnosis","type":"text"},{"id":"c23","label":"Disease-01","type":"select","options":"ncd","searchable":true},{"id":"c24","label":"Disease-02","type":"select","options":"ncd","searchable":true},{"id":"c25","label":"Disease-03","type":"select","options":"ncd","searchable":true},{"id":"c26","label":"Disease-04","type":"select","options":"ncd","searchable":true},{"id":"c27","label":"CVD Risk Percentage          (Lab Based)","type":"number","min":0,"max":100},{"id":"cvdChoice","label":"CVD Risk Percentage (Non Lab Based)","type":"select","options":"cvdChoice"},{"id":"c28","label":"CVD Risk Percentage          (Non Lab Based)","type":"number","min":0,"max":100,"displayLabel":"CVD risk (%)","when":"cvdChoice"}]},{"title":"Follow-up and treatment","fields":[{"id":"c29","label":"Lifestyle counselling provided","type":"select","options":"binary"},{"id":"c30","label":"Follow-up RBS (mmol/L)","type":"number","min":0},{"id":"c31","label":"Stopped tobacco","type":"select","options":"binary"},{"id":"c32","label":"Medication taken yesterday","type":"select","options":"binary"},{"id":"c33","label":"Change in medication","type":"select","options":"binary"},{"id":"c34","label":"Uninterrupted NCD treatment","type":"select","options":"binary"},{"id":"c35","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c36","label":"Follow-up outcome / date","type":"textarea","when":"c8","whenValue":"FC"},{"id":"c37","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c38","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c39","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c40","label":"Remarks","type":"textarea"}]},{"title":"Lifestyle and measurements","fields":[{"id":"c41","label":"Current use of Tobacco","type":"select","options":"tobacco"},{"id":"c42","label":"Current Use of Added Salt","type":"select","options":"binary"},{"id":"c43","label":"Weight (kg)","type":"number","min":0},{"id":"c44","label":"Height (cm)","type":"number","min":0},{"id":"c45","label":"BMI (kg/m²)","type":"calculated","min":0},{"id":"c46","label":"Assessment RBS (mmol/L)","type":"number","min":0},{"id":"c47","label":"Serum creatinine (mg/dL)","type":"number","min":0}]}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"c10","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"Referred In","title":"Referred in","description":"Incoming referrals and services received","groups":[{"title":"Referral and identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Client ID / referral form number","type":"text"},{"id":"c3","label":"Date","type":"date","required":true,"past":true},{"id":"c4","label":"Time","type":"time"},{"id":"c5","label":"Name Of Patient","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c6","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c7","label":"Sex","type":"select","options":"sex","required":true},{"id":"c8","label":"Contact (Number)","type":"text"},{"id":"c9","label":"Sub-block/ Village","type":"text","campLocation":"subblock"},{"id":"c10","label":"Houshold Number/ Union","type":"text"},{"id":"c11","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"addressCommunity","label":"Community","type":"select","locationExtension":true,"options":"community"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"refugeeProgress","label":"ProGres ID","type":"text","identityExtension":true},{"id":"refugeeFcn","label":"FCN","type":"text","identityExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Receiving details","fields":[{"id":"c12","label":"Diagnosis at Initiating Facility","type":"text"},{"id":"c13","label":"Summary of Service Received at Initiating Facility","type":"textarea"},{"id":"c14","label":"Referred From","type":"text","required":true}]}],"ageField":"c6","clinicalLocation":{"community":"addressCommunity","refugee":{"upazila":"refugeeUpazila","camp":"c11","block":"campBlock","subblock":"c9","household":"c10"},"host":{"upazila":"c11","union":"c10","ward":"hostWard","village":"c9"}},"clinicalIdentity":{"progress":"refugeeProgress","fcn":"refugeeFcn","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"Referred Out","title":"Referred out","description":"Outgoing referrals and follow-up outcomes","groups":[{"title":"Referral and identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Number on Referral Form","type":"text"},{"id":"c3","label":"OPD Register Serial","type":"text"},{"id":"c4","label":"Date","type":"date","required":true,"past":true},{"id":"c5","label":"Time","type":"time"},{"id":"c6","label":"Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c7","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c8","label":"Sex","type":"select","options":"sex","required":true},{"id":"c9","label":"Sub-block/ Village","type":"text","campLocation":"subblock"},{"id":"c10","label":"Houshold Number/ Union","type":"text"},{"id":"c11","label":"Camp/ Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"addressCommunity","label":"Community","type":"select","locationExtension":true,"options":"community"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"refugeeProgress","label":"ProGres ID","type":"text","identityExtension":true},{"id":"refugeeFcn","label":"FCN","type":"text","identityExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Transfer and follow-up","fields":[{"id":"c12","label":"Patient Complaint","type":"textarea"},{"id":"c13","label":"Name of Attendents & Contact Number","type":"text"},{"id":"c14","label":"Reason Of Refer","type":"select","required":true,"options":"referral"},{"id":"c15","label":"Refer Hospital","type":"text","required":true},{"id":"c16","label":"F/U Outcome","type":"textarea"},{"id":"c17","label":"Remarks","type":"textarea"}]}],"ageField":"c7","clinicalLocation":{"community":"addressCommunity","refugee":{"upazila":"refugeeUpazila","camp":"c11","block":"campBlock","subblock":"c9","household":"c10"},"host":{"upazila":"c11","union":"c10","ward":"hostWard","village":"c9"}},"clinicalIdentity":{"progress":"refugeeProgress","fcn":"refugeeFcn","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"PWD","title":"Persons with disabilities","description":"Disability register and consultations","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN","type":"text"},{"id":"c7","label":"Progress ID/ NID","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/ Village","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","communityField":"c9"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Consultation details","fields":[{"id":"c13","label":"Chief Complains","type":"textarea","displayLabel":"Patient Complaint"},{"id":"c14","label":"Types of Disability","type":"select","options":"disability","required":true},{"id":"c15","label":"Remarks","type":"textarea"},{"id":"c16","label":"Clinician On Day","type":"select","options":"clinician","searchable":true}]}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"c10","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"Circumcision","title":"Circumcision","description":"Procedure register and follow-up","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"AGE","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"MOHA / Progress ID / NID","type":"text"},{"id":"c8","label":"Address","type":"textarea"},{"id":"c9","label":"Person with Disability","type":"select","options":"yesno"},{"id":"addressCommunity","label":"Community","type":"select","locationExtension":true,"options":"community"},{"id":"addressCamp","label":"Camp","type":"text","locationExtension":true,"campLocation":"camp"},{"id":"addressBlock","label":"Block","type":"text","locationExtension":true,"campLocation":"block"},{"id":"addressSubBlock","label":"Sub-block","type":"text","locationExtension":true,"campLocation":"subblock"},{"id":"hostUpazila","label":"Upazila","type":"text","locationExtension":true},{"id":"hostUnion","label":"Union","type":"text","locationExtension":true},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"hostVillage","label":"Village","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Assessment and treatment","fields":[{"id":"c10","label":"RR","type":"number","min":0},{"id":"c11","label":"PR","type":"number","min":0},{"id":"c12","label":"Temp","type":"number","min":0},{"id":"c13","label":"Patient Complaint","type":"textarea"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c14","label":"Past/Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c15","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c16","label":"Diagnosis","type":"text"},{"id":"c17","label":"Medication","type":"textarea","medicationPicker":true}]},{"title":"Referral and follow-up","fields":[{"id":"c18","label":"Referral Reason","type":"text"},{"id":"c19","label":"Referred From","type":"text"},{"id":"c20","label":"Referred To","type":"text"},{"id":"c21","label":"Follow up outcome","type":"textarea"},{"id":"c22","label":"Clinical site","type":"text","fixed":"MCH"},{"id":"c23","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c24","label":"Registrar","type":"select","options":"registrar","searchable":true}]}],"ageField":"c4","clinicalLocation":{"community":"addressCommunity","refugee":{"upazila":"refugeeUpazila","camp":"addressCamp","block":"addressBlock","subblock":"addressSubBlock"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"},"address":"c8"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"Hep-C","title":"Hepatitis C","description":"Treatment and follow-up milestones","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"1st Visit Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age (years)","type":"age","min":0,"max":125,"required":true,"displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"MOHA / Progress ID / NID","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Community","type":"select","options":"community"},{"id":"c10","label":"Address","type":"textarea"},{"id":"c11","label":"Camp No","type":"text","campLocation":"camp","communityField":"c9"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c12","label":"Person with Disability","type":"select","options":"yesno"},{"id":"hostUpazila","label":"Upazila","type":"text","locationExtension":true},{"id":"hostUnion","label":"Union","type":"text","locationExtension":true},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"hostVillage","label":"Village","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Assessment and treatment","fields":[{"id":"c13","label":"BP","type":"text"},{"id":"c14","label":"RR","type":"number","min":0},{"id":"c15","label":"PR","type":"number","min":0},{"id":"c16","label":"Temp","type":"number","min":0},{"id":"c17","label":"Patient Complaint","type":"textarea"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c18","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c19","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c20","label":"CVD Risk % (>40 Years old)","type":"number","min":0,"max":100},{"id":"c21","label":"Primary Diagnosis","type":"text"},{"id":"c22","label":"Secondary Diagnosis","type":"text"},{"id":"c23","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c24","label":"Regimen Weeks","type":"number","min":0}]},{"title":"Follow-up visits","fields":[{"id":"c25","label":"1st Follow-Up Visit","type":"date"},{"id":"c26","label":"2nd Follow-Up Visit","type":"date"},{"id":"c27","label":"3rd Follow-Up Visit","type":"date"},{"id":"c28","label":"12 Weeks Completed Dose Receive Date","type":"date"},{"id":"c29","label":"4th Follow-Up Visit","type":"date"},{"id":"c30","label":"5th Follow-Up Visit","type":"date"},{"id":"c31","label":"6th Follow-Up Visit","type":"date"},{"id":"c32","label":"24 Weeks Completed Dose Receive Date","type":"date"},{"id":"c33","label":"Post-assessment sample collection","type":"date","displayLabel":"Post-Assessment Sample Collection Date"},{"id":"c34","label":"Post-assessment report on EWARS","type":"select","displayLabel":"Post-Assessment Report on EWRS","options":"ewars"}]},{"title":"Treatment outcome","fields":[{"id":"c35","label":"Treatment Status","type":"select","options":"treatment"},{"id":"c36","label":"Clinical site","type":"text","fixed":"MCH"},{"id":"c37","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c38","label":"Remarks","type":"textarea"}]}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c11","block":"campBlock","subblock":"campSubBlock"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"},"address":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"IYCF - Pregnant Women","title":"IYCF-E · Pregnant women","description":"Pregnancy assessment, measurements and counselling.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Pregnant Women (PW)"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"ageUnit":"years"},{"id":"beneficiaryAgeCategory","label":"Age category","type":"calculated","calculation":"ageCategory","derivedFrom":["c4"]},{"id":"c5","label":"Sex","type":"calculated","calculation":"femaleAgeBand","derivedFrom":["c4"],"options":"sex"},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text"}]},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostUpazila","label":"Host upazila","type":"text"},{"id":"hostUnion","label":"Host union / municipality","type":"text"},{"id":"hostWard","label":"Host ward","type":"text"},{"id":"hostVillage","label":"Host village / para","type":"text"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Pregnancy and nutrition","fields":[{"id":"pregnancyWeeks","label":"Gestational age (weeks)","type":"number","min":0,"max":42,"integer":true},{"id":"expectedDelivery","label":"Expected date of delivery","type":"date"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true},{"id":"assessmentType","label":"Assessment type","type":"select","options":"iycfAssessment","searchable":true},{"id":"ancCount","label":"ANC check-up number","type":"number","min":0,"max":100,"integer":true},{"id":"maternalHeight","label":"Mother’s height (cm)","type":"number","min":0,"max":300},{"id":"maternalWeight","label":"Mother’s weight (kg)","type":"number","min":0,"max":350},{"id":"maternalMuac","label":"Mother’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"maternalNutrition","label":"Nutritional status","type":"select","options":"iycfNutritionStatus","searchable":true},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up"}]},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH"}]}]},{"tab":"IYCF - CIMAMI 0-6 Months","title":"CIMAMI · 0–6 months","description":"Infant and caregiver assessment and enrolment.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Child, 0–6 months"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":6,"required":true,"ageUnit":"months"},{"id":"ageInMonthsAndDays","label":"Exact age at service","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"]},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text"}]},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostUpazila","label":"Host upazila","type":"text"},{"id":"hostUnion","label":"Host union / municipality","type":"text"},{"id":"hostWard","label":"Host ward","type":"text"},{"id":"hostVillage","label":"Host village / para","type":"text"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Caregiver and enrolment","fields":[{"id":"caregiver","label":"Mother / nurse / caregiver name","type":"text"},{"id":"caregiverAge","label":"Caregiver age (years)","type":"number","min":0,"max":125},{"id":"caregiverAgeCategory","label":"Caregiver age category","type":"calculated","calculation":"ageCategory","derivedFrom":["caregiverAge"]},{"id":"caregiverGender","label":"Caregiver gender from workbook age rule","type":"calculated","calculation":"femaleAgeBand","derivedFrom":["caregiverAge"]},{"id":"fatherName","label":"Father / husband name","type":"text"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true},{"id":"infChild","label":"Registered in INF (child)","type":"select","options":"yesno","searchable":true},{"id":"infMother","label":"Registered in INF (mother)","type":"select","options":"yesno","searchable":true},{"id":"pncCount","label":"Number of PNC check-ups","type":"number","min":0,"max":10,"integer":true},{"id":"cmamiEnrolment","label":"CMAMI enrolment","type":"select","options":"yesno","searchable":true}]},{"title":"Infant and maternal measurements","fields":[{"id":"childHeight","label":"Child’s length / height (cm)","type":"number","min":0,"max":250},{"id":"childWeight","label":"Child’s weight (kg)","type":"number","min":0,"max":150},{"id":"childMuac","label":"Child’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"oedema","label":"Child’s oedema","type":"select","options":"iycfOedema","searchable":true},{"id":"childWhz","label":"Child’s nutritional status (WHZ)","type":"select","options":"iycfNutritionStatus","searchable":false},{"id":"maternalHeight","label":"Mother’s height (cm)","type":"number","min":0,"max":300},{"id":"maternalWeight","label":"Mother’s weight (kg)","type":"number","min":0,"max":350},{"id":"maternalMuac","label":"Mother’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"maternalNutrition","label":"Mother’s nutritional status from MUAC","type":"calculated","calculation":"maternalMuac","derivedFrom":["maternalMuac"]},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up"}]},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH"}]}]},{"tab":"IYCF - Growth Monitoring 24-59","title":"Growth monitoring · 24–59 months","description":"Growth measurements, nutrition status and counselling.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Child, 24–59 months"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":24,"max":59,"required":true,"ageUnit":"months"},{"id":"ageInMonthsAndDays","label":"Exact age at service","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"]},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text"}]},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostUpazila","label":"Host upazila","type":"text"},{"id":"hostUnion","label":"Host union / municipality","type":"text"},{"id":"hostWard","label":"Host ward","type":"text"},{"id":"hostVillage","label":"Host village / para","type":"text"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Growth monitoring","fields":[{"id":"householdNumber","label":"Household number (host, if applicable)","type":"text","when":"c9","whenValue":"HC"},{"id":"caregiver","label":"Mother / nurse / caregiver name","type":"text"},{"id":"fatherName","label":"Father / husband name","type":"text"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true},{"id":"registeredInf","label":"Registered in INF","type":"select","options":"yesno","searchable":true},{"id":"childHeight","label":"Child’s length / height (cm)","type":"number","min":0,"max":250},{"id":"childWeight","label":"Child’s weight (kg)","type":"number","min":0,"max":150},{"id":"childMuac","label":"Child’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"oedema","label":"Child’s oedema","type":"select","options":"iycfOedema","searchable":true},{"id":"childWhz","label":"Child’s nutritional status (WHZ)","type":"select","options":"iycfNutritionStatus","searchable":false},{"id":"childMuacStatus","label":"Child’s nutritional status from MUAC","type":"calculated","calculation":"childMuac","derivedFrom":["childMuac"]},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up"}]},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH"}]}]},{"tab":"IYCF - Child 6-23 Months","title":"IYCF-E · 6–23 months","description":"Feeding assessment, growth measurements and counselling.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Child, 6–23 months"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":6,"max":23,"required":true,"ageUnit":"months"},{"id":"ageInMonthsAndDays","label":"Exact age at service","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2"]},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text"}]},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostUpazila","label":"Host upazila","type":"text"},{"id":"hostUnion","label":"Host union / municipality","type":"text"},{"id":"hostWard","label":"Host ward","type":"text"},{"id":"hostVillage","label":"Host village / para","type":"text"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Caregiver and assessment","fields":[{"id":"householdNumber","label":"Household number (host, if applicable)","type":"text","when":"c9","whenValue":"HC"},{"id":"caregiver","label":"Mother / nurse / caregiver name","type":"text"},{"id":"caregiverAge","label":"Caregiver age (years)","type":"number","min":0,"max":125},{"id":"caregiverAgeCategory","label":"Caregiver age category","type":"calculated","calculation":"ageCategory","derivedFrom":["caregiverAge"]},{"id":"caregiverGender","label":"Caregiver gender from workbook age rule","type":"calculated","calculation":"femaleAgeBand","derivedFrom":["caregiverAge"]},{"id":"fatherName","label":"Father / husband name","type":"text"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true},{"id":"fullAssessment","label":"Underwent full IYCF assessment","type":"select","options":"yesno","searchable":true},{"id":"registeredInf","label":"Registered in INF","type":"select","options":"yesno","searchable":true}]},{"title":"Child and maternal measurements","fields":[{"id":"childHeight","label":"Child’s length / height (cm)","type":"number","min":0,"max":250},{"id":"childWeight","label":"Child’s weight (kg)","type":"number","min":0,"max":150},{"id":"childMuac","label":"Child’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"oedema","label":"Child’s oedema","type":"select","options":"iycfOedema","searchable":true},{"id":"childWhz","label":"Child’s nutritional status (WHZ)","type":"select","options":"iycfNutritionStatus","searchable":false},{"id":"childMuacStatus","label":"Child’s nutritional status from MUAC","type":"calculated","calculation":"childMuac","derivedFrom":["childMuac"]},{"id":"maternalHeight","label":"Mother’s height (cm)","type":"number","min":0,"max":300},{"id":"maternalWeight","label":"Mother’s weight (kg)","type":"number","min":0,"max":350},{"id":"maternalMuac","label":"Mother’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"maternalNutrition","label":"Mother’s nutritional status from MUAC","type":"calculated","calculation":"maternalMuac","derivedFrom":["maternalMuac"]},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up"}]},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH"}]}]},{"tab":"IYCF - Referral Out","title":"IYCF-E · Referral out","description":"Outgoing referrals and follow-up outcomes.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text"}]},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostUpazila","label":"Host upazila","type":"text"},{"id":"hostUnion","label":"Host union / municipality","type":"text"},{"id":"hostWard","label":"Host ward","type":"text"},{"id":"hostVillage","label":"Host village / para","type":"text"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Referral details","fields":[{"id":"referralNumber","label":"Number on referral form","type":"text"},{"id":"referralTime","label":"Time","type":"time"},{"id":"attendant","label":"Attendant name","type":"text"},{"id":"attendantPhone","label":"Attendant contact number","type":"text","inputMode":"tel"},{"id":"referralDiagnosis","label":"Diagnosis","type":"textarea","writingTopic":"notes"},{"id":"referralReason","label":"Reason for referral","type":"textarea","writingTopic":"notes"},{"id":"referralHospital","label":"Referral hospital","type":"text"},{"id":"referralName","label":"Referral name","type":"text"},{"id":"referralOutcome","label":"Follow-up outcome","type":"textarea","writingTopic":"notes"}]},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH"}]}]},{"tab":"Emergency Day Shift","title":"Emergency Day Shift","description":"Emergency encounters, management, referrals and follow-up.","department":"emergency","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"emergencyShift","label":"Shift","type":"text","fixed":"Day Shift"},{"id":"arrivalTime","label":"Arrival time (if available)","type":"time"},{"id":"c3","label":"Patient name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"emergencyAgeBand","label":"Reporting age band","type":"calculated","calculation":"emergencyAgeBand","derivedFrom":["c4"]},{"id":"c8","label":"Consultation","type":"select","options":"consultation","required":true}]},{"title":"Community, address and disability","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"c10","label":"Sub-block/ Village","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13"}]},{"title":"Complaint, examination and measurements","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","required":true},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"physicalExam","label":"Physical examination","type":"textarea","writingTopic":"findings"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"Blood pressure (mmHg)","sheetLabel":"BP"},{"id":"muac","label":"MUAC (mm)","type":"number","min":0,"displayLabel":"MUAC (mm)"},{"id":"c16","label":"Respiratory Rate","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)"},{"id":"c17","label":"Pulse Rate","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)"},{"id":"c18","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)"},{"id":"c19","label":"Under-5 Weight(kg)","type":"number","min":0,"displayLabel":"Under-5 weight (kg)"},{"id":"emergencyCvdRisk","label":"Recorded CVD risk (%)","type":"number","min":0,"max":100,"placeholder":"e.g. 12.5","hint":"Enter the percentage already recorded in the clinical assessment. For example, enter 12.5 for 12.5%. Use a number from 0 to 100, or leave blank if it has not been assessed."}]},{"title":"Diagnosis and emergency management","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Provisional diagnosis","sheetLabel":"Provisional diagnosis","writingTopic":"provisionalDiagnosis"},{"id":"c24","label":"Secondary Diagnosis","type":"text","displayLabel":"Additional diagnosis","sheetLabel":"Additional diagnosis","writingTopic":"additionalDiagnosis"},{"id":"differentialDiagnosis","label":"Differential diagnosis","type":"textarea","writingTopic":"differentialDiagnosis"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"emergencyService","label":"Emergency service category","type":"select","options":"emergencyService","searchable":true},{"id":"emergencyOtherService","label":"Specify the other emergency service","type":"textarea","when":"emergencyService","whenValue":"Others","required":true},{"id":"emergencyManagement","label":"Emergency management recorded","type":"textarea","writingTopic":"emergencyManagement"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true}]},{"title":"Referral and follow-up","fields":[{"id":"emergencyReferralIn","label":"Received from a referral?","type":"select","options":"yesno"},{"id":"emergencyReferralSource","label":"Referring facility, CHW or other service","type":"textarea","when":"emergencyReferralIn"},{"id":"emergencyReferralOut","label":"Referred onward?","type":"select","options":"yesno"},{"id":"emergencyReferralDestination","label":"Referral destination","type":"textarea","when":"emergencyReferralOut"},{"id":"emergencyReferralReason","label":"Referral reason","type":"textarea","when":"emergencyReferralOut"},{"id":"emergencyFollowUpDate","label":"Follow-up plan date","type":"date"},{"id":"emergencyFollowUpOutcome","label":"Follow-up outcome","type":"textarea","when":"c8","whenValue":"FC"}]},{"title":"Staff and notes","fields":[{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"}]}]},{"tab":"Emergency Night Shift","title":"Emergency Night Shift","description":"Emergency encounters, management, referrals and follow-up.","department":"emergency","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and patient identification","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"emergencyShift","label":"Shift","type":"text","fixed":"Night Shift"},{"id":"arrivalTime","label":"Arrival time (if available)","type":"time"},{"id":"c3","label":"Patient name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"emergencyAgeBand","label":"Reporting age band","type":"calculated","calculation":"emergencyAgeBand","derivedFrom":["c4"]},{"id":"c8","label":"Consultation","type":"select","options":"consultation","required":true}]},{"title":"Community, address and disability","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"c10","label":"Sub-block/ Village","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability","when":"c13"}]},{"title":"Complaint, examination and measurements","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint","required":true},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"physicalExam","label":"Physical examination","type":"textarea","writingTopic":"findings"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"Blood pressure (mmHg)","sheetLabel":"BP"},{"id":"muac","label":"MUAC (mm)","type":"number","min":0,"displayLabel":"MUAC (mm)"},{"id":"c16","label":"Respiratory Rate","type":"number","min":0,"displayLabel":"Respiratory rate (breaths/min)"},{"id":"c17","label":"Pulse Rate","type":"number","min":0,"displayLabel":"Pulse rate (beats/min)"},{"id":"c18","label":"Temp","type":"number","min":0,"displayLabel":"Temperature (°C)"},{"id":"c19","label":"Under-5 Weight(kg)","type":"number","min":0,"displayLabel":"Under-5 weight (kg)"},{"id":"emergencyCvdRisk","label":"Recorded CVD risk (%)","type":"number","min":0,"max":100,"placeholder":"e.g. 12.5","hint":"Enter the percentage already recorded in the clinical assessment. For example, enter 12.5 for 12.5%. Use a number from 0 to 100, or leave blank if it has not been assessed."}]},{"title":"Diagnosis and emergency management","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text","displayLabel":"Provisional diagnosis","sheetLabel":"Provisional diagnosis","writingTopic":"provisionalDiagnosis"},{"id":"c24","label":"Secondary Diagnosis","type":"text","displayLabel":"Additional diagnosis","sheetLabel":"Additional diagnosis","writingTopic":"additionalDiagnosis"},{"id":"differentialDiagnosis","label":"Differential diagnosis","type":"textarea","writingTopic":"differentialDiagnosis"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"emergencyService","label":"Emergency service category","type":"select","options":"emergencyService","searchable":true},{"id":"emergencyOtherService","label":"Specify the other emergency service","type":"textarea","when":"emergencyService","whenValue":"Others","required":true},{"id":"emergencyManagement","label":"Emergency management recorded","type":"textarea","writingTopic":"emergencyManagement"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true}]},{"title":"Referral and follow-up","fields":[{"id":"emergencyReferralIn","label":"Received from a referral?","type":"select","options":"yesno"},{"id":"emergencyReferralSource","label":"Referring facility, CHW or other service","type":"textarea","when":"emergencyReferralIn"},{"id":"emergencyReferralOut","label":"Referred onward?","type":"select","options":"yesno"},{"id":"emergencyReferralDestination","label":"Referral destination","type":"textarea","when":"emergencyReferralOut"},{"id":"emergencyReferralReason","label":"Referral reason","type":"textarea","when":"emergencyReferralOut"},{"id":"emergencyFollowUpDate","label":"Follow-up plan date","type":"date"},{"id":"emergencyFollowUpOutcome","label":"Follow-up outcome","type":"textarea","when":"c8","whenValue":"FC"}]},{"title":"Staff and notes","fields":[{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"}]}]}],"options":{"sex":[{"value":"Boy","label":"Boy"},{"value":"Girl","label":"Girl"},{"value":"Male","label":"Male"},{"value":"Female","label":"Female"},{"value":"GDP","label":"GDP"}],"disability":[{"value":"Vision","label":"Vision"},{"value":"Hearing","label":"Hearing"},{"value":"Mobility / Walking","label":"Mobility / Walking"},{"value":"Cognition / Remembering","label":"Cognition / Remembering"},{"value":"Self-care","label":"Self-care"},{"value":"Communication","label":"Communication"},{"value":"Not applicable","label":"Not applicable"}],"disease":[{"value":"URTI","label":"URTI"},{"value":"Pneumonia","label":"Pneumonia"},{"value":"LRTI","label":"LRTI"},{"value":"Skin diseases","label":"Skin diseases"},{"value":"Acute watery diarrhoea","label":"Acute watery diarrhoea"},{"value":"Gastroenteric problems/PUD","label":"Gastroenteric problems/PUD"},{"value":"Musculoskeletal problem","label":"Musculoskeletal problem"},{"value":"Generalised weakness","label":"Generalised weakness"},{"value":"Urinary tract infection","label":"Urinary tract infection"},{"value":"Others","label":"Others"},{"value":"Measles / rubella","label":"Measles / rubella"},{"value":"Hepatobiliary Diseases","label":"Hepatobiliary Diseases"},{"value":"Eye infection","label":"Eye infection"},{"value":"Eye problem- Acute Eye Injury","label":"Eye problem- Acute Eye Injury"},{"value":"Eye problem Other","label":"Eye problem Other"},{"value":"Ear infection","label":"Ear infection"},{"value":"Intestinal parasitosis","label":"Intestinal parasitosis"},{"value":"Gynaecological disease","label":"Gynaecological disease"},{"value":"Physical assault (Non-GBV)","label":"Physical assault (Non-GBV)"},{"value":"Chicken Pox","label":"Chicken Pox"},{"value":"Dengue (Suspected)","label":"Dengue (Suspected)"},{"value":"Dengue (Confirmed)","label":"Dengue (Confirmed)"},{"value":"Acute bloody diarrhoea","label":"Acute bloody diarrhoea"},{"value":"Mumps","label":"Mumps"},{"value":"Abscess","label":"Abscess"},{"value":"Arthritis","label":"Arthritis"},{"value":"Acute Conditions","label":"Acute Conditions"},{"value":"Dental related complaint","label":"Dental related complaint"},{"value":"Diarrhoea: other","label":"Diarrhoea: other"},{"value":"Acute flaccid paralysis","label":"Acute flaccid paralysis"},{"value":"Meningitis","label":"Meningitis"},{"value":"Acute jaundice syndrome","label":"Acute jaundice syndrome"},{"value":"Hemorrhagic fever","label":"Hemorrhagic fever"},{"value":"Neonatal tetanus","label":"Neonatal tetanus"},{"value":"Tetanus (Adult)","label":"Tetanus (Adult)"},{"value":"Malaria (Suspected)","label":"Malaria (Suspected)"},{"value":"Malaria (Confirmed)","label":"Malaria (Confirmed)"},{"value":"Unexplained fever>38.5oC (101oF)","label":"Unexplained fever>38.5oC (101oF)"},{"value":"SAM with complications","label":"SAM with complications"},{"value":"SAM without complications","label":"SAM without complications"},{"value":"Injuries / Wounds","label":"Injuries / Wounds"},{"value":"Accidents (Including Road accidents)","label":"Accidents (Including Road accidents)"},{"value":"Acute encephalitis syndrome","label":"Acute encephalitis syndrome"},{"value":"AIDS (suspected or confirmed)","label":"AIDS (suspected or confirmed)"},{"value":"Allergic reaction","label":"Allergic reaction"},{"value":"Anaemia","label":"Anaemia"},{"value":"Bites (Dogs)","label":"Bites (Dogs)"},{"value":"Bites (Snake)","label":"Bites (Snake)"},{"value":"Bites (Others)","label":"Bites (Others)"},{"value":"Burns","label":"Burns"},{"value":"Cancer","label":"Cancer"},{"value":"Cardiovascular Disease","label":"Cardiovascular Disease"},{"value":"Cerebrovascular Diseases","label":"Cerebrovascular Diseases"},{"value":"Epilepsy","label":"Epilepsy"},{"value":"Headache/ unspecific Symptom","label":"Headache/ unspecific Symptom"},{"value":"MAM with Complication","label":"MAM with Complication"},{"value":"MAM without complications","label":"MAM without complications"},{"value":"Pertussis","label":"Pertussis"},{"value":"Renal Diseases","label":"Renal Diseases"},{"value":"STI","label":"STI"},{"value":"Suspected COVID-19","label":"Suspected COVID-19"},{"value":"Thyroid Diseases","label":"Thyroid Diseases"},{"value":"Tuberculosis (Known case)","label":"Tuberculosis (Known case)"},{"value":"Tuberculosis (Suspected)","label":"Tuberculosis (Suspected)"},{"value":"Typhoid fever (suspected)","label":"Typhoid fever (suspected)"},{"value":"Wound Infection (Post Operative)","label":"Wound Infection (Post Operative)"},{"value":"Cholera","label":"Cholera"},{"value":"Chronic Condition","label":"Chronic Condition"},{"value":"Congenital Diseases","label":"Congenital Diseases"},{"value":"Diphtheria","label":"Diphtheria"},{"value":"Alcohol or other substance use disorder","label":"Alcohol or other substance use disorder"},{"value":"Dementia or delirium","label":"Dementia or delirium"},{"value":"Epilepsy or seizure","label":"Epilepsy or seizure"},{"value":"Developmental disorder or intellectual disability","label":"Developmental disorder or intellectual disability"},{"value":"Medically unexplained somatic complaint","label":"Medically unexplained somatic complaint"},{"value":"Moderate to severe emotional disorder","label":"Moderate to severe emotional disorder"},{"value":"Psychosis (including bipolar disorder)","label":"Psychosis (including bipolar disorder)"},{"value":"Self-harm or suicidal thoughts/Suicide","label":"Self-harm or suicidal thoughts/Suicide"},{"value":"Other psychological complaint","label":"Other psychological complaint"},{"value":"Not Applicable","label":"Not Applicable"}],"ncd":[{"value":"COPD","label":"COPD"},{"value":"Asthma","label":"Asthma"},{"value":"Diabetes (DM)","label":"Diabetes (DM)"},{"value":"Hypertension (HTN)","label":"Hypertension (HTN)"},{"value":"Cardiovascular Disease","label":"Cardiovascular Disease"},{"value":"Not Applicable","label":"Not Applicable"}],"yesno":[{"value":"Yes","label":"Yes"},{"value":"No","label":"No"}],"binary":[{"value":"Yes","label":"Yes"},{"value":"No","label":"No"},{"value":"NM","label":"NM"}],"tobacco":[{"value":"Yes","label":"Yes"},{"value":"No","label":"No"}],"referral":[{"value":"Diagnostic Testing","label":"Diagnostic Testing"},{"value":"Surgical Service","label":"Surgical Service"},{"value":"Medical Service","label":"Medical Service"},{"value":"N/A","label":"N/A"}],"status":[{"value":"Red","label":"Red · High priority"},{"value":"Yellow","label":"Yellow · Medium priority"},{"value":"Green","label":"Green · Low priority"}],"consultation":[{"value":"NC","label":"New consultation (NC)"},{"value":"FC","label":"Follow-up consultation (FC)"}],"community":[{"value":"RC","label":"Rohingya community (RC)"},{"value":"HC","label":"Host community (HC)"}],"clinician":[{"value":"Dr. Sadia Afsana Tahin","label":"Dr. Sadia Afsana Tahin"},{"value":"Dr. Mamunur Rashid","label":"Dr. Mamunur Rashid"},{"value":"Dr. Rashedul Islam","label":"Dr. Rashedul Islam"},{"value":"Dr. Sadman Sifat","label":"Dr. Sadman Sifat"},{"value":"Dr. Rozi Nahar","label":"Dr. Rozi Nahar"},{"value":"Dr. Sonalika Mahmud","label":"Dr. Sonalika Mahmud"},{"value":"Dr. Mumtahina Mumu","label":"Dr. Mumtahina Mumu"},{"value":"Dr. Sagar Sharma","label":"Dr. Sagar Sharma"},{"value":"Dr. Mahbuba Akter","label":"Dr. Mahbuba Akter"},{"value":"MA Fazlul Hoque","label":"MA Fazlul Hoque"},{"value":"MA Noor Nobi","label":"MA Noor Nobi"},{"value":"MA Riyanka Sarker","label":"MA Riyanka Sarker"},{"value":"MA Salma Akter","label":"MA Salma Akter"},{"value":"MA Shohel Rana","label":"MA Shohel Rana"},{"value":"Nurse Jayson Baskey","label":"Nurse Jayson Baskey"},{"value":"Dr. Russel Uddin","label":"Dr. Russel Uddin"},{"value":"Nur. Tory Khatun","label":"Nur. Tory Khatun"},{"value":"Nur. Tona Chakma","label":"Nur. Tona Chakma"},{"value":"OT Inc. Md Akramuzzaman","label":"OT Inc. Md Akramuzzaman"},{"value":"Nur. Noel Mandol","label":"Nur. Noel Mandol"},{"value":"MA Abu Saleh","label":"MA Abu Saleh"},{"value":"MA Nasir Uddin","label":"MA Nasir Uddin"},{"value":"Nurse Tamil Hossain","label":"Nurse Tamil Hossain"},{"value":"Dr. Bipasha Chambugong","label":"Dr. Bipasha Chambugong"},{"value":"Dr. Md Rabiul Hasan Khandaker","label":"Dr. Md Rabiul Hasan Khandaker"},{"value":"Dr. Laila Alam","label":"Dr. Laila Alam"},{"value":"Dr. Rehena Sultana Keya","label":"Dr. Rehena Sultana Keya"},{"value":"Dr. Namira Rahman","label":"Dr. Namira Rahman"},{"value":"MA Naeem Ahmed","label":"MA Naeem Ahmed"},{"value":"Dr. Fatema Binte Maksud","label":"Dr. Fatema Binte Maksud"},{"value":"Dr. Fatema Rahman","label":"Dr. Fatema Rahman"},{"value":"Dr. Tahmina Akter","label":"Dr. Tahmina Akter"},{"value":"Dr. Sumaiya Zinnat Prova","label":"Dr. Sumaiya Zinnat Prova"},{"value":"Dr. Mehedi Hasan","label":"Dr. Mehedi Hasan"},{"value":"Dr. Nafiul Alam","label":"Dr. Nafiul Alam"},{"value":"Dr. Shohag","label":"Dr. Shohag"},{"value":"Dr. Abu Mahmud Rayhan","label":"Dr. Abu Mahmud Rayhan"},{"value":"Dr. Ohidul Islam","label":"Dr. Ohidul Islam"},{"value":"Dr. Raihan Zannat","label":"Dr. Raihan Zannat"},{"value":"Dr. Priunka Dutta","label":"Dr. Priunka Dutta"},{"value":"Dr. Debasree Das","label":"Dr. Debasree Das"},{"value":"Dr. Md Tajwar Rahman Khan","label":"Dr. Md Tajwar Rahman Khan"},{"value":"MA Joyonto Biswas","label":"MA Joyonto Biswas"}],"registrar":[{"value":"Biswajit Chandra Paul","label":"Biswajit Chandra Paul"},{"value":"Harun Rashid","label":"Harun Rashid"},{"value":"Hridoy Karmakar","label":"Hridoy Karmakar"},{"value":"Omme Sufina","label":"Omme Sufina"},{"value":"Raihan Riaz","label":"Raihan Riaz"},{"value":"Saiful Islam","label":"Saiful Islam"},{"value":"Shah Imran Nayem","label":"Shah Imran Nayem"},{"value":"Tonmoy Dey","label":"Tonmoy Dey"},{"value":"Var Mawi Kim","label":"Var Mawi Kim"},{"value":"Younus Arfat","label":"Younus Arfat"},{"value":"Zamal Uddin Babul","label":"Zamal Uddin Babul"}],"cvdChoice":[{"value":"Yes","label":"Yes"},{"value":"Not Applicable","label":"Not Applicable"}],"ewars":[{"value":"Reported","label":"Reported"},{"value":"Not Reported Yet","label":"Not Reported Yet"}],"treatment":[{"value":"Ongoing","label":"Ongoing"},{"value":"Completed","label":"Completed"}],"refugeeUpazilas":[{"label":"Teknaf","value":"Teknaf"},{"label":"Ukhiya","value":"Ukhiya"}],"hostIdentification":[{"value":"NID","label":"National ID (NID)"},{"value":"Birth registration","label":"Birth registration"}],"iycfService":[{"label":"New","value":"New"},{"label":"Follow-up","value":"Follow-up"}],"iycfDisability":[{"label":"Hearing","value":"Hearing"},{"label":"Walking","value":"Walking"},{"label":"Remembering","value":"Remembering"},{"label":"Self-care","value":"Self-care"},{"label":"Communication","value":"Communication"},{"label":"Seeing","value":"Seeing"},{"label":"No","value":"No"}],"iycfOedema":[{"label":"No","value":"No"},{"label":"+","value":"+"},{"label":"++","value":"++"},{"label":"+++","value":"+++"}],"iycfAssessment":[{"label":"Only Rapid Assessment","value":"Only Rapid Assessment"},{"label":"Full Assessment","value":"Full Assessment"}],"iycfNutritionStatus":[{"label":"Severe Acute Malnutrition (SAM)","value":"Severe Acute Malnutrition (SAM)"},{"label":"Moderate Acute Malnutrition (MAM)","value":"Moderate Acute Malnutrition (MAM)"},{"label":"Normal Nutritional Status","value":"Normal Nutritional Status"},{"label":"Overweight","value":"Overweight"}],"emergencyService":[{"value":"Dressing","label":"Dressing"},{"value":"Stitch/cut injury","label":"Stitch/cut injury"},{"value":"Burn Case Management","label":"Burn Case Management"},{"value":"Emergency Referral","label":"Emergency Referral"},{"value":"Pass/Drainage","label":"Pass/Drainage"},{"value":"Others","label":"Others"}]}};

const CAMP_UPAZILAS = {"Ukhiya": ["Camp 10", "Camp 11", "Camp 12", "Camp 13", "Camp 14", "Camp 15", "Camp 16", "Camp 17", "Camp 18", "Camp 19", "Camp 1E", "Camp 1W", "Camp 20", "Camp 20 Extension", "Camp 2E", "Camp 2W", "Camp 3", "Camp 4", "Camp 4 Extension", "Camp 5", "Camp 6", "Camp 7", "Camp 8E", "Camp 8W", "Camp 9", "Kutupalong RC"], "Teknaf": ["Camp 21", "Camp 22", "Camp 24", "Camp 25", "Camp 26", "Camp 27", "Nayapara RC"]};
function editableRecordFields(register) {
  return fieldsFor(register).filter(field => !field.fixed &&
    !['calculated', 'serial', 'patientId'].includes(field.type));
}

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
  return typeof value === 'string' && /^PHD-(?:[A-Z0-9]{10}|[A-F0-9]{32})$/.test(value);
}

function patientSearchPrefix(value) {
  const text = value.trim().toUpperCase();
  if (text === 'PHD') return '';
  const suffix = text.replace(/^PHD-/, '');
  return /^[A-Z0-9]{3,32}$/.test(suffix) ? 'PHD-' + suffix : '';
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

function workbookAgeCategory(years) {
  if (years < 5) return '';
  if (years < 10) return '5-9Y';
  if (years < 15) return '10-14Y';
  if (years < 18) return '15-17Y';
  if (years < 20) return '18-19Y';
  if (years < 51) return '20-50Y';
  return years < 60 ? '51-59Y' : '60+Y';
}

function applyRegisterCalculations(register, values, errors, dobValid, serviceDate) {
  for (const field of fieldsFor(register)) {
    if (!field.calculation || field.derivedFrom.some(id => errors[id] || values[id] === '' || values[id] == null)) continue;
    const input = values[field.derivedFrom[0]];
    const number = parseFloat(input);
    switch (field.calculation) {
      case 'emergencyAgeBand': {
        const months = number * (String(input).endsWith(' years') ? 12 : 1);
        values[field.id] = months < 6 ? '0–5 months' : months < 12 ? '6–11 months' :
          months < 60 ? '12–59 months' : months < 120 ? '5–9 years' :
          months < 180 ? '10–14 years' : months < 216 ? '15–17 years' :
          months < 240 ? '18–19 years' : months < 612 ? '20–50 years' :
          months < 720 ? '51–59 years' : '60+ years';
        break;
      }
      case 'ageCategory': values[field.id] = workbookAgeCategory(number); break;
      case 'femaleAgeBand': values[field.id] = number < 18 ? 'Girl' : 'Female'; break;
      case 'childMuac':
      case 'maternalMuac': {
        const child = field.calculation === 'childMuac';
        if (number > 0) values[field.id] = number < (child ? 11.5 : 21) ? 'Severe Acute Malnutrition (SAM)' :
          number < (child ? 12.5 : 23) ? 'Moderate Acute Malnutrition (MAM)' :
          child ? 'Not Wasted' : 'Normal Nutritional Status';
        break;
      }
      case 'ageInMonthsAndDays': {
        if (!dobValid) break;
        const months = Number(ageFromBirth(values.dob, serviceDate, 'months'));
        const [year, month, day] = values.dob.split('-').map(Number);
        const start = new Date(Date.UTC(year, month - 1 + months, 1));
        const lastDay = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
        start.setUTCDate(Math.min(day, lastDay));
        const days = (Date.parse(serviceDate + 'T00:00:00Z') - start.getTime()) / 86400000;
        values[field.id] = months + ' months ' + days + ' days';
        break;
      }
    }
  }
}

function checkRecord(register, input, today) {
  const values = {};
  const errors = {};
  const warnings = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { values, errors: { record: 'Enter a valid record.' }, warnings };
  }
  const ageField = fieldsFor(register).find(field => field.id === register.ageField);
  const unit = ageField.ageUnit || input[register.ageField + 'unit'];
  const enteredServiceDate = register.serviceDateField && input[register.serviceDateField];
  const serviceDate = validDate(enteredServiceDate) && enteredServiceDate <= today ? enteredServiceDate : today;
  const suppliedDob = input.dobMode === 'age' ? '' : input.dob;
  const validDob = validDate(suppliedDob) && suppliedDob <= serviceDate;
  if (validDob && ['years', 'months'].includes(unit)) {
    input = { ...input, [register.ageField]: ageFromBirth(suppliedDob, serviceDate, unit) };
  } else if (input.dobMode === 'age') {
    input = { ...input, dob: '' };
  }
  const location = register.clinicalLocation;
  const community = location && input[location.community];
  const inactiveLocations = community === 'RC' ? Object.values(location.host).filter(id => !Object.values(location.refugee).includes(id)) :
    community === 'HC' ? Object.values(location.refugee).filter(id => !Object.values(location.host).includes(id)) : [];
  const identity = register.clinicalIdentity;
  const idType = identity && input[identity.hostType];
  const activeHostId = idType === 'NID' ? identity.nid :
    idType === 'Birth registration' ? identity.birthRegistration : '';
  const inactiveIdentifiers = identity ? [
    ...(community === 'HC' && Object.prototype.hasOwnProperty.call(input, identity.hostType) ? [identity.progress, identity.fcn] : []),
    ...(community !== 'HC' ? [identity.holding] : []),
    ...[identity.hostType, identity.nid, identity.birthRegistration].filter(id =>
      community !== 'HC' || (id !== identity.hostType && id !== activeHostId))
  ] : [];
  if (community === 'HC' && activeHostId && !/^\d{1,30}$/.test(String(input[activeHostId] || '').trim())) {
    errors[activeHostId] = 'Enter the number using digits only.';
  }
  if (community === 'RC' && location.refugee.upazila && input[location.refugee.upazila] && typeof CAMP_UPAZILAS !== 'undefined') {
    const key = String(input[location.refugee.camp] || '').toLowerCase().replace(/[\s_-]+/g, '');
    const known = Object.keys(CAMP_UPAZILAS).find(upazila => CAMP_UPAZILAS[upazila].some(camp =>
      camp.toLowerCase().replace(/[\s_-]+/g, '') === key));
    if (known && known !== input[location.refugee.upazila]) errors[location.refugee.camp] = 'Choose a camp in the selected upazila.';
  }
  for (const field of fieldsFor(register)) {
    if (['calculated', 'serial'].includes(field.type) || inactiveLocations.includes(field.id) || inactiveIdentifiers.includes(field.id)) continue;
    if (field.when && input[field.when] !== conditionalValue(field)) continue;
    if (['OPD', 'NCD'].includes(register.tab) && field.id === 'c14' && input.c13 !== 'Yes') {
      if (input.c13 === 'No') values.c14 = 'Not applicable';
      continue;
    }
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
      const maximumInMonths = field.ageUnit === 'months' ? field.max : 125 * 12;
      const max = field.type === 'age' && unit === 'months' ? maximumInMonths : field.max;
      if (!/^\d+(\.\d+)?$/.test(value) || ((field.type === 'age' || field.integer) && !Number.isInteger(number)) || !Number.isFinite(number) || number < field.min || number > (max ?? 1000000)) {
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
    } else if (field.type === 'month' && !/^\d{4}-(?:0[1-9]|1[0-2])$/.test(value)) {
      errors[field.id] = 'Enter a valid reporting month.';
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
  if (register.serviceDateField && validDate(suppliedDob) && suppliedDob > serviceDate) {
    errors.dob = 'Date of birth cannot be after the service date.';
  }
  if (!validDob && values[register.ageField] && !errors[register.ageField] && !errors.dob) {
    values.dob = birthFromAge(age, serviceDate, unit);
    values.dobSource = 'Estimated from age';
  } else if (validDob) {
    values.dobSource = 'Reported';
  }
  const consultation = fieldsFor(register).find(field => field.options === 'consultation');
  const followUp = consultation && values[consultation.id] === 'FC' || register.department === 'iycf' && values.iycfServiceType === 'Follow-up';
  if (followUp && !values.patientId) {
    errors.patientId = 'Enter the Patient ID from an earlier visit for this follow-up.';
  }
  if (['OPD', 'NCD'].includes(register.tab)) {
    if (values.c13 === 'Yes' && (!values.c14 || values.c14 === 'Not applicable')) {
      errors.c14 = 'Choose the applicable disability type.';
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
  if (register.department === 'emergency') {
    if (values.c2 && values.emergencyFollowUpDate && values.emergencyFollowUpDate < values.c2) {
      errors.emergencyFollowUpDate = 'Follow-up date cannot be before the date of service.';
    }
    if (values.emergencyService === 'Emergency Referral' && values.emergencyReferralOut !== 'Yes') {
      errors.emergencyReferralOut = 'Confirm the onward referral for this service.';
    }
    if (values.c4 && !errors.c4) {
      const months = Number(age) * (unit === 'years' ? 12 : 1);
      if (months < 60 && !values.c19) warnings.push('Review the weight entry for this under-five patient.');
      if (months <= 480 && values.emergencyCvdRisk !== '' && !errors.emergencyCvdRisk) {
        errors.emergencyCvdRisk = 'The register records CVD risk only for patients over 40 years.';
      }
    }
    const codes = ['c25','c26','c27','c28'].map(id=>values[id]).filter(code=>code&&code!=='Not Applicable');
    if (new Set(codes).size < codes.length) warnings.push('One or more disease codes repeat.');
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
  if (register.serviceDateField) {
    if (!values.reportingMonth && !errors.reportingMonth && validDate(values[register.serviceDateField])) {
      values.reportingMonth = values[register.serviceDateField].slice(0, 7);
    }
    applyRegisterCalculations(register, values, errors, validDob, serviceDate);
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

const standardRoles_ = {
  'assistant-officer-mis': 'Assistant Officer MIS',
  'officer-mis': 'Officer MIS',
  'program-team': 'Program Team'
};
const isStandardRole_ = role => Object.prototype.hasOwnProperty.call(standardRoles_, role);

function rolePermissions_(name) {
  if (name === 'hr') return {};
  if (hasFullAccess_(name)) return Object.fromEntries(schema.registers.map(register => [
    register.tab, { read: 'all', write: true }
  ]));
  const role = propertyJson_('ROLE.' + name);
  if (!role && isStandardRole_(name)) {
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

const assignableTools_ = {
  staff:'Staff Database', staffEdit:'Staff enrollment and editing', forms:'Form Creator',
  training:'Training Database, invitations and attendance', photo:'Photo Archive',
  review:'Review clinical edit requests'
};

function toolPermissions_(role) {
  if (hasFullAccess_(role)) return Object.keys(assignableTools_);
  if (role === 'hr') return ['staff','staffEdit','forms'];
  const config = propertyJson_('ROLE.' + role);
  if (!Array.isArray(config?.tools)) return role.startsWith('custom-') ? [] : ['staff'];
  return config.tools.filter(tool => Object.prototype.hasOwnProperty.call(assignableTools_, tool));
}

function isManagedRole_(role) {
  return role.startsWith('custom-') || Array.isArray(propertyJson_('ROLE.' + role)?.tools);
}

function hasRoleAccess_(role) {
  return role === 'hr' || (isManagedRole_(role) && toolPermissions_(role).length > 0) ||
    Object.values(rolePermissions_(role)).some(rule => rule.write || rule.read !== 'none');
}

function roleCreator(token, input) {
  operator_(token, '', 'admin-edit');
  const settings = PropertiesService.getScriptProperties();
  if (input == null) return {
    tools:assignableTools_,
    registers:schema.registers.map(({tab,title}) => ({tab,title})),
    includesStandardRoles:true,
    roles:[...new Set([
      ...Object.keys(standardRoles_),
      ...settings.getKeys().filter(key => /^ROLE\.[a-z][a-z0-9_-]{0,39}$/.test(key)).map(key => key.slice(5))
    ])].sort().filter(name => !hasFullAccess_(name) && name!=='hr')
      .map(key => ({key, id:key.startsWith('custom-') ? key.slice(7) : key,
        label:propertyJson_('ROLE.' + key)?.label || (isStandardRole_(key) ? standardRoles_[key] : key),
        tools:toolPermissions_(key), registers:rolePermissions_(key)}))
  };
  const id = typeof input.id === 'string' ? input.id.trim().toLowerCase() : '';
  const label = typeof input.label === 'string' ? input.label.trim() : '';
  const existing = input.update === true ? input.key ?? 'custom-' + id : null;
  const name = existing ?? 'custom-' + id;
  const validName = typeof name === 'string' && /^[a-z][a-z0-9_-]{0,39}$/.test(name) &&
    !hasFullAccess_(name) && name!=='hr';
  const validId = existing !== null ? validName && id === (name.startsWith('custom-') ? name.slice(7) : name) :
    /^[a-z][a-z0-9-]{1,31}$/.test(id);
  if (!validName || !validId || !label || label.length > 80 ||
      !Array.isArray(input.tools) || input.tools.some(tool => !Object.prototype.hasOwnProperty.call(assignableTools_, tool)) ||
      !Array.isArray(input.registers)) throw new Error(accountCreatorErrors[6]);
  const registers = Object.create(null);
  for (const item of input.registers) {
    if (!schema.registers.some(register => register.tab === item?.tab) || !['none','own','all'].includes(item.read) ||
        typeof item.write !== 'boolean') throw new Error(accountCreatorErrors[6]);
    if (item.read !== 'none' || item.write) registers[item.tab] = {read:item.read,write:item.write};
  }
  const tools = [...new Set(input.tools)];
  if (tools.includes('staffEdit') && !tools.includes('staff')) throw new Error(accountCreatorErrors[10]);
  if (!tools.length && !Object.keys(registers).length && input.update!==true) throw new Error(accountCreatorErrors[2]);
  if (tools.includes('review') && !schema.registers.some(register=>register.department!=='iycf'&&registers[register.tab]?.read==='all')) throw new Error(accountCreatorErrors[7]);
  const key = 'ROLE.' + name;
  return locked_(() => {
    operator_(token, '', 'admin-edit');
    const previous = propertyJson_(key);
    if (Boolean(previous || isStandardRole_(name)) !== (input.update === true)) throw new Error(accountCreatorErrors[8]);
    settings.setProperty(key, JSON.stringify({...previous,label,tools,registers}));
    return {key:name,id,label,tools,registers};
  });
}

function accountProfile_(profile) {
  const result = {};
  for (const [key, max] of Object.entries({fullName:160,email:254,phone:30,designation:120,station:160,supervisorName:160,supervisorPhone:30})) {
    const value = typeof profile?.[key] === 'string' ? profile[key].trim() : '';
    if (value.length > max || (!key.startsWith('supervisor') && !value)) throw new Error(accountCreatorErrors[5]);
    result[key] = value;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email) ||
      [result.phone,result.supervisorPhone].some(value=>value&&(!/^\+?[0-9 ().-]+$/.test(value)||value.replace(/\D/g,'').length<7))) {
    throw new Error(accountCreatorErrors[5]);
  }
  return result;
}

function myProfile(token, input) {
  const actor = operator_(token, '', 'profile');
  const key = 'USER.' + actor.userId;
  if (input == null) {
    const profile = account_(actor.userId).profile || {};
    return {userId:actor.userId, ...profile};
  }
  if (typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).length !== 1 || !Object.prototype.hasOwnProperty.call(input, 'photo')) {
    throw new Error(accountCreatorErrors[11]);
  }
  const photo = input.photo;
  if (typeof photo !== 'string' || photo.length > 6000 ||
      (photo && !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo))) {
    throw new Error(accountCreatorErrors[9]);
  }
  return locked_(() => {
    operator_(token, '', 'profile');
    const account=account_(actor.userId);
    const profile={...account.profile};
    if (photo) profile.photo=photo;
    else delete profile.photo;
    PropertiesService.getScriptProperties().setProperty(key, JSON.stringify({...account,profile}));
    return {userId:actor.userId, ...profile};
  });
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
  if (PropertiesService.getScriptProperties().getProperty('IYCF_BRIDGE_ROLE') === 'receiver') return null;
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
  if (!hasRoleAccess_(account.role)) return null;
  const entropy = Utilities.getUuid() + Utilities.getUuid() + Date.now();
  const token = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(entropy, secret)).replace(/=+$/, '');
  const expires = Date.now() + sessionSeconds * 1000;
  CacheService.getScriptCache().put('session:' + digest_(token), JSON.stringify({
    userId, expires, role: account.role, version: digest_(secret + account.hash)
  }), sessionSeconds);
  const tools = toolPermissions_(account.role);
  const managedRole = isManagedRole_(account.role);
  return { token, userId, role: account.role, permissions, tools, managedRole, expires,
    canManageRecords: hasFullAccess_(account.role), canReviewEdits: account.role !== 'hr' && (tools.includes('review') || (!managedRole && canReviewEdits_(userId))) };
}

function operator_(token, tab, action) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error('Sign in again.');
  const cached = CacheService.getScriptCache().get('session:' + digest_(token));
  if (!cached) throw new Error('Sign in again.');
  const session = JSON.parse(cached);
  const settings = PropertiesService.getScriptProperties();
  if (session.expires <= Date.now()) throw new Error('Sign in again.');
  const mode = settings.getProperty('IYCF_BRIDGE_ROLE');
  if (mode === 'receiver' && !session.iycfBridge) throw new Error('Sign in again.');
  let permissions, admin, reviewer, managedRole=false, tools=[];
  if (session.iycfBridge) {
    const secret = settings.getProperty('IYCF_BRIDGE_SECRET');
    if (mode !== 'receiver' || !secret || session.iycfBridge !== digest_(secret)) throw new Error('Sign in again.');
    permissions = session.permissions;
    admin = session.admin;
    reviewer = session.reviewer;
  } else {
    const account = account_(session.userId);
    const secret = settings.getProperty('SESSION_SECRET');
    if (!account || !secret || session.role !== account.role ||
        session.version !== digest_(secret + account.hash)) throw new Error('Sign in again.');
    permissions = rolePermissions_(account.role);
    admin = hasFullAccess_(account.role);
    tools = toolPermissions_(account.role);
    managedRole = isManagedRole_(account.role);
    reviewer = tools.includes('review') || (!managedRole && canReviewEdits_(session.userId));
  }
  if (session.role === 'hr' && !['staff-directory', 'form-creator', 'profile'].includes(action)) {
    throw new Error('Access denied for this register.');
  }
  const isIycfRegister = schema.registers.some(register => register.tab === tab && register.department === 'iycf');
  if ((mode === 'issuer' && isIycfRegister && action !== 'iycf-ticket') ||
      (session.iycfBridge && ((tab && !isIycfRegister) || (!tab && action === 'admin-edit')))) throw new Error('Access denied for this register.');
  const permission = permissions[tab];
  const allowed = action === 'profile' ? !session.iycfBridge :
    action === 'staff-directory' ? tools.includes('staff') :
    action === 'training-tool' ? tools.includes('training') :
    action === 'photo-tool' ? tools.includes('photo') :
    action === 'iycf-ticket' ? mode === 'issuer' && !session.iycfBridge :
    action === 'form-creator' ? tools.includes('forms') :
    action === 'admin-edit' ? admin :
    action === 'edit-review' ? reviewer :
    action === 'edit-own' ? Object.values(permissions).some(rule => rule.write) :
    action === 'search' ? Object.values(permissions).some(rule => rule.read !== 'none') :
    permission && (action === 'write' ? permission.write : permission.read !== 'none');
  if (!allowed) {
    throw new Error('Access denied for this register.');
  }
  const spreadsheetId = settings.getProperty('SPREADSHEET_ID');
  if (!spreadsheetId && !session.iycfBridge) throw new Error('The PHD data store has not been configured.');
  return { userId: session.userId, role:session.role, spreadsheetId, readScope: permission?.read, permissions, tools, admin, reviewer, managedRole, expires:session.expires, iycfBridge:Boolean(session.iycfBridge), editScope:session.iycfBridge ? 'iycf' : mode === 'issuer' ? 'general' : '' };
}

function logout(token) {
  if (typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token)) {
    CacheService.getScriptCache().remove('session:' + digest_(token));
  }
}

const accountCreatorErrors = [
  'Access denied for this register.',
  'Use a valid Dataverse User ID with 3–64 characters.',
  'Choose access to at least one tool or register.',
  'Use a password with at least 12 characters and no more than 72 UTF-8 bytes.',
  'That User ID is already registered.',
  'Enter valid profile details, including name, email, contact number, designation and work station.',
  'Enter a valid role name and choose supported permissions.',
  'Edit review requires full read access to at least one general clinical register.',
  'That role ID already exists or is unavailable.',
  'Choose a valid profile photo.',
  'Enable Staff Database before allowing staff enrollment and editing.',
  'Only the profile photo can be changed in My Profile.'
];

function hasFullAccess_(role) {
  return role === 'admin' || role === 'project-coordinator';
}

function manageableRoles_() {
  const roles = new Map([
    ['project-coordinator', 'Project Coordinator (full access)'],
    ['admin', 'Administrator (full access)'],
    ['hr', 'HR (staff records)'],
    ...Object.entries(standardRoles_)
  ]);
  for (const key of PropertiesService.getScriptProperties().getKeys()) {
    const match = /^ROLE\.([a-z][a-z0-9_-]{0,39})$/.exec(key);
    if (!match || hasFullAccess_(match[1]) || match[1]==='hr') continue;
    roles.set(match[1], propertyJson_(key)?.label || roles.get(match[1]) || match[1]);
  }
  return Array.from(roles, ([value, label]) => ({ value, label })).filter(({ value }) =>
    hasRoleAccess_(value));
}

function accountCreatorRoles(token, profileSupport) {
  operator_(token, '', 'admin-edit');
  const roles=manageableRoles_();
  return profileSupport===true ? {roles,profiles:true} : roles;
}

function createDataverseAccount(token, input) {
  const actor = operator_(token, '', 'admin-edit');
  const userId = typeof input?.userId === 'string' ? input.userId.trim().toLowerCase() : '';
  if (!/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(userId) || /^(chw-|photo-admin-)/.test(userId)) {
    throw new Error(accountCreatorErrors[1]);
  }
  const { role, password } = input || {};
  const profile = accountProfile_(input?.profile);
  if (!manageableRoles_().some(item => item.value === role)) throw new Error(accountCreatorErrors[2]);
  if (typeof password !== 'string' || password.length > 72 || Array.from(password).length < 12 ||
      !password.trim() || globalThis.bcrypt.truncates(password)) throw new Error(accountCreatorErrors[3]);
  const key = 'USER.' + userId;
  const settings = PropertiesService.getScriptProperties();
  if (settings.getProperty(key) !== null) throw new Error(accountCreatorErrors[4]);
  const saltSeed = 'dataverse-account-salt:' + Utilities.getUuid() + ':' + Utilities.getUuid();
  const saltBytes = Utilities.computeHmacSha256Signature(saltSeed, settings.getProperty('SESSION_SECRET'))
    .slice(0, 16).map(byte => byte & 255);
  const salt = '$2b$12$' + globalThis.bcrypt.encodeBase64(saltBytes, 16);
  const hash = globalThis.bcrypt.hashSync(password, salt);
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    operator_(token, '', 'admin-edit');
    if (settings.getProperty(key) !== null) throw new Error(accountCreatorErrors[4]);
    settings.setProperty(key, JSON.stringify({ enabled:true, role, hash, profile, createdBy:actor.userId, createdAt:new Date().toISOString() }));
    return { userId, role };
  } finally {
    lock.releaseLock();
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
  "<link rel=\"icon\" type=\"image/png\" href=\"https://tech4phd.github.io/dataverse/media/dataverse-icon.png\">",
  "<style>",
  ":root{color-scheme:dark;--background:#071928;--surface:#0c2637;--line:#254556;--ink:#f3fafc;--muted:#adc5cd;--mint:#80efd4;--error:#ffb5af;font-family:Inter,system-ui,sans-serif}",
  "*{box-sizing:border-box}body{margin:0;color:var(--ink);background:radial-gradient(ellipse at 79% 7%,#124959 0%,transparent 48%),var(--background);min-height:100vh}",
  "button,input,select,textarea{font:inherit}button,a,input,select,textarea{outline-offset:4px}a{color:var(--mint)}button{cursor:pointer;color:inherit}button:disabled{cursor:wait;opacity:.65}[hidden]{display:none!important}",
  ".shell{width:min(1180px,calc(100% - 64px));margin:auto;isolation:isolate}header{min-height:84px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--line)}.brand{display:flex;align-items:center;gap:13px;color:var(--ink);text-decoration:none;font-weight:730}.brand-logo{display:block;width:clamp(120px,15vw,168px);height:auto;border-radius:8px}.brand small{display:block;color:var(--muted);font-weight:450;font-size:11px;margin-top:3px}nav{display:flex;align-items:center;gap:20px}nav a{text-decoration:none;color:var(--muted);font-size:14px}nav a:hover{color:var(--ink)}",
  ".shell:has(#landing:not([hidden]) #registers[hidden]){min-height:100dvh;display:flex;flex-direction:column}",
  ".shell:has(#landing:not([hidden]) #registers[hidden]) header{min-height:clamp(48px,10svh,84px)}",
  ".shell:has(#landing:not([hidden]) #registers[hidden]) main,",
  "#landing:has(#registers[hidden]){display:flex;flex:1;flex-direction:column}",
  ".shell:has(#landing:not([hidden]) #registers[hidden]) footer{margin-top:0;padding:clamp(6px,1.6svh,17px) 0;font-size:12px}",
  ".hero{margin:clamp(6px,1.8svh,16px) 0;padding:clamp(14px,4svh,46px) clamp(14px,3vw,44px) clamp(42px,7svh,64px);display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:clamp(16px,4vw,55px);align-items:center;position:relative;isolation:isolate;border-radius:24px;overflow:hidden;background:#07192822}",
  "#landing:has(#registers[hidden]) .hero{flex:1}",
  ".hero-art img,.hero-art video,.hero-art::after{position:absolute;inset:0;width:100%;height:100%}",
  ".hero-art{position:fixed;inset:0;z-index:-1;pointer-events:none;background:#102a33}",
  ".hero-art img,.hero-art video{object-fit:cover;object-position:center}",
  ".hero-art video{opacity:0}",
  ".hero-art video[data-playing]{opacity:1}",
  ".hero-art::after{content:'';background:linear-gradient(90deg,#051523aa 0%,#0719288c 49%,#07192866 100%),linear-gradient(0deg,#0719289c,transparent 20%,transparent 83%,#071928aa)}",
  ".hero .motion-control{position:absolute;right:12px;bottom:9px;padding:6px 10px;border-color:#ffffff50;background:#071928d9;font-size:12px}",
  ".hero .motion-control:hover{background:#173747}",
  ".eyebrow{display:flex;align-items:center;gap:10px;color:var(--mint);font-weight:700;letter-spacing:.15em;text-transform:uppercase;font-size:11px}.eyebrow:before{content:'';background:var(--mint);width:8px;height:8px;border-radius:50%;box-shadow:0 0 13px var(--mint)}h1{font-size:clamp(34px,min(6.1vw,11svh),88px);letter-spacing:-.065em;line-height:.99;margin:clamp(8px,2svh,20px) 0 clamp(10px,2.5svh,24px)}h1 span{color:var(--mint)}.hero p{max-width:470px;font-size:clamp(14px,2.3svh,17px);line-height:1.5;color:#e0edf0}.muted,p{color:var(--muted)}",
  ".button{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:12px 17px;border-radius:9px;border:1px solid var(--line);font-weight:700;text-decoration:none;background:#153746;color:var(--ink);transition:background .2s,transform .2s}.button:hover{transform:translateY(-2px);background:#20505e}.primary{background:var(--mint);color:#062c2a;border-color:transparent}.primary:hover{background:#a4ffe9}",
  ".login{justify-self:end;width:min(100%,410px);padding:clamp(14px,3.1svh,30px);border-radius:clamp(16px,3svh,24px);background:linear-gradient(145deg,#102b3c70,#071e2d96);border:1px solid #c0f0f969;box-shadow:inset 0 1px 0 #e6ffff36,0 18px 55px #020d1766;-webkit-backdrop-filter:blur(7px) saturate(115%);backdrop-filter:blur(7px) saturate(115%)}",
  ".login-logo{display:block;width:clamp(42px,8svh,66px);height:auto;border-radius:8px}",
  ".login h2{font-size:clamp(24px,4.7svh,32px);margin:clamp(8px,1.7svh,16px) 0 5px}",
  ".login p{font-size:14px;margin:0;color:#e0edf0}",
  ".login .button{width:100%;min-height:42px;padding:8px 12px}",
  ".login h2,.login p,.login label{text-shadow:0 1px 5px #020b13b3}.login input{background:#061e2c70;border-color:#bdeaff77}.login input:focus{background:#061e2c9c;border-color:var(--mint)}",
  ".login .notice:empty{display:none}",
  "",
  "h2{letter-spacing:-.035em;margin:0 0 8px;font-size:30px}.section-head{display:flex;align-items:end;justify-content:space-between;gap:20px;margin:0 0 20px}.section-head p{margin:0}.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.card{padding:19px;text-align:left;border:1px solid var(--line);border-radius:15px;background:linear-gradient(145deg,#153746b5,#0b2131b8);backdrop-filter:blur(12px);min-height:130px;transition:.22s transform,.22s border-color,.22s background}.card:hover,.card:focus-visible{transform:translateY(-4px);border-color:var(--mint);background:#153c4a}.card span{display:block}.card .code{font-size:11px;font-weight:750;color:var(--mint);letter-spacing:.07em;text-transform:uppercase;margin-bottom:12px}.card strong{display:block;font-size:16px}.card .muted{font-size:13px;margin-top:5px;line-height:1.4}",
  "footer{border-top:1px solid var(--line);margin-top:45px;padding:22px 0 34px;color:var(--muted);font-size:13px}#workspace,#guide{padding-top:32px}.workspace-head{margin-bottom:24px}.layout{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:18px;align-items:start}.panel{background:#102c3b;border:1px solid var(--line);border-radius:16px;padding:20px;margin:0 0 16px;min-width:0}.panel legend{padding:0 8px;font-weight:700;color:var(--mint)}.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px}.field{display:flex;flex-direction:column;gap:6px;min-width:0;font-size:14px}.field-number{color:var(--mint);font-variant-numeric:tabular-nums;font-weight:700;margin-right:4px}.field.wide{grid-column:1/-1}input,select,textarea{width:100%;border:1px solid #456576;border-radius:8px;background:#081e2d;color:var(--ink);min-height:42px;padding:9px}textarea{min-height:78px;resize:vertical}.age{display:flex;gap:6px}.age input{min-width:0}.age select{width:105px;flex-shrink:0}.field small,.errors{color:var(--error)}.field [aria-invalid=true]{border-color:var(--error)}.quality{position:sticky;top:16px}.quality p,.quality li{font-size:14px;line-height:1.5}.quality ul{padding-left:20px}.actions{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.notice{margin-top:12px;color:var(--mint)}.guide-data{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:18px}.guide-data details{min-width:0}.guide-data summary{cursor:pointer;color:var(--mint)}.login-fields{display:grid;gap:clamp(6px,1.5svh,12px);margin:clamp(9px,1.9svh,16px) 0}.records-list details{margin:10px 0;padding:12px;border:1px solid var(--line);border-radius:8px}.records-list summary{cursor:pointer}.records-list dl{display:grid;grid-template-columns:minmax(100px,1fr) 2fr;gap:8px}.records-list dd{margin:0;overflow-wrap:anywhere;white-space:pre-wrap}.records-list dt{color:var(--muted)}",
  ".records-dialog{color:var(--ink);width:min(760px,calc(100% - 24px));max-height:calc(100dvh - 24px);margin:auto;overflow:auto}.records-dialog::backdrop{background:#06131bd9;backdrop-filter:blur(5px)}.records-dialog-header{display:flex;align-items:start;justify-content:space-between;gap:12px}.records-dialog-header h2{margin:0}",
  ".submission-dialog{width:min(500px,calc(100% - 24px));background:linear-gradient(145deg,#173f50ef,#0a2537f5);box-shadow:0 25px 70px #020d17a0;backdrop-filter:blur(14px)}.submission-dialog dt{color:var(--muted);margin-top:10px}.submission-dialog dd{margin:2px 0;overflow-wrap:anywhere}.submission-dialog h2{color:var(--mint)}#dob-hint{color:var(--muted)}#patient-search-form{align-items:end}.option-search-status{color:var(--muted)!important}.option-results{list-style:none;padding:0;margin:4px 0;max-height:190px;overflow:auto;border:1px solid var(--line);border-radius:8px;background:#081e2d}.option-results button{display:block;width:100%;text-align:left;border:0;padding:9px 12px;background:transparent}.option-results button:hover,.option-results button:focus-visible{background:#20505e;outline-offset:-3px}",
  "#patient-lookup-form{align-items:end}.edit-request-form{display:grid;gap:12px;margin-top:16px}.edit-field-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px}.edit-field-options label{display:flex;align-items:flex-start;gap:8px}.edit-field-options input{width:auto;min-height:0;margin:4px 0 0}.edit-locked{opacity:.7}.record-edit-history-entry{border-top:1px solid var(--line);padding:8px 0}.record-edit-history-entry p{overflow-wrap:anywhere}.edit-request p{overflow-wrap:anywhere;margin:7px 0}#lookup-results{padding-left:18px}#lookup-results li{margin-top:6px}#lookup-status:empty,#edit-list-status:empty,#edit-action-status:empty{display:none}",
  "@media(max-width:850px){.cards{grid-template-columns:repeat(2,1fr)}.layout{grid-template-columns:1fr}.quality{position:static;grid-row:1}.guide-data{grid-template-columns:repeat(2,1fr)}}",
  "@media(max-width:600px){",
  "  .shell{width:calc(100% - 24px)}",
  "  .hero{grid-template-columns:minmax(0,1fr);align-content:center;justify-items:center;gap:clamp(10px,2svh,18px);border-radius:16px}",
  "  .hero-copy{width:min(100%,410px)}",
  "  .hero-art img,.hero-art video{object-position:center}",
  "  .hero-art::after{background:#07192891}",
  "  .login{justify-self:center}",
  "  .login-logo,.brand small{display:none}",
  "  .login h2{margin-top:0}",
  "  header{gap:10px}",
  "  nav{gap:6px 10px;flex-wrap:wrap;justify-content:flex-end}",
  "  .card{padding:12px}",
  "  .guide-data,.fields{grid-template-columns:1fr}",
  "  .section-head{align-items:start;flex-direction:column}",
  "  .panel{padding:13px}",
  "}",
  "@media(max-height:680px){",
  "  .hero{padding-top:clamp(10px,2.8svh,18px);padding-bottom:42px}",
  "  .login-logo{display:none}",
  "  .login h2{margin-top:0}",
  "}",
  "@media(max-width:600px) and (max-height:740px){",
  "  #landing:has(#registers[hidden]) .hero-copy p{display:none}",
  "}",
  "@media(max-width:600px) and (max-height:640px){",
  "  .shell:has(#landing:not([hidden]) #registers[hidden]) footer,",
  "  #landing:has(#registers[hidden]) #login-description{display:none}",
  "  .hero h1{font-size:clamp(28px,8vw,43px);margin:7px 0 3px}",
  "  .hero{gap:10px;padding-top:10px}",
  "  .login{padding:12px}",
  "  .login .field{gap:4px}",
  "  .login input,.login .button{min-height:40px}",
  "}",
  "@media(orientation:landscape) and (max-height:470px){",
  "  .hero{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-content:center;gap:12px;padding-bottom:12px}",
  "  .hero .motion-control{left:12px;right:auto}",
  "  .hero-copy{width:100%}",
  "  .hero-copy p,.shell:has(#landing:not([hidden]) #registers[hidden]) footer{display:none}",
  "  .login{justify-self:end;padding:10px 12px}",
  "  .login h2{font-size:22px}",
  "  #login-description{display:none}",
  "  .login-fields{margin:7px 0;gap:5px}",
  "  .login .field{gap:3px}",
  "  .login input,.login .button{min-height:36px}",
  "}",
  "@media(prefers-reduced-transparency:reduce){.login{background:#102c3b;backdrop-filter:none}.login input{background:#081e2d}}",
  "@media(prefers-reduced-motion:reduce){.hero-art video,.motion-control{display:none!important}*,*::before{animation:none!important;transition:none!important;scroll-behavior:auto!important}}",
  ".medication-picker{display:grid;gap:7px;min-width:0}",
  ".medication-selected{display:flex;flex-wrap:wrap;gap:6px;padding:0;margin:0;list-style:none}",
  ".medication-selected:empty,.medication-picker small:empty{display:none}",
  ".medication-item{display:flex;align-items:center;gap:6px;max-width:100%;padding:3px 5px 3px 10px;background:#153d4d;border:1px solid var(--line);border-radius:9px}",
  ".medication-item span{overflow-wrap:anywhere}",
  ".medication-item button{color:inherit;background:transparent;border:0;border-radius:6px;min-width:36px;min-height:36px;padding:0;flex:none;font-size:1.2rem}",
  ".medication-item button:hover{background:#24566a}",
  ".camp-picker{display:grid;gap:6px;min-width:0}.camp-picker small{color:var(--muted)}",
  ".camp-picker .option-search-status:empty{display:none}",
  ".camp-matches{list-style:none;margin:0;padding:3px;max-height:190px;overflow:auto;border:1px solid var(--line);border-radius:8px;background:#102a3a}",
  ".camp-matches button{display:block;width:100%;text-align:start;background:transparent;border:0;padding:9px 12px;color:inherit}",
  ".camp-matches button:hover,.camp-matches button:focus-visible{background:#20505e;outline-offset:-3px}",
  ".clinical-location{padding:14px;border:1px solid var(--line);border-radius:12px;background:#0a25374d}",
  ".clinical-location-heading{margin:0 0 12px;color:var(--mint);font-size:1rem}",
  ".writing-assist:not([hidden]) {",
  "  display: flex;",
  "  flex-wrap: wrap;",
  "  gap: .4rem;",
  "  margin-block-start: .45rem;",
  "}",
  ".writing-assist small { flex-basis: 100%; color: inherit; }",
  ".writing-assist button {",
  "  width: auto;",
  "  max-width: 100%;",
  "  min-height: 36px;",
  "  padding: .35rem .65rem;",
  "  font-size: .875rem;",
  "  line-height: 1.25;",
  "  white-space: normal;",
  "  overflow-wrap: anywhere;",
  "}",
  ".writing-grammar {",
  "  flex: 1 1 100%;",
  "  min-width: 0;",
  "  max-height: 19rem;",
  "  overflow: auto;",
  "  border-inline-start: 2px solid var(--mint);",
  "  padding: .45rem .75rem;",
  "}",
  ".writing-grammar-item {",
  "  padding-block: .5rem;",
  "  overflow-wrap: anywhere;",
  "}",
  ".writing-grammar-item + .writing-grammar-item { border-top: 1px solid var(--line); }",
  ".writing-grammar-item p { margin: .25rem 0; white-space: pre-wrap; }",
  ".writing-grammar-item small { color: var(--mint); }",
  ".writing-spelling-frame { position: relative; width: 100%; min-width: 0; }",
  ".writing-spelling-frame textarea { display: block; }",
  ".writing-spelling-overlay {",
  "  position: absolute;",
  "  pointer-events: none;",
  "  overflow: hidden;",
  "  box-sizing: border-box;",
  "  white-space: pre-wrap;",
  "  overflow-wrap: break-word;",
  "  color: transparent;",
  "}",
  ".writing-spelling-overlay mark {",
  "  color: transparent;",
  "  background: transparent;",
  "  text-decoration: underline wavy #ff717b;",
  "  text-decoration-skip-ink: none;",
  "  text-underline-offset: .13em;",
  "}",
  ".writing-spelling-row {",
  "  display: flex;",
  "  flex-wrap: wrap;",
  "  gap: .4rem;",
  "  align-items: center;",
  "  margin-block-start: .4rem;",
  "}",
  ".writing-spelling-word {",
  "  color: #ff9ba2;",
  "  text-decoration: underline wavy;",
  "  overflow-wrap: anywhere;",
  "}",
  ".writing-spelling-row small { flex-basis: auto; }",
  "",
  "#training-dialog{position:fixed;inset:0;margin:0;width:100%;max-width:none;height:100dvh;max-height:none;padding:0;border:0;border-radius:0;background:#102c3b;color:var(--ink)}",
  "#training-dialog::backdrop{background:#071928b8}",
  "#training-dialog[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}",
  ".training-dialog-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 14px}",
  "#training-dialog[data-dashboard-toolbar=\"ready\"]{grid-template-rows:minmax(0,1fr)}",
  "#training-dialog[data-dashboard-toolbar=\"ready\"] .training-dialog-head{display:none}",
  "#training-frame{width:100%;height:100%;border:0;background:#edf3f6}",
  "/* Staff database launcher */",
  ".database-launchers{display:flex;flex-wrap:wrap;align-items:flex-start;gap:16px}",
  ".database-launchers>.register-tree:has(.register-collection[open]){width:100%;order:1}",
  ".staff-database{--tree-node-width:11rem;--tree-edge:#75b8fc;max-width:100%;padding:8px}",
  ".database-launchers>.staff-database[open]{display:block}",
  ".staff-database-links{display:grid;gap:8px;margin-top:10px;width:var(--tree-node-width);max-width:100%}",
  ".staff-database-links a{display:block;padding:12px;border:1px solid var(--line);border-radius:10px;background:#102c3b;color:var(--ink);font-weight:700}",
  ".staff-database-links a:hover{border-color:#75b8fc}",
  "@media(max-width:560px){.database-launchers{gap:8px}}",
  "/* Form Creator launcher */",
  ".form-creator-launcher{display:block;cursor:pointer}",
  ".form-creator-launcher .form-creator-card{",
  "  position:relative;display:flex;flex-direction:column;justify-content:flex-end;",
  "  width:var(--tree-node-width);aspect-ratio:1;overflow:hidden;padding:0;border:1px solid var(--line);",
  "  border-radius:10px;background:linear-gradient(150deg,#24677d,#102c3b 65%);color:var(--ink);",
  "  text-align:left;font-size:1.125rem",
  "}",
  ".form-creator-launcher .form-creator-card:hover{border-color:var(--tree-edge);box-shadow:0 0 16px #55a6ff66}",
  ".form-creator-card strong{padding:12px 28px 12px 12px;background:linear-gradient(transparent,#071928 45%)}",
  ".form-creator-card strong::after{content:\"\";position:absolute;right:14px;bottom:17px;width:8px;height:8px;border:solid var(--mint);border-width:0 2px 2px 0;transform:rotate(-45deg)}",
  ".form-creator-art{position:absolute;top:13%;left:29%;width:42%;height:52%;border:2px solid #c0f7ff;border-radius:9px;background:#0c334a;box-shadow:7px 7px 0 #80efd43b}",
  ".form-creator-art::before,.form-creator-art::after{content:\"\";position:absolute;left:18%;right:18%;height:5%;border-radius:4px;background:var(--mint);box-shadow:0 .6em 0 #c0f7ff}",
  ".form-creator-art::before{top:25%}",
  ".form-creator-art::after{top:62%;right:40%;box-shadow:none}",
  ".training-launcher:has(a[hidden]),.photo-launcher:has(button[hidden]){display:none}",
  ".training-launcher .form-creator-card{text-decoration:none}",
  ".training-card-art{position:absolute;top:14%;left:27%;width:46%;height:46%;display:flex;align-items:end;justify-content:center;gap:9%;padding:12%;border:2px solid #c0f7ff;border-radius:9px;background:#0c334a;box-shadow:7px 7px 0 #80efd43b}",
  ".training-card-art i{flex:1;min-width:5px;height:42%;background:#80efd4;border-radius:2px 2px 0 0}",
  ".training-card-art i:nth-child(2){height:72%;background:#a9d6ff}",
  ".training-card-art i:nth-child(3){height:100%}",
  ".photo-card-art{position:absolute;top:16%;left:26%;width:48%;height:42%;overflow:hidden;border:2px solid #c0f7ff;border-radius:9px;background:#0c334a;box-shadow:7px 7px 0 #80efd43b}",
  ".photo-card-art::before{content:\"\";position:absolute;top:19%;right:20%;width:15%;aspect-ratio:1;border-radius:50%;background:#ffcf84}",
  ".photo-card-art::after{content:\"\";position:absolute;inset:32% 0 0;background:linear-gradient(120deg,#80efd4,#a9d6ff);clip-path:polygon(0 78%,32% 15%,55% 62%,73% 36%,100% 88%,100% 100%,0 100%)}",
  "/* Clinical register tree */",
  ".register-tree{overflow-x:auto;padding:8px}",
  ".register-collection{--tree-gap:clamp(44px,7vw,104px);--tree-edge:#75b8fc;--tree-node-width:11rem;width:max-content;max-width:none}",
  ".register-section{position:relative;width:max-content}",
  ".register-section[open]{display:grid;grid-template-columns:var(--tree-node-width) max-content;grid-template-rows:1fr auto}",
  ".register-section>summary{grid-area:1/1;align-self:center}",
  ".register-section>.register-sections,.register-section>.register-subsections,.register-section>.cards{",
  "  grid-column:2;grid-row:1/span 3;align-self:center;margin-inline-start:var(--tree-gap)",
  "}",
  ".register-section>summary,.register-section>.cards>.card{",
  "  position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;",
  "  gap:8px;width:var(--tree-node-width);min-height:0;aspect-ratio:1;padding:16px;text-align:left;",
  "  border:1px solid var(--line);border-radius:10px;background:#102c3b;color:var(--ink);",
  "  line-height:1.3;cursor:pointer;list-style:none;overflow-wrap:anywhere",
  "}",
  ":is(.register-collection,.staff-database)>summary{justify-content:flex-end;padding:0;overflow:hidden;isolation:isolate;font-size:1.125rem}",
  ".database-card-logo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1}",
  ":is(.register-collection,.staff-database)>summary>strong{",
  "  box-sizing:border-box;width:100%;padding:16px 34px 12px 12px;",
  "  background:linear-gradient(transparent,#071928 38%)",
  "}",
  ":is(.register-collection,.staff-database)>summary::after{position:absolute;right:14px;bottom:19px;margin:0}",
  ".register-section>summary::-webkit-details-marker{display:none}",
  ".register-section>summary::after{",
  "  content:\"\";width:8px;height:8px;border:solid var(--mint);border-width:0 2px 2px 0;",
  "  transform:rotate(-45deg);margin:4px 0 0 2px",
  "}",
  ".register-section[open]>summary::after{transform:rotate(45deg)}",
  ".register-section[open]>summary{border-color:var(--tree-edge);background:#163849}",
  ".register-section>summary:focus-visible{outline-offset:3px}",
  ".register-section>.cards>.card:hover,.register-section>.cards>.card:focus-visible{transform:none}",
  "@media(hover:hover){",
  "  .register-section>summary:hover,.register-section>.cards>.card:hover{",
  "    border-color:var(--tree-edge);box-shadow:0 0 16px #55a6ff66",
  "  }",
  "}",
  ".register-sections,.register-subsections,.register-section>.cards{",
  "  display:grid;grid-template-columns:max-content;gap:14px;margin:0",
  "}",
  ".register-tree-edges{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}",
  ".register-tree-edges path{fill:none;stroke:var(--tree-edge);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}",
  ".register-section>summary>.register-empty-label{display:none}",
  ".register-section[open]>summary>.register-empty-label{display:block;font-size:.72rem;color:var(--muted)}",
  ".register-section-description{font-size:.85rem;font-weight:400;color:var(--muted)}",
  ".register-section-empty{grid-column:1;max-width:var(--tree-node-width);margin:10px 0 0}",
  ".register-section>.cards>.card .code{font-size:.72rem;margin:0}",
  ".register-section>.cards>.card .muted{font-size:.84rem;margin:0}",
  "/* The open desktop tree is compact enough to keep register buttons in view. */",
  ".register-collection{isolation:isolate}",
  ".register-tree-edges{z-index:-1}",
  "@media(min-width:900px){",
  "  #registers>.section-head{margin-bottom:8px}",
  "  .register-tree{overflow:visible;padding:16px;border:1px solid var(--line);border-radius:16px;background:#071928d9}",
  "  :is(.register-collection,.staff-database){--tree-node-width:clamp(108px,13vw,160px)}",
  "  .staff-database{padding:16px;border:1px solid var(--line);border-radius:16px;background:#071928d9}",
  "  .register-collection{",
  "    --tree-gap:clamp(42px,5vw,72px);",
  "    --department-width:clamp(138px,14vw,168px);--subsection-width:clamp(122px,13vw,154px);",
  "    --form-width:clamp(170px,20vw,225px);--tree-row-gap:10px",
  "  }",
  "  .register-sections>.register-section{--tree-node-width:var(--department-width)}",
  "  .register-section[open]{grid-template-rows:1fr auto auto 1fr}",
  "  .register-section>summary{grid-row:2}",
  "  .register-section>.actions.register-section-empty{grid-row:3}",
  "  .register-section>p.register-section-empty[role]{grid-row:4;align-self:start}",
  "  .register-section[open]::details-content{display:contents}",
  "  .register-section>:is(.register-sections,.register-subsections,.cards){",
  "    grid-area:1/2/span 4;width:max-content;min-width:0",
  "  }",
  "  .register-subsections>.register-section{--tree-node-width:var(--subsection-width)}",
  "  .register-sections,.register-subsections,.register-section>.cards{gap:var(--tree-row-gap)}",
  "  .register-sections,.register-subsections{grid-template-columns:max-content}",
  "  .register-section>.cards{grid-template-columns:var(--form-width)}",
  "  .register-section:not(.register-collection,.staff-database)>summary,.register-section>.cards>.card{",
  "    aspect-ratio:auto;min-height:34px;padding:6px 10px;gap:4px;line-height:1.25;font-size:.82rem",
  "  }",
  "  .register-section-description,.register-section>.cards>.card :is(.code,.muted){display:none}",
  "  .register-section:not(.register-collection,.staff-database)>summary{padding-inline-end:26px}",
  "  .register-section:not(.register-collection,.staff-database)>summary::after{",
  "    position:absolute;right:10px;top:50%;margin:0;transform:translateY(-50%) rotate(-45deg)",
  "  }",
  "  .register-section[open]:not(.register-collection,.staff-database)>summary::after{transform:translateY(-50%) rotate(45deg)}",
  "  .register-section>.cards>.card{width:var(--form-width);min-height:38px}",
  "  .register-section>.cards>.card strong{font-size:inherit}",
  "  .register-section-empty{margin-top:4px}",
  "  .register-section-empty>.button{padding:4px 7px;font-size:.72rem;line-height:1.15;min-height:32px}",
  "}",
  "@media(max-width:899px){",
  "  .register-tree{overflow:visible}",
  "  .register-collection,.register-section{width:100%;max-width:100%}",
  "  .register-section[open]{display:block}",
  "  .register-section>summary,.register-section>.cards>.card{width:100%;aspect-ratio:auto;min-height:44px;padding:10px 12px}",
  "  .staff-database{--tree-node-width:10.5rem;width:max-content}",
  "  :is(.register-collection,.staff-database)>summary{width:min(100%,10.5rem);aspect-ratio:1;padding:0}",
  "  .register-section>.register-sections,.register-section>.register-subsections,.register-section>.cards{",
  "    margin:8px 0 0 16px;grid-template-columns:minmax(0,1fr);gap:8px",
  "  }",
  "  .register-section-empty{max-width:none;margin-inline-start:16px}",
  "}",
  "@media(prefers-reduced-motion:no-preference){",
  "  .register-section>summary,.register-section>.cards>.card{transition:background-color 180ms,border-color 180ms,box-shadow 180ms}",
  "  .register-section>summary::after{transition:transform 220ms}",
  "  .register-section[open]>.register-sections>.register-section>summary,",
  "  .register-section[open]>.register-subsections>.register-section>summary,",
  "  .register-section[open]>.cards>.card{",
  "    animation:register-branch-in 340ms cubic-bezier(.2,.7,.3,1) both;",
  "    animation-delay:calc(420ms + var(--branch-order,0) * 30ms)",
  "  }",
  "  .register-tree-edges path{animation:register-edge-in 850ms ease-out both;animation-delay:calc(var(--branch-order,0) * 30ms)}",
  "  @keyframes register-edge-in{from{stroke-dasharray:1;stroke-dashoffset:1}to{stroke-dasharray:1;stroke-dashoffset:0}}",
  "  @keyframes register-branch-in{from{opacity:0;clip-path:inset(0 100% 0 0)}to{opacity:1;clip-path:inset(0)}}",
  "}",
  ".whz-result{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:stretch}",
  ".whz-score{display:grid;place-items:center;min-width:5.5em;padding:0 9px;border:1px solid var(--line);border-radius:9px;color:var(--mint);font-variant-numeric:tabular-nums}",
  "#workspace-navigation{position:sticky;top:8px;z-index:5;width:max-content;margin-top:8px}",
  ".hero-copy{container-type:inline-size}",
  ".hero h1{letter-spacing:.005em;line-height:1.08}",
  ".hero h1 .hero-motto{",
  "  display:block;margin-top:.5em;font-size:min(4.15cqi,28px);",
  "  font-weight:700;letter-spacing:.02em;line-height:1.25;white-space:nowrap",
  "}",
  "",
  "/* Signed-in workspace */",
  ".shell:has(#landing:not([hidden]) #registers:not([hidden])) > header{min-height:0;padding-block:8px}",
  ".shell:has(#landing:not([hidden]) #registers:not([hidden])) > header .brand-logo{width:clamp(118px,16vw,156px)}",
  ".shell:has(#landing:not([hidden]) #registers:not([hidden])) > header .brand small{display:none}",
  ".shell:has(#landing:not([hidden]) #registers:not([hidden])) #workspace-navigation{position:static;margin-top:6px}",
  ".shell:has(#landing:not([hidden]) #registers:not([hidden])) :is(#workspace-navigation,#registers>.section-head,#logout) .button,",
  ".shell:has(#landing:not([hidden]) #registers:not([hidden])) #logout{min-height:36px;padding:6px 10px;font-size:.84rem}",
  "#landing:has(#registers:not([hidden])) .hero{",
  "  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 12px;",
  "  margin:6px 0 12px;padding:6px 8px;background:#071928b8;border-radius:8px",
  "}",
  "#landing:has(#registers:not([hidden])) :is(.hero-copy,.login-logo,#login-title,#login-description){display:none}",
  "#landing:has(#registers:not([hidden])) .login{width:auto;max-width:100%;min-width:0;margin:0;padding:0;background:none;border:0;box-shadow:none;backdrop-filter:none}",
  "#landing:has(#registers:not([hidden])) #login-status{margin:0;padding:2px 0;font-size:.84rem;overflow-wrap:anywhere}",
  "#landing:has(#registers:not([hidden])) .motion-control{position:static;margin-inline-start:auto;min-height:30px;padding:4px 8px}",
  "#registers>.section-head{gap:8px 16px;align-items:start;margin-bottom:8px}",
  "#registers>.section-head h2{margin-bottom:2px;font-size:clamp(1.15rem,2vw,1.45rem)}",
  "#registers>.section-head p,#registers .actions a{font-size:.85rem}",
  "#registers>.section-head .actions{gap:5px 7px}",
  ".database-launchers{gap:8px}",
  ".database-launchers>:is(.staff-database,.register-tree){padding:5px}",
  ".database-launchers>.staff-database,.database-launchers>.register-tree>.register-collection{--tree-node-width:clamp(124px,12vw,148px)}",
  ".database-launchers :is(.register-collection,.staff-database)>summary>strong,",
  ".database-launchers .form-creator-card strong{padding:10px 28px 9px 9px;font-size:.92rem;line-height:1.2}",
  "@media(max-width:560px){",
  "  .shell:has(#landing:not([hidden]) #registers:not([hidden])){width:calc(100% - 20px)}",
  "  .database-launchers>.staff-database,.database-launchers>.register-tree>.register-collection{--tree-node-width:clamp(112px,calc((100vw - 54px)/2),148px)}",
  "}",
  "",
  ".identity-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:8px 12px}",
  "#role-creator fieldset{margin:10px 0;padding:10px;border:1px solid var(--line);border-radius:8px}",
  ".role-registers{display:grid;gap:4px;max-height:33vh;overflow:auto}",
  ".role-registers>div{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:4px 0}",
  ".role-check{display:inline-flex;align-items:center;gap:5px}",
  ".role-check input{width:1rem;height:1rem;accent-color:var(--mint)}",
  ".profile-menu{position:relative;display:inline-flex}",
  ".profile-avatar{display:grid;place-items:center;width:40px;height:40px;padding:0;border:1px solid var(--mint);border-radius:50%;overflow:hidden;background:#153949;color:var(--mint);font-weight:700}",
  ".profile-avatar img{width:100%;height:100%;object-fit:cover}",
  "#profile-identity{display:none;position:absolute;z-index:10;right:0;top:calc(100% + 5px);width:max-content;max-width:min(250px,75vw);overflow-wrap:anywhere;white-space:pre-line;border:1px solid var(--line);border-radius:8px;padding:6px 9px;background:#0c2637;color:var(--ink);font-size:.82rem}",
  ".profile-menu:is(:hover,:focus-within) #profile-identity{display:block}",
  "",
  "/* Compact layout shared by all schema-driven clinical registers. */",
  "#workspace{padding-top:16px}",
  "#workspace .workspace-head{margin-bottom:12px}",
  "#workspace .workspace-head p{margin-bottom:6px}",
  "#workspace .layout{gap:12px}",
  "#record-form{min-width:0;container-type:inline-size}",
  "#record-form fieldset.panel{padding:clamp(9px,1.4vw,14px);margin-bottom:10px}",
  "#record-form .fields{gap:8px 10px;align-items:start}",
  "#record-form .field{gap:4px}",
  "#record-form :is(input,select){min-height:36px;padding:6px 8px}",
  "#record-form textarea{min-height:62px}",
  "#record-form .clinical-context{",
  "  grid-column:1/-1;display:grid;gap:7px 10px;",
  "  grid-template-columns:repeat(2,minmax(0,1fr));align-items:start",
  "}",
  "#record-form .clinical-context>.field{grid-column:1/-1;display:grid;grid-template-columns:auto minmax(0,20rem);align-items:center;justify-content:start;gap:5px 10px}",
  "#record-form .clinical-context>.clinical-location{min-width:0}",
  "#record-form .clinical-context>.clinical-location:only-of-type,",
  "#record-form .clinical-context>.clinical-location:has(+.clinical-location[hidden]),",
  "#record-form .clinical-context>.clinical-location[hidden]+.clinical-location{grid-column:1/-1}",
  "#record-form .clinical-location{padding:8px 10px}",
  "#record-form .clinical-location-heading{margin-bottom:6px;font-size:.9rem}",
  "#record-form .clinical-location>p{margin:5px 0 0}",
  "#record-form .camp-picker{gap:4px}",
  "@container (min-width:850px){",
  "  #form-fields>fieldset>.fields{grid-template-columns:repeat(3,minmax(0,1fr))}",
  "}",
  "@container (max-width:560px){",
  "  #record-form .clinical-context{grid-template-columns:minmax(0,1fr)}",
  "}",
  "@container (max-width:360px){",
  "  #record-form .clinical-context>.field{grid-template-columns:minmax(0,1fr);justify-content:stretch}",
  "}",
  "</style>",
  "</head>",
  "<body>",
  "<div class=\"shell\">",
  "<header><a class=\"brand\" href=\"#\" id=\"home\"><span><img class=\"brand-logo\" src=\"https://tech4phd.github.io/dataverse/media/dataverse-wordmark.webp\" width=\"1040\" height=\"245\" alt=\"PHD Dataverse\"><small>Partners in Health and Development</small></span></a><nav aria-label=\"Main navigation\"><a href=\"#registers\" id=\"register-link\" hidden>Registers</a><a href=\"#guide\" id=\"guide-link\">Guide</a><button class=\"button\" id=\"logout\" type=\"button\" hidden>Sign out</button><div id=\"profile-menu\" class=\"profile-menu\" hidden><button id=\"open-my-profile\" class=\"profile-avatar\" type=\"button\" aria-label=\"My Profile\" aria-describedby=\"profile-identity\"><img alt=\"\" hidden><span></span></button><span id=\"profile-identity\" role=\"tooltip\"></span></div></nav></header>",
  "<main>",
  "<nav class=\"actions\" id=\"workspace-navigation\" aria-label=\"Workspace navigation\" hidden>",
  "<button type=\"button\" class=\"button\" id=\"history-back\">← Back</button>",
  "<button type=\"button\" class=\"button\" id=\"history-forward\">Forward →</button>",
  "</nav>",
  "<div id=\"landing\">",
  "<div class=\"hero-art\" aria-hidden=\"true\">",
  "<picture><source media=\"(max-width: 600px)\" srcset=\"https://tech4phd.github.io/dataverse/media/clinic-at-golden-hour-mobile.webp\"><img src=\"https://tech4phd.github.io/dataverse/media/clinic-at-golden-hour.webp\" alt=\"\" width=\"1280\" height=\"720\" fetchpriority=\"high\"></picture>",
  "<video id=\"hero-video\" data-wide=\"https://tech4phd.github.io/dataverse/media/clinic-at-golden-hour\" data-portrait=\"https://tech4phd.github.io/dataverse/media/clinic-at-golden-hour-mobile\" muted loop playsinline preload=\"none\" tabindex=\"-1\"></video>",
  "</div>",
  "<section class=\"hero\">",
  "<div class=\"hero-copy\"><div class=\"eyebrow\">Health information system</div><h1>Dataverse <span class=\"hero-motto\">Where Health Data Meets Decision Science.</span></h1><p>Capture consultations, referrals and follow-up care in one workspace with validation as you type.</p></div>",
  "<section class=\"login\" aria-labelledby=\"login-title\">",
  "<img class=\"login-logo\" src=\"https://tech4phd.github.io/dataverse/media/dataverse-icon.png\" width=\"66\" height=\"66\" alt=\"\">",
  "<h2 id=\"login-title\" tabindex=\"-1\">Staff sign-in</h2><p id=\"login-description\">Sign in with your PHD Dataverse account.</p>",
  "<form id=\"login-form\">",
  "<div class=\"login-fields\">",
  "<label class=\"field\">User ID<input id=\"user-id\" name=\"username\" autocomplete=\"username\" required maxlength=\"64\" autocapitalize=\"none\" spellcheck=\"false\"></label>",
  "<label class=\"field\">Password<input type=\"password\" id=\"password\" name=\"password\" autocomplete=\"current-password\" required maxlength=\"72\"></label>",
  "</div>",
  "<button type=\"submit\" class=\"button primary\" id=\"login\">Sign in</button>",
  "</form>",
  "<button type=\"button\" class=\"button primary\" id=\"login-redirect\" hidden>Open staff sign-in <span aria-hidden=\"true\">↗</span></button>",
  "<div id=\"login-status\" class=\"notice\" role=\"status\"></div>",
  "</section>",
  "<button type=\"button\" class=\"button motion-control\" id=\"background-motion\" hidden>Pause background</button>",
  "</section>",
  "<section id=\"registers\" hidden><div class=\"section-head\"><div><h2 id=\"register-heading\">Clinical registers</h2><p id=\"register-description\">Select a register to open its form.</p></div><div class=\"actions\"><button type=\"button\" class=\"button\" id=\"open-account-creator\" hidden>Account Creator</button><button type=\"button\" class=\"button\" id=\"open-role-creator\" hidden>Role Creator</button><button type=\"button\" class=\"button\" id=\"open-sheet-connector\" hidden>Google Sheet connections</button><button type=\"button\" class=\"button\" id=\"review-edits\" hidden>Review edit requests</button><a id=\"guide-section-link\" href=\"#guide\">View the coding guide ↗</a></div></div><p id=\"photo-admin-status\" role=\"status\" hidden></p><div class=\"database-launchers\"><div class=\"register-tree\"><details class=\"register-section register-collection\" id=\"register-collection\"><summary><img class=\"database-card-logo\" src=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAdsAAAGlCAIAAAA9MMvSAAAQAElEQVR4Aez8B7htx3UeCK5KO598zj033/vuiwAeMkGCYKZEUqREBSpQsizbsiTbLc9Mj7/p7vmmxz2dbHfbbre73e0kB8myZImiRIlBDKJIggkgiAy8nG9OJ5+zc4VZ517iCSIfKAY84JF9i/+tU7v23lWrVq3116raD6Sffea5Axxo4EADBxo40MCtoAEKB+lAAwcaONDAgQZuDQ0cMPKtMQ8HUhxo4EADL68GvjdbO2Dk7815O5D6QAMHGvh+1MABI38/zurBmA40cKCB700NHDDy9+a8HUh9oIFXTgMHPb1yGjhg5FdO1wc9HWjgQAMHGvjmGjhg5G+un4O7Bxo40MCBBl45DRww8iun64OeDjRwoIEDDXxzDRww8jfXz8HdAw0caOBAA6+cBg4Y+ZXT9UFPBxo40MCBBr65Bg4Y+Zvr5+DuraqBA7kONPD9qIEDRv5+nNWDMR1o4EAD35saOGDk7815O5D6QAMHGvh+1MABI38/zuq3N6aDpw80cKCBW0UDB4x8q8zEgRwHGjjQwIEGDhj5wAYONHCggQMN3CoaOGDkl3MmDto60MCBBg408N1o4ICRvxvtHbx7oIEDDRxo4OXUwAEjv5zaPGjrQAMHGjjQwHejgVuVkb+bMR28e6CBAw0caOB7UwMHjPy9OW8HUh9o4EAD348aOGDk78dZPRjTgQYONHCrauCby3XAyN9cPwd3DzRwoIEDDbxyGjhg5FdO1wc9HWjgQAMHGvjmGjhg5G+un4O7Bxo40MCtqoHvR7kOGPn7cVYPxnSggQMNfG9q4ICRvzfn7UDqAw0caOD7UQMHjPz9OKsHYzrQwLengYOnbxUNHDDyrTITB3IcaOBAAwcaOGDkAxs40MCBBg40cKto4ICRb5WZOJDj+0MDB6M40MB3o4EDRv5utPdtvGsIfBNcb4ga2IcBYYC/gL26vRYAcMpuiOttHBQONPBNNHBD46Ea1A3xTRo6uHUzNIDTczOaPWjzW9UAMYC40dPmhUr9tYKhgPjaxcHPgQZeXg0gFdwQL28vB639BRrAOfgLnji4/UpqQBPYBwAS8T5eyf5vpb4OZDnQwP/1NHDAyK/ynO+dR4xPKq7LsX+4AUS+AA1EX797UDjQwE3RAG6/boib0tlBoy+pgQNGfknVvDI3mAECYyA1A+ydNWOOJaIAAQbGwTJe7+Ngvvb1cJAfaOD7UwMHHv4qzysxfz5ARgLeO7gAkFjci46vk/J3PFmv8hgPuv9e0ABa1w3xvSD795GMOAffR6P53hzKdVLG84r9EYwL45MK/QIp71cf5AcaONDA97kGDhj5VZ5gpOOvk2BMx+MqsxcgIymPL174wxOOF4oHvwcaeDk1gKZ1Q7ycfRy09Rdq4ICR/0IV/bkHvuMLPwNbAvKvIoDAAl5iZW4UY8ziwgGGl6UUqgNVbCX1nlfsCH/kFKTHU5b1QjWMfODc1pmV9e2s76mhB6kg1FBHcvMS6TsW+OteJATdFbATvZewgMBn9q5ukOGt7wngKG6IW014Q+CG+HblzHQSyjCB1NgUkROlieYWYzRnkDATchjZLLZZipdKhspoQwmxBcIINv6HQGMrMN9uvwfPf4saOGDkb1FR3+1jko49Cj/fcQ0ILKCDYaXFqGS6y7JtFu2KNLW064iGa2Ml8yzb4wZyRnTJdwKL62io05xLYgMVhlBljNK5UrnOv1v5/qL3kXT3mev6g5RSQsY0fb3moHDra8B3ih73maYmzXWS6STRcazi2Hd8S7gEuJI0TXSWqjzToMCm3CaMKQNSqSxHM8B555a49Uf6PSrhASO/QhOXcsjp+N9UWAoQyGR4iZWak4SokUlGTBqfBrXC1OzE4sLM/J3Hj9178sidty0cOXRoaf7ooYW5Rt3n6BtEYAs5sFxzZRgGK9RIqm/2MF5Mx2QvYY97vzfO8O4BbkENGEWYoZZmaIS20h5QjxLEoNXJ48QRXqVYq5Ubnh1QbfIwJrmCTBJErjCSQLtFi9MGs1twcN8PItFXbRD/F+s4Y6AJUAPIoQgs4CVW9nmOO8ciEQtW8bbyzKHpeX+ioSZrMvAiRiIMQwuBWy371VKhWqzVKyWv4FkOkjKNFcuUoAS3nIbDzU4YGSGQfbGjfXbGcAmBlwf4HtJAHmVEGgv4Pik7hHiW8Bz76Nz0fLNeLwY+srLNsbAw2TixOMcpGq4xucKAwaLMphwnPc7S76Ehf2+JesDIr9B8IQVjT3iCfB14iZVDmju2OOrXHywdOlJsOpQvA3wu6j68tvaxC+c+fu7sY6urF/r9tSSTxULt0Fx9cqpSrnnCxQCZSs3wLARj5PG/XMb2biIYY8jIiH1SRrdEKKXw8oa4iaIcNP1daMCAYriKA/5K0Ibbjl+tlpoTU3P1ubnpmfnp2fkZxOTCVHOqXp8s1WcmS5WyZVnIFLgTwxgZgVP/XYhw8Oo30wDq+ZvdPrj3cmkAv+Mh/yoKCR8DC3iJlQVmTfnV+do0812VwvNb6UfPXflPz5/78HPn//DpM3/49KmPPHvmY8+e+5Ozl7+62bumgZV8r1YtV2uB43H0K6mkzHN108+RXy49HLTz6mqAmAx0TohBki1WaxNz8425eb9SW42Ta1m2osyKAcQ20IHt5165PFErTjWK1bLlOGPJlaZAhDg4Rx4r46X+vpt6+t28fPDut64BR47PKySFSIyBBTy7wMo7RHUmqCmfXZXwwZWt3z577lOX1p/bip9ph9eUs8VLF1Ly2Hbn4atrf/zcud999PRWGCrOitUKJk/YxOCZniEcA5dvXZbv5EkMhzEyQuCRBb5PKWV7CcsH+B7SgDaxpgm3aLFWaszNepVCF+BiGD22G37ywvq/+8JT//jDX/hfP/bl33rs7Be3+ucM2dWptFjQqNYaddd1iQFQ+O3jgDdu1pwfaPZmafbr2rUUMA2KQMrHwAJeYuWCVSlYzi6Bz/e3P7h67hMrV5ZHGbWq9uT8wt0PnHzT25buf339yO325FyfOxc7g/X2biTxoIMWi0XbtimlnBHLsr6uu5f9EhkZgYyMLeMxBfaLhMw5x8sDfA9pgDKFk+Z6IigVHJcNDDx57uKHP/OZ3/nSE584demJrcHZCJ7tZZ85v/ofPvvI//rBj19eXxkkkeM65UatUCjgvI/NQKnvoSF/b4lKv7fE/d6VtufTEXKwVMXYlHu5100qms9VGuD7Qws+O+z9m8vP/XFvCxYXGHWOF6dOujNmravbw2Q0JL5TOHxoi1nPD5P/eG30aF/vABCPOCUiIcrC1M/GO8rrRIluAwDInug8GNLuA2vwAQTeRQhpxifR2pBxkG00GLUHI5ihZL/8tdzoXEk+WncUSqpx25pTYVwnt9XAdIaZzDhLBemqqJeH+K7FLJqbTEGu8RsSNVTgByFCLaOZzMf/KBvXIYTQQA0KNYa56SE+7CvhG3Mmx/9khWozFoYSlF9zih9MGaCqCNCvAS/wAWYAB4PghApCORDUIbZAc7U/InwAHwMAHBF+uUVg+WXBN0q+X/NSjaNsOAS8q4xGMyBKu8CKzA7y2amgkTd1XCIrEfyb02v/dnlrZz29XKxeUvOrhcOd+ZJaqFyFyk7t6DqHjz9y+j+dvfIMwCCREyXbniBpGRTh+71/Y449vpz4v15bB4z8Cs05Oiq6PTFjRwdGqSW4YwvkNY+s5PKLz5/rJKw6sVirNxfnJpkK5z3zmrlaMxs1or7V2t4+8xzTaakcrG7vXlnbaA2lbbmVas1xfWMgV3u0+oJ/4JDGDELHCQv7wMp97D+l6PjffhjYywlgAe8igyBBYwFfGecA+1RJkXqaNWmTXMcupFWiq9pMEGfeqU9aXp2IJnfmi9XJYpEROcp6Iz10GROMAoNUZ6M8SvMEO3QFN3stYo59wS2QCGfAKCaUhSqDw8fvpQjUAANCgWDCbCwwI4qhBlSuFeoQNY71gK9zRl8YFzZyiwBZGIVE4XFoCJQKa/I8F7YIiqWCX2vJ5PJWZ63bzai6556TP3bH0Xtq/kOT5Xctzd1Vcu706bvnp3/ktsOiVFkd9E9vtbajhDu+Y3lCMyR3bPAAN0MD9GY0etDmN2oAQ0JkI4xc0EkIUoDFqe/wkr/B8wvR8KuXN4bS9/1ZF5y5UlCio9v89IeP1d4xVfipo/PvWZyeBVlzWLni55Z7bbt1dX0nAbCcAmG2IhQoQyrBAz6EkerFGHf3wh+66HXgsckYFJBrkI6RHxEoNj6AOYLiWwaQpDCyZ0By28bwOXDpdNU50igcrlYWq1OL9cW7jh4/Nr24WG0ulhozQaniiiCgpZqwZM6NJFQppiQyHJWUKAcwJh/3uN8X9rIPghLsl17xnFA6JlZCKI4XYD/mFdk4rlR7Se8lRWBMx5zsXWlp/gwK9xYEcET4DI4DC/uD2Ft69ouvQo7ziMAxIR1jjhJoraWUzGK241AontvsfOXKtTM7W8M0fO29J35gsjyVtu+01A9NV0+6+iTLf2TK+/Gjc7xau9Drf/HSpYudHghe8MoF7jmGY4MHuBkaoDej0YM2v1EDVAMHQoGgn2B4JRlBgqOOaEO+0hum4DFS0UMK/dQZDRcddrxobufwhob3por/zun66xbni4K4rpi742TMrI1ud5QqA4wQxpklLIftpX33Iy+k65fX5cHe94HEgUAGQVy/u1/At5GekDyR33G3z3CrbgiJoeKV56dnZqYmK5MNt1En5WDo2KkHUBZ2rRBUy/X6xPzk9KHm5FypwrVhBl8DZnHLtYUtCJKazJG2EAYAgQLs9/gq5pKMj2tQJyjD3j4GhCE4U1iDwLGPFyTUIxI3o8CoEAJPz1HZBC8pwVMOBA5E7ZEyFgwBBLaGeBVJmVKcw3H/OArkYmPwF1UOXsklwgqBnt3onu+EbQ25yuYcaKhs1F51o8EigFCRbm8XWxG0trVd2JVwuts72+4ONZS8ctnxLY2DO8BN0QC9Ka0eNPoNGkDuJHsJ74yjKqPHXEBAa9PabJWcoq1tMsorYIlBtOD7J6YqVt53kiG0t32A+WrFJBkj3G0EEdFhmhFgAohnO5yxJI7BGAS6IDoi1lhCOLaNgG8h4Vtj6jGAOcEEuG7AHj0Z5CObMFdYs97EYvNwtTI/EP75JH8qjh7uDT6+tv67z5/65LW1L7f7z42STWDMr1SDiRIvVGrVgh84lKP3cg0UCB5Vp0bhaQkCmQsBt0Aax8FmHPDiMolD3+NZShhj1ph5BWWC4Mcwg1E+5ErlEi8RDAiOiBCCxIfPUsFxOPu4BcY0FmEsFaVIwzhArXFwBkXFtaRSL6C0XZVvDPI+9+1KzedcxEpn+YgrYlEXIBGm1+tsnrn05FOPjzc4jtfm/NJguD3QHNffoABGjvs4+LsJGqA3oc2DJm+gAQlGI/NRApQYAugqSHmEgE/duDc0ec4gtS2olgu2ZVHKObjSADhOTiHT4AUeZ55Me26P8AAAEABJREFU2LmVrfXd3VRJIYABOJwxI0e9Dh4R7gN3poh9PwQYd4R9YWEf5HoCQHEQKAbSLoJrQMBeYkDwFiMUubjkBfVieXZmhjnWVQUPb0W/d2HzP565+IFzZ//o8tkvLi9/6Ozpf/vEk//y6ad+++yFz251ryVU2o3KzFSlVivbvpcREUkd5xmY2MLeAIeFqkAlwF7CKsRe8VXIUDljkPGxA6oajyYkJ4oTPJfQmKQiqaRxbqJUhwlEqUlyneYmzZHCsKCyXEmpc3l9mcHRIfZHQq6X9q9fwRz5lxCcw691SQjBGqRpYY1dvttNe5GIIOB2sQS89+yprc11U3Qx4W1ecr3AN71hr9OBkbSEpxxvN01aowgH5DgCuPpauwc/L7cGUP8vd5MH7d1IA5lREoymhHA29g1CGaGCgA3c97w0G4CTSTtuq2Hq2quDeCvKIupI5tBKo0dhe6RtpzLqyZXN9VESCiEwngXQHqdTtfpkvVIKCkU/8GzH5oITSjAqkgqZwrwooVv+GTAi1oBEjO0gkIvRyxBG45vjd7ARh4uC41XK5Uat3uPw1Vb0h2c3Pnyt84nt+DMbg+c6gw6jzdnDbS0ebbc/2el8cGP7189e/PCV9adGKhHCcgsNvzZpVwrKpjlJDU0c+88x158xxo1U9orU0b1ECMFFQoFJ6Rgx0TlovKRAcIsQMKtqeTXbrzlB2fULtosLlQ2MA75m9J6ex6/vHcpjYV/wV5GOUQClFM4iDo4xxjnHHMtYn+cpJ5AmRhobCTZPNX6Yjc5dXHvuGYcpV6Vpv2NBNuGIhlI1izqxRKvQlCVgQplKAEUlOAabOsDN0AC9GY0etPmNGsjN2MOBou8T9A0Ep0xQ0ADVelWyjHlmYIYXd1Y6RF3p9c5eXt8N5doo2pTZ6dX1Z85elEbEo4w5vFAqlkoFQkGmccF1luZn77r9xOzs7NTU1MTERKVS8X3ftm30Q+wF3XIf10UaS0AIhqXIhwgkZTzjRlLeh9Ya9NjfKBDkfc918fDB8/jZ/uDhC+c/ee7iU718DYIOeOCWm1Ozdxw5UWtMi4kZcmhpp1H9cqfz4XPnP37xcms4zLQpekEzqFbtgiBCUpoyimJcj46x/KqD7c0GEGIoURQy0IgEaUdwYVu+65YLxYlydWb/iHxyZro5OT3RbOKclcuB53uWbXNhMT5W2as+mBcJgPOI845zjWaAQEbev2lwaAQs4VpWIZNEJqosXNYfDZevBkw66Wi0ei3vtax4YPV7hTzFj5w6w12A0hQtBTKjM5Mzm+23dpC/7BqgL3uLr3CDyCNILgjsF8MTiTxFAY8AmMZTNGoMUXr8gQojBp1rgySBJATjQ1J8EbH/InIExhSIfTvGphBozQgsvCxA1zVSJVEspeTIxYTKMB61orqBhs0mJ8vLvdXQ12Ta7Vnx0Ms+0bv262dP/XEn+4Pl9EMXehc124FBF9Z4e/3QVLk6VcsJUOJEvWh9eXWn3bYoDxyvUanNTc0szS8emlvAwlSj2SxXJ0qVWlAsOZ7HhA2USU1zhfEdjp1ojIk1ui4uDIRRylmXpUNfDewsFxLpfqLR1AX+hZXNjzyzsbqmzS6wWImCk2PgtNtb2jHT9khtrevluLLjl3ftIi1uEPhEZ+N/u9T6wqAb+6HXkHZJAHWDnM4lKkjBz8DLwVbjCB0AcNaQCrHwsgDHckPg6BBACQKnW+N+ZR9ao6lwTUmidBSzNHWprHpQr01OVGqNeqk4XWRL5Xy+qidLplbIqw6ZKPpzjanDc0tHjhyZXVgqVuYt6+SoNDO0rFjnVMUeSWwkd5CpBmIBEUAYdjr+t3VEGZoj0AZvCAzMEfvi4UCoAQQHonKtpUFl4dJBAVe2r8Gl3AbKFTapxtOqDF5iJTeMSm3wmCWMTDwyMjQk0TSycpcPYqiFmT9kUbZbC1b94R299kOHZlNX2Vvx5c+fbS/HuFPbmqhXeD2U2R2kdKxLp7xSblGf0IoRaZzAn0/khfTnqw+uvm0NfM8zstkbMno1WjwBQPPFCtwwKjMmGixTSjFAELiJtizLsdHK94G3EftlzG3bxvv4GD6M1oUvYiUCCy8LkIj325FpNhgM+v1+nKUos0Og4fuLxWCSAu93R61umIFyG43jD/Sd8lNb7ad2dncJYaViuVqbqjWaxsx63nSxYAF0u931rdbGbnur01ldX1vbWN/Y2txttwajIZ5uckvgaeDExERjL9Xr9VqtVt1LGEfz8XBxxBYOmdKxGeCChELi8HFZ0qCILaDgDmy4MMyfa21/abR1vkq2DhU3C3Ir3onyfuKoTS/VInCaVTHjb7D2NdiJa0LMTOnKxOX1rQsbO2v9CCy3VKuWKwHHA4EMeQEw4cA1AcDSKwWcSgT2tp/jFO8DCEMGxG2BzWjJdht+MFUoTRfqM7a9WGlMNRpusRwzd00nl5L+5aj7dLjzbNg6Fw/XZB4xsH2vVqtMTTRNwJ2CE7iWnWsyiCDOAK3REgD7FopXL8CMtf3Cxdf/2raNU4IzQgygqDgX4x9jbNu2LAuj3fEtQvA1vItIkgQnDuvdvYQFvMRKnEp8xnGcUqnUbE7NTM9hmp9fdD0OAgJKJhy75DCm8q7MtoUeDhI9kiIhnuZ+apxc53ki84S6LA4HZBROe/5ksYQd98NoPDZs/QA3QQPfzDhuQnc3pcmv8+19UsZKBPaHNoTAAl4i0PfQjtEJrwMvsRIfuKmIogg7wnNez3Fxn4vlJEuHSYQue6hSff3M1APloBlH+U6v05NdUzw/4E938q+0w+fC9IrMVnq9rY31eKd9jNLbfG8BfUnDYDjqRPFIagx++tGoM+zvdNsbu9vrO1uYb3dau73OKI6Q+nOtCGeO7xXKpWqjXm9OVKvVcq2K7uoXAtvF5pgyJlfKysFEOYZX3GKs5PcYPNNrf7XTuTIYrrCsF0jCokWZvEbYizZL4raMtez0GpBO6n4t7/Kwn49UFNpr/fDMRvvUVn9XMRFYhaJlMW3yxBBAjCfiRepG9nnR1U0posL3sd86eSEpxiRymM5tQhpeYb46sVibnq9NlYt+SuC5rfDjF7f/06kL/+npZ//DVx/5t1/89Acunv29i2c+fPHcn1y+/Pj29nIaJZ7LayV3oVaYqZZ838u1HUlHgqBMMUrGY9P7nWJu9nn2pT+MaRRGKS2V1hp3MGi6KCmlFBdyRJ6kmCNUlhupELZt4900xeOGEaYsy/DScZyZmakZ/JuaajabuAAXCiXbcjmz4iwEnU9S52jBn7AMi3pdJS/ONvpO0bBSRjxulVzjMM8fFkQcCOoDkVFVydtK5cWAmlyj0WrLYUBeDGrGwRDmOMYDfDca+J5nZPRts+fk+1oYWzCMjYNQdAaCJkKkHv+7pSxHY03SlO2ZDj58/S18BivRpvGBPEdSUui6+ADZS1h4WYCeYzH8pgL4xSzwfXSSoFiklsgjqHP2wETjrVMT9wV+Jc1G7XB9e3RmpbMd09ApRoHXM3prdyvvdmds6wfnZ1+D4S6AStIoy40QxHElE9QSwJkEE+fZIAq7w8Fut7PTaa+vr29sbGxvb7darV6vF4ZhHMc42Gqths1MTE2i384vLiwuHVraS4dKzVm3PBOUMFr0LLcr4fR262KUT9CKPZKlMHm9cH+pPvd3Zo//RGFiYRAXOS110/cElf/68G3/v+Mn3+1UpmJqZRYtVDZSeG53dKkfRQCCG2RkSjD2HgPjRgTO3cui22+lEZzTfeDDhJD9nBCyXzmeFM8fr1KVOnO8RLI/Wt74jVPnf+3pM//m6fO/c37tk5vDJ4fyvBSPbSdf2Yg/u9L940vrf3D64h9cvPaJjd3PD9MosFm5UKhVGqg6yy/xMWfhXBhQ43/4RzT2aMx+d1hEAbDmBsjzHOkYn0CRBOdCCDQbJHfbFpbFEUKw68BLXOmTJMFRoIGh/PPz87fddtvdd942PnCplB3P1YaEUdzudLe2W+sb2xvbq6NRvwniZK20UDTldIjUf3WheaEysS5qZ7U4z511cDeD4qmifc5ho6RbFPq2SulEoVgBSKPBME5SY1B1+0BRrwPFuF4+KHxnGqDf2Wu3zls39GokWTyaRJ9HOXGECCzgJVaioVNKCaNmD1jAS6zEB24qgiBAC06iOE9Sx7LxMKE+ORFUS5ubW/lwNCvsByem3za38ECtOYm8NejJVoeNIjoa6H6HDjsFGR4tuz948sS7b7vjRNnHo8h+pxvlqRFCEhPGI6mVBoPD4ZawHHsfwrZyiRFVFsXxYDhstdubW1tr6+srq+O0sbm522oNoxB3uExwPOIolIq3N2eP16dPTEzPFIoewKCfXNsa9o1XCkpl4LfZzg/PTP3skbkfXWo+OD29VCx1BFg2/MDs3F+enfzlxUM/Nr+wWAlGKrYLpT5xrgz0tWE2UmAJ4lh4IsJxChCa4InoTdX3t9o4yXNX8EqlVJ2asOqlFoen2qNPXVr75xcv/EG78zhlV4PSulfdtWuDYC6vHjFsXllzEZ9akf5jneyj1zZ/89yFf3vq+c9vL19RqSgWJhcPNRoNizLIFUeKMrjA7wMNEKVCYxzD/Fn9/t2v5ZwyzrkjLEyMMQyTkaPTGDdUcZ4lSmZgFCWGMyI4RczMzBw6dOj48eNIxFgol8s4m71BtN3a3dzZXt/aRGzu7G7j3HeH3X7Y63Xbo74L+kQ5uP9Q/f5yUMzh2Tw9G5SuCO8ZZp2ulpYLxeWJ+uOB9QwxndbKfMl73dLC4bLDJGRZkqZ51I8oIQhcWPZzLADSNI7vAN+dBtA4vrsGXu230bfR0hH7guAeETFmZKPRHbDMCEUrt/iejTs2hT1LIgToGGTPsLASQwz0AYHhB7oB2TcwbOB6w/BdpsFgoKTEU4t6pTrZmAgKhUzJnW6nH/WicMSzfMkrvvnQkXefPPEDR2deP1M4ZkYnIDomR3dA9uZm+Z2H5954aPqBhXrToWaY7Kxt7LRbiZaUk/HKYlSeZjLbC68wKDKAA0fgaQyOCD2cUory43jQXdHDsyzb2N5a29zACBrZeXltTNDLq1hcHfXTZBgKbcSY4WEYJq1hToKpDYgdl947NXH/TK1aAOUDabhOs7wCaVY0ldmizmNukmPzlSMLJQYtrWWsWFvyVkrwI6TnWK7tGmMZAMR41sY6RqEAJwsxLt3MP/JCwk5QD/s5FlwD1UIwOTnpFoMtgC+1hh+8uvLrly6v+8VlDevRaJTHwmLC9qPUXm8ZOyvasmTRimXXwC0PqViNkzOdzh88+ewXrq2sASiXu406rnBc6wKjGlfKMTQAAgiwfcBLJDwKQG2gYGgteDSBu5kEl9M4xinDYBan0vd9jIXxLGJ6enp2dnZ+Ds8laliJM9tut1dWVi5evHjmzJlWa6fd3sUvDWh4cZTKHPtDK+CUiH6EU9zDRePBY833LM3fxr2N/nCl32l1u5dG7Yt6tIVtfKAAABAASURBVB6Hm3lyKRludwYNm9+zOPPaI1OTBfQYKRxRdH1XW+SFhO1iEfMDvCwaGDvqy9LQq9gIuveLe0eDxks0f7Pn80hMCKzBS6xEkkJz18bsnyNrvDAGK/GBmwqpVKFQmJmenmw2cTc6GAzwNOHy8jUl5Cgadlv9fJRNWvyB6cq7js2+9/bJv3z34l+//8gv3XXkV+488TceuOf999zx2tnGPAfZT3utdqvTwZAJw3zCiUVNIIigDJ0ZQyqdS4yKMRJPoxiBvJ9rhYM1lBDOmCXwm55w7FKphGE7FtCd0JnRSaMoGoajs+url7Y3WmEv0uP/LjCUupOY3CmF2WjJL7y93ryDCxUPBpBrn3NuHQM+adtFwYZWDlY2Lci7J2o/V6kS3H0TGhlrkOgkM7giOsIBYikKOF8I5GWckZuq8xc3jsPcx37l3rSPs7rjNYtlz3N2Ab68tv5Hl85/vNX6EmGmExWSdJ7kR2i8oEd1mXgoPXNZItVgpHsDP9eLhdLJmem7pqdub9TXc/Lo8vqfXrx6MdW5bxXrjVohKBM8O5fIpMaMDW2/a0IYYs/m9DfmOBcIpGOcStRvsHeW0mxMLC0uIA4tzC/Mzc5MTTYb9VqlXC4WrlxdvXjx6oULFy5durSxsTEcDpF3cWY1GGRQyhgXNrds/KGMEyoI2KM073cHOuxO2PDmqcY75o8eWzo2q8LFLHaTjk7b0F73k9EEM/d4hTfefce9S4caHkRhjtEDc0SzOrFYnkJjuw70uOvYH+NB/h1rgH7Hb94iL+579b6HI/OiZaBgSMWUIgOR8fCUNkiHeZ5lGUYcoDUo9JE/A15iJd7CB/I8Vwr3j0gX8GIHxja/S8zPz2NEgwEyBj47m1sYlLZ7XamVBDWIws3tna313aSbFgGOePzOmvOeE7PvPjL9rsPTD1SDExabxqg0DYke7ctNObNch1tCYnNZzFQqOEewvWHjyLFgCWFb1v7zmOO40NUR+X5Cp5dyv5jlyOL7xGH6VA6IzGxqHKEBYgKdJOnleorY93v1NzuOFxkMFwMgVeoUEvNAwpqbAxeAoYK08vL0gdD8ZV61kQuYkIYO0xz33Kh1zi2gFj61P2VYeCVxfTaxgP2aF1I9KJS9AGvWWruPX7782OraRWP6kxO1fvLOw0f/X+/9gb/xtgdv80m+cTlpb3uWqASWTXKIBnYynLbZ3fU6nt48NDVdWTiyOgg//8yzT16+iEqrN0r42dTe7wXGFoVF7AV738PYMPHyG4GPEQDGmOM4lVIZA+EjS4dPnDiMUXytNo6FcSox8l1eXsZA+Omnn+73+7iUYiXnXAhBKcU5xRqcaKzEvrCpfQBQbDzPZa5JmmZhvyvT7jSFhxaO/MC9r/v519yNq/47Tiy97tDMa6aabz9y+P2vfeA//8Efes2R2yZ9kQ7V2vrK+s5mksUF15uqNL5R8oOal0UD9GVp5RVohBqKGFsVUE2opDRnYwhITBaRJHeoYzuBssSQZV0RUTEaifaOvd31usbLAtdqBI1mZb4+v3DH0aOvP7z4msnq3VO1uw8fOjl3/Ehh4XZ/ZtGv1z3PciFjyVDHI5mnGvsCKjgCY0yMO9DiORCaKzT3cZlzNHc0dOQ7rCGEmCh1gZUs1yN8/E+g4gzL843Jhemmbds77RaeFXT6PTx0820HuSAKTZybUOc7Ufvq9vLq2sagO2ARDFMZZciaeGLIskwORmlvKLd24n4gdKWQapn0hwUiStwjkgF1c6MVAYyagTPMNSX7QJEQOEGYo8AIFBihJUqNdQwYN5TlBkZ5PkhT5dUxsM3woCHDwWsnZwUROMSdc6N7p0qKQeyTdqUQDlLaGRVca73bXTq8GPb72HfGC11Gd4q5OOGdEIb79m6uPQ1NHuXZapYljaTJM0cZHnISI+FTPMVAYanmHCW8qZBRYhGGZ7tIWMKyMq1wk1GsV6umywnbuBg/8qX29k696R17bTB7dLU1eyR4a8H/iTb8HHHfffTQvXctvG6+fm8YTtF8sV48PFO+vUx+0Ml/vuT8TKn8Fmvy5+ePOIP0Uig/sz567FqCYykJ3ixRr+IxV+CJshZEM6MMrnySAnSHbWFzy+K4m0GpfGaXRFB3yvOTs8eXjtyFXwuOH52abrqelamoPxrsrOwuX1m9ePny5bUrq1sruzsb+TAKjMDJjkZpvxfFCZobGcYZDs0reCVrguWOy1yXsTQcqCx2OFNpBhYXXrA2TC60Buvbva1Oq2CihwDeNn/0bx+f+vkHJ3/p3jv+9kOv/St3TPy85db92pQiZhB3O9u4ixoO85X11kpvc+B1Dx065LouxjFaayEEWpIxBnMc+D7Q0jgfewdeSinx7g2Bdw/wYg2gbbz48nupTMaBLHBgTFOitMkzBNU57uJtBuWQ15QzIQoTjtcsunOTxcWFwuJCUC9y3yG+79aRn+sTbuDaHilUeTDXqMxMVifqFb9QtbyasMuEOjIThlADCCOVlgpzNLvx3p9ztDB0b4ys0SgZY2iXCAxksL7T6eD+EU12Zi/V6/WVje31daSv7vX4Bd9CS8XDawS+jm/FcYxHgRg+X7lyBYMgxNWrV69du4YFPB9cW8NvcuvYo23b2As2HoYh9o6mnyQJSnXDycP6feBd7GI/xwJWYvk68BJlQHDKHMtCX0JgpSDGo8DSuD7TcItjTqPEOJS5BdevBsWFKWuq4i3OeKUSMKpkhvrB1Ys6vOi5KhwWLVor+IHrWY6fYkSuMrrXJQOy9zvO9qZxXLipf4TizgEzSoHggYBNWMF2S7bXnal2HPhCtvs4Gz3vRKehdynb3jW9ng67FdJpQssHWRZ21fOONN3XHvYOl0vH6rXbp8snZsXhelR1Wh7s8HylOyLVeugHF5PoK9trz/ZMEvi0XHGpsCgTjKNiBWU4bJmkySicn553LNyJQLFYbDYnG5PN5tTk1NyM5xe4cHOlB8Nwa3v38pWrp8+cf+a553d7nTBLYpkNQzx1yIXrMduOslwTavu+XShbQTGoVkv1CSKc7Xavl8cxlQnOic2IJ2LIRyrmBcdQ1D1DVetchsOos9tqr+/0W+0sNSrTrhB4jIPwLCseRrs7va2N3dbO7mAwQBuL0zyMks6gv9Proa0uLCzccccdjuP0UFtao1miXVE61jNaDnZxHV93eb3+oPCNGqDfWPWy1dychtCmkYupGbMk08Aks4A6lDKVQx6bLCJjO8xrqbVo14/V5w9NLyArVmvIsQ6AIa4XWnxLwYrmq2CtEtIJmJ4IBh7ogJcqlfmphePT8yeaM3PFQoUQkIpJTfO9XBvs3QAgUAB0bAQDIijDHMto5UjEyLNBEMzOzmIcMTExQQjBreX2zk4X7ThJ8F0uBIKy8UtKa23QTRgb+yzDcppl+C1nFIbD0WgfWI6TBOvxcAGbQrtHii+Xy0jHSNCWNT6a2Fc23kJgGTvFHMtY2AdeIrBmH9cr8RLrKaWMMSEE5IlRUik13hAACWzesKkddRlRANpo4FLaGoSCntQXB+2Prl18vr8zArAYd5lVtGwPGE7JTK1i+q0qU1VkBAAFrB/HqUxw7rghmI8ViLoA3C2gCHsllOOmwXCqCVBKOYy3OLiDqbuFCbeQi4lTafR4b/cSy5BbE5b6ND9eC/ILVy9fOP3ZS6e/fPGZi49+ZfuxJ85+9ZFPPfrpL1578vOXHn/4wpOfu3rqsxuXvxJuXzD5tkufuboqC9W4WL5i9Jfbu1/Y3uzaHAoNlwmSq7g/HHX7eZz6wp6qNZamZqt+oeR4E/Xm4UNLM3OzxVKF+y7z7Jyy1nBwcXn19MUrl1c3enFqF4uT84v9OMy0QmtJcym1sWxUtp1o3UtS43iiVBooda3V2RqMlPCKjUnlcONaQ5n2s5C6AgRJVMotipshBcQQZgxkUdJv9Xo7nWGrJzSkw7C1sb25tbOz28ZCb6c1and3tja63W4cx9JoSUysFM5jCwk6z4ZRSAWfXZifnJnGbxWDcIT7SGoAHQHQfJQ2UmEZazihcJC+NQ18z2hKE0DsDwppEaeZ4NwbMJmyCHeFJdDN8wRkKgi4gk80q83pmUJ1knqNli6eH5hH1nofOXX1Hz/+6D98+Cv/06e/+j/88SP//Sce+Xt/+tg/+MJX/8dHvvKxi8tfafevpRABdYJCrV6fn12Ym5p0bUcQRjVwDZahHCNmg30i60pCiGVZGBqgn2uts2x8Th2niV8IFpcOzS9Me4E7GA03tjZX1lbxARQeX8HYE7kPgWWsUWMv01jARrBSCGH9+YQ12AVGxMjy+G0Qg2gMSfARJGUMT4wx2CA+sN8aXmJTWEZgAS+xgMDyfo41+0BtAWC/Y2AZwRhByHCI0dVwGKZJzglMFJxDZa8YtydcZ9KhnAJLFc+0ACoVrHY7H3r8K09dvdrNUsC1JlI8kXhUzJSeq5YDHc+5pGlTLVUKJMxTEAbpGOcOzQ4nESVBwV4ZGACpFfaFvUMmXWA1NygLywZYv7C1s94HzUvEWQD7IbvwV2aP/C8/9P6/dt9Dr52de8P0/C/d9rr/6p63/9T8Hcctv6fVIDOtobrSih5f3f3sxdXPnVt+5MLqpdW2JK4WpbxQWSf0+VZnMwVFWN0v4q6rHBSqlcrkxMTc5PTC1MzC1MQ8Fmbm5ppNxvjG+tbZC+efe/70lx597LnTZ66urMdZXiiXaxMTtucPwmRtc8s4zFiEWJxb45g70zqnlDlefX4x49a59c3PP3fqU4888aePPf3MhatrrVEu8TDBxgV70O1BrlwuBJpaHGcKtUAoE0y4lHBQBq1AEMu1SB4lrc3ttWvL68srWAh7A/xEjC+h0jh2a6MruAyXf8qlJmiHuJNbW1sTQiygo0xNYSFNU7RzBLoHdo35/uvYwgG+RQ2ga3yLT95Cj6FTIZgBhMZYjoACnescQHtBodFEKj3mLE0OfRu/0nxmvffBZ9d+89G1//Cltd9+tPXbW8nHhvRLqfvV1P9q5n459z4+Yr+9k/zRk6c/+NjzH3j8+T86deVLa91VBbHN/Onm1PxsrdlAQmSEEmNwGaAEyQQwtMMCwqABKoWXtmUVguDoieMYMmDs0OoNr66srm6s90fD8VrCKD6EgUamJCKVOea5VvgkMIr1WJPkWZwhE2ZYxruYI/YL+CQCH0uSBGMWzIsFr1qtUkrR7tEZCHIqMtwesIz4iyZMA/oiaHwPC5gjKMVVRzOjI0xpSsA0C/zYRGESkmpCCtiigcEwzIYpaCBAe7HOmKe4T6it8HR0lJtRiuP0iGDJaFKYYxVrrmjjCWYCdPwfk1nIAYQBoYC9ASpzT16DmoGbn1BR2N040JfKEiKwXZRjcyTPbWzvxnmGcb/SvtYLzHpocuqeSmGKQkXwhrDnyrU3LMzcOz035wWClEticrp4pF45rqyZ1QE9dbn73HMbhlnUWJYRBbsEwl3p9Fe2epmEiXLbCVpbAAAQAElEQVR1fmrm+JGjt99++6G5uUKhkIXx7nrrqWeee/rZ559+7tRTTz2D1EYpL5UqBncPhGBAinzXarVw6cUyKgZXXO7aUimU37M9wTieX+TSOEFpudX94Kc+/ff/j3/xj3/t3/3b3//Qv/it3/kf/rd//v/5+//4ia8+1d7tOcyxjKXiDNdRK8emM0UIkjAuFXukbFGOZycuHpWgCaN1McY830egReElMqxlWVgeg/Px5xTgAixOrE63q7TGPdzlK1e6vcHMzOTS4cOO6+LJMSVoOEYr5P4x0EEIjuH7CzdvNPTmNX2TWkYuJgYQzIwZWVksJybREnOBe7/mbKO56LnVc6A+32///rnzv3f60ocvbHxuY3g6c7eC6ZWgvkr9tmGKCU2sgeKb1N/ypvrW1NlQ/Mla77cvrPy7Uxd+6/Slh9uD8wa8ol+YqJXrVdf3GHqwHjsNGijartZfi4ux4DhOpVJpNpsT1RLeRXdaW1tDv8JIAUkTAZQgcPlQRiOwTNF4BTcEyc3s12OOl/v1Ei3aaMwR+DzmiFxJzrmUEs9GcF9YKpU8z8MusIaQsdmjx8JeIuRrl1iDwLr9nLyQ8BKB9QiswxwvtdZFxwocGwvjc5IkKnG4Y7p+rCT6K5vtPvIv6FpJ1ItAoRPDFn5I0s4wYwMDJuBQC0ilaBgAt7evXZ4PrKNlr+kBbl3boyiSMlUxzhrOIOYMxhJiv5rgcmawcFOBY0Qt4RgBF1YCXAiGZKXhWRqegmi74rRL7g5TA65Tx5CAPL/T6gLg1+MuzdpmeFXmPaaMb2cDpnpM90U+tPoxa8UQ4UN4cFCvMCC+pvjREDlokEbL2xuRBILJQIqv9/ub7TZ+S1hbXd1YXXN8H8ecSgwiFaXcYlan1X780cd+9md/5r/8L//O7/zOb1++cklYvFotVyq40HvGKNyEYdCKymSGqFyP122pv/z0s0+eu7Dc7UknoJW6cYqRsUIt/vDjf/rUc+dzsEq1BiVWnhlKuKAOZzg8iqQsASTlinNlCfDcYZqNsiTRUlJQjOCpMgJ9ynBAN0N7wBM5kmmaEZEBknuj0UA7x8gAj5i3trZ2djvoAnisjDs5DF8sy0IHgb2EOkfsFQ+yv1gD9C9+5NZ4As33xYKg3EjKCLCFFFRZxC4XqlPThVpjmMO1TvaJcysfe/7yZy+vn4niHZcNi1w2mJh1SuVyieljrnnPYvU9i7XbXWgCTBfLVvlIGMyuB80zXuXzufr9lZXfPXv2Y+cvXR11RzoPapWJyclSqcQpGqxGrxCUYW4w2mK8FBRq5QrmjrDag3Bnd7fX76dZxsZ7PRsIyaUkewmpGcFelNAj0V7xJtahiaMp7wOZF4E1CCzgXXwGgQWs6ff7rVYbn8RlAGvQV/EW6gebQmB5H1i+DryL2K/HXBsFxBAK+8Ay1igtHUoxakIPHEUxBuMM4Nhk8a75JjV0Y9C9JmXfEdsEljM40+psKxil5MpO75mNzvkYuhy2AC5F8XNrK/mgf/LQ3OFGwQeIRuHmTitWqAX0d8KBoCTXYTD9uYrrd17OAqMUo2NskQpOBPISWgyPlV7OB1sqlo5tGJeK4IwZQlItrw3b+LAPlse9XRmv5sMYVEW4zXqjUqh4zFHK9NKok0UhJMQyAyGHWYjaM3FMjDQO2Yw6HcDYO+sPBxubmxevXblw5dLaxnoUx4LxTjjc6felUuVKbXJianpy6tjC0h1Hjv+D//G//7//6q++54feceLoUsGzVRbHo2EcDrTWjFKijUoyqojNRJ7qra3dj3/24Utrm8QrOo2GXW3wSqMwMVOdnD+zsfnImTOXWm1Sqlj1Bi0UWKEAnocDVIakuUqVTgnknCrb0q7dS8JuEnbiEeaIfhZHaNyCooQIjVtRCTQHIZGOwcmZG/gYRCswwrGTPLu2urK5s80YNKq1eqWKvuDZjsU4Q/syQA3q8gDfkgbot/TULfYQCk325nicC2Isyj2nUKtVSxW8tbo9+OqTp564uPX8ansjUqRU9CdLpKiGZruTXIbultvfuiswP3vX9M/dNXmfZ0qdbbG7td1VrYQP/Vo6s9BtTFw0+ont1qPLq8+eP7PZazMK1VqhXK0gG2qp8iwjZMwilFKMUvH0AMkay7jHXFlZ6XQ6SJGoM7RjjMsIIZY1/vhmXkhYrxTyk8TwFvl0H/g63sfnMe7AMwMsYwv7wDK+glC4twRAgsaOMADHu9gvbmn36/HyG4Hv7gNvoST7ORa+rhIv99uXWQpmLFsYhngEqbO8zOBQs8Ed9+LO5sPnn//87rUvbm989LGnv3z2zHo0qk0vDoE8t7b6xYsXvrC8/sVL57905vkvPP90rVi458TRuaLPKKC03eEIqdB17fGUAfL/mJUpAPYLr0hCJWM/OHCKiTOKgSEH/Ig53Glnrb4zyt2hDEaymrNiCvYoG2y36CD1cnDDTA9TPGO1YlkNzU57Bz/SKZNxl7NAaE9LK5c0Wg93O3GfcYw8M0rBKXlDSHsmMcZgh8wSwrYwR6Ax2K5juR5QgoyGczcajfIknZsuv/PtP/hz7//pn3rfj777ne94wwP333b40ES9xqlBeuSEupYlKDO5BG1cy9a53NrYTJUylCE5JkkWS6UYHyXZtbUNKJUv7GyfWVsNKXEbDeRrXqko1D8hyK65krk2mhKNrVsCHOjFYaxyYgu74CNwWVaMpICHzgb1hkBuZYRaQG0iHEM3NzeFEMViUUq5f7iBRvvc6bOlko8nM77vO46DD1BKUeeoBGzhxjio/fMaQKf48xW36pXSOefUsigBqXRiADkR1/gEkrxh7BPFqaVKA7/4f6Yb/vaVq7+zuXWq6AxmmnSiMSJmJx4mkFuU+jlwy0lKVqTjqRTmctAwgrL0WRoVBnYQl1S/1N6pjfIJpwne3DVV+YON+ANnVz+7uTsEmGiUpqqVgDJHsXbcccrO8RNHjh9ZClxn0O1sY2rtxkhpWioMyBjBXBKTGYUx175e0TrRRhFY2K/Re0kphb9ouFjPGEPORa8zSu8Dy0hkFAgjVBsWpSoxZpTn7dGAO2KyUXcFc0JSpn7JCQghWa5MjkRoyS6JwQU7ILaLx9BxkmUSTxTdOPMHrjvy/dDzI9uOCMFvNRbhJe6Csiy7xoNmbPxRrHvr22IUvbZZ+rG3PTgi6aefPfXvPvHo//zI6X8yTD5h16PyPWd1ZWvu7j+MxT+5tv13H3nyN549fbHdb1Yn33x84RhhTiSXV7Y2NnqTeaEObp/nPTtMScqQOiTRQCVjKLClDbxMCVu7IVKjhO9ymxujDMWAUydUKx9aw93ch6zI8dMZVYbnIKgYZDKUsSnaiaCZ72tLDFod3xiaRtW4o8nOwFnxrNU3eelfmmq868TS0j2HXzc9O6LRFiQWtasQhInc7fYbxgWqTRaLKLU0EZYDzCYS1ULTBPygSBygbtKctouuFLGu25Qk3Ymi7zgQphFFnWQy3u027YANExrGVd8tFG3hmEPHFk7ed5vtis32KJPEAg8iDZ3Y5EoHtqoXC5WFfup84BNfev//8+/e/5O/8ODP/JXX/bW/9Ya/9Xfe9iv/1Xv/X//gZ/+7f/2Lf//f/eo/+Dd/9PknhOcJAmk20BADyUFlVGqbCLQbgdYCWGsSojOulaWlUCmNRzDCOADjCYwe0Jgty0IDxjKy86lT53Atn5xsLC0tVatVYwxGJ2jb+Bg+g9yNz6CF4yuYYz0O8YbgQK6DGbgOANTKGAa/6bwIRBOisTejQSk81KEyY7hLzWJcwsi4Xkhj5QZznBC8vmGnt0Ilju1WEOMvlgE3ejijOLuGABEcl3fcACNKwm7U64VauaXgma32M1dXV0fRgKPtuFo6RnkIqnzMifaN9ommVDMw44FrAE2pJDynXJiMj5FTg0SKd8YiaaBrmj7fGXzp6rWvbO+uo09Wi16jbPl8cWauViojVw6HQzxDwM93ozgK0c/G793cP0INko7WEmMr7Joy0mw223nYzkcjExsLwNKaS2opr8C5DJmMLZK7HFyXeA4JXIpoxnltlBSj2MsynxqLG02yUI6irBUlu2k+AJ4bbiKV4B62m8RlgPuPH3/X61//4LGjRwr+HNHlYZcuX660NiudreqwPa3SI4F359T0PUuH7j16tFQqYUiHXtrr95M8Qw/EiAkdEl69tO+x6I1IBMgLWkktVW7Qg5Gi8eCBOcKmlhMz0QGQhmUACWoZqOFWRlguhFurFQQvGF2RaoHy+0qVd0zP/9js3Pumpk+45Wlj2aPEREmqZSrY0GFbJrW4bRGxb7qJzDOmlEN1ICzGORUANMzT7WH/0s7Wc2tXn7u2fOHa2nanMxzEg95wq9Vud7qa2RlzarbX8Ioz9YmlxaOz84dtm+fUyoWdM8AhoEV41HGpjdd2Aq5ko34c96NkkNOMeqzgBs1ioVkMJoq1qnA9KfNhFOJn5y9/5fEnnzkVK2h6wYxXnOSOE2Wy31dpaCwFBUo9G1xLWywmeqSyoc4SaqTFXmoa0TJxj7i6uoHny+VyeWFhYZ+XUQO2bReLRdd1pZRRFCGhc85fqh0DsI8xzb5Qxhpsf/8VLLwYqEkAbI2OCwZzQgwKScn+09gCAbOPF2puzV8U/dYU7OulsrnQucRZBNwHCY5cnFGjXVGhdqVcSSicbvc/d+7K48sb61KHxbLE1Ty3jLQht0E5RLtgXAMuVTbVghqGs4sTl1GeUZESLkxs6VTozNKSa00MaEIQrULlgqJf2up8bmXjQpRox67NNuvNylSt4Qs7DiM8Pej0umESYxSmAFv9eslf7uuxiTI2trThqN/utJBiJicnSVFkGL+QXLOc0FTpEdDYdk3BxAFJilSWXFYLrGqBVzxS9cnthcqSX5h3vFnPnSx4jYJbcLgjwHFzIEOjh5QkSseDcNAadDrRMB9Ex/zgnUeOvOu2E+9YmP2RQ7PvnW2+tWT9YIG8oyjeVSu8Z3b6R44uveP48YcOHb6rXmOECjQuXPCMzpVE4OqFlS+3Nr7V9nBCUVH7AORZZAUp8VICUcqYRLLMMMliSdai5EyvnzMeG+jF2RAgZnYrUxtRGtnuGx96w4N33Xv//OG7GlO3V+u3ef5xgBMxHBXuDHAvkzzXUqlMUOk5u4Ah53inj5rAacupSqgasXzEElAatKFoL9ogWyUyG6RxP41kP8y7/SDLrdFwsLKiwqRcrVl+4fj8oZnJmVKlavuBKRbwvP7KMNkGwcsFNF5iqE/tIrHsDGisWKYAw2zhARWgLGIcQjw86oilMI5rhABCuGXn0py9fPX5q9cyBo1KfWlq/vjE9Lwb1ABcXJIgGapBrvEpqajWAnJucqYTphAvpXd0AYxOtlu7nX7PUFKqlhuT6C8TuAIx7FUbUBpHzQlFYOGl2pHE7APjoxfDGFTZ+CXydQk4AUqAU4N2J5hBMK7xEldUwKQJYDuYY/lWBr2VQ5kd6wAAEABJREFUhXuxbARgfzIoZzhVKSjFqV0MKraXG7gi4dGNnae2O5s5Tb1SXirnRkkzDobwNYJ2AHoc91LgUjCcJ2CEIOeCIjQHllGMEcf2JoziGmHGhA17D7i11Kvtgnu2mz6/3ds0IIho1so6y6PhqNdq9ztdDP1QKsu2hefAzU/GKEII40SpcZicJJHgbGpywrcFpLGOQpImDHfKKnGYnC9VpouVyXJtbmJyfmp2dnJ6bnpqYXqicmh++sjS3OFDswvzc9MzC1MzR2cXTswdmscwrFIoObzAiCVlNhyOOr1ht6/aHZ7LCsCdpeCtC9Pvu23hF+5Z+uUH7vylu5f++t3HfvGeO37+ntt/+MTSfROVJiO2gu5uazRKLMuqTzRc38dgGYFfe26+em7cAxoPmgMxBlmAoFPrsW8KysqFks8dWxOh8EU6zOWVwfCZ7V3jeinAdn+0G8YJFZthcmpr53y3d3Fjd3m9s7XV2+yONqJoLU93FPSVTqOIUXAEd1wLcL8hddlB7hRgqMYlEhizKB2bnk5NEmYjqpEdJYaLQayKo7Q2SBujfDKUt3G6EI5q0XAhGs4mo7uatdfefvTY0hSpepHnXximj7eHn7m69eEza5+6tnw6TcrlpmEiTrNE5pIRjRZsaWUbKNmkZFPPVowkWkVGjwjklAyTRDFKbLdQKhfrdUn4lc7w0gjWqE6CoDw1tTi3dGx2Yak2UeLcDEd6FJswIUnONbjCcmybEqKkhJdISinGGKUUPx7s7u72+wPHcRYW5srlMiEEN5R4poF38euLEOOtw0s0AzhF1wGEXAca/z60lvuF/VwD1cABkNAIMYTiJtpwYijTQAAwOlYEnX0MTcaXL9Xvq16PA3jVZfiWBJBSEkJwFjHHMgK9vYSp1mil6pG1ja+2WltU6KCsLTc1RtMIaERJzCCkJKQ0ITzWuPdSlOrxPFEChIy7NoRoQw0AXuGsMgOI8TUAVhqMK7hHnOpWop+6sv70uWu7o8ihLhoc7rwQWZYBoMONrdAYfAOvbio0JiAaVcE5VypHE+8NOtN+oUqFm0ovUyVm1wvVRg2PczDmOVJvLvr1WV6aALesLD/jdmI5VxhcpbDK2A6z+9RVVuB6lVKpUWnO1ZvzU5MLM8352cpk3S66qK4oa5aKMBwl3Q4Z9GqQTTE4ZMNdVfZgs3R/3T9ZFIsWNDRYo2y01d5ZXut3ulsbm6MoLFer07Mzju9hsIW4qar5Jo3jHI9nRxu6P+tYoNRi1lKlOekXfS44p9QWubA6Wq+MIiNEDrDb73eGkbSsntYXdncvdLqPX944s966tBue6g2/2G1/sr/z6VH388ngqd3lTR0lgRBFFxnLidJF4S4oARrwG5pUuOcyNoBPoEggIMbWqZuM3E7bW9vwzl11n7tYePpC8NT50cN/svbhD7Q/8B82PvqB9iOfS5cvZ2G03UuejOSn19d//9z5333+zAfPXPjI+ctf3Nq+REh9ctYu1YDTIcmHIs3tHHgKEGbhhknbRA2pHIKKgEnwAAIKGii3CBMGKLE98AqX+/Ennjnz+8vLn9reejbOe45TmGjOzh4+0lw4Up2aEF5JMxHnIsqcXLua2BqoVC+l6lxKQinjPMvzTre7s7s7GA6lMrVqtVIuB75vCUEAtFIIMOal2sHJQrz4LtlLSMSIfRbez7ExxN7Nr2UMCCOEwxj0hR6QiK/jxc3eauXvGUZWWiMBCYExgDaZtAwtOV7VL4BLroSDR7bWL+RZFhSp5eg4zofdsQnSnFBJqWREAsmB5oblFF3SGAKamfGSKozBxZ9JIolAaJxKw4gh5IWJtEYD3xjH8xPqXumMnl3eXGkNUwBqCcIZcIY5wceVxv7TUXSzJxh3fWiISMrGaAyTKcVgJMRgpGh4wwmmivWp6uTs5MLs4rHa/BG3MdVxxQphz4fwSCv75Gr/Q+dWf+ep8//p8TP/4ulnfu35U79++sxvnTr3+6cvfvTCysNrvSda+WruDp2qKE5VazOzC0fw1HJhcrZWKlbLxTSLN7fWN7dWW7ubOzsb7W43DONR1B/2252dne21zfWrq2srq9vbu612F7fueJ64vb2dqrzWGP9/mGFYlEbxzdbPS7VPCc75eFIJJqRHrUFptP5DTqmOzKxTaRI89sltlhgyylQOWhMYRGEvHBIKyrY7Mu/oPJhqFieaTrk8ouzMsP/5jdVPX770p+cvnht013XW56AsZrT0lVq0vQWCBgcxNZmSgEabyVKm6pmeTDXfXLE2Vp3VFefKFfviJevcefv8Rffi5caoW9xd52uXyeY1PWh1wt65dueJ3fbvnbvw8ZX1z212vtqNL+RsHXgfA4XqxMyJk5O3n2DHFmCqRAok4FkjGUx3duvD3am4tZh0F9PRooymdFLIRxC2ASzAMwgp8bh7lEvAgfj+07udP7q4+oEzlz9w9tKn1naeHckOA7/WWDp6x+Gp2alqvWx76CYqzVWOisHgEzUHN0xa6zzPMUzBAmoaC61W69q1a2iolUplfn6+2WwyxqIoStMUH7hhI+PKsZMC7OUEAKePwDhmghcSvvtiYIwCRALgnBoChhh0cIkzgW6OvowTr3AS94DTipcvNHPL/b6kZm81SZFIqeAolcwykKpguxU3KIKVGjizu3m6124LNCIfcoUUVTQSqCBEUKRMw6nhzOC7aFTc4JYfZ4toSoAbEEYKqXGXnVI3J/hrGeCAnQHQsTWYEkmFThXRqWO3qLgap5fDeNuAXfCF7wrbQlMjOMNKk1yhk8PNT9ijMTrLE9wooAkqpcJwiE5QKhRn5haas4fsWjOynbUcnu+nH74W/97F3d8+u/Kb51Z+8/wq4j9dXvvAtdXPXNn++IX1j5xb/tCF5d+7svI7l5b//YXLv3bm3B+e2fzTa70nOvJiBF0NVjWoTDcrkxMZ9qhVlKWd0WCz01rr7K50d691dy5srV/a2Vneba232hudbnsYDjIZowINUCAYI2/t7oRJXiyV6rUaxkc3Xz037gFZgAGhBnCyUGN5msksN6AXbb/GKH6cT0waU5lzgx6rc5PJlAAaWhbF+N0LjGA5J8pzBtFOPNyR/bYZ9CGJbalLmjeJo2w3pQI5LgNNGASeaFaLRYd2cHawP0IswnxpvH7C11tweY2eO29dvuSsrwSt7WDY9rOBq4cuiYjOHU7RliWFlpaPbm7/7rkLv3np6le2e+cSs8H8gVszhSbz6owXbV7I6xX/+JHJ+09O3nHo8Pz0a+v19wbVn+XF90/Uf6ZW/alS5acqlZ+s199dLN6n9USvjdGxTiUxFBOen0NQIhPNvufv5P7Zbv751d2PXFn+/QsX//jK1vMj2SZQqBZrE7X6zESxXqaeSKlCLWXC3FjLWMsoKlDBWI2wV46ztDvot7Z3cD12LbteqdbKlcD1BGVEv2Q7TANVBvMXgxuCLzFOMd8HlvdhiAIwMM4lEFSeJDgRoCjaoUGx9i72qsYXt/AfvYVl+3OiEUYx4cKLvkS18SzbF7YAWO0MLu/urkejxGLGskyeWTKtuzYhNsX4GWxqHAIOGAu0DUbsN4pTs7d+4kJqkKeZUniUnBNLEbQ1BjBWCxk/qh2WazWK8jAkamTxFsB6El8bZZQLgisEHT9ljGFALMZRqvFLN/kPQzbsMRunBAtAUCs6jCKKOikWhOf2DbncCx+7svzp50596NTZD5+58Ikry1/Y7jyb5lcdr1WbGM3M0+Jk7lV7Itjl7ip3zlHy1ST6XL/zh0+f+ePnLnz6ufNfOH3l+dWd3UhKTpltxRI/+FtW4GUM+jLr5mk7jTZHo+046ck8YUxbDrFdY9maCSm4ynP8qi6E6Ha72zs7KGdxL91k3bxk82g8hHxtsoxE6XAJy/I8n7V41XYdi2rLaJtQm3GOUzs+DmJ7jaVZnAFIMOjlxBZE9Xg+9GU8wczhQnBvc/ot80vvnD9RKdZt25dSZ9pgJOCV/ELNYw50kzDUOeXMs2wPCBmE0fJG+8wlZ3PL2W37g6GbhZZJKcuVleOZQ0yBFQO7XrPqjbRUvarJE6Pkqdx0FI15kFslxQNCXQzFVSTVILky6A0t4s00Jg/NnZifeevi0s8euu2XF+98/+LST84u/sTM7E/OL/300vEfXTz8lvrEfbZrCwfXJFtYruODAdAqF2LEaKO2JNzGrmJnuoOHr1371Pkzn7925el+nBMjCl6xWS9PTdjlgrRYwgxiTzc3yBhjYi+hwuVewgJujzY3N7e2tvr9Pl7WarWJiQmsVApp9AaNYBUB+DpQQrAGX0dgL9exf0kIsrXay9EZMSIAQjTFShwjjBP+GjIeMebj61v1b0w9r4psqJdvCz3dJZl2WSUPipKRaaAT1OsA/MHaxjnCkkJZKg6x9LhjO0FkKFPaAAbMGPXkOU81z/ApQZLEEY6hehgLl5YYfZ07tWg8LWyr17EhSyFKaOo4Fs9oHhrfbXRFkXqBjkISZZXSzEgXn19uXdpqjYAGQVAtiH53m3neiLCMaW1CRiiCAtLmGMTAd4aXmhQlRJrjQmLV/ImSqBEpbKc0v3SUNsuha60beLwlP/T8xq89euE/nN/6xNBsS9gy4CwsVBcWdC+e3kn/avHo35u97X944O6/u7Dwjw7d9g+X7vwJWnZbSctYO/NLT9xW/1LF+piSv94f/v3Vlf/u3HMf2lzdBqBCOg5v1iYONZYmRE0MDR/mBU2KsbZzLUEOaDJiWc4UJ9LJ0phDblEiuFSq025vb21RA4tz84HjckKRE5GjGR7eWgK9J9cv6ZkvpYdvtx6/dhpqEiFSz0+DQi9Me5tt0wrLAPdPTxwWvDmKGsPM3kmC0K2aWjEtxTEMhnEyDK1hNJvTJe3NKvuuaLpZapqFij1ZvLcw+WP+9A/67gl39/21ubl4FFvtbW+rELd/AspvtypDpSM5GKhoQHKtJW23xMWzpWvPLPTOTZj1YrRLB32pcz3JraOWP0sdL6/79bRCt4MoN9Ik1o5xdl2bFuxuUOkyLonhOoN0BKjqgO042i9A7NENKlJenbbm5jNrIh9Ml4Zv6iQnBl2e7xbStdfEOz/G4C7XG+Qy2zzt8l6Sro/S7VIJncF1tLEpH3aGTHtFZx74wq6cfGLo/Kdr7f/p6ed/48rmcykBYDN26XandHelPuN4chRSyKXMpAHDHc3sVKpMJho/ImqNPIvQWuMcGWOklEmS8IIXymyjvbvdbmEN7uemmpMzzSmuDM2VybFOKjAK42aLSZvRwCWORRnDUJobQqQ2UlEDRVs1i86RZvPk9OLdzYV7qrP3libvLzTeOrHwWq9y2HLmXK9CGEYoYZ4nRVcWjKKKKVLK7UpsFUekmOoaZyjbrQl6a4r1jVLZzCbKyDRTStm2bXmuYWyQq50kHUljgAtqEeBKU6mJkUYptAycRJMrLBs5NpTxZYyzbgnmunKvj6lacaFSZKO2VomBnILFlp0AABAASURBVNoMbSLKkhw0IQQ/Detxc5wxAegPQCTl2Olab5BITZmwbdtxrfFSTAgArtZ8r9WbmSntWGNSU2nmWWJxdmZ+esa3vBGzzkTxxy9c+4PTz35u7fLZUa+l0oHKd0ui76nWcHnYfr7qbC9MhcXyjhKd3dVTSbIhClFpjk8e9WdmmS/asnOWr+wWY+Io3o/y5VH+7O7ok6eXf+ex02faOcbUhXI9KBYCz56qleqeb8KEc47DHruf0sqMnZAQwhhDFYydTEq8NMagT4ZhGMfx7OysJUSWZfgWLl1RFGVp6rouPn9TsS8GyonCMCDYu9Q6zbNc5ktzM3ctzpfA0DgsFF1adK6GHdyb9/MsQTOweMH3lqbn7jl69LXHjh+55/DxO5buOnb47qXDt8/OL9acZsGqeaVtrpBE7Fz53fCoV7prbt4CSJJIxzFPYncQss1dtrZr94aeog53bCECz69V6qVijVErjPPeMO1HWWd1u7XdTwa5yQVnniMCh7iudmylbamF1lxr/DxHYJxTo0UnCUIVpIpFiYwGcTrcjXev9FZys9Evqx0fzmXDS73d/rA9J8wPHVm4jZi5MCwOhqzdinsdnD10pcyo1OBpYJYxqdGNXEvbVkpIKM0Xz1/84Jcf+9TFlXVjeL1WrNUrnrdQLOEAHEtwAlRrPKzDOcdZ58yBl06oeTQD3DPttFthHPm+Pzs/7TiO7bmYCyEIANEGtEEKRvMeNwuAlxSI69nNZmP+0PziwvHJyYVCdYKXA6gGdKLIpqpsug6B58xO148criwsVg8tTBw+FDSquZK4chGZg8yJHnu0oSTTJkxzbPjWBL01xfpGqWzGidIKo1ijbddyikEqyHYSLcdRX6KebU5tMFwZqjTVimqgYHB0CJzovfL4kic4JZwb18GtqNL5Qr18z0xlFsKASSOHjGvi0BiUEQwtVcscckI1EUyAIbmBjLOu0ufxC3KYEsod3wuQmAwu4sTgjNObzsjEUEsIZnQex55lz05OlAuB0ubRKPnEtZXfu3Tx4zubzxrZKjqZ7xJbkDy9baL6lunyT8wVf/W+hf/sjcffdaR2z5R7fzO4eyo4Pukvlez75oMfv33ur5+Y/8Xp+muMeyhRvBtmqYq94jI4X2qnD+9kH3p24wurw00A6jmT9dJ0uVC1bF8STinRxki1T3baGKAEd/6EkDwfRz5YwNlE5sUd62g0KvpOpVIpBAG+laYp+htjjBKCz9xU4AwhI4DSYAzFxJnUahCFcdhv2uI1C/MnK+WySlWCXJV0iySpBV3XSipFVMJWorba3ZWrK+efPfXk1eefv/D8lXPntq+ubK3vrLXk+gB2MrPsSuXQqtT3iuA9c0t3VWzLADbnCF6lrDqMvOVN+9q62xn5aJpCaAWEoO6Qt1kUy84g7cQq1MJzir4o+bxksSIwXxuXZkLE1Mulo6StJNeSmTEo5iC1sDMwmhlwTUu1n2udf350dSMIe25/VIGrNHq8vX1qsNsPO001+IES/cXD8z/eKL+zUllElccj7nLhu6MkTVkeI2ie2wa3osq1Ymb1JXt+lH9+c+cjV65+ZmtzGelRuBPFykKhbFEiiLaM4Vpzgg7CGXUNiJecRG3wljEGLaHT6bS6nThNCIXZhdlyuUgIErEUjKK60HvTcGQyrTDqSRWnrFytTM/MNKYnC4XA2P6A2FdG+TO7w0e2ep/d7Hx6c+eTm1ufabWfycwqg45gquCXm83JqemyFxSEEzBuG2BGY/vCtsCyMnRnuEUTEtYtKtnXicU0ZRoXZMMItRybuW4EsBMl67mMgHLiCGUZ3J8AA8bZmBI4pZwRht5HCWMELzGnipFY5Qkx4xhZ5k2b3DNdfv105VDZ4XE/CTuayJQqSYGL8asYJBFDOWWGQKKltKzIstaiZLc/0AC4tnsYrSuJzKLR2QmHm5VeaNcYqsZKwK7dQpADdDSc22p/8pkLX7i2dTbTrUo1m5yEYhmlxwOOhc3WD3mFX5pd+qWppZ+eWHidU5sAy1b8yMT8fG1q/G9mgS4R912l6b85cfS/rB/9lbvvfGOp0Iz7BciCop/5fsf2e6XG5zfDDz118RPPXdnMUrdYDoLApbxq+6CNyqVSCuXDHgkhqBZNgDGGHI3Yr0zTFOkYMRhEjWoNI2VGaRKiLi3f9TKMz+AmJ4oMBCgPAkVC8TKjBkk0HA1klizY8Pajh+5rVExvuz/a8RrBVwbdz23vPJnox8P8SxudZ9rDS/1oeRSNOB9kuj9I1zrhMzvtT61vfnRz/ZO7O2d214aDzoImPzw9/+5DU04Kw06XWLzRqNYDt5wnXnvHa7e9PAGuE4YrF5WpTkdpOEjiELf8hFq+Vaw69ZlaoemxsjFOJPkITVoyK+eOMrZC+kMzHAPAUIQx3Yq9KVRPKOORkR5e3b28Hm3oGhUmNDJqtXur3X7ImHChonsL2db7Z2o/OT35k0eW7q5WPQqi6JPAkwaMhbFHnkKcQiYFldxKqYgMD6vNUXPmHOF/dP78h86eupzEdlCZqE/h2TvnHIwGLfHHQm8hLMOG4MYJ1c4YsyyL2xaaS6/fX15fu3B1BX25XC7jsXK5WOJAsig2UWopwDICny/VavW5Kavg98Cc67S+cHX3Ty6ufOTshQ+cPvcfT5/6jdPP//tTp/7dqef/+ZWz/+bc8x88deUzl9af74x6AEXLPd5cqNcnKqWqa1tESSUz1DsRY1K+sZS3QC29BWT4lkTIJXo6MEY4p1RQTVmooB1lPYo8bDnGsnIGiihC8QnOLWYwbkCgEQM1Zu9ynDs4M3mCFDBuTma2SY+57O23zb1+dmKKKgj7WiaGmDiLkUQYGEE52hwFdAOFMbXm1Dh2ROlOd4Cczqll27bMcgAildaGwU1OJkP2l4VScWpxTtRLyzl8/tL6p85fu7AxaCfUBBN2aYoSWw0jqz+sJskvvumBH7lj4c6KXxDVbuSd3aGPbbIvb7OHB8mXY/1ESk5Ls5bwOOF2yAp9/dBM8e2Hm29YaMzyzHQ3dTYkFh1qGZcnLqX6iyubX1xZvyyz3A+CWq1SKjOC2jVGaUIIMh2qSWNCde1d7ldijlqRUmZZtr25hXm5UMTPO57nUeQCnB1y0+1QE0AxiAGiDcUiZzkxkcq6Udht7bq5em3Tf9ftS/c1y3WdOPHgXJg9ut1+NpRfHWRf2B6c02xUb5CFuV4Ko4QOcrql2ONx9LHW5h9srX1kd3PzysWmMW+anHzj5GQd7WY4anV2wzQtMmGrnIZda9Sx1YgLlVukx/EYIiDAVW6Y5g63XMtFgqOcqX5/OBjEYRblgFu20ObaEhZDs0MVjoEaNuPf8R9qT2XG1iSI0nIvPJ7zh4KJO2mhtjUSg6TQVxOZs+A3J2vNYsHyRF7mSS3cPQT5HaWg6VhEcFrwiG1bjiuwC4IEOzZyhWKhuqhFmTNy3KHr7Qrn1Ch5+MraZy9dvRDGie2UJmcL9QmBp9Aq0zKjWjE6VvBYrJf+2ydl4djS6M6wv7q1sbx8TWo51ajPz874tq2TlEpVsB30uFKlPDk/X5xuRAQuS/jC1eU/Pn3uo5euffza2p9s7X6+P3w8yZ/T5Azw8yA+m0ef3Nr4+IWLnz5/4TNnLnz54upGT7sE/NpEsTHpl0qUkyyLsjTMZayNfGkZX+U79FXu/1vuPjcG2RZnlPGx5wOhcQ7dMEnHhsBcybwc0CyQgyVDZtYErSRPcc9O8wyjkRcu80CmvpFYqbUUBIRMA9B31SvvPDT/hoX5Bd/Dsw+Lj8NjZBDBCMPWZE5A2hzJA5lXczQXy+qM0GVQemILJvOUjYmJkJsfIzNibFtU6pWgXOgCPLrR+sS1zc/sDhJmK+ELFoiMmM7IGQwP2eL1CzNTS7UzveGvPXXuv/vcI//vzz3+dx899Y+evfhPn734dx996v/7pSf+my889t88/JX/9rNf+nuf/8I/ffyxf3v22YtbF4tl8dA9x4/VimR3w02imu8lyUji2hW455Lsw2eufPTctWVNRSUoNesFz3dtG+eFUorjRzaWWikMnQCwBuuNMVjPOceyUgo3rVsbm6PRaLIxMTszg3eTMHKEhaq8qdDGACUoEpLyuCNCNCWoqjAlES6+o0EJ4A2Tpffff+c7piZn2m0dZf32SBo7YcF2ZjoGdlS6HvUoHgFbrl+s2I1aVvN7AY0cygPvdUHl/Sfvfv999xwqCBlG7ajTTbPVjU7a2g3X1uKtVUi6Fk0oy3OmM04IdzEupZri2x4XSNR5OAy7u7v9rdFooHDfYbOkYIUFHloyJklOCQLtLKMkYxh5IH0SYkillx9X7vFYLG4mD0Hlrxx+3btKR0oXMEYsFWn13omjb1q8fd4t6iTN8liDVNmQqpgbE+dSubYJgljCeFVQGIbTcXCaK4q+IyXXYAGVRo7iJAXOy81t7Xzy/LXfe+78n7RDKhyvPlGoVfdJWWZIm9Kx2Fi3N/pjuApqgwZgDG45mXBsy7aFZfWGg/Wtzc3dXS3V/NTMiUOH68WyjlPHs6tTjaDijQg8sTv8+Olzn7w0/vdCp6P8kiTr3G075YFbS5xabteMXU/8QmYXQrBXh9mXV1c/cvr0x0+fffhiHxWhA6c4OVWu1zzf5hwZIqf4dfRGQt4Kdd8zjCwpVRRyg56lLMYZljPZH0SSGK7BVcSRWhggSKBIwyrhKmdKMo3IORYU5jnXmZuMJiweUEIzZXHkZDS7zIPspA1vOXTo9okJV2qqFXIEIyCAGmqkTLA3B80TciVTYjSSyyhJ1N4EUkq11pxj6M6BiL26m5hVikGtXrUCb0uqx5Y3P7+8/lyqVssTscVSQlWuSJR5cV6n9OhE5f6jsyHAV66sfGp5+4sZ+5Kxn1ZklZodHUfWRA/Ku7K4Lv1zkjxL6dmav3x0+pHdzeda29x3TywsTXulouEBF4yQNO3kQg8893RqPr2y/dnLK9dSpX060WiUCkVbWIQQ1EOuFYY/yMHoe6glVA4WsN6yLCEEFozSvV6v02qjZ1ZL5XKphC/iF7+bqLIXmkZhEMQAdo2dEkY1p4mhUSZ73d1ha7MM+qFy8BNLh3/20PHbDZ/oDetRWkoyEYc+VQ6JTbpLTWJkmMcY4a13tq+O1i4VdzePjcJfuuuBH56fOQJA0uHV3auro9ZQ4UZFhWcujy5cklvbdjpySA4qBZlzypThuQItCVGaZTnJYiYjoRNqGY52LIy0zdA1PTvvW2lIk5Tx68go12QMMNxjlkuQTImtDQ4to2zEeM+yN71KS9KiXTpWblaB5MNRJlUkIS9ZIdNbg95Gf6D8Ai1XwkSazNgpc3PL08zRxlbaktJW0tbggGIaQSgPEl64mrLP7rQ/cPnKxWEyAig0JupTTccT2qQKD2RUBi+RUOF4BzWPC7ZUylBiuY5bDITNe70OtrexscYZmZ6amGlOlHyvMtUQvtsCeHxl6zNnTn+HDu3qAAAQAElEQVRxZe1Ukq/YXiiQeUvKqRhR1NozkeBDLgaimtjHS3N3zd9WaczuOs4zKvtkd/t3rp579Nru1VBpl1cm69VaseByi0gmExTm1sT3DCMbhmcKRuL/jKEYjgFoDVGYKqWoUpbSliGMUE10rvM0TyxqLGbw+4NFYVymRFAQlNhpUnUcH61e5sA4BnIqTeLR0Etgvug3fT8PwyyK0XSIMSqXQLTSKQEpOGWgscpoSQ0gHQGABmxg/AhjjABDweAmp0atggnXoUtrq185e+709k7b9szMfEQhNjLPcya1DcQnxuWAh+vXTq9dOrvei4TTOGxXpijlqIHCqF/apdWe00gLDVIJaDHXrE9Mz6GtUuGpzc2Vzqg5UZuZmIVUx6M0k+DwnAjFq1U6ObeSw8Nnzj9x4WIvl+Vywfd9IQQBQC7G6TDGAAAWyF7Sewn1g4vW1+oNxHHc72L4Ao1GI/D9breLt24qNOAyQShBMXHajMFfRsekTK1hnHS63UGnFbe2nCR7zUTxF1574lfe+uZ3Hlo6YllOty031+hg11ejEsSCpsyMuBq5JGq65oGp6s/ffdf/+y1vfKhRLg+V7Pe63e3NQWt91E2QsIqVfGVLbbXZcOQYRYyCLCV57gAleCZALNAGV3ki8SRDl317ql5mAmWTmUoGadiRwz6JU0sZ1+SUZghGc1xICFWEgkHnpVGRretwjYbbATyXdv7g6jOfHK4vL5bPaX2q1dlqdSHLbWk8JlzLp8wJGdlNwqu7u2udjrJtp1A2lAngLKNCEUdj6M4sbYRSSMTcaJIlHqVU6kFniIQuJqbjcv1MnD59/sLOIGIAjWq9VC5QYvIsytPopSbRGIPNoBkQQtA20FClVviwlBIr8dZoONxYXWvvtouef+L4bY1yNTHZxeXlx8+ePrW2vpnp0Csk5bohtqEup74FnpDCSkWQ2KXEKbSzo17j3vnmofklb2o6nq4vF6wn8uEXnnn27OpqH/0YB+tYggEyhMowUMHOb0XgpN6KYn2jTG4qM0Y0s2uJW05EDpDbeYmmPROziqtsM0qHQJXhJjKJcmBUsRNIjpetv3n/sf/pzXf+kzcc/t/fsvS//+DS779m9p/du/h3Hrx72hYgNboEs0UlsMHRzEB/p0eJ61ab6Fy5jAosG1l0CE6kC1I7hDLK8BsWiSXut6w0ljYAsqByeDsNQTAVoht+o+zfSY3HFFFIcYywwBg3j4HntC48q8DQtC91yJ+uyFN8sjexkDIwg50a1CeZV7NV5qXrgVn1/ZQVCllhvdftF6xwsrxlFGWFcmWuI9zVarnF47Ro4ya8mzNtVVLjbneGrd7Qtjyhk7R3iZJoJAfaDxS1fO4aVfMi4XdHXGZhuXHab36yTz+yFsdGlYrBoclmMugrlYEw5UKgeiPGUFPjAVDB0d/jPAuRZzgFR4jATbXc2tke9ge1gjc3MVVxA5VmJpc4BRZlCNxuYBlhXiJ9uzp1FLc1o1rlaRhG/SQO8cTAtXz0bwG2ZTe88rxXnhY2JzIh+ejHi/ArR5p/80T9b98z8cv31N8xaU7aw3noVbtXF2H4hlrwK4sn/sndb/qn973xFw41jzuR56Q073d2+9s9yP2GXak7ahR0rzrrV5tRMskLgtdSUc3tMleW203E2sjRJK+4nYDiOUIOoivppSRP9MDWuKySVDJ/ZN3eLSwkfmZZ3EhHST+XxXScO0hkRlKQtbjgdVnV1LcH5F88cuo32/QfrsDfPa3+ylb+X/XUf7vR/j+2hg+z6Wve7aFZqrAjJJuu8KUnmHiq4brU1f3h0JecS5vnhKmUw0iIkeNGjpMIljDlac+WwjbctWwh7EySQcyGsfN/tnf/08rypVx6ACeqU1OFSsqddYFy7UUplANQjUWgjAnOLUMJWrNC79GGE2oBpZnSUYrmVdC+yyuhYJfo7ll1bYt0QZAM4OGt7r9YWf2oobuVWceql0LeGCl8J4ijej8KokwL06voViFqC1xdBm9fcB8QinafG3VWexd6ow1LBce/TPhn16MvnOlew8Wi3hSLJdsiU8qliguwBBXUAIZehihg0lDkFYqS3wjfrsV9h89j99/hm+PXXsE/CmS/N0VAUcDlVXNKLPSfXGZJpqSi2lBDCEEuoJyx5dxdT6f6+k7qP1Cw7itWbytMnnCmG43Zgl9jxKW5DcqF1IUB6I66AvSqlh2pCQibWo7lUauQWz4H7nL8zsB0DmMLG5saFrRnCU7HEmEYYQgbl2BsgHuFlyFLlTY44vGIDKXgOlapEGB07NrFzVF8em1lbdgb5pnWmgMhSSqJUnvkRQ0ghDGWxlXGcIgLelBPd+ai1bnRtdkR5juzUdv1w4LbazitWbp7RHXujMPXDPTremQ6VpO5qRtWIAxbxvbHjkRMavKUaMwzqWWWDQfh+vbOhdWVa4OBsmxLOHP1KZbKQNj4ilXwX0oFOEEGxgoMwxBJudUe2K5z/Phx13XxFSklPoAziEPBdrCAlS8LsEEcCOYYjmGzmI+bVTqTSZrH1AKn4EZ5fOna1atr13D9EBSmK+59S3PvvOvO99/3ur/54Nv/P2/70b//Qz/9D3785/6/73nvr7zxwXffvnRyslr1PQ1kmOeb29u77RbyW5IkY8mNFgYXUZmoFJeaDHRKDfJdaqHdMWmzxJVDK0/Y3icKbXxJvJzYMQhWyaSdUjfzCqnljaROYqlTNZb2Rn9Xdbvj5x0nu9Bb78TtVj5IuNwedZxRaOLR1Z3lT55/4iPrz38Buo/48Sd16zJ11t0irTcn5xbq05NewaMAaZ6gbBkDRUCj1e11hL8Ep2qv/I2Zzsjqdvvpy1euxWHu2OXGxHS5MiWcfd3iJO4DX0RtILBwQ6Cyxh9+wCBZcw0esxmzcLSnNvqX17faYZQqIylXTEgmUspF4BvLSkDFMslx4qSkxDBGh+HASDVdYK8/fORnH3z9+193/x0Fwbau4u6iE3bPdNYutVsJyAoPKkGFeo4xKNQY16UyGkd8/epVK+B0vGp9f1sdc4qaN2PSoQbtRuLLgnDHLiINy1wSrSymyFjNoPfyiSlTLtOSy0qQULjU7T18afmj55e/lKafDYefC/uP6fSyC62Ad4p+u1p6Ytg6tbWF22cRRvYwzAdhJ45W8bhVUWRkYUSeYbuMUmYwqbwcBIIzAuO+0PiAEgKaEYVyvSxA+lMMCKPa5GCUI0QpKFSKFQ3s1OrGY8tXV1O0QYWLhAOMS9SM1KBQNKrB1rj9BF+pQKuZ3d1j66uvvXrmjRcef/P5L7/x/ONvuvD8my5cfMPZ5x46+9Trz371wfOPve7iU/dfOHPn2Wu3n95e3O7OdUZTsSpJgx6CDeZAckKMYFJQJTjlzKYW06Qfx9c6rUc3N3YNCMdZrE0FGbiG4IaUevZLKUEphbcow4BEdzqdja1NfL5S8UulEpIypRR7ROAzhBDMXy6gu2Gz2hjGmBBi3JHWSso0j7ySW6lXDNPbnZ213Y2tTmun3754+dLW+pYehNVELeRwUsFrDHlQ07cweBDgDg0TCbB+NthqbaxtXl1dRz7uDIZRkkqt2JiOFc9SEkUyxYO1HMOFlKocKU9QpGNpsaGjIiuXgESdWQaEpnhDZ86OU78M/rJX7DSn+rXKwLIVmrmxXkoPGDMUihaeKYWt9XrBe+td9/wXf/WX/5u/9X//a+/5iQfuvpfUSmdZ8tFw419tnvuHF5/9+xee+x8f/vI//eKjnz99ud0NI6Jw1AEH4bOEA5IySoiKwr5wUb+eY+EbwYm32Y0fvbL65bWNNdB+pTpbrs0SxjnHh40xhBBU8n4ZmQ8LN0RsUC1oYNpI6YIouQXO/W5iHjl35dxmp52YlNqK2zllCaUxo50k7sg4IpJYxrd4kdMi54ErpiYnHMF0PzNXV5rbu29y7B+Zq/3Y7VN122zHO1/evvzY6pV2L67Q0kSlCcUiAAol8Q+lQlEBiMG0P3h4NdP3DiMDMNQcNRJUpjONl4z7BQ+XZUtpiQ5uM4X8mOZGQZ6r3GYxSyPTHWad7eHu2fXzj18688Wzpz78pc989JHPffTRL37iiUc+++yzj1y5/PTy8qmrVzqrm2Rn94jSDwXBPQ6fsSEoWaTh6TS3KCdEKIUWJhgwnUuiVL0Y2GzMPlIbIAzn0OCxAEG5sPgyAHsDtDCKDp6CzgWnQuASRLYzOL3duhTFQ9fOGDdSCUNsxnLIFY4cgBngehwde1q6Wp7cbL9+bfNdVy796IXnf+TCsz984bn3XDz/Yxev/OKjZ37hq6d++smn333qyTeef/7uK+ePLF+bW16dXt2Y3GlVhiM3zbhS0mhDwOBIKeScIAijPnc9x9eW3eXwubW1092eolBw3boTmDjL8xxDwpdSATaYa8U5NuERzobD4W67NYpyZOR6vV4oFCSyZJoib+IzWZa9VDvfdj0hGl0OQQkm0MgEUuXS9q2ZuZlStdTp46nrrmEULL7Zbm1vr+/srrV3Nlrb663N1c7Gxmi3lff60UZruNbqrW4P1tcHW+ujTifuhdlQZgoUocAZ51QwZhnDo9C021aS2ErbGoTWVCtisECZIoxopnKuE6ZTQjB8tjtOYdMrfzIIPizonxbc09ONq/XKri0UtWwi4CVSOUwKvSFb2+JXN+YSczi33jJx7IcPP9Asz2XK6oCIJqZ2apNPh/pLA3LRaj7jFr8izU6iPG0BA6kimiZRHu7TMc4jTjd2RQApCr5JskVZOqUrmf785tZXW+0hQMkrNMBiDKkNV7pMa4njAkCtY6CgXqqpnBo0Ks0IrgFl7lSdsiRiZRRf6A7w7DjlLtiBoW5OREpYBCRSWUykcrVjm0DGdr9Durtq0Ak77UFrx1aymuf1bv9IEt3l0vub3v23HfYnihtMnh2N1loh5JZjFyS6EwMDCoVEwQhhZpzGRfzbx6uV01er42+3X2L0eIKp0WDwtC2DzAJaC4JpsK08R3cwFkH98hytHz2DBJ1OeRQ1cjnL+G2F8luWjv3YPQ/87Ovf+n978B2/+uA7/sZr3/b+O173Qwsn3txYeEN16o3VmXcfueMnb7vzb73+db/60D3vWmwsuLmgg9D0sjwZT5ZGrqXIEehUXKZFBrUifluALE3yPEcjNqhIYujLFyOjFaOKqDFg0H7A9R3m2chPX13ePj+KOo6tChXGbJ1IIxWx+FhAgtZvMGNGc427ZmWbbIblx0x2t4rvldFJPbzN9O80o3t0fD/P7mXRfSS5j2Svodm9PD/JsuM0mQ67jWRUyBPb6PHyQtjYmXAjoiQuc0i3KlUsB5tZ0hZdhz8zGD25sdMdex5MT06ZTKJvJcjJKP2NQBh+iFWZkrjAeJ6HKsN9yfLqClJwrVarVqv4EhIxqhqBBbx8ecCoJoAY0zGgUtFkNCd0ZmbGd704jXv9YSZzbjmU2UluHM/XjPXycDPpraTdS0nr1Gjzyd7KcfBsLQAAEABJREFU5eHm1dHG6nBze7TbH59HRzrVkBqJVCQEtWzCmSBgK8VHIbTbXpYH2vhgkJdFpm1sOdVWLINMBxKhLKUSarZ9+0qlfG5y4vcq3gd8+umi9VyjeMUXOxQSwBV5PBUvpQcM9NI44oImWfrFxx77jQ/+wf/5G7/1yUeef+rCVncImlY1bQA0CczZ7Gi+sDCqVyYKtXvr0zO1sm9RO89TXJooKKRhAKaBmTEdI0W+VI9Ynyogfnngl54dRl9aW7+cZsamlVLZsjjKq1SutcTC2GdRBIpv3BgGzYURTY3PedUOCqI4kuRcf7ipyYA70g4MOFpRojDoGTtYpYLMj3OUQzaw+zulXruRxTMWmSoW4tHALXg4oY1CcQZRLTQr7snFw3OLh+z6ZAe8K/1sKzY5tcaxlWAomzYoJKBJGEMQAC8t6I3Ff/lrX30JvsUxGWP2JpjgZGdRnMexCzDplSY15XEqZQYMqDZCQ4HbGMRlnsnKVi9wVxndAJEWK6Wp+nTTb1TERMOtTPhOw1MFO7TJ0GYjlxUpnbD4yWbpthpfLFBP93U6jKOBNBkGNjnggk84JVTmjs6nS17F95gxWZKmudSEwDhpQr+Z54wf+Zb/qCEE2VhLBsYPnEK1SF1rqOSXVtZWDYR+UTPb0txCy8yyFN2IKNTPXvN0L1d42AAkNW7KXGV7ghbsvGilZaHLIAp6a4l25q1oyqE1Pyj7dZ9POlnDChu2LNm5ZUkQZrzIMUINtqRsQy3CKCFcGSGBaZYJq+uQXe6c6fQu91QPoDhVtXxbME6V2ZPhBhnn2IBGqk0l7kSZbdsKzCAcYbCMU+z7PtI0PoNvkr2EhZcFhgACcADYrMaujCVEIQiapdqgN9hY3ZRIl1aAS0mcYvxVMNROFPRi2U7Tlsw3TbqiostZbzkbreXDLTVqm9HAJKGRqVEZ0EyaTBNltFKKKCnyzErwE9iQai0IoOIoqgTrpbGkcRLAs1JHExvGdDBiZNtxluvVqzNz5+oTq8XaVrkeFquJcI2wmcA2cC2GG6ZhyR1W3DWWhVOlzZrzqBr+zur5/7B84YnltUg4Xm2SKAFD3EgVXRX0N5P+oNsJW02jHwjKi0WvSKGMq6IQaGzM4LQCyonWhDl2p/ftGkvfgGEcjyNW4Wwq8nxr8NTGznYOtBHgLseyLNTxPvbfw/J+4RtzxpjeW/oDy6k5AQeyFaXPtzsdykIhMop3geQGjQb3GbY2GCjItJ/HnUAOTwTO2+dn3nff3T/3pjf81FveblEyYkY1KiPHyfyAVEqJXVjtt6NBKlRxkDnPdaMzYSwFNIplx7EZG3uKATW2BhyqoZTwb5TwFa4Zy/QKd/mddTdWHB3PLJp8FoYqDF0DE67fpLaDQaLRlAJVWkjlEOZQvs31uuDPxOqPLm/95qmLH3z6zCeeOf8nz1744yeufOSpyx9+7vIfnbn0ocsXPrR88fdXLnxw5dJvf/HLH/rKo49eOd8Hk9LMcd1GuT5ZmQKbaK4kZAZ/KaEqK3ByuFn1bWRMk6Yp7rL3R0RRBqP3y999LgilyoDMCUjbtWzPTYnZ7HdPI394XmI5cSRdzQvcVhQibhgSDqoHhaLoXGColiSXNPWi0E+0lzkMAzJaSKmjCGcYSBOtDdPSptKjEvcXyqgBmC3u5Lh+ZSRJuMw5oWOzZUwZTxmXcocJC6itCXaYczayuClW16LkyZUrHWJSCoVaBe0bn3kpDWhjGGPI7RqDKKMZ50KMt+Tb29vtdhsra7VasVhEreLmA9n5pdr5duuxXwRqiFKKOWfM9/1GtZanMuyPon5oMhBgAXAMxwjgEG1CPS48SxRs7vvUD6gXsAJnLhMusz3qO7Rg05Jjyp4pedKAApJpg5IrmaHJICmLOI5MktJccpMyIykYAtg7Ch8xgrswLZhkEBOK8WDPr/ZqU5apgMTPBZWq9IuZKIBwBddU4Ss3RDZSJmejrQ5ksmcgrlQ71WpvstFKuylLLWEslVh57FHlepwFzHFJNRD3VSuvr1TrzJjh0AxiDYxr2IfYKxADen8Nu2GvAEbQYRYPlcrd4maqHr+y/MzW9oBBuVLyA09YnDKCAGIA20K8RDsWZbiGGWyGW67lgobN3uBMuxVZPGNCE0EVsfKx+fnKOFKTcEjisMDM7dP1d9x29N23H3/97MTxIszYdH1leSuPM9dbZuzxnc5nLm188LlnvvjVpzYv71qhlaXumd7wOZxsgLrr245gjOE49uUyxgCgafD9y1cxp69i399W1+hO+Dxas8HZyzKdZLaGooCa5SL/MjJWp9Eal1OqgChdC0UtLtjDIN3go6taLktrXborsdnMs400XBv18QxwbbC9Oli72r56aXPFEleYXqV6F0M2oke5ikcq7uTCpoYbBdi0psQQlfuMTpZL6LvEKC2lUkYbvAFANCE4r/CyJItaHAiRGrTEZhXAMI23u+0eGOn5krA0Sh0QRSdggmZiv9+vrQeagARcHJQGNd1TMz1THohiXCgnpULqVRLuR2xuh07tsmbbLQx8Ebt4Wil5nvMwhyTSSWSSRGcKjKGMAuEoRZKZTKJiUb1Uojp0ZkwEirgFdMvz66shURGAVyrgOTsuJy+lBORZZGHHcZjgOJsIHCU+jF/5Wq0W3i2VSvuMnGXZy8jIEvUB2BWhe4lz7jsudtTebhFNbOEhNWep8izftf0skWmGs8s42LbGe9xNaBCRcgSOErbiQlNQkGg5UGkrj3bykHIGjOJwxr6tDdGGKUOlipiOx3QMeFCbUYOLnKbMUBJaNLFYxpkkNDMkI1wK3zglr22KHVLpkWJP+33ppJoaJNsUXiJNpu4CqdCYEWmzhAa8QHIBkRYlkeXDeNRiemTyfr+72h6txVasRl2IB+Usq2c5C4f5cGBrUghKzADb42KqAa2Y7nW3b1V7xa/P/IKXyDyRRjhBCuz85vbp9bVNDYHl4BdaIQTyHWoDXzPmmzQDVGPsgOe5WnAODI9woBvHG6OhcQTZI02MCtDXLG2E0iJXJduqFvzZZu2upYW7F5vTlhhcW37uS4/TDJavXbvW2rkM+uHz5z72+FN/+uypL5y5uN7qqsTURN0RxZ1cXY0GuJkjmRpLyAmK92IQsj/uF9e90uVXTQKc9W8PrByFmVa5ExSU5YeJdvNsgcAPLN12W7Wp4jzKdaHesByhBr2izFqljIvhSTt6/7HSf/auw3/pnTM/+VDll98+/5+9afIX33noZ95z4mfeeuIXX3Pb37z/9r/8+jt+/K23/Y17D7/v+Pz9c5MOhtq4VvuFfp5pBqZIRqMBiVTDqnFpy35UN3B/tTIJEO+MOj1FRBHdW2dxrowSwcs1gZFDE4xXU6uYefN2yQFybig/PSLb7kS3b4KRLlumR9qbtIsxX2VEFR/EtuRgTYwKQVhp82DH8RQ4uZunlXzkbClvyzjbiuyYQKZO2iuGXa/Vr2yHxY3Q3kicmNm2lHaegSUrBTlfyJt2biOlpDSNHQoFSVTmSoGD7VthbEVFYmb7wr26ncb0EgQPr3dzgOnAmyjbrWgb/fCGEJTpXOZppqXCFGdpkmeKQG16chhHG8urOkyWmo0TC0uB63U6HdyuMgOgdJ7naZ6lRuXEpEQDoOneAAwIAt0YGQFBKQVKEMkotC3LsewsTozWGB3joSceOu12dnvDXmpScIixjUTPJrlnQ0nqQpq7UeYMM2uYeyNTCFkxtqkyRFKSchp7dhT4iVfOvaq0/ZyTJOcCAnw5N0nGZHVBH3tNeeG2sDJ1yfEvW962XexSpwOkzQAnyAtmsqtZLZpotG0yyLMCvRYMlV/MKv6q6iciz5N+oLXpJ74oGJ2CiYkOicGz4T4u0EBDI9LtolmB/lRj4jCbrgeHR4WSNV06WfMWGifmiTgab91Nth6o5K+r2u+kzs9F4sfz6L8uNd5Sc7jaPTqMliyWOLEYtCJOM0G0MJwpjiM0imjUE8TUUtQhYDElWE6pIpRybju5Gpk4KeT2NJ+psfk4KV3owpNdcw1Msd44MtMwnbatrDxljDocUGtgyA2Qm8QRYBMoVwtgQV/ARpQOEuhrR0dkrH/UpRP3nCSiGcvUc9lahcv3FhvvCKrdja0/Of/clVTHurLagXvufWAeoNaKUzPxBVG+NjlXKjb80snEqVyKtnpOJD2+0+71ByNwiE3cLFLcciWhmZLC5gZDkDRkRt8Q8Eol+kp19N32I1XOGCOEYEOEkDhN+qMQ53iuTmcrhSInaTQYpaG2LCPcUWrQjRkxQjCv5NsWz93Ktihdo+VUFBR1Kdg2cSzqMwhcVik5k4yWGa8a5ScKVJ8EsTOR+ROhFY4ko5bvuDIO9aAzXfIPzdRcy6Q5ZHmutUYZ9kVCqZCDsPyywIz/RYcWnGM4KYSNZNdP404S4zLGDFAgTAM147gGa7DANcF6ste3RmcioPcuMB8/SNAZqBnnoIFoQqmBvUYoA7LXAsEaYrBOAUjAp2DcPleUK2Yh1e+1bPZyzAzBbAzHLTA+PjcahUmoAdXBuY1Sj+99O39IuIwx3G/0++gyKeUcTyRd10VvkXv/SNm1bNd2bMI4ENwVobQ3xP4UYH4dODoUC1vDBWA0GhFCSqVSEATYI0bleIm4Lun1tyLLhJaJxDiPhRlf2ia0DQXABhFYAPhaGS8zBik1kZEhSOlyb6Y5e88dt7/pwYl3vGvhHT+0+M53z//gu5pveVv5dQ+5972G33VPv+yu2WSn7ncLfKfkxKXCzigcDiI9CmWUoB6kzcB3sE20R5txQ7kGrg3TY8K0mBQ8s1jMirmxhSgenp58290zP/T6mR986OTrHjh66NjfssT/0yv8qmZ/tZf89VT+55XS3zk8+beP1d97uPHglLvggq8ykWmeWwJKDCopkGgMCAlJGMsskTuOcd2aJ4iOR2E7zPvEBS+wqZFRt42aKLu+zQVOe6Rz6VvbMnns2gVjiACC9YHna5lbKLkxaBXwEokCGA371pTKPMxNiouBYwWau0TgLlAYhm2ivRnBjCOOSOfBmcNLE5OjNN6MB12uEtwpNwpy2C4XnFKtSgLHqvgQ2F2VY7CQaWUooZwBJcpIabQCg/2hsVFK96feGPMS0r0K1fRV6PM76lJrKSycG4N+hfqN4wRP/7NcVWy4Y6pxpFYQMhxGA2lx7RUT7TraI4oqhfFYNMrzSyurXzh9+SPPXPjfn3/0Xz396G89++TvnjnzH86c+henTv3zs5d+7dL2B85c/sOLK394YeXDp6598fLmxgB5wILM0qmwues7NksGbty+a6r8mqOzgZD94ShKE6U1TifO6/7sYvk7GtwNXlJZSqS0KXddj1oiBNiNw81ogHzEgCD50r0cTXlcNmApoHp8TqkI4C/mhmgAjTHN3iXFGkUBLzHXBLhCF6fMUKYRSMeMAiOGEiOBKCAS26KGCsVtibE6QxHRKzDHdzFHjFsn4PBRC64AABAASURBVDoBF06Yq9Yo6uIP4bblu9zFB74tKCnRSdBh2v3ebruNlIQcWqlUKGOoYhymbVmBsG2gtgRXo5x/xobE/FkZ/Q0bwRznYh9aYwPGc1y0BTyMsG27Wq3anhvG0U5rl+ylfVH3n8dcax0KGMOCSMDI2iuLcRn7YgYojHscFwxgjuIBZ4ZR1FqkFZ4Rq4InphpkcQZOnIS77rHve23wujeUH3pz8Y1v9t74JueNb7zzJ39s8l1vmfupHym8+y0T73rb4pvfKArlkleuGl51PbdQTAWLHREanefjxZ8CA8INcQzxCQuABgZcMHYpz0g2TJ08nnDCaRfmGsXF+crU3Oxg9UEr+5Fi8GN+8BOl8g9V7Hs9jIh3H6rx474uwpDlI55nbk4tJOCUC0OEMUzjuLTB9VgbirajDAzaLskKZVcU7RDSbjRIkgTlwA82gWVZlAyTaIiLUDnYpPqLy5e3OyMNqAynVqrqDPkeG9aaEXiJRA0DY8AQwgTOWijjlCjicUsLWzPLUKMglWqksj7kA6YOh+SuoGGl+tzVy5f7O22etyAemGiC5ocma9y1N3rdbhqlXCecymI5wbmkjFqCUuwHySPXYAAoGhuldG/yyb5oWMYavHdD7D/zCuT0FejjZemCUeAEcty5KsmEnWnVHQz6YQgKTjSLr1+cPRRYLBtmKtGWAOFaeUAlbkSppaUvYz+LeDKQaLsWw20vACgmN3T05e7mRzaWP7y+/K+vXfn19fV/v7by69eWP9bePkX0ru90HRaIAkhgMqqQ6JBrHpip31asCBN3h/04TXKt0IyQpHA6x0BjxqZfDgg9dnUMjjA2BMZ7WbqdRNtZin6JoECYAczRN5AjqAGuOEM5ADShORrfmI4NweAQa9DLgBqCVdTslTWhHJDqMICh1DAKYy4Gw9EtCCgCkqCTwPhRrokluS25gXHa62Fs0fsFrCJEaCpiZXbDsJ9gpEWQox3u4a1vC5RSfF5pHcusNxp0+z28bFRr5VoVORTdykiFo2HKEKWp1Pj0DYH+Zgj6HvLqGEQbagDzPMGjDuN5HrI8bjuyLBtGIZ6ZYC8IQsZuOX7BmHFfmBOticZVTdO9nHztEh9G7Ot8XMA/QOUC7phwymzCLHR2ILjyoS7QSofIWUIkrqv8oi5WzESDzE7RhRnvyFHnthP+Qw/y++4uvub+6onbstSwSGP0d/uRY9OL8yE1ESfKYtwSSma2YsJg25a23MxxY9uObDaySdbfIYNOOUuaRgUyz7KkY/INqh8u589NF1YOz/Vvu727dPRCKXjeVhdqlFCeUNO3TGKDaxP8uDdtkomsd1jGSzKe1/GMDCfTQSPqVPs75e6WHvZpnnFGNKcJQGwoWJ5XqJNc4SwYjTMmlaCZ5/Qca83o56+ubyYGTQKXPZwpBuO5IOwlV1BBGJGgtSaEUDE2RkmUBDVKsxijKQOKgOaQC5rbJHHJsVJ1riQkDjMeWeVCtVkrWLzI2AzJZ4slmcP69u4wHGGvWhtmlRJcjilhnFAG2BL2QsaORccFQuCFRF5IL1S8ar9o1a9a399Wx4wRDOSkzHCZwwlm3MKVs9Xry8GwyeAts9NvnGjMshziTpYOJGQ0FoS4xPFtP5hwgwePHvrhB0/++Fvu/pX7HvxbJx/6f9x+///tjrved+zOk7VGhdqOZlnQjAoTXa+6Zbkd4ckg4J5vCe4bmg+7atSacuRrpsp31opFADSIAfpznkmc+b1h0D1CMcbsXb0MGaVjc0E74ZxrAqMs7Wb5EAzWXMeLu2F7HKX26FhS5GXNjLaUBnjxFJO9V8Y1RDMGjBjshgFwQINFcoYx0SPd7D32tQzfYQZQBgRW4Qi/ViCA5VxK7DQFwDUDP3MpAMfxcNOKT35bEIzjzGLLRPAoS3fareFw6FhWo9EoFouo3nQv6b2EYSMO7IZAkcZAoWFMlAQAgfKPsDXbbk5MlEulNMtwgxUnibAs2KMMnDjEfhlzhKXBViAUYEiOsLCwd4m3EIaMFTIu4B+MyyyVdq48SVxJAmIXhedyR1DHIwRXJw+MBTmDjOgMiKTcSMM7sUyEHbkBhnLGcrudYdwaFAr+1MxkpVZrD8JRlnPb8QseoQq1w43GqclBhjodQRTRUSLCAo3uahR+7NDiLxy5/b2zR+cdvxNFF5PBo3ee+JPDRz40s/T7U8f+sHHkw97UkzMn5FvfW33o3ZW3vKfy1rfPvfWN97z+/nc9cNv77l342ftmfuHw1F8+MvMLx2b+8u3zf+nE7M8cmfzpxYmfmq/eOTU5yTnt9nSn6ygSeAXLLWJgjTOitDRGWRZaKDoeSGLxQv3U5u5yt6cEL1Yqrm3h+oZSaxjbFi6N3witQEmjMiWlZEAswSgxeZbiF9GUgWKGCepY3LaYGBupFHjQKACVQDkren6goRDns4aWdMYNGaYwSIkQtg/UjHBtz9E4DaE4Swy0hYwgOGcML3G6EVggLyQsIzQZz+Y35njrlcFY1lemp++yF04xSlEUZ5ZoqRSzbCIsPDpYbu+aVN0G8PaJ+uuqhRmRMdmREgOFUUrNhoZnuqMzo3RtlPc1HYC+kpjN4UjmGn2xUMGzDTbAOEPlC7oyqYpV6Ra1UwCrpGg5SUrhiMd9Ww1LVnyk4dw/XZ8Rwqg4GikM5ZTRhoAC/DE4OgYoocbCywLDKZqFQXNhQhuIsjyUeUIJUigCKMHYwWDvFMY5ykCIIRSNWu7VUANCa0ehD6PK9l7TWABisAxUU0IYGApEaIJXVAFD20UwZGrNAcbtYxeKGkMkhkOwlwwZ2ysWxwMGwEt0JDMOYcxIJ0OZSgDOqYWN40PfDlB748cpIZwpCmEU9fu4BYpcy8bjiyAIDCWZzHNiDKOY4zM3BD6mkYNRby8AVUEBBSKloIABMvbS20u5VrbnIsOjZyKw/sUQSuN6hkA1cqMt/bXLsU4IYI5jx3wsw55OPEvgEROVQBJFUiUMI6gjRZmWQklL4kdhJaTkWnEKXFCiwLMCirzCHUKskdT9NBrkycZwtxOPOoP+5vpWFmYyywFMbmRmEmUypROThjTsFqL2LIlP2PLH7zv5c6+970ePHn5ztXBfoVDO5LDbCXU+8psrbuMRGnwMCh+jpc+a6gVrSk7dWXrg7f5Dbw/e8vaJ17/++D13vu7E4XcdXfixpZmfXGq+78jk+w5P/+TS7E8eW/zpk4fff/Lo++88+t7bD/3I8cV3zk7f73pTYWR1WmrQyvOhsbnmwDgeGRM8mCCxEjkv8tJqri73BxEKTaBUKmktCSFSSniJpHDTQxgxVKWZkcolzGWMSelWfcsXgoElczdOglFot3tiqxWpUa7A4qLEHRHl0A39RE5wUZyo7WTy1E7/Sj9GtREl8WjL0y4l3BgDMudK4fla0RmvlAYZXUqMAMa3ACilsJfwEqf1hti7/0pkXxPllejqu+tDqVwjxbi2ECJNU0Kp5Xhhmm2Go87Orh+Z1waVHz5y6LULjakiWHQgaDu149My/v3l7X/55PI/f3z1Xz25/M8eO/sPzz7xL08//oeXTp+T+ZpJW0z1CYmpTXuR7I2yMJVGS6ZSiBM9SFVXZP2FZuH2pYk75uvHG1U3lb2tXqefjeeTAFA8ChjPI/6Nx6fRC8e/3/1fTvAATRFGMQJBg5Fq7I4SGHIpko4iMO6a7nn9HiMYoJJinEKRlPEuwaBMaVsahjc0xXyM/YJGasYXkYiZBgKEagRjklDFGFecGgaGK3QkpjMmM47RizLYIvnasLCMpa/lTHE83xck0tkwDdHzCAVGFD7wbUEp7JAAdmo0jpFZIsuyzfWNcDRyHadSxcNVT2K7nGpXKGe8b0Dm/UagWtDBCCFYIIQwIIxQQkijVi8XS3g5GAy63W4qc8IoDsH8+YRP7gNgvPZg+/szOi7saQApGPWsCGCOleMCA6xUNpeCji+JIZRTxjXAKEnyVOLyrzUBYIZyw5Grx6CGYgipkBoAkL/Wht0dFe+QeEsO1wetfn9okjxgjozzURzlRo6cLLZSILmXRzNpfD8hP14s/8rM7E8cmn+tY/tyuLZxdau/1h/tkjg+XGy8baJ579yU1Shf88zzHpx39TWVrIx6p5c3LvWG2xoGVGSSsVC7iSoYKEtTzJWrUgsSx8RFk1WZnuDkDVX2vkP1X75r6RdPHPqhRnCMxGXZcWQrhExzSlChUvNU+ZJ5Utgh3eXkXGt3IwpxJSmUihTGYa+UkgDcEIwJ3w/wNIkYoLkqAG34hTpuTznhWoooLkbJdKqPKHqHFndqq+p7FQFNy20Ir8bdmVp9YXGmOlXtB85jO5ufubb8/HCwo1JFDZqN5wSc41EINZmkUnqcl13XZQA54DYLTQ4nf3+6Mcey1hpe7URfbQG+1f5RfWCU4zhCiDhLNRjbtpXUA6277Z5ud9F6XjdZv29pdrbuBZ5moo/Guy3gyUh9rqMf7vPP9a1Pd/lzG51zq52djb5qJ8GI1Uf2zMhdHHqZR2OXjAISVaywJrpl0yrk7SCzIT80W7v9yOziZK1u2TSV/e5oFGYKxq46djQAnEscxn6OhZcF6Ko5aEMJ7tbGPQFFaxl3QQm6PdKNomPKwBxpBcXAggaKuRl3r9G+mQELyc0ANUAMIdjWuEDxEoGvwLgaNNAxCGiC1XiXEc0BqCHjSFBTrahSGPvBOO29NS7g3fEPAGOUWYxwkuosypMckIuRUcn+3W89Rw+h2Dklmcyx4Poevru7uzvs9fESoy038FEVYxYQGJgJHOkNQXCgBDC/DmyHAqnX677vI8v3+/04jvEuNiulRJXuAx/bB95CSIYLM6oPh68lKoHonI7LqAEcO3aNBcwRGgDRzaKRySXyiOd45aJXDsYkZFm4zVaWj4cSituSWjGIkWF9YCgJdpfnRpmxyiKioOKSZpEWvRzFZaxaLE9XG4JQ1AwIFjsmtwzjqghqnpIHnMJ7G5M/Pz892ZclgK3t5bO7lzZNX1q66rh3Tsz+8lvve9+b7rztjpm0AZ1KNmySsCYHzujqpUu7u9up0owz17Ed7lpGCA1CEIxNDVCJnoaLoiGUMYuzWd2d08Pbbf2OudpP3n383XcePtHAj6TdAc41Q/uEPEtIrgrULmrBw3wIsNJpbfcxuskcx0Ylo8Ni2IKDvSG4ZQVBUAwCizKiMBaAql+oB6UQV81uDwbDYqqX7OCB+uzb54/90OGTvgYYQdbqZ7s9kmaVSqVQLEVMnelufWXl6rOddte2Da4Enq0JRlUZIxz9E6Si2jic4ZbLYkAUSCmRf3HqUSqyl7Cwf4mFVxH0Vez72+paclszO4xSmciicCDL4lHP83DrQjPQm91etNGrJPAOt/zztfr7A2uOERp3etmW8lInYAznOnM4aRT847F/5JGW/RufX/7Y5y5ubUfS1m2/NxT2CHgOtgDLGSb+5vZSr/cmQX76ROOHa5V3ObXDUFjd6p233l8ZAAAQAElEQVRZW89V0uAGJ1waLcGgzfmEe4ZhSh2Gl4i9KSY4QJzjfWD5Ovbv7ufGkBvCAZ9RMHZifIPhRn8YyUE/kCFoRQw6TY5nN2OjkkbJcV0PFNdap2EXepaj5oGWczPwaCpc2k+Dcm1XdbdIB0isWLpih4mT7FrxuolIsaxjUzFBMSO+ISakMJCesdI0zwLaonFu50qPhMIYD+PCxLAYSIoETjEszAsit8M4jEUS06wQlEEzynhm52PlGI3rFgJ9A2EoQWTUIHAHMK4ZawgYEAQVuAwAU8Y2FHOVS8mIKAe9rd2t1fUkT2ozE6XJKrWpNIlMR6HSeL5o48yKROquMgNp0kwlAijLgUvuG59kPBykqdJOuVCuFkbRcH1zOxylluU5wiFGg5GaU4TBnBGgY4HMXuKKIqjeE9qgm4yBS5cwBncQ49xIbnKhc64Tit/JmHFwvtLURDnNlElyAeAJBSrEu2bMusglhgM4hARApIdLjirSqKilpU1ra8B4cTRMhSQp81YU7XG73e2UHR94eVOWNJ+NQzC99SNe/0fvq//UG4/dPl2RQxBcb7fXHz19rlo/9PalO2vLox8/fOxnHlhqUnhNkv/C0uxfu+vu4zvciypXUq86eXfzwRMbcfcLjzwMACGBEHXtQqYkXuK4XMIL4BaNG2jm5ErkEvIS6ALkwkr1kiV+aGbyry3O/dL0xEM5K456fdVVvg6YEf1BphI56Y8myruO/9R2F7UcWVmjGZhe6A2Z0IQr4Ia43CoFBVwgpzBNT989N7swNzF7eE76ThYRP4d7y7VDGBfhqmrnhQVx+3HnbXP2+09M/OgDzRP3N3JLQ7R7bKlaf3DJHF3sZt5nnrv08ZXV3z41eCzmOwWHe1aNuqVYkNDgF2otU14Rsiyz4cpJkr+zMeEDLKvuRmtn7OsAuPqAMVmWUcGVxYiBGwL188oA7eyV6ehm9aLAxKB6Mlkfdbd7PSXVkcb0D975mnfMzj+IRmqM1Wungx1FE4rfhyosQb513B3HusrNeZ1eVXmHW7lbQBKhjg5I5ve6/ub2zCB8fbnyvhN3vH3uyGsrtSYAG8lsgP6dhlnSHg4IIZSOtae1llJiIIM0aYz5unHiY19Xg5ff+BhWfh3wmX1g+wTAYtziglOGlaAN1uDzdK837GIMRrGWEEOBoCRxko5ymSF7BM4I/W0wLHFnsdos2oGrCHpav99mJscgJhzuKjmSss89YGVGVEJlpOK+ziILwMV1hjHKGRhrDOCAPQByD0UBgOhcKbyL+xVGKPar9d59Rh2ssiyO7xJitFaoIrT6NLUsyxYW53iHodjYCI4Ix4iFG8IrFrr93sbGhs7yarFUdn1LE3RvL1dkOFLdPoxC30BFWBVGCkabsEeTCJGFfZNFnmtVqoVqrTQYDjE0VkphdwjsEXHDHr+zSmwTgSNCq0Bcb2QchjKLAUF9oe4EoAaBAaDrG4L7CQXUGEokgMaglFvG4sJzbM8FRiOZRXnKBTRKBX9rNDkw97pTPzh/52snlhpg8xQ4h35r9MUvPnnHzJHXNuYLa6PXOs4bHPa2IpRzUx5l+KHvNUcOP3jnycliSQ2H4e7WTG1icXrWovyzn/8CCmNZDIXAng3SEgHzIgAleCk5UUQqJTOVM0LrrjgxN/fgybt+5J57jxaKbNQ3acRdDr4dG9NLUsWtkVT9ME4B11fiEGI73A5sxpjre7VabXp2Zn5+fm52qtmsNxq1XhTttFtr7a3NjW3cvoCGCRfuWVzI+tsM0nY4yCvV2bsObaXp577y9KC1kwHbGUZXWu0nL6995Inn/uiZ05++svnpa1s7JI+wE0sYrU2UkiSnaPZKtuRgEA+4TJu2M1co1VzXI+DazvUJutUK9FYT6NuVR1HAEKXL5Fo6WO3uhr1Bk1p3eZWfPXr4Lx058qNTM/d71jTNPDPM4+3+7qU0z0Kidi1zlWYXdbois57MslwSOiTxjt1eW4r77ygV/tKhpffNL76tVr/XL9ZCafVTP8tLtuNwodBOuUCv2wcKrPfSvkNijsDK6yCEXC9fL+Az+7heA/Dni3pMt0QbjBZxkmwubMuyKMPNF1aOSVkb8qIkGdGgqAGLc2JonAMGw5nty2IxZSzc7YUbHbnShmtbbJDMuqVJvzgVBNOuy6J+kcl8tDvsr7d3rnYuncmjnrCQELQwEuNubBMjRdAOaBu02ONllAilxaBPS60YY0IIvDZKaT0WG505xu1MnKDwZCwSkoxb8INSoZhHSYb1WY4cPR7F3sLGOcfXbwxOkzzrdTq9VsfWZLpca/hFlsqKgSBXXq4r3JkJKvOl6nypOBsEMwVvruxXXZynhJkcjzoqVc8viXa7PRqNpJSoM2PQbbX5huXzxgJ8m7WoDQT2sv+eAaaVydHEMuS0VMsE1zwEmCyPcZGPAbQG3PsrlUlqeJjHwzjCFKNZgs4gozqzVGZ32ycKhbcsHbt/ZnYuwM03bavh+c76rz/yOTVRv+u+e2sFa7Lq/dSPvvV19y2qsF+MY6BsQogyhaVm8/aZucPVSs1AzRKLzelj84vt7Z0rV5eTJJdSGUoUAYQEg/l14LzngkpGc44bCmVUbgNUARY87wdn3bfPztxV9DwVhnk/tnTm8sSYBFg3lTujqD9Kyk4wVanPzExNHZ45duL44uJiozlh23acpdu7navXVs+fv7jZH6zttDbWtzudbhiGJpIlgAfmZg6XzFTFwmDrie3Nz7fluShq4YJybc3zPENYzu0dqZ/Zaj/VGp1X9inJd1SaC84sS0hDkwwXP9xOKRvohKdp4qfxEdu9o1Jv4gByGHU7+7NzC+b7rnULCvatiqQJaIulDots0sviTqsdrrX5bjrP4O216l86cfwX7rj9fccOv3WychdTi/3ORNKpqoFPImFltp2XLdXQ2UQ8mpPR7VS/tVp4/9GlX37gnp+57+RrZ+qTTMbZ4NrqxWtrV4iAqelJ/DrkMVHgrtnzZ/Q9ZBPMkZ3RCTG/Lvf+A/uXeOvF2K/85jk2JSgDY7SUSHLIyA4THAjSMQJZEpluvwVsGdCj0JcAPYtYFCWycipC7g6d0sgLTLEW5SQd5HSg9E6olnd3Tl0ZXVrbeubs7vNnh+cv0n4/2txora2uX71ydXONVQJ/fjITBD0E4gykluiPBmPkfTom2M9+14AhDd1bb7RhBpghjIwvc6UKnh+4niMsgaNQWmV5GsVJGOGIEDgEYnAwBBMwinK/0ODX//ZGQ8/3Majpbe92N3eKljtdqTvAKrbdKBbnmlMLcwtzc4vTU7MzMwuHDx1eWlo6fPTw/OJcY6JWKvuFoi0YJBGGX32MkY0xqFjEfjfXC/uX32WOjeNwUPsILOy3RoFgLxx3OFgrBMPdBmNAjE2YRRmnY+rwABxqecYOwBKByxhqhAjbdiuBU3TwbIQPOoer9G33LL3xNlxfTK7CnKYdZ/jV1vPVO6cefOjBtuz2hdos6H/z/MO/cfWJx4MspCl4ZDcPP/vEU5euLVcC/975Q8cLZZmawOJ3HDty+9Hjn//s53q9HlCiYTzBmBuc2z1g5T4iPB8EQzgVNh+LlRmRgx3LyRDeNt147+3HjhUdFbVGWZ8Iwm0LmBUa0oqznUFIUQXUKgaeCCxcY3qD/tbW1rXVlWvLy5ubm+1edxCOWqMwjDOlDGVCgun3OzRVC4y/866lmo6Jyle6vQ898fipwah86JDgTgA6YKRWKFTLNYqHhU6BlmvSrxoUTHNXWVaOglDmW6poDQvAi2BD2tTZyYJ/sl4tMYj7/d2tbRTt1sRYabemZN+iVIwxfFIjJSEvUzOKwtbW9uby6nB7jSfRbcx61+TkTx5f/IU7jv/qHSf/izvu/snp4o9MFt5Wd9/QcN82U37vYuN9c40fbxZ/fHLqr588+Z+94fU/e/fSnQ2vzHWWj3rp4Ex/61o+WMuHa6NurCV+Saj5RZ5ITEoprTX2ji6HwALWoFvuAy8R5M8nrLmOFz92vfJ6AceFwLcxzKQaHC48JrgCasZAOqMAmAOAHnMg4JMcHUdrrgwYlhC+qejFUTr7hh9YfNMPwMzhNnEGxJKA56dO1ElZJvJOQofSyRj00n4nzpXFC43GW36g+ua3DOdmz4xGG90hBeYQZiRubbGrG4BThhKaJHMMDZBFCIz9W6kkjhFZmso8x4gUjGGUIgLb9S0HmdpiHGVGJaDSEDdoeq8KQ0X083FkJFW/3Rl2eoLxZrNZmZyoz8xVFhatanNk+WuSrWdkC6xdYQ1R5FK5NDfXmJ8r1epSZdtbG1mW7feCnb4Ye528PBmOBVvmewlbxGnAXCqjkOoIaMoksNRAJNVIokapMhzwWAmwHnSqVJjlvQhf4UAcYFyREGls1BPxaFKr987XH6raSwDFYY/32pYJWRZaMsnXL1tqu0EoZ+zx9bXfeva5f/vc6S9GateDEcu+tHn1Q08+9ujFc8tbOzLO3cyg3UoJe2YLlFLGcA0lKDn2e0NoqRTkBoAJZgsuBLEYBBbz8mhekIcmGm9fnDtW9Gjcl+EgoLRIBONWT6srne5IA2Qadycra6vbuzuYtlu7nU4HNytoFpRSy7E1KEeIwPZt20VL3A27w0EHafdNs7OHGKtnWc11E0rOtNrXwkxMzHOl8B0PqCVzkWdWmok05VFcU34h5RbqV2rNjBIYc6k+S7vLl4JkcF+18vq5mbkSMxqGySjX6oaDvRUq0a9vBTG+cxnQdinOQZYTqSmlkkJE9ZDIS7ubq2trg50dMUwmAY4H8AOz/s/fMfPX71z6qyeXfu744vsPL/ylY4f/yh3H/vrdJ37xruO/ePLIuxcaJ3xqgUmSaKOzeWFt9blLV89ub4eOE1ni7MbaxY1Vy3Nnp6ZLrot9oR3v2Td2P94CIzvnyD4Grfdrw0H//FrphZ/rNfgu1u3nWLghGKHozch3MGZky7Vsi7Ix7QJhBoj52kvYiDKGE2oTZikwaS6ViUFcC5OvrG9d9FzrDW9uvO/Hi+9+V3j7ic1KJW1OFY/cZqZn2eyh4PDx8vE7+kEVFo9PvOmdi+/5mfm/9qvD1775i5p+dqu1mWjbwphNMPRgkgHJAXMwQNDV9nunKBL2yHJdEE7V9l10XQU25SgPAgPkfSD/YgHzNIzyOMmRH5EYlMZWUJMILNwQtuMkSaJzGbgYSsJuuxVn6eT8rDVRiwvuMsDjw/QjVzZ/88lTv/boM4gPX1z9k63WM2G+yy0aFBynCIZij9gFIWS/C0K+VkDV7de8LDm2RgjZI2SOBbzEZuMszozKyFh3MZCYiIQ7ueX1GY8dPwqKCaUjfM5xLdfFd9NwZOUGAzuhII9jXO5ONBs/cs/dP3P78dsZKeRQ9iuF4pRQ/rxo/ODR1xe78tQnH5kmJdT8YARH73woT4Nrp/DDSbCZpZfDcFWbHdt+fnvn+eWV1U6PuaIfh8+eOfP8uTNvefvbQKnBTQAAEABJREFUqtUqBYKWBtrsg+D07gHrESXuOsAISKNypVNQKRAJREFZsGzYTOMfmJl5z23Hjhc8NxrY4ciLUk6gT/XFfrstkZCpknTYCzMl0TYZY8KymCVwxJnE8cVYDPCowZhMqxE17TztRQMANQ/2X3rtQz84NVvYbbsq3xj0P3vm0hOtKHWLulAOAUZxhjstx4CbZAUlfWNTRXNlNKFoVXkWmWgkorjY7b6mWHnP7be/Zq5GQV3dXl7vbcnxIyjCrQh6Kwr17ciEISF+2rZTbSsQOBmcRg4dBbxHxUZvuLa+vbu72x0NozRPMqkzOQX5McfCNfM15crdvnebsHApnuekaMAMh+srV85fPn1561prGPaGWacV6z7YuW0RN8/MTqfbGvaIyyfmp4rFIp6IoaQa2QrgxQ6/74p4ax/khbR/eT3/useu1+8XtBwTPTaOBYyLXcEC27W5YIRQeKFFbOIFCA0WAFPKZJIQpmxnR+rndlr//ac+99Fet333bdW/+tOVX/ip4X13tOZnw4W5s+Xg2lR1Y2G6d9uxa9NTzjvf5f/Y+0avf/OThYk/6MX/8erGE6M89qqUuehVLmNAE6Ap0HyPlNHmAYAiBFBcEXExqPtF/OzGFHANyJ53nbzzjttuP3xoaao5WSoUMXDC1SVLUnR49HwyXsIMNvE1UPK1wjf8IEnhspemKd4RQgBnUlDD6AbAE73OR09f+N1nT//+uasfWWn98Ub3Y+ud37+49jvPXfj9Z8596dLmtaGMATwnaBQblmUhHRhjxirV2phxAVvGZl8umL3FGHtB4AztN+u6Dg7BAIkAdnK1nshNDTsApyVcBLgo5UUllw2EgQW1AsPDBW57wFxFCtSpBsXZeuP2qenXzPqZA2tKXlL5lkV3LbGq7Q1TToPmG/7qL56K+L//7FefH0DLcjpRGm60j9qVEogAAseqSKeQlxotxi9lybl4kFBY7+yevXo5KJcWF+Y4A9Q9TgfV++dOwMwYHMh+wQXqAOXaENzmEJMZmcvY6DRjkgrdMHCUWA81p95+5MjxYol3OsEo9ihknCwnYZ8D86EQ1Dzh93o9DI0zDFkowblwPBeT47pMJ9zkJs/SPIs5HXKzHY02O7tOnN0hnJ86cecDXlDB2Wd0VbGHV9tfGmTPZOS5obwYZrEdUK8AVHiWNyKmDyrkID2BQ7LCtDFUJzLxI0dO/tCRE6+pF20DO92tle5mOxmkRMOtmuitKti3LFeukIwcwhzKGaEZHlyA7DNlLDeWMEqyGHTEVUsPVwYbl3fxFOtSd2fTDEMrzEgvHe32dtbWVq5cPvX0U1eXL3Widicd7Ax7/TDyrWBx6tCcXfcSXjDuRKnBCL+ysrzR2fVKPjKy53noewBACMECOh7msJf2nXOv+GcZPvZnF39RSe0lI8ebXqQrmwPSMYICQSCvIfbbwL4QRBkOYy8aexcTFPd6nG2n8aks/tiV8//26a98oruxMVMxdx3z7jtZvveu6R9+e/0db7EfuAfuvn2wNA/33bsyOfGx1u5vPH7mNx9/9k+X13e4zUu1XOEhbOJxCzA6RgDGR2jN+mthsqG4WjANDhdFx/PwnFQBGMDFA+dCMO67Xq1SnZmaRmo+cez4ydvvQIKemJjAyqIfCCFQ8jzPMQreH8s35lJKzjk+FoahASg3am4QdNLw+dbal8+f+ZNnnv38pcsXonRQquezh8zi0TNh9tj69ufPXnrk3KXza9v9SNmWPzUxhX3hqont6BeS2kvf2ON3U0NeSNgI9oW5BJ2ZvBUOz15bfvTpZz795Uf/+OHHPvrlZz74la/80ZNPf/iJr/7hVx/51DNPf/XqhbNbK2e3l0GqwW5n6+rK7vpmNBjioefOtWuXn1z+Z49/6dfOfvVfnnvyf376sf/pqSf/j2ef+VdPPft/fvHpf3Rq7cz03P/53DP/8vEnT6vRlon8kuWTzBtBE5yKVYZQxQagVIzLhTWj+mm82d5NZPamt7y5OxqFUUpxxrQem5M2mP85AIFcQyYZEM5wHpgQnAtLc9hRQy6EZQk3jppAX3N45uTcDI/CKqFFx9U27ahkpEESpEcBORQKBdfz+N5UYnScpmmSjpPOYyJTnY//gT91nIyzdjha3dwyeLTQju+s+L/4jh+4e2EercWfnOpy94PPnv/05bUvrGw/t9traRoRMcxkLHXb5D1QkcW0IwSnXg7TObudld511313TdZ9Demg2xm2E5oR1wKbwa2acDq+qWi3zM3rhoISaQIIRQCRMqqEUJSpXNNUe5IFObOGMg5HdtkPBdi1SiEor1/eWrm6s9MKL28Nn7+2/tjZ04+cfeaxC88+c/XCuY2Na63+hobtFAaRMKlv6QIjIqN5REeUYCdJnPdi1dU0N5Tgt8PT57bqvOZRF2yj/CxnQxO3C4NwKaJTZLjow4zPG74/U5+YrDVLXrHsl4TWWZaMsiQEPADj3PaQ8cu8GHGTMooGL4ztaGFpRg3yHQ6G5IbHGev2BmnYnrDgaCVoJNrhTAka2SSxCKXU1sQxIBjwjEUI4RCHWHnHTbqMscitOknwOW3/w775L/709KcvhGe0e75W+/2t7XPl8uOjq7/X3n7UKa0nu9tO8Lc/cf4fnd39ZDvaZuVqcbpOPSvLCJ4xCjbSOmYuUa6fuoXEwU0Dl8KW1M8BZDLpWcGoe2LSr7iQ6LS9vXvqybOnzpw+d+H8lWtX1zc32t1OGEe5ksro2cXp+cXZhUMLhw4dWppfWJyaQS1NlWtlZpeoFRjmKeJKQGDB17RAbC2z3FZO3SnXy5VyBdeElR77X8+2Pn81veQXozsXh75m84VOICeZW6YlulDrHCs+JuN/d27zP+7ky4x7VNSCKqciVxlOq7KMZoYa6oAFhCDIXqI4DYbguZAw4yUWFYgaRuzdJGh4CP21X8CHEQxfIdQCSjV4lu1azBJgu5SQ8TcGyjCqTzXhn3v24v/w6x/+z/+3D/yzjz/13/77j/7j3/7k7/7OJ/7Zr/3hP/o3f/wP/vXH/5d/9ntf+MCf6keerXzxsY0/fbj39OPpmWfU44+mf/L5lY88/Icf+Pj/79//7j/+N7/7f/zrD/36v/7jf/+vP/FP/+VH/vG/+sg/+fVP/vPfevh//+cf+MB//PTKleR3fvczj/zWl6bOpbO0vF5iaEk0yycUqSlRjSlEUmoVTNWHRt15591vuPv+z3z0o1957AvUUwpSnfcSpFzDacaIpDkxITUZVaBTHBmwvfNuhWNiRI3BlF3RJQq2ppDQvMT1HQzeM1P5hdtmzepTjoykW++JiTY2jYuBGbhOykEzUJpoTTXWEcoFFQ61XL8Zg5CWEILBaOQm2gW3N5Tt3rKWPTczJ234y0eP/OXjU/eXuhPi7KKTPN299OHtS7u2Qz23xUdRTeBX6FKgayydVcPGcKvYu3aykP3cPbP/jzcc+wmLHZHQ6o7ObffaQ+aSCZtVMomMAYaMgXOKIAAIhpLBq5zoq9z/TeteUEa08VzXFpbKFPaDc458ivkNcd3rsIAPY4CDwHCKWEQRLfF/Co2TWcwimulU2j5MNidmqg0r00m/T4GUmtXK4vSh+uzc5PzE4qH6kUOV6YnpmcbS5NTttYnDjenj9emlQnWC2RbGhINeL+y2067n2IIRKfMkjTBmwJAQt9NoukCkBiV1rkhOCFo+TJaDpcmGikLIUwANjCqCPwY5gnOuKCCwbACoAVzAkCPGcCzChBf4QbGYMj5x9HB5fr6+uHh1q2MVGl512p+cvestb7MnJ4xnaYqjJzh85GEwaLFA8WIP2DK2jz0qQsYFOrZmQ7QS0O21fEYaXuAASClHeUI9e7wJTZNhOOr2e3j4u7G1iZ93lldX1te3d3ba/f4gz3Pbtuv12tzczOHDizMzM9PT05OTk/V6HfcfeAu7xdYYoVqqPM1QHGaJSMPKUD6zfHlrc41maZPRZpq/uT75Zr/6VqvwZubdM1WfULI4GlYMkXF67try2c1+DhwPTMvlsu/7tmVxQhlDshTctrALhX8S+5D76WuXavyr9pL+FhIqHJ/NsgxztD2MKLELHMIoTrr97vbG5tnTZzurGxtrm0mru7vbHnYGYX8Qh1EWJXmcJWGEEXG/1+uurXdX19sbG7ur6zvrG1vrG5vrGxvr69BP8tYw3elmuz3ohdCPZLef7LZh5Zre2ZS9nbi11V6+snX+Yry6I/rZJjWRL7KCzcqu4QbDANqP1WqLSeMJMT05dfzYbY4dPP3smUGcCqcUchjqXKsccLWijAK+hAZI0AhuCKoYGEYJF8xiAIhqwTk6P31sfi7rdfNO19IqHqE2AHWukPZRFzdCmqb7SjM4wYRwzvFMA2d/Iwuvhb3Vfqcb50WL3tOYfO/i8b9y9K77q5U7HG9W5uVe193d9jutyqjXSEOycilor0/K4R1l+w1HZt9w2/zJufpCAFEiO73BfkywP42w19GNZLkl6q573C0hzcsoBKNoVKYYFHCC8ZM1towFzCnnNwalYzYiBJ9BoH3g/GEOtpHj01mNZYYGA4JJghR/dWNXazNTqR+uTi5Wp5BK3OlmPlHklYW8UO4JdwvILkAHADdi3LfKtWqzMTlfb067xQphNlGE59KRSmZa5lprQggTY3N0LdsWNufjzohFNNFJjv6SF6g+VC0UlbRVxtCqGNWcZ8RoCpqAegEoPAJX+33kAFmuBHdAeNd6HTY1mRSLebFcmDp87P432ROHNjIWnLhjTasBo1YpAEIMvg+A6xndK2E2BgEDuAZQSfeBPWpNZObqUdhbrNWPVZs2AC4svWikHaE4lYzkFBKjRnnaT6JuNOqEwyvL1y5dvbIPLF9bXV3d2Fzf2nHRcQuFCmppanJ2fn4cQh8+vHTkyFSz0aw3asVqvVqr1BoJh3Pt7a+sXS6COlop3hEEE1s7b2Lu3b3h7dvt27d2fmB+4h6LnuT8NY1G1fHOrax96eLVc8NM4fwZo5XKkjSLE5mNdW6MEXycBBvnFuP7l+MLQgVl14G3bI6zIrBwQwghGBDA+E8bSsduhY2j8zu277pBMSiqJKO2wzQF2yVg5VGi05wo4ECYBpNrXD/UKEUj2O+Wc2FxYQvLEsLBYsatBGgoeaJtCUKBnUoep26e+/FIxAOaDmCEHN3prrT7V9tXkrTDIGJaOyYyQyCZb4gzzB2cZSAlzz5+9Hi91jx/4WqnFxvKNUBq64hlYBEKIACoJEA4mtYNwYETtDnNcGljABygjNu42fqDJ0/WOHPDyMvTdNhVyliOQKqHl0hI1qgoxPX7hBBUYEer9Ti62tvZ6rd4lt3uiB+p1f7q5NzfvO81f/Wukz996NAPTTTe6Nn3MXWXSU6q0fsWpn76yPxPHV36qTuO/NS9d7xtYe6QTXyTdgf9rRaugO0kSYzBaEcbqfh4iHC9x1uqQG8paV5GYbgZG3rRD1D7oxFuuzVOswaBo38AABAASURBVDHjKdE3SmgH+0AZzAsJH1RMAtcgCDBmNDEKjNJYurB8eWNjjaRyoT592+Fj9enF2PGWjfpTgE/14U+vdf/01Oqnzm18/PzKJza2PhmGpyDddEFWveJEvYGpUiz6aKugs4QR7bjc8RwhOMqAXs2BmCxllDi+x10rlUgjXc9ki2VvzrHKAFxm0kgtmMEFQus8T9HTEQY5Af0IxmEy+jkiIRi3KmK4BHp6c2eD0tPD4cUwKs4dqdUPh6L8yPLONcof2VjfTCI2DqgpwHiMKAYxQAElInvNakVBUpojIxOkZlBMGapyHZYs8gBSKMW9bhJn8VAmKTXMEvvgtiUc23Id23MRjoPDFKhg9JB+v99qtXZ2dra2ts5ePH8BiXp1ZWNnuzPoxXsjohbGtuWpyeZcc2q61rQ5H2q4OGhfjPs/8+Y3/s0ffuMvvuX1b52a/pn7lt512+wPnFx6x/2L75wvvvfE4V+4/96/8uZ73njfvU69usvEjvBwlcNz/8D1XOQ4xjmhODBcZpERtMRMoaPq8e+4gGX5QsI6rcd3MP9myCUOaqw6/FE4FTiFQIDkGU6RNdWYqARBwXVULsFwnUmG9gRMABXABTAOBGuIASI1wc09QhucAjAGl0ZsknMcgeOiHpGdOcV3hEUdmweOTYnRKqbMCM8hwh8O9PLqQKXgKHDSrCB0ZkZgSR642BVGKIDbk9gUfbtanQDicCsI8WHIbWMszkBrIhXJce4ZUKr3LOobc8EBFIICHv9obfJUaFXhcHKy8uDC0hHPtYcD3KQQjsMYqwI1c0PwFxIhRGuNWkfpMMfBYaARpkmnh9/TN/NWp9hLqmH+gO28vVb/qROHf/VN9/7XP/ymv/fjP/D3fvztf//H3v43XvP6X3rggZ88fOzNpeZx4tSNjre22pev7Q56ndEgkRkwiknnUh8w8g1n4mZXEgDOmOs4WZpGYYiWnUs59kBD1I2ABrGPFwtmjEHjIMAEx9jCRltFc9EGeQlXfisMh71BnzBuuNvW5LlO77GN3b/75LP/+KvP/OYjpz725XMf/dKp3/zyc//kySf/++ef+o0rp/9oZ+0ZpXqB7U1P1ienio4nkkwQLdDBKEGGDZM4CsM8xRO8/z81/wFvWXLeh4FfpZNuvvfl9zr39OSASQAGGQQzSIoUSYHBokhRli1LXsmWV/Za9gavrfXKtvyztSvJspaSJTGIGQBBkAhExsxgMLG7p3N4Od98UqX93/dmhkOgh8SQDZCs+b+6VXXqVH31pfqqTv+GxY7Qod3p1Kc6IhDe6XpIp6aaZ6qVtrduNCyKwjHOYdQEt67pjRL8oowjCkRQ3cr1xXF6tte/lpXrgxRf/LtGXdrPLuX+hb39vbIscu1g3wAcgfecCDyBNSIY4p4mtkfckbCMe/AXFkOGjfZPNxsPzbarRKPu7lhnTnLjLBgF1llrYWZEk3E450II+ENAKnUIlA/RGw72et2t3Z3VjfXltdWbq7jgWF1ZX9vZ2dFpjhGFZ5hzezBYTUe9WKjd7emSpjXx7k5CpL3tB+N+g7I8T7LuEW/niZTJ9ke9y7ubzy8vM0FhGFbipBrGE6esFIe7cS4AHUqFUh2mwwIaozC8JaBRt8Rk8CSpVaqVKBbEoG+QEoFnnklGCzMzR+ZnlHc6SyUn4gp9sMFjQ9PQS60RRVrj0eK0tuUE+iCVGt+8TGlNbn3BhFVKC547k2HbY6UNTFpC9C4WLPSamdJbMyjd9kjz7UFjp5ze655RvM4KUnocs20IA0rMmNXGaNJFOdVut+oVWzreKyMTKhWBDJNpZslxXgqs4A+Dtx6LAScVI2l14HWL6N1nTj8yO1fLRhVuuWC5LiMVvdEoeFccJMaY9/6AwEnWsmHdh5HlZZZj117ZuLm8cb27sxyOBpVs3DZ22lIHNlLqaDRk/f0lEnOWamMEPoNsq79zfWt7ZXdvZ9zPx5ocbgpVHDHBMQFzXhFk8EYU/Sm3/9ml7E/IGOEolgEMLBuN4bwg77IsIX6Cad4St5qPISEm9EJRIAknOXJkPT4gyrLVrsT1mCdJKsW6padvbnzq7LWPv3D1SlmuExtV63xmkc8upe2pzaRyM4x+/cXzv/HSyx+9dPEr3f4Ogt9ac6o114oatsyKfJRm4ywba2uklM1ac7Y9dXp6aakz225OxZWa5TzLx0yXdaJ7mvU5KURRmKyAvwOBklgAs3DEHTFP3ON6gRwjyw/gWSRCn+POLyrC6Nz2ztVx1pORV2J9Z98H1R4PXtrZXysMhUmAkQSfcMJNdi0MyAkzMIwmPLHJA5T5gW+EUhvh9YyxD0/PLhAJ7bqj3kCPmZLCce+h/A4UAgbmrycJIsiyLM9zSAR1tOMpABOs1mpJpRKEIePcOgdPhE5pll1fvrmxsdHd2c27A+8oy8uUnG/UxHhQ89RgFDM2KvTV7saX1698dvvawKdKUFPwuqPJhVMkeEVSJHCTCd7CY041W3NTM8cWlo4ePbp07OjxIxOgfOzoq4UjqB3Fh8dDHD9+/NixY4c5Cm+EkydOHD96bGl+od1qKSWwIizWlmUSR4rT3FTr7tPHuc2ZK6IojJOEuOScE58wyjpyNInZ0SKDQIYBThWAjEOEvTKJAASklnA0EYZ56w05DY9quQ2Zvmum/cTxxQcqanq0T3sbur89HO1f++KTu09+Rbzw0unRaF7nRGVOfqfU4wxfE2SUKLAde1+rFoWKQrjOemUUsC6jIpKyEnElHfM5WX6gUV+fEyfPQLUnRkToripSBkRsnJ2pBw/NzB6Jo6riRAZajSXRG6RDHfDev/Z8wgQpqXSBpRC3Io4Ko7tFuloMbhTDizeuXbp5/cbqyvbedj4eCtL1WM7UonE3tUPqbmyv3ri5ubG93x8NjLNRklkNVQcbOcJ/EMq54CD996d7bd4/IwWw7M8IJbeZDE6sEieC8dHBlQW2YVgIbHLiYG71B504xOvpQEflJdfY/uFfiAvBA2alMWwchbI924mb9dWy+MKV61+8vPLy1ngjlXd42fG2oGydDZZp1HdZbNkRClvJUn/Inr2w8snnzz27uon75bjemp5Zkhz7gxeCJdXK9HRnYWFhZnq62WhMhU2EQ+NeurvX39rb2+92x8O+tqOHFubuaE9NJ3EoJmZvrcf9TCIUPOYhDum38MgHgGsImSwHBayYxdWXN7e24Xxr7bgqN7c2gjgWSf3synrXUJQ0Iy8JATIjsAKhBIDRPKqMuCNscsxz7iR5zmhydYPQ/bGZxbcfOVHBggf9wpXdbMw5DxxTXBxCMn5ozxgNgKM5BPyOCBQJjsEs+awsEEwhGEQZMH4SNaKKAtx32h+63EScoiCyDAIRHgGcJFhZNQr7/eH6/t7La+tY3ZrJdrEJD/vlqMjH+2m6n+cDU46VpDjkjVpSr9ZatXqzWZ9q1jqtRnSQEPYm4aQUv5oHQr4GLASrOAT3dEswT2A1thlrwXsSDHZPKDsy4yzFQk8fXySbe1canWUpjlYQvOBCkFRcBkygCifI4aGASQiLbcxZcKBE7uCNcR0rhGWBZwGXTIiA4bRil1j+9un6Dx+f/9HFqe9uhY/HZt7s2u0L16+d33z5pfLc2aVef3E8roxzVTqmKTcIiLEGUGv3djY7rap0GhvWZ1P9by9f/TcXz70wHqecJslYQdhab71eTyULiAIOx+0nvblgUjheI6pZunu685YTJ6qR1FRKnJmMnXS51R+YBmV77QljYBwXQoylT8lrcpKpSMY8iHMR7JPrRsEu96v54OL2+gs3Lj97/uxXXnz26eefKYNch2box91yMGZ5Fvg09FmFO86ExNWJL8rSWquEBNwb0/MaJX9ahUPe/2nN/k2cVzAWBQEnhitYQQwyhjwmOgMVuBWgFsBrBLGDhKqC0lmyJTSYOOciEJ6jlleToJHUS6Kzyzc//exz51bWKWktnrzvZ+5/6NvvOL0437BtVjZdo5M8duTYD566/4Nvfe89C3dnfXv2wvXnLl1b7o4yIhVXpjutTrs1NdWen589cuTIzEwnlCpPi/Fub2tl4/qVa1evL2/v7A3GqbWaM3aiQ8emp2earWoUc2JWG/IevkO4icfknhiRYwQ36jjsiYSQURD70jDPVVzd6vVTIlmtbW2tX7l0EQuMa43uOHMwcsLHoQwvohGsAFA4BBox8gE4WjAFyvBBjNxblk7cMxPL0puy8IqPTQHuSmITnt8qhxQA9HkNqAKOPIODUlKFQRCFgAyUULLWrIeRIoNw0GONoQy1tsNRmpEpsXLmq9UqGpuV5lR7ZnHhuKi1Wb0aVZJGPWw2KmHEA+mTiBeGssx29/obq2vXr1y9+PKll85ffP7sueXl5ZXlV9LKzUnhML9y5crlg3Tp0iX8XjpIFy9efPkN0rmDhJ5b6xtlaQjqF8fBREYkuEsk3X3n6alOo92sHSxHa2ONtdhvPORFHst3xpA1cEh44Q9AcpI88lLiYWF46UPPY85D54XW1f72ohk9GNP7O9XvOzb3HcdmzlRs2F8L6ioSJk7H09q0sjwZl3Hmg2IyVDaJlEt4Zl2m05068yX3+f/2zOf/m4/+0v/wkV/75MWzAyJixLSNiDFPtwR2Gk+T4B4bRlqUxjhrvbeEoyMVbqEm7j5xLFYS24qQShcwFLplYq9L6PCaVowTkSrSzON5qKJAxVDRzPodp/ed6zNKhcgV14E0UlghClUUMh37YUrjQuoyMCOW9V3KpcCWX1qT57kxRh6kCeGY7M8kJgb2Z5Kwb5Qo67RUHMphTKlgwko4b1BV9UrQqO4Oe+Myd4ystZUkcaXmDAK6FfgkQfyHeG36viozKmPSHe/iPNfpQEdMHpmeE9WA6ELXfORK9xleKU/fMX10/mRdMZGXxUBYJ60shjbt2yzzg7FprlEtSObe+cjekWOfut776o3RRuGHkV5sH1maXpxrtpsVKDB1u/vX1lY29nauDlcHpl9J4unGogyPjnRttzfu7a1k3j92vPahM3Pv4sNj/fV5rqth3B+7THoTeBZaJjLvRs4XjqDQkiK1P9iJG3Lg8j6XraNnAi/bZdEarPHdLNzeECrbqp2QfH7alXtVlZR5ZIuYOaU8UwQvCF+IL4Ok+0HkJ4rONceo2fBUNv6BTvM75+tNTBSxrUIPBrbO67osc14gujnExOn4SSLvJ6BJmtRf/ZvUiZQT0vJD4GTONbHSAwPLh565Sqy5JU+zsbq70Z4a5JVqI/LMGNYbZW2mjoTh++469Xgsj1Pc2vI+D9cYXS62xKh3lFUroh1KKly+M9zfGO93bZ6TL53XhRmMR/0DdNPRfjbBXj4CUosbcZM5k3tEtjj0uIJcybyV/JbAMUUGMudlwfJAQuGoP0h7pRZONoKqMLTUmL/n6J1M6yzvke0Rh7TAX0neMzKCLNYvpGM4XRCOP1x43IP7wNigNEGpa1KUZZkJtu+1iaSgwaf3AAAQAElEQVS0xq8uPxJH7zoyFe7u7L14cSHT764H3zPFv/9Y7YE4i3cu7423Fp144ubej9rxt3WvLxS7FxdkQwa1OACFo/19qV29Ob0n5EXBsELfvLc/9bYvrmE/ofFwLbfFiKQVtp/tOZZqg9X0EJYbwQqEBhSRlxx3YlxWwkAKxjlxyQpdtBNW9/ZUEt5RmWnL1t7+SAd85FxOjLgQTHLGyMObW8udEIJoYp7wxYwxKSVaUKhmJrZeMGgbpd6U1khHFQpiEgmxhqZm6ZsZr+RSlQnp2mjkuKyFSafamPE+zFKXqAbXIgSRhpQXcRAqwbUutMmh2OwNdhoQ86cL/qc7/W2cHVLEaJArgAKOoMittajC9lFGh8MCyt84pMd7zHAquNeCUEmYbJCK2q0dQ89eu3xjbyeo1aZnZxmnGyvLn3n+7Pmba/vDgkF7VM1LudHvPnf9ypc3L671tmAPxxeWfLP6XG/z2a31rqckjCSxdDTe297b2tra7u4N0tGoLO3EKrnz3nrHJre63BWuGEGf0lC6uXr1SL1Z8+TS1DlKms2qqoY8hP1LLwOmQpp4VJic8WCBRkfyzuiiTMcuz4Q3d4TJjKOZOBQmNzrXJiNrmHWpkrmUpeCecNvAleXwhYmmuNLMM+2yssl5lI2T0fBENX77qZO1ROJud219dW9vD5TGUSUKK4Jjt7o1j8HA14MfJBih9945B3lprY0xKKPb5KHR5Exm8oFOsYxE0WKlejyurqTl+UEBt2tn5otWIFtzM5XFTnV6kyirt9Nap09kfTIdt09UGkckN0RFUcCpYViGlR1Mh/KtqXzzraCYOOOIyBhp0Ew4SLnMam01IxKMGnVxdGkuHQ2tNqI1RcTf1CTdcd8Ix2NFSmIhZM3Rqen7T558132nT8zU+v2Nly5+9cb6pWqF7j0288ixmbtVc45ERduKM1O2PG71ydHoyNbWWndzzFwRqkES0exS38uRDfMytiUXhksStUrLg7iwnhs1LKmgkKKG41UZNjyPiAQUihx7I+KxkQgi+DtOjDM2USNPgt6wP735hMG/5iWP4WEjBxNxIuYQSBDMCqA/bwn0f8Mk/5nsyBikQewgefgva5FzziuVCqwaFogcAO1oxCMU3hQCgl6xQtJY+px7zFMnNcdiGPz5vZ3z3d0d74yKmFDamN5o/7nNvRv9Ypgj7gkVj5mM97x+ub99zm1uD7Zkb1wl2Vf8qcHu8/v7OUtCGcDQslG2s7Ozub211x+MMRBHyKQ0Y9p740AvZ57bHMcw3e2tM5MebySPLC7e3eokxuksLZ3zudWpgdM0lnGc1JkMPAuxYGYsGcasksSd0dnIFzk+dzW2etHmTltrXowEFbCzQMCPsozzErbJENVxbkk6piwLNSFcSksrrY2zUW3Uu7sevvv00UdnKiAuzYaDQbcocA1D1jJdeosdDA9uBRgn9wTAbJADaAGUUlJKvAGS4ZedcyiA28qUjGzm892sPyjHmO/OZvux6bltLb6wvfPkfnrBid/r0VMbw4vr2bNXxp9cXv5Sb/CZre7v3Bje3B7PV6YemV94eKqltR6Px2mRY0xMZLzDLIzfNv0viQx5LyTy1JS5dSOnN0cI8Z1lBD2sh/TIg3cFgpwxYQjXhrUezO6RA6hCkwEUbgEfOIqYU0TcObA6T+tEtaI4IRiUod2IUjfe7q3rcXdBmAdq0b02WshdpcwrZjynx/fr/Il0+NjW6nSi1tevf+KZL//SZz53tjf61EurX3xx8/yV0XCQ+3KiReO0/N0Xrj91cf3cWvf8SvHFc8tfeO7aer8sSXkeGoQH7g/zsMIz7qA2pBiXbBLpw4FyYrdY0h+rCaMdvndYcIz8wdjeWHFAGHJmnXQglwUT3h52/3OT8z83lL4BoTAwPEEOwIadc6gqpZIkQagFSzhsRM4PIiM8fVOAX8OLVrCce4TJKNdEMCXjbaOv9nurxhRJ1YeR1ridyIb5yHVmfL3jeFIW3paMB7GPkjySOxL+chztjeKxsWG0LfnyuNjrFeThbclamxVloS1qMgpEFFmcDxnX5Kx3xHExE3AvdEG73e1Rd6eJC9z5xjtPn7x3eioxery37ay2zhkhyiDIpcy4x3HbkMVFIKACoZSQ2FycE5ySQIaDolq6KvMR2UrEBbdwFsK70ARKK24F89Bq+GRWclYI6nvPQlULRaUcLUrzzruOPXpiIfR2a3+j29tx3kRRJITCGrTGFOEbMVkcJH6QIDLgsCdEBkeJHM/xEI0QJSQoHU4LDOT09Lg37AVEp+u1dy0d6+3ln3np5d/44pMffe75f/Slz/3Tp778819+5l88+dTvXrv+ydW1Xzt//jeffXF1b7A0NXP3wmxHmXGWjdK0KAoCExDJeu+8P5wIc/3J4QTT3hvy1lNhnZZs6PSVnfWBM4YoL8fk6b47TyxOd5inFLedrzipAwP0yIE/jIqgFrGAQYeIOaEYTgVzksndrf2XLgUjfWLp5Mm77ourrf7WXnZ9rbq1P53qMIMWQHRZXY9Om9FjdvR4up997smv/NzP/4t/8D/+o//XP/qXP/8bf+vv/7d/8//y3/3X/8M/2dvvG11ko+4L587/3f/nP/zp/+K/+ff+7n/5U//p//m/+8f/8h//q3/36ade6BbkuPJMCMbFGxOriGOlnNikG9wlTmfOee//sLW9mWfYwoEDJ/zKaw6zMDJao65Amic4ZeEJlgty0fjnC/zPF7lfTy1jvy8dCN45B8OGO4Zh53kOj8wYO2w/LHz9CH94C3/FcsghAvKT/TjkkougItV+YdeyYiQDEpHiSkmOwxKPYDkS/bwlsjCfyTuOuM7SVhjNJ41mWK0kDSej/b3h2tV1jEtQIxkopaQKwzCG+2VMIIjzoAzqzQwXTgSKiZBRUOSmi5u5vZ0Op8eOVt515ti907VFbuPAq4B4JH0SZJEcMp9y0oHE2rHwQxBnPJCOs9IhglpavPtepwIuhWTkdWnLAh6wklOiWWg4t94wX0iXKjdAgCYs83mNFafbydtPLz1y6kiNqN/bwWXFYDCAp8NEQojg1QTabwnvHACZAROOOmcxq9YYAb8YhHOOcUAwys45SE8pwZXUxvV6PfiylqC7Z+c+cOe9RxZm44ko1Ebodhtq1K5uLtbX+oPtMt3RqZPm5OLcQ6dOTMWcTDEajbIix/bmDshyGB0UcPwd1P/EGRfKOuysvjQOpHohM0bLuztnN3bGRDKJrCs79eT4wkxAjEb5wYSYHeCT8itO+aA8qX/tnynh8JmHvxciFnyxET96cu7hhabb1/214bDnq7UjszN3VHiDd43azjmOSy43oXOB48Wgkw9O2vFx3W8/9eJbM/+9s8ffffT0/YvHuLODfLi8t7GxfGO8u8bzPcF1L8/3RdQVsuuKz3zpqU994clzl66OcGcFPTnYxiCUr6XvtTqDyhJ5jwAZbc554yzYjvJtAfg1wcQ2yIEeTEVkGRUI4omgOZxz5kl40MHEQbdvZN4/O33eUAP+7JD4R1LiDxK64Rd5EATVatVam6ap1hpCQrub2DbD0zcL+FbOmCSGiFEghIWMOaNApiUNxrqQgZXRaFjm/azTbN1z/z0+RTA3cDaXkoT0ttRulIlRcaw+szizIGrVXpkPx2M9ym2mmZv4OZJKhSHcMfYSzgQzVOYFOcOZBYhZR8YLxqTAbsNFLUvd9vZ2v9eDT3xwIfr204vffWq+bkcy79kU1pQZax0XPAijMGGWBAlnqdCmJMIIOfmt4fDa1BS//76Xu/29cVZmZZHlBnocIRIn7GA02U8culsyjlnPTbUYVsf7R3zx7qNz337PmaMgmiiKKjPTC/Vam5GAS3XOSCW8N6Nxj94gZVmGnpCLc+5QLtZOfDIasX3CKTuHeQkeGaYFOMWxFsFD4VU5LPs7+/moiAP2roX2I0en762EZxjJomfG+/3Nm2v9tXZhj8bB/fPND9x99AcfOvnWFlMlbWxsD0ZDjMylxMhwEBArCm9A4x+nmUFwRNwzSBxrYUQ8ClLvPn9pedkSqZgEZ16fOroYSYEyeT7BZCpGxCe/aJn8vMHf2IZeSaaY9+W4J8vh6U5810x07NiJLLUXX15eXe5K3ljoHJltTGHv98IZ4V0l4FhxlibpuK6zMOvHly4+RPzbZxc/dP9Df/3bv+3v/+xf/ls//aPvfce9UyZX2zfT81/ZPPcMbW8OhuMhNtrd7fkjCzKE7luusDhog3aEaHQio1sTythhu8dyGY4LBtdp5USdDpv/pDnz0M/fH8QxOkRWFpY8dm4hBDtIHB1hOr/f989Hif/5IPONqQTz8RDGBvMGUIVHrtVqMG94ZGst3Bwa0QHd/hgwOIMRSUuxZaEl5rzhRJKKfVNmWgbVKG7kw7y7tQNTrDdrRxtxO3ShMFxqRlbqskXB8Ur77vnTPKleyvovj7sDo5UTgZCqXsGdgJNwOswxjnAa6gxwx3BahwkIRKpUGl9oADbGibOGZ8ko15u7q/3+dovMo9OV7zkx/+h081QkakUu01RpF2J8zXjpBQVKhKA4K10JfxFGA+dWevu/q7ONxfkvrm90S0ceFDBP+FW9yA8DmytnhRXexsZUy6JR6DsYvXtu9juOHnnP7Pxdgok072/s+kw26u3ZmYXp6bkwjPUkZcbmpR7TG6RQqiSMakmlWatjDztEGyeHMFRKHZoTXoXIAM55CUzYzmMWc8P63QHC8u54cE9C7zk2/yP3nfnLd9/9F+44/b1Hjr631nrr3NR3zx7/vqPHf/DE/Pcfab0rpDlD5cb+cL8Yj8eOEXTDM9LGYHAmBVow120B2CeYhP8j4/O0ADNr1Wal1Ti7M3xxdXvHOU0ukPKh++6tR1Eg1SuTev5KgQ4Kv199tfnV3wjXQodqhT66YHmfZ3vZ1uWkk1SnakGk0tGot7tXFmmciEY7Foo7DMl5wFVc+nrJEu1tNm41FTf9oL/16Gzzgw/c/Tc++M7/7Me/+2996AN/5/s/+Le/+wN/47vf/x99z3f8R//B3/h7f+0//M9+9mf/zl//qw/ce3puuhnHIg45iPZgnrfGm1fp+rpfzuhVL2kZwRfnRufujft/3QB/eAP3dIiv6ZabEoc4bHUQK8mJnXiQcWC8X9Pzz3gVQvszTuEfQR5jzHvoP85JkxxVuOAwlBPnoDUewaoxBAp4hMKbhYGp0cFXAkvwy3hdc0KwudCRkoLJxkwskCFpv725/tJLLz5w6tixmVYlYkSIVAtJNFur37N4tBZUdtP0fH97R5r63HSn0/Gc9YoRnIJlCIuZsRZECsZDLgFGTjGS3MEGSltor42HXsMaAi5iJ+QoG3f3N81wd5rbM7Xwu99yz2Mnjh2r1ztCJo7glO0gK3b7SsDRhZwJ673lnIIAxO+PsxesHk7ztbxkcTWu1KVQxthUF/uRHYQuhUcmy72OjauXtpnah9rtH3r0oe+/pTB0EAAAEABJREFU78jpmKK+Ht7cWL+8snpldX9/IGU0PTVbr9eJOet0EIpGswpG3RJY+DT899zc4uLi0tLSkVcTXsfJJgzDQ6cMVuB1iMwKUWBfNV6SlF6VWbk/6G0Pe/3NGw0yD0+3vu/k6R+9475/7y2P/OUHH/6pt73jL73loR+4+573Lczfr1h7NCqvbQ5Xt3RGuS6hCRJCI3KvhuGY4nYBbkIyHoBG68osZ0Qx8Wa71XfBlY2dG5tbeWmSILj7zjsrcciMIeKvm5q9rnzrYuwDKshkOuCiVavWKwGVg/XrF7YHm1NzjXseuLPTbuzvbaysXhulezyabDkTHjqnLCVOVihImGLW+ZYY6G6ed0/OtEjYcNCdk+V7Th//S+965D/83g/+5z/+ob/9wz/wV777ex4+fmJWhdiJa9VQckMux9UZOMegl94Uprg1lUSEpaAPecfIMJiFK50F3rD/n/gBPC9QWPDUwyMDDD7hgIYJB/7E43+LB3i9WnyLp35z04G5twQ5P4G2ZKEDpKSUjDvtt7a24IqkmvwTCB4oCmQBjxQFb25WIpfBeCjzZsDKMmZOKDISd7Z9Q7NKzvfypJupTmu7lbw8HO2N7LXr6VQ4/47FM2fyorl848Fm/S13niIZPrVy/uxgcF2HqyYZqbCwWTnqLTQbCREfp0FhE1JMQ63gObIhdcswTD03ppKwmZqcD6jlWGSCYOiylJMJqxmv7wztzc2d7d6GZqO3BfTTJ4/8F/ed/ulO8rbx/mxvK5JWdOp6tz8uR32RhXVZ864yymphPGLuTD8fImo8Wh26lAkOkoyqVtNKvUhUoZw2pRna8fpUsfFtLfob9y/+nQfn3xLlpUlvDPde2ltdK8fjCtuXxe76+rDbjaSYm5vrtKct43lpLZfWObAaIgiCgCA5beqV6qmjxzud6UqlVhR65ebypZfPX7t8aXt1pbu1Wa/XZ2Zm2lMdGajC4cM580ogtmJaBD7gJHLhRzFlVaWtL7aG1/u2tz1YHxYjZh+x9B7Hn5ipfS+jtyZ0SlOw73c3sqsbm5vFVhYPRmI3CivecQ09cQwawlExhhvD3iCB+DcHZgrputxlcPyGyW7ZIXp0arEz1/7I7sY/LfWHjRpouoOi77r3jqJcs37f8SFTOZOlY7ml3DHNpIuMiYwLrQsNSeOFYQDXzIZOC2exM6+PHqsc/al7nng0rJ8kam2vpb3LG+5KNtOfP9M+fuwEyekrO7KIChvxnJIeaw2ThX7QGjtR4WFmWzaaLdodf9fSuFIMEg7DqI1oytGMM7O5nc2z+9r6g49P/fs/+PDf+ol3/+c/9oO/9o//x7/2F35AjTNelglXiQgrIsAqDzl3yKXDMho9JwuLtPghbok5stbnhUZgc0scvv6N5w6u9gCvvXI4LCe+s77VqlRalZopcsbssByZ0HuaxMkH+WTT9CS9V8Brr/9ZK/y58chvxDhjjLVWqYkrRuyjlMJH/7Is4QRuiTca543agyAQQkDhMBr6INcwa4uTGSWBrMWBklTqfJSnsC1WrV/dWL68fnNnsDM133nwofsazcrK9eWXnntW6ijwYVVVY8fd7iDI8tlKrRUnzrvCaCQQj1mg06/AG+4cGU2mYNYwZyXBMzHuECkVmBKPvHYuM9kgH2ArSE1CdGqm/e577/7eRx5835mT9yXB9GB3qt1QHCMZ7ewgHfeKfMxozPm2MfvGFjJwIfYX4SWz3Flu5m0+V6RH8uxeJt49M/+999z7vY8++m13nqirOtbe7w339rr4SgZqsfcJbHjWrm9ubG5vge2Id9vNlrM2G43DIDDGjIcjBIzomSQJ1pVl2eb29t7e5H+NWK1Wl5aWjh071m63IbWiKPKDdCg7sALAK+D5LTHo9/f397e3tze2Nlc3t1a2tta2N/v9QS5pV6dro+7KYG8z7fdcMRasiOQtB7mNjZbAHtwRMc6YdQ6bCgYPhWxUYqfN8tr6V29cf2k/zetR59iJenOKoEKWyFiAGUfaHuaZN6nTE9gyc3oCb3KyXXz75F4mcZJUnOHpyHPZml+8p2vszv5ga2Wjt7pJw3E9ENOt2tx0nZPmXgsqFQIRHHfIMThLz7nnhdbNmSkRhpCLUJKUIMEQsk+4LTiXUHeuOLReKCHvOHbs+OLi/FSnUa3CFuDhvDVYEb1Bgs56j2nwPrPWQaTGGMj3DbrftmZoi3MO5GEVKIOG2zb0t3Yg/q2d7vbP5pw7FDmkDtcMv1CpVGD5aAcgmENg4tcKKH/jgGKi8+FQkDTK8J5pmjVimmkk09Uw9MbBdriwcZyH1YGw23l/J+0mjfjI8QXB3M7Wpi7KMg2cCStBtSFC2Ru2tT89M9UIFYiHD8rL0kGXYc2MEc5cnClGkqz0hqyFU+am8KZkugyZVbA0XA5YCiynghVdPdgcDfd2y3G/yv3pqnjPkcb3333s+45Pf+dsdYrn4XAryvo1V8TeVAM5MzU1Mz/Ho0h7JxWX5HwxDMwwNv0aG7d3bpwp+9/eqv/lu+762Ycf+b477jgVytDY3BS4w93b2e93e3lZEGOMc0e2dCbNs71eFxe1cSAW5+Y7rTaiEVNqb50g9IJxwtARn+pROoaYpmZmjh9fbLSaw/EILlU725mZPmRsURTGTA4ljDG0/CHwxpqixKR7g952b3+zv78x7G6Mej1n9nS6kQ+3i7TnzVCKVPGxEH/IULflkYX4HPY1OASeezvWhfVUUeF8sxpLvtUbPH1z5aPXLn91XPrOVLs1D6aGIgi4mkDIUKpASEBWYkAkEU8inkSiEqtqEtQqop6wOOZBmBt7bWP3q9fWr4xENnNq4f5HphdO1qmSDIzsjfiwx9I9yva5zxUV0hfC5dJofORjCBQdJ+KpMbPHTmC0yYRcEVQA2sbIcwZtfw0gJgiCmqKKIDzHm5MBGBnOjXxDfloLTjjwm/PJ//VzOBxCvXEZRd/kBLJhmM55FA6nYrAjD5IPa39ucvD5zw2ttyQUfHfOwQ4OC5B9HMdFURxqhj9IePHg16Mnym8KcBAARsP4EDZyCH40GlWIjs+2T0zVqzYV2aAaqCCpDC3xejKmcru3u9/fGQz3NtZWh6P+/Pz8SItUM8N8LFyi04VE3bE4qyJeGlPoEmNif8fguBGzNCFWMicZScYkdwINznp0K3Mc4BXzynvFRMiDwAe+ZMVIbw5217ZX19avdXtbwmanEvf+01MfeuSO//i9D/3Vx+754TsW39uunsqHwc0rgxee2Xjycy2dhnvbDQTR3Y2Z3bWTxd69bPxIrH/2A2/9qXc++BfvO/3+hc4DVbHIKcrTcrC3fG1lc2NnPE6h5EpObnvBzBwkeZfUa/C7N5eX1za2k0idOHJ0fnrGlTqSqlqpxFHE4POLV0LgerMBK71w6TpSmmXEGULdc+fOCRgxEcYEEw6l6f0fJq9KnIQqQGdjbelt5m3qzZgMzgKlwTCOCxkGSaBiYkGpv+mWCclimYFjgsEjm34Bv+diJo61K0dq9YiCjdx+Ym3zV69cvDLORFSzhdeZLbOySAscI3ReAGWeeW3AuteA6iHAH4+4mnsfhttknxwMfqvf+3Chu0GdhdOdcHaGNSol8TTn41E4HnIqmSsF3LEvBGnmLPMQHTdellLFx4/5OGJCCc4RqecYlsgzgjjAUoATk1woLqgkp8kaZyxY6y0OaVx6gY98tzYjiwCCiDFCQmAES4FuK/WG/dHttkAIAdeP2aWU7MAXQ4tuy8jf4kH4t3i+2z4dhA3WO+cgDBQChB2ciqJACzQQeG3G15dfa/wjC4fjQMYYHEA1z3PoGfTzeDN6y7GFYwhlRt04HybOCe1K6/JCW1MGkkeB8gyXEnasNYvDjNtuukNmMCX1qWZ8x5HpJKCsyCea5B0J7nHg9c4YY50rrEGQaSEfzkkJLzjKnsFb28OFMAYlVJwr8tJZvpdn2+loZW/7xub1lbUr495qk/KjEX8n939hvvXTdx//Tx+99x988Nv/lx/9of/1J/7iP/uZn/yRe+/4gZOLP/uWe//jtz/yn7zz0f/6A+/4Lz/w9v/q2554x2Ln8fn2mXZc5Xbc629urq6uryxvrOzvwsloyWQYxlB6XOfhS6MjD6pEFDAp4GdXV1d3tvYCxo8vHpnrTDcrNUEMjgY2CZoBrLTb7YI7tUZ9fmnx2LFj+LQ3v7gwtzCPR0VRmFcDZHQGwHZ6gxRIiafo45yDBzbOItYujK5yVfUisiI0PDQysio2KjLBGwxz25o9RsI26RmUpCTXh5fNc2Xo7k71zmqtbaUIGlth9FS/ezEdmUAK7MYqIA6AqQoMJME8Y1I7ZfxrQFWUFsh394u9vbIY8wov28l5mf/K3sr/fP3sl9b210pRnTp25Pg9s0unKvVWyIPEceYY94S9XDjNAQ8NI0Os4CLoTNNMx0QhcS4cnLEznDQiAnhsrIKgYx5c9d5zAkEkBEnBBeN4iHABHtwRQ/mWmLzFJz3L0qVpmue5c44ftNyy/+1qFAceGXMppQ4V4zC/XeN/y8aZ8O5bNtk3YyJ4h9eEgfuKIAiyrMDmDM0AMCME8xpQfbPA+ACmgFZhQGstvAYw2N3Fve2DM9VHl6ZOB9QYdWvDflvryAWtoHZq4dgDd91z/7HZ+x56S2t+YXM0SkKSMi/T7QYb3duKHmjXjiuJEXDuToscrg1TMMGhUiiT4LnH50Rfki9xH8K5V5LCkCZXDUx7tBP8delcSfDG5ASbfBVC5BIECAdxG7Czvbm5sry3uUJrV5b0+JQ3d5J/a6TeVY3eFkfvazUfaVTuZfzd09PfsbT4gdnpd3c6Dwh23BTFYCtL9/qj/fW99Rs7Gzd3t9e6g639caiiKMCtecKZtHbCBAJRofSC98ejEq6wWgXxN6/f2FxdDwU7duRoo1Z3pUlH2I807IQrCXs+f/FCbzhANS+KS1evvPDCC7iGBm/7/f5wOCxe3UoxFLiN9jeSl3EHLsR7CFcweAtG1nlja4rFTCrNaKztuOSpC62s8fiNxrld7R4hpSNhJxcXEEq/zOCPKCtPCHlPtTqb+oZP4unFQb3ajxVv1X0YWKmM4PDVVnIXCMAq7jmD9BlcoIKnFqg6rIx8Z3Gu0qrFAebRFJgsYivcnNXpP3/6mV+/cOXpveE1rrYazW6jmVVqjlecD3EpRY6QsI9bsgiSsX1qGXZOn6RKjO8aDDM57o3nJCEaT0SMEU08Mv4OQIQGvI8KI8aYIMEPQG+QJn3QhQiKDbgDd4z8DbrftmaYDzZ1ay2sFTR4P1GM2zb6t3Ag/i2c65syFbjPOT4Clxi92WzC1GHYE2NAnQhPAXRAfgh6k+m1t6BVAKq4GMFXqVDg8OabRG87uvhtZ07cXU1a6bg2GtRd3JK1qbjBNQ0d4V6hNjtXBhEf7tdd1ubZ/dOVbz997JFWa3J1OtqFe0qzDCNzGCHnliaaBK3ilcSHcSlV5iM8XnAAABAASURBVN0Y3plxLaSBw+XSiNAwWTCW0eTsq4XxIQ9h8LyKO8hIVhiC9bHt7/R3VnfX1rfIMcLFw8YOG2ZylPOd/WScVkGaM1VPdSeikkRqRlvd/eX1ZFza/f76+vqF5ZvXdnfGJOutuSOLd0Qyhocg3Bxbb62fbBucwTadYHDH1jkVhUkY6aLc24EX3+bOV5Ok02pVkwonhj2MiLCuO++8Ewzc3tuFmBqNxuzCPFi6vLqS5/lhKM05RwtMCzxBAW/dEmZyKLIwPME5nCHivcAzAT898UGTERgT4KUjuBPJSN1ykNvZKDiIwapBs2Y+NSXEatK8QeO3zEzfqRr1gisV51FY1sJkfoqixEchhQEFArkPJUAhN5G0sXJJcAiUdcC1pL3R/ni0n/V2xltrxeaa7+6LPOOZ/rIrf3d/95euX/6llau/M9p/KeLbtWZab1sfOQo9Bd4xCAtnNcudZtZEQePM6RF3RgUMLLLEjeNEIJvASn5QOHDKzBMSrlRKneNYM1kdEZ4r4pIYHt0SB+KD+594ZARGqAohtNa37HwbGzERdAxEYjqsBYXD/DZO8a0Zin9rpvnmzXJotzBgCACOEvKAO0aohRnR8vr8sIqWNwWM/BogZnh8zNJqtaY6nXI00Gl+opm8454775ubbToj+n3dy3Qv3V/f+cqXn/zwb/zuM88+j8CPRbHe3Qj1eDYS9y/MvP3Y0plqLR6N8/UtUFuWJUaGSgEg0nOGWaJaUyaxl6oknlmbGTjfSWjMVIjHFCjHJ+7bCO8lYwGrwKyNpIJTwSSszQchxYqC1f546PjOIL++srG6ur2yvH796vLayvrla8svvXzp5QtXXn756sXLN67d2Li6vHl1eev68+c2rq2MhykLo7DaIBENuvnatU0YldYWObgBIkEqaJ7YAFGYxCJQeATGNmo15vzqysrW1hYc5SI+08/PQygIl7DMIAjWNzYQDmMEbJ/TszPgJBoxJgZEN5QBlDE4JIscY94SEPFkJ7AI/hz8IGI4ry1C8lFuSmc5vH6lEiQJU4FhLMdnt1uOcvsaGeegAV4MvsoxMtZivbYoFaV3tJPTjakkZ/ko6+ZZIXmlUz9515mTd9519MzpI2fOHLvzjhN3nTl+5x2oztxxfPbMibk7TwIooNo5dbQFnD5y5+MPffcHv/Nnf+xH//ZP/nt/9yf+yt/+kZ/8mz/0l37i//Ffve2nfrzy8H0bnfrViF0PxCrz62CFV54keUE0sXHPyAKcnFI0P5uTd8QhBTBAeGJE7KDmiIgxjpqfFIhIhqEIAiGF4IIzzj3z1jsz6YinXw/OORq9p8MtFlUhBOSLxm8qMJFzDgqDwuFEjGFZh8U/T/mEfbeFXse44TyXPFOTXAuMzIXjEY7r5EyZ2yLH/S5yr0vBPE7XoWOSSSEDriImQ2LQIZWUKi5EoAW3B8okJGIHnwRBTcmK4gFjghjz2KUDphIR+oy5nDMVh7WGlbI/TrEzV1TIPZ+ABME+LPnSOeMnZZoQRl+Xw34QwSVhpLhQjMcqCInbNA+VkNYmxDpBstCYPnX81NzRYyYKX7p2/drW2ubujXSwsRTl33f/0b/2xFv+6qP3zcwjOhnf2N+6vN3fHZiN68ujiy8tjTd+6Gj9P7nvzP/0/g/8pdn5NlHKi5u7271+6rmYmp5rNaaKoR4PbVjp8Or08th+6cWt3/zshf/llz/+f/3n/+bv/q//+3/0//7//PR//T/82N/9B//tP/ul3/jC2Zd3ih6v29qUkWFWpEXR9yrPiyH8tO77WM4MynAQN7aCaOrOU65VG4amp/SaG9zU/ZuU3fDleZ0uM7Oq0x2fruvBFdNdbvDVuWS0tJg126TiGoVNyyqmqAS60ZF5WJZBaQKLW2vPYZfEHZeWR46J0rpSw+oMeXwjKkJuKsH2oPvy9Sur25tTc1P33n/f7Ows5Aa06zWyJlay2WhEQtXCoNOcTsKqiAKE27kus7KAQoZBoKT0BzYGMwNgbRgf0MwDqsKsKFygrbKZzQ23shLwWGpRhk3Fq2ws0rHKR0E+UFlWRZioyMsDuRNjnnHHuAE8QS1egfMasK4EOK4H0N9L+DXoqeYSKARGAHW3AM8sBXIoXW6KGSHnlMjz3oX+9f7WjilGb3t47pFT9cZ4MGWVFGFf8uiBRyoPP9R428PNJx6qv+3+6mMP1h9/vPX2dzXe/WjriUc7jz06+/DbFh95x9HH33/8nd997D0fjL/926oPHP+Rv/j2//avf////ac/+A/+6l/8hz/9oX/4E3/pf//gB37up7////tf/53Hfvpvfql29JG/9rNP/MzPND7wY5Xj7+kmi9sS7DDcj5TTcVST9Tl7/xkIqxbUJLkhFT0aZQmN7DBkDuwWzjIA/JESbAK7YD+HINIAY1oKrMEhQShgBHKUsTdjSwak5KNc39xY3+p104lWMOF4RcXoA6DzIfDiHw7P6I1AnL0G9HH4mOFdnmcIlXr9IWe801m0LlKiyVgtsDpwTnkhfcAJ7kNOZE8+V1ZLS+SUc4ElGA7chSc4B/rTTbeZAubpNRwuLM9zyABBXxhHUSWp1KpxJUGV8wPWOAcplmUOhwihWq2HohwrWwbkAuYV0wL2YfKi6Gf5KC/HBqEi00zBPAwXBeOeSsdKJrwMJRy8drp01knOGAMBrymBEAIOF/Oi8ZZABxAAb35ICcroFgRBmqYo40UcsRHWoTAcDvEJq9sb9rqjfm80HI5MqetKnlhoPXTniQ/dc8eH7j3zQ3ee+O7jC991YuEv3HvqRx6660ffcvcH7rvv4SNLC4pJ64t+b7zTT0eZKW2ep1mepllWOs+jqHDs+Zev/rtf/8i/+ZXf+M2Pf+KLTz97/vL11c2dbm+UpVaX/qnzL//ib33s//1P/uk/+fl/+9L166rVCDqtgTFcMq64I2e90SbTpiiLFFuQkJGxXpuJ44FwiKGfhOYJRxOgdADhD6qOwFAs/PVwE0a+vuEbKoOTkCzywWAEKYB7lUoFvEWj9x5DIMevsWStZYwhR7dDoHwIVNHzlmAEGSvBA4BzmBXTpStyMxyMrfacCcEk81AygUO7K2B9HgYoDfjPhCGhvdCTArQComdsskjG8JqAiCF35h3MlU/2cIey8I6RQ35LYr6ukZPnB41csKpkYTPmS41wWjpKh7AILcNUuVRRIaiQVHI+gUCBDPPYbybgk0LBPYAq8zQBSKRJgV5JbnJbx6lrzGY6zqXwSYXPz8zdc0Y98UDlkXv96eODTns7iLec3KFgHNUXjp7g9Y7AaqBqpQ08C0k0RIWcOYQH+wBT+gOUpdHaGuPAAICwG2M79hN5mYMEOYIoAX4zhjLoOszDMEyShEt5eL+E9m8qGOMgAwoDpeLCM9zF+IKRtgxUO8+cY5PcM09kHMfZkoSjQyEdEoYnEyU4rPzp5a8n6U9KBfckXgXKAEb0lhj8JRPa+sJ76xkKaV5ic4PkjHeHAnNQCG8F86IiRSJw/UVQXzbZwWBtIbqWjqwTEyYyQRPWwWihEsQ0ZyZUVI1UILlFk3c8UFARzierw6t0kCAw4KB4iwyd8SrGRAHdyrKE70BZKQVvMjMzA3eM1/r9/s7Ozt7eHpcJpilKNx6M+3v7Oh1XiRYq9MMztZ+8Y/En4ZfvPvkj95z8iQfu/PEHTv7Qqbm3L7TOxLyDIQb94fbO/t7eOM1JqGajBreVYydv1LaG6a/+zu/961/5yGeefPHy2u5GD7uBdEFFhHUZ1lVYDYOq6MyVYW15b/h7Tz37ix/5rd/+zOeXd/fDVhsjGAZLKuCdROAlzhuuVJKCqFJoNy60tRCOJBkyGVo8dxMGg59oneCgqtyEsxPmgs4D+IPcvb7poOWPzgTHW8N0vLW7gzyuVpqdNrZk5xwkAq8ETg4GQ/jr0WiktUbj148JQXx942GLLr01sDbhvfBOoGw0lYXzhgIRJEEsHPel484r4gFNzJUfJMGVlAGgVKhkRLBRR96Rs95CF41zOJVbOFQYrWFkOBlBCDONdJOWw9lvkTP3Bxs50QSFjkzhWorum67c05SNYmyywoSVXNhC+kLygokSGsy5ZdyR11BoxgrOcNpIJc4ctuS24A4yksQAcTDNofsAfxiR42rM2RaMSkXDiQbLsp3Qw3fW3vv26Q+8t/3e98aPvzO9476dhVObiyfTCOc9KTmUKY6DSAhB1rpcgw0TcMzBGTa7V3HAM45uh4XJjAxzEuzi9ZuZA9ushRyNp8FgMBwOYeAqDPCW9x6acED1NzETJDgJq411RklUjHepZ6nlznJvoQcMvsc6Zhy3RBbbM/eTvW2yGJoUOJH4GhnSn0ICGbdnVqgIBsIisVQsDAVUAe4lWIIYLbO+sFQSt1i4xzcY6L/z3jPmhWBgYgB3IXzFuki7MDfBuIzHplrQlItmWeV4s3ms0TjWah5p1OdqyUwctgPVlKIeikaoGkpWGFOFcaOxTwthPbwxRmbcTzAhzhlTFkUGkm4JUIJ2KWUYhpxzYwyULAiChYWFpaWl6ekpdNjc3FxZWYG2TbpFlSCsEFdZqns73b219f76Rrq53yz8jKNjiTzVqN3Rrh9J5AxRVRs/LinTZjQq0+EwS7v5OBXkGvXc6LCSiEr1xs7+R37v87/8sU+eu3CjEDUTJJTUZa2tkqZXEfajvDBZrvOcgqjWnlogFr3w4qWP/fbvnT9/LYqao7KEGha2ZJJUQLVKJLiPFZZTKUqXZ8YRcyQYSS4C5wVOagDsHG4AQAFVAKw6BMHUGTLyNMGk9Gb+EBFLKWGicLi9HvaWNI7jxcXFWq0GDqNxY2MD/MT21u12i6IAzwG8cmj8jDEUAJBwSxAJ77lzcMqcvOAMezD8bMjhn5hSJL02NsuoNKGniItSINh0paBSuIL5ksMVMuQQK5aF6Q6BKuRurSXmAQzNvAeE94B0Hp3/KMCmGBEjL4DewPW6Q67NnVPR2+dad+KCZjII52QZCs4Lx7iTwghpmHSwDlYSCPO58HDKk1xMnPJkdvKKMUEkvDsUCeM+cHD8TARxaXynMYW9w5AdurLrbNpsiJN3BPc/XN77lvOdmQ+X5pfG4167OVRqN802e/31QXe13029C6KwsLp0RnuLUNkyDzhGgJABF4oYFIR7msCBL4xj8wIRAPYvbQ2qxJkKg9Eo3e929/s9xBmlNXhkyQsBqum2JOYx/a0wYQxZrb0xUjGcFqzLGA7QfLIKD15D/Qm0Q7IGDMZ6hCOsxx+Q5dnkB5Kb/Pyp/t1OGsAsrBBLRXSL1aKKpTkDt0tMqSBJWBBo7w2RChCmgUOeGONIgjgjRpaTjYZlNTNtp+ZV7Wht+nhr4Vhn/mhr4c6jC2eOzN+xuHBqcf7kwuzx+bkTi7PHF+YWF44hm2tOI4yUhWVpQWkGYMMGPFSLeSEZF4QyWkDSLTGhQkwSnno/0SH4junpaQTIeIRdH74DnqWvrMGsAAAQAElEQVQsYcU8CII8Tw300DNDvCzNeDgad/fT/d0rN26srG+t73Y3evvrve52f7iys3t9ZeX68tXVrbV+NrSBcLFKBRsJyiO1ud8TtcZOmv/a737yw5/6bOpl89hpFlStcbAxXGVoT6Wz2PGtYCyQtjfcW9se7Y+qUb2WNDc3ur/3qSd/+Zd/S5MMag3429IUWTbm3MGPKCEDFZS5BtmCwUVzxphkihz2STB8otnQRQDCYkQQHPcTNUUOPgCwyUOg/ObAYASegXdCpFm2vbMzGo/jJJybm+t0OiADGxsA1wzTRRU8R34IlA+BKii5JQ5jNAx/SBUKaIGvz0djXWQIjCpKVYMg4SwSLhHOx95FzgSuEDZjeuTyoc36JT6aYirMI6SEVCOlQhSEUI5gvhO8Mj4RP8Bh9Y/IPacJJHk5TPPdQW+c9qaJHpruPD7VWZRKjbNQ28i4WPNAi6CUgRXKMmXgOsA4hnBOM38AbA4TKOgkkWITMshb7+kgeZ4SoTey3J1sL83IJCTRrIZkrBSBF7Uymd1tzX5VRb+ZjX8hHfxff+Hf/sqXvnyzC62rxvUO79QKwdPSWs8PYRwDNIIn6wvjwAeLyN3Z0hoAeugnWoM+Dg9BB4A+xLlUgZBKSCkCBbVjUEHntLMWYzB2QO1tyLh/RT+/psAOyIKeW2NCkCGEM5PbMIIgoOmTHD9OeCecE2AmxoGIGcHpGI7tkRxNcBtI/JMNwf9kr/+Bt8F1OGJYNZwycDi0ZFDAMK5UeRjt9PsvX7l67cZybzyGfyAukWOfh7w4p0BwJalVa81MzS4tHTl2x+mFM4utE51kqR4sJkMZD2Tcl0FfqlEYpdUkb9R0ux60W7WZ6drsTFitRklcr9cbzWqcBIwxEAdrQ84Y1INP3K14w70aT2HV1mKX1SjAEU9NTbXb7TRNEc1dv359d3dXStlsNqMomgjelY45JgWX0HthnS+KMhunq4PR5Z29lzc2L2xuXdrcvrSxtby1t9Mb7w3S/eE4NU4mSaXRlBFOAj4r8s7SqWsbu7/9+S89fe5i5ljSnlZhrSwdCVBBnHkYqMCeH8uwpsJ6MDPdChU3RY6JK/UpzcNz11Y+9ukv7/SyuNKMqjXHKM1GhB9HkYgVI5NnZGzAsPiJ2cFPcOcPFdozeg2HLeAaAKahivy1pyi/KYzHYwTI4FgQBM45ON+9vb39/X4cx+Bqq9VKEnyuDSAgPAVLwXngsIqCMQbtwB8y6WFn5AC6QcoQIvOaO1uLw6W5mdNHF5ZmmzP1ylyzNjPVmO7UO62k1Ujq1biahEkYxKGw1mMq5IfwngFE3HAGgwY8O5ABvcopzHRrvN6iofsSgwCa9MCk3bSvTXEsrD4+vfhQrTlbZKE1gbHKcmnhPASDQDxzxNAi/MTpvH4STnAiFBJXxKHBEA3zlshxUIU6M7kte/vdZhBHcKXWQNKtOKgwjkEykjpppq2ZXmd2uHTUzi9kUXJzffuLX/ryp7/ymXOXL46zNIbtiVDISAIo8ECKEFAywghEjHMhhJRC8oMxiUhJhargAvlhWRud5ZkMAwh3bm6u0W6FUYTX0Flbg/ybCuYd814XJcLyQESShWSlpIh5wRy+KEjupHAckG4SeTBPjiaO2DIyfAK4ZoD+tBO/jQRAUTCcgDNxk230cGRBkpHALt7tD144d/6zX/zSxStXrfFcSi6hTcQYU5JXk6jZqk9PteunjoRH5ouZ2lZMlxg9p/3nR9knu8PfuL7y61dXfvnyzV++vPwr11Y/fHPrt9a7v701eHqvdyHXy6XdcZQHvLLY6Rybry62641aUomlFN7Dri3yCU2QA906oRMo4ZwrpaBSiI4RcCGC297e3t/fh19GB3mQ8D58TaBICc8O4k4nAsjaOirgmCXlJh8V48KW2hRFOnZ5HnqsNy4LKjOnKGwl9VZcjXAyHMEjn3ju8vXPfuW5saf63MIoy3d2trlUihyz2mp8rx5pk2o3KvQo1/3Cj1VMLBFDKkfCi860ml8oms2vPPtSpm17am5mdr5aqTcaWH+9WWsLaF5ZwPGEkoEX3Bp4ZOENVgE4hmleAaoA98iITbJX/tAAvFL5hn9Ka5gUjhECdOMdVxKFtc2NnZ0dMHlqagpX8/V6HeMZY9Di/S0mgUQgsVvCObgkHwQqSeJ6o9ZqN9ttyK05PdWqwNvGaqpdnZmqt+oJMD9VP9qoHm3UjzUbJ1rNU5326anpO6Znz8zMNZvNWq2GbYOIsBNorZE7jM6k4RJbriXpSHqSlk0K6PZHAUbAyYOFjLywAjdl5c54tLPfjwzd12m/dWb2nkoEbfTMGeaxeESpGeeT//9GQKHlUCblufScM5JEgSfl4aMdBp3s0ASmOg+PDDBHyjluh6zcL4ZBHHhdkoNfwkdjqE02Hg51VgQiiVRd8ESKyol7Hrz/wQffcueDp2aO1IIo6w4uPXfus7/xqZXV7bX13a2d/n4/G2U211Ra0o7c61briSyhHU91VuZ7vf3Nna3+aIB2YDgerW2sI3AhzpqtFvbdarUaxbFQ8pbCfd3Ab6J4wNaJfn5NwXkDnkB8TjspleCRt4GgCnNKuMmed5BLCYk6jhzyAcDTUpAGDpwyOPsmSPnmdIX23M6BmX+FWTBslDE0NLwo9Hicbe3sXb567cq166jOLS4xIfAUgNXBHqrVZKrdmpubLUK5L+lyOvzCxvJHL7z0Cy984V8//8V//fznf+3clV89e/GXX7z4S8+f+8Xnzv/SSxd/9dylX3358seeffazly6+sL5yaX9rD+c3GYadRjhVg6VBITAypoCNwewBFFC9JSBL7z36wz5xrG616ui/trY2Go3gL9AYxzFaUC0OLj2dybXOS/hcWC95kqGM4jBOYsWhCMibSdiIw0Sw2LsqZ6Go4I43HxZUuAoP26pSYyou/crO/k5vNMzL3HmMqHEdzHm9Ug0FDg1ech9IpgImI+gYUUDDss8TIao4VpdDX44DNjZme2Pzyae/utcd1htVHC9m5hdmp+Fr2s1aILwjfPNyFuENysw54aGKnoigf/hBjACggCoaAcgO+evx2qPXN/7hZexnAFgKjoG34F4QBMPhEBfxWZahWq/XD0PjPM/NgVMWryYw/BBoeKNZpORRFNRqlc5Ua25uZmFhdnGxszTfmsL3wwibjvW2nMDkihsR8KpzDeZbXEwF4VxSWaw1j7RaR9tTS0tLs7Oz0BaQJKXEjJgauWVgA5/kBwVHsBTuGfI3oujr2v2ks8UGTWWvSPd7Q1fQXEx3T0/dCe2C/2dkOBWM5ZxlkmeKxtIrL6RnExCTxDhjnFDw3BN8EMqH0zD/yi+0Zkg5bpytokanEVcigo9W3gWOS55UomYcLVTZdNgMM+b28729Pte02JQPnDjxjvsffvsDD9977NRCpfnV51587oWzL527cPHytes3V1fXtze2uls7g7K02njnaRJwlHbQH+3u7G9ubD/33HNf/epXX3jhhZs3b47SkSNXliW+1t5YvjkYDMBDSF9FIUSMAqqH5H7zcg8avffGQrsFJ+ED8opRwD1nHjEyFw7XKAz5IUCJYwcmwCZSgGu2B1W0/+mCv9npJ9bM6OtzwxGJlZksh4EeKZtKW3CPEGAn7tFcvDIY/h+/8vGPf/7FYVBbD+Vz6baOYzsq7wrbD0UzdzYXpqaP7JDqUvx8Vv7Gyso/Pnv+f33pys9f3P3UTfrKTvL8YPpFr88quliNrreaK63OStRc9dX1Inl2PPWLVwb/6PzqP7xy/R+8+Ny/vnL2ynBYYY2ZpHp8ev7UwtGZ1pwUsXbCiZDCiGvt8xwg+CmjHQJXoyei03622rzj2IkTiwvQvps3V5fXVsdFbgQrmc+9LaBzzKN6CMcizsKQVOJZ6Dx32iA28booTcBVwmKRkxk762QZxEMVGsqEwHRZ1u1y42bbM63mFI6YckzXLi1v72dTzaN8JJJCHalN9bd2WCrzQpQmMqYaFfXKuBqkCRVx4qfVOKnqRsDbVIYiD+q2OWVm1rbSl1+4XvMUGtmqN+IomG9XI4+l9I4fbd13emGpEVdxEC/TLB8WOg0oFS53zuG44lkgRBhwFkE7mQGrJBoCIaWEbkNt4Zn8QXpNW1DDuwBcwyHw6FDFodkANKQ0iLE8rpJkoPKyKHQZxtEgTy9dvYJIuZVUZludmXZnqt0JgqDueQLfZ/QoG2mnoyQMpdCjUaFMLnWmyjzQucytKMKYWg0115g+Nj131/zcmanqQqw7eqPWvRzvvETnn6NnnmRf/Jz9xCeK3/yI//gn/O9+cvybv5l++JPjj3w6/Z3P5Z95yjx7nm4uU39AOp+T7FgjOrXQOnG0Mz/TaMZxYmQwxq1uP+JlNeSBFETO2NxTIaRxrAQ8Ge9h/AhzGXOCWSklWKbACodNtRjbciyoCKUd4DtAQbMk5ioyiDM49mN1+8GTM+9vREc0nOMWNXPdsV2/P8q7FUG5sI68tD4qfVx6YT1uk8eS9ZxnIqrHDTxlYZAyTQiQrebCNNLpmGpd3W/YXmCVpiS2lmtBxnGDH9ctTGVGlvVsXBs1/TCi0mmP81qd+0YsOkvt09/24Hd+4B1vffTepfkm2dHG6uWL57/60vNffuHZL37sY7/9W7/1sY985GMf/vBHP/rR3/q93/vMs88+d+nSZehQpdU5fsfdC8dOsaC6NyiBzEjJop3N7pVL17vbPZwFTyweOTI916nUIyYCz2Iu6whbhKJC+7zEMgOLHYTwSBIDuIceTSAckfPkGHnuuLJclZ6njrHSunFO4yJ2VOFcohPTpFzJeM5sNBXhS+qN/pZuczMdbXBdNtU4zvdpu2vXR36v8Nqw2FJLGosrM5CLIThpZlKVj4JsZDSzhnknyEsi7iFh56y10OdbYkLrbf37gx75NgzNXh1jMjL3tDB7/POfe+oXf+U3bm5tU1TZ2Bk888zZL33hufHm9ky9HgrfaMe1ds0zNiL58Wde/Je/+5mPf+XFi+v7qZYiqKgwIams9Jw3OK9zqjFf8TaxNixNWBi1U/qdkm8U/sbQnN8ef/Ha9sdevP5r565cHZV9weJ6MjffmW3X67FKpExEJLkIgmCydUvlYVX4akKYQd1xxx3Ndgvx2vbuPm48EcdBN2Bnry7na38dm2jL1+dMKsdhR7hmto4AgglZbwtJhXQ5N6nJsnJsScNtLi7N5bpATBEGQZqPrWC8EjGcPbl3qhbXZsLaFFOxhQYHsQsjknIcx/1AjCSVoaRQGElp6EdV3lPsc8tXf/ns8m/cvPaby9c/0d/+Qjo8ryiPGnlSt+1aMNvqHJ1ZPDG7tNSen62RD8grLJ248iIoSPZLvzku3EHSWhtjrLVgkeAcoK9LjL0m66979sYNuFngnONsu7a2YYyZnZ+fmZtl+LiUg+UZ3kvimDGGaBqySJIk9krgBmSY23EeOTaVVJYaraVW587FzmIl8jEJ7AAAEABJREFUjIcDe+1G+pXnep/+0u5vf3b7o59d/eTvrnz6kyuf/czGF7+4+eSXt5768tbTT+489eTqc8+vPfvs6tNPrzz51I3PfeHaJz5982MfX/7wbw/OnyuuX4sG3bkoOjM3e8exo0tL852ZphSJJ1FqbxyskjMOZ+zKsmSemOeg8w8AW7UxeIoVQWcqlQoibpQRMzLGpqamjhw70Wp30izb7ffA21ar/p0P3/3YsYUpq/XmFhuNWo1mtdXOsCcRd8Q90SFQEnAPHpekJDgJNunx6tScGFnGUcXWx5iPQ3yZZIy4886hq+CCTfaTUEgVShdyq3xqtePEA0aBJOIWqkmTv3q1Ojczc/eddz7++OPvPUjvfve7n3jiiQcO0v0H6aD4AIr33XffO9/2xOMPP3zq2JFGNcGKhuNxYQ0PlAgVU8I4OxgN93HdNxpFQYCRcYkhpRyNRuAJOBOGIVgES0RPVA9Z58BpxogIOsiYUFwJIVD1Rltj8CAQwgcVHtZ4WLEsKA2zjimZJJV6QEFNJlNJbbaaLCXBqUbwwEzlrUdqj8zOv+3osXffedcT9971wOmTR+c7jYYKQ2sndiqZYbzgohTCKs4jFiRMMOLMw7rBFiLGORdKyIC+VYnfromgOhzroIm+MmgTEfcYnL/49Muf/uSXv/rChZ4mVm1S2NjYHH3u08986pOfZYGcOrngWsnLo62PXXr5c1fWPn525ULJb9poz1fHNoHPLS0ZTjbiXNYYq3NeYT5xLpp4ZCtzI4pa3dQaZdIaqsa6ic6N2Oc30t++tvfRl1eeXB9sEwVh0OkkU7jRYoxKJzgJ8uStc0YyiqKg0apPTbfbnRrE3xv0cXG81+vmxcQ3wR/RGyQHmd0KnjNLk7gGZDvJmWJcMlgLBZxCbpgZFePBqGv0uFENjyx0glqysb1F1qZFbkM2cnm/TClSY5KZY0VW4KCY7Xf1oGtHQxr0PdfapGU5EmYsyjHlfWOGJTxqJXlqffXnz5/9lbXVf3X95r+4ePkXtzZ+fmfnY1srn9nfPpvn+2EcNKbaM7jPaHVaSaveqsbVgAk+8boMBuzjhNWqXEkScAoTq3j98l9fBkuwJOR/DMQRPh9JfPfb3N7qDQZBpFqddq05sRJjDOJLqH8UhlAhzCgCJawPSTXCeKbSONKeOjk9u9Rutys12tmgG1fTF5/tfvnL4y88ZZ98TjxzNv7qy7XV5cbmRmdvd7rfnR0P5tLxXJrOjcat0ag1GLR6g9rOdrK6Fl69IV++xM+eG375S70vf7n/1WfN1Yts1KuFNDdVW5if6tSmE1XzluWlLbRzxJiQnE9UerLqA1VH4UANnGPOWwjcS06Me+eMwflQkArl3Bzc0Uyt0dTO7+z1t7Z38U0Cw7wlobfOdx7uNI+SqxU5vjQYoj3MhPcZt5Mcw8OaHMaTcLAe+yeHu0ArI2gwPzAyhgiaBJWapGDVSiglWSKYmpHSMzgwQiQdcYqTiFcUhS7zTgvmBZGQiBW8c4SJjR0OR1mWO+ehrRilGseNarVRq584fvT4sSMnjgPHThwHjh47Mr8wN1UJpAIpRP1Rur61uba9uTvojXVRcrKSG/LjLINH7kF1syIkMTU705mZhqAhUxiIY8SVVFEohABXYTV0kNDuvbfeHUYDaGP4c144JxkFnIkwkWFFyMh5bixxFlTi6lSjszSzND+7MN2ea1bqsZKxpEbIpyoqcbaqVCupor3dbDY69Van3p5p1GY6jXqrGVabXtWMTJxUIuAqFoiKOE0MFkwGKX7CZsYmVICQbwH47ZtjQjQDaydL4NxPRoZdPf/0S83a1Fvf9s75hSO58VG12WjM9vb1r3/p2U+cu3ShKF+0+lcvXf25r774G1fXl6tzujGv69M2njKqVlCYO14yZhEnTIYnBgYxSM24yeFaW2F5IlQ1VNWExxUX19KwvqsqNyj86NX1j12+9sUbq9ezHotVa7oF9QrYRE9NUWbj1DtXrVbxfQlA4La900NwjHA1KwvrJkk7Wxj9RvwBEbeE8c4wbzm5gLGA84Am9kXGlQVpxPpoY1DmMFRxHCdhEE43hkXOuYAWqFpMOu2Pu/VKQFHuix3KNls0vlvp+335gCnuYm4m73bGOwujjdP9zXv3N+7c31gab87ondOdxSSobhl/ncJzGXtmr/zyTvabF6790gvLv/rS8kfOr376+uYzvd6yQbReCxuzx44dW1qcm23X6oqkHrFiJKgIAyak5GJiJEJMcsk4vI2H7hMd6OdEuq/xhLEDqbxW/wYKiHwZYzijIN/r7q9tbI6LvN5uLSwt1psNTKHzAhTUajWYa1piSyrReWFu7uTRxeOz09VA0rBnN1bGn/303ud/b/+pJ9OzL/qVG1F/v1WWde+qha2UruZYVcqKDBMVxTyMRNgg3WSmSbghKFvluDUe1Hq7lf1ddfWqPnd278tfvPl7n17//GeHL7/EBnvVwB5vzSw0Os2kGojJhyk4ESFEGIbcT5wln6z0ICPnwSDmJOcRQr4gsNbC5xpjqo36ETizpQUp5fbO3s21zZ3uIM3y4XC4u73f0u7BWvydp4+9e3F2XutiY6Mcj6NqgoEdIzh85ACqmEZ4glNWjCHaRdnTRArYJMgzQ4zgBDWFjKqRIkeWnOHcMOWJe4O6Dx1VIhXBSwkDX+9gnQRxQnZMCiWF4J6Dds45yC5KXWqjjTXWQRyMEYDuyDlnDLShQqQzowtbZBoCLazxeBRIFgWZKWECXnDizBgzGgz3d3Y3NzastbisP3r06Pz8vFIqyzLsykVRiECpKISIpVKOITKxWLsQ8MAOrzttmLMBB50eiyFburRPZiy5rYSi3UhmZ9qzc52pqdbUUq02WzeNZENEl416ccyeGbmnBu5Le/tf2us92R0+Ny4u5mZfJqI5A9nOLywuHVs8vjB/ojO1mCRNzpQpfD4ghrDZIifmAOccKAclB4v+VmQQ9+2ZhkEmE2A0CJzDFzOwlhjOON/1gW/70R/4vnc/+nAzCka9XlGUca2xzMP/5bc+9f/6td/9/z159sVc9KaWrhqed6b9OHWZMQ6bdUhRIuIYo4Ip5DJGKadUeNyq4U527EXq1djm+y7vs3xI6QihAuYsOUe/7bj6Uj/7xNUbn7uxcm1csKjZnpubnZ2NwwCaDVdZq1RmZ6Y7nTaUrDvorayt7u3twQUzxvjBCrASjIb8TQK6ySYayZjxEKU2ReaKDKpaJTlVby7MH52eX1KVetfRzbS40ktFtVlptB15XLNRTTCPK61BLHekWTkWdL//eOM/uO/oz56c/yuz7Z+dm/nr95/6j95y+j95+Mzff+D0/+3eO/7+vWf+T/fd+dMPnH5/bfbtM8fnatMiaJFoc94mX9/cKW6WjZf74RdvjD/8wsqvPHP1d85ufHWzuFEEZcCTZm3h6PzJI4g647rUIu+Z0ba2BrDeYdUSnCDGPPGJbU68ABoBsOgwPyyg/I3DlNqWWkoZJXFeFivrazgiwIabcMoLCzOdKWZdPhoTjqOMFboUEa+1azOz7XY1onSQLl/deuG5G09+wZ57mS5flmsratgTLvfC5pEtIuiOT4mPuRgxNRRqyMTI85EVThg3MTbNuFFcS54HTCvKW0XWGI+i7e3y0uX95766/dWney8+py+8XLV6MVYnEMNOt9v1JBDwcxpJOM6gkR4qMlm0Z694ZAE+WWtKxIgUV+Jmu9mZ7rSn2mWe9Xq9ja2d3f1+Ds56gr/e3dlS+XBOscfnZz5w8sTDjVonH1ay0WwSCm8AImcZWQ5w8hKQzoZssp2j7h2Dz4BY4I4xPRH5Ig+cSTgzeW4dVgrPDI/CtbMEbjtfZ6xuDA3HdpK8cWS1ZkSKS8UUI4bgAIgDhPVKcXEAHghQ4LyxAHMOIOtsaXShhZKlNf3REBcRZVla8o7IuIk/Nd5BmQnvcg5FGoxHu3t7q2tr/cEAm321Vqs3GlEca2O6vZ4xBoqFdvS31mIEaFwQhoEMOTE6WB5GChkTVrs8lWaQiGKqHiwstJdOIDKe5dW4a/Xzw/6nV9f+3ctX/uWLF//386v/7OLOP7nQ+8fn9/7Z8so/uXr9n7x89Z+9dPVfv3Tzwxc2PrO8/5WdcpuKlHxQiaYWppYWZ+ema80Y9ld6pw9gCaw7mJ0RQeL0rUr8Nk4E0yWCpkJlMSpCCeKeP/ToXUfmmyen69/z2MPf//bHp0M53lodm1ROT9+4eP3fffKpj33+7M2dMogaIbeN0Hzw7jseW5ieCnhps9TmJTnBOW68mC8AYQvpSkG5YIUUBclcuCJwZajzUJeB1RPJCWaZUwvT+1H4bDf9+LWNT93YPJdmhWTN2WqzVm83W9PtDlCpVIwxOzs7N27cgC+2BN0gYgwF7z0TPAgCeoPEPVZ3C0i8x6Rg0EWjdWnKXFobeXdsau7E/NGlIyeTTmsg+Eu5/Z2bq798/uLHvvq87MwxGbs0L4oMIX/N52Jnbap79Xi++ajKvr3Jv3+m+r3t+P2JfKv0C/2VM673sMze6rN3l9k7tL4zGze7u/fnxQNJXDVWjwquVeQqVV6LfFSyZi4aA9lccdEL++Unrm3/8gvX/tVTl357df25wRgmkjRbJ4+fvOPYkaV2uwM7cRaWBleotXbOMcYQ/WE5YAjwGjPQDrxW/cYLiI/A86Io8AqTIje6O+hv7e6M8qxSry4sLNSrtfIgkLTeJZXKiSOLS1NtfD3QWxv9Cy8PXng+fen58ty5oNtL0qxClCghAqEDGkrfE5YlEcdH4yQqk7hI4jxO0jjOo9gp4YIJKBQ+EixRvCJkRQpPCecdFcx6X+t23aXL3aeeWv29T9G1l2h3pSnMsU7lyEyzVU2YN+l4yCa+mJPnoJ/IYc92zAPknC4KLC1JEqwCEIHC0qBaO/t7xjkRJjyI8QLYa0y5vL7W291pOXrbbP37773r/UePHKOSr10PXSF9wZimybDMkbIUAty5gDPFGSOCIDxxS9x5YoyRp6zfZ1lWYYQ7LQ9XQowmTpEc6Ju4eF8tbX13SFfWit7IjfPJ8Ia8JYH/iEhIqKrRYDkcI0nBOCPvPFrgDVE9hJIcBc483hyW+f6gv7mzvbG7PRwOnTYcw3hSQgpizlgk4ozhnUB6ybvdLgwNKMsSR9IjR45MT0/DvkpcwoEd1iBhek/EDhL0RGF34Jx77D8W/hFrDyU7sjR79OjCzNH5pNVMlbxa6i+sbnzkpfP/4ivP/Itnn/u558//2ws3f+3m9u9sjT+9m39uT39hoD/XLT+xO/6djf5Hb+7++svLv/jVl//1l7/6C5/96m++ePEL2/vXHI3qSbK4MHvs6PHjx2uhTISIQLj3Cjz3LGZBRb6hH6DbncDG2zMkm+go2Hc4GoPDIpoMPtZdZgZh2j1VVT/2vnf+5A9859KZowWlVA6p2XB9s3V+Y/nJ8/rS1be25LfNi5+6q/neI9NzkUFuxk0AABAASURBVLd2NDaj0mvmXeCY9EpZKR3AlcXmy8hNwGWkZBzKasgi2GIgQyFDx2Xqy3EU7ET1F1L+u9e2P33xxpX9EdxAu1GfnmpPdVpSsF5vf2Nzba+3B1cI5RACusQwKlSCODLmPDTkcEVfm2OBt4bzk1HwNhHzNhSiVa8tzc4sHJmvTzfzgF/Oyk9ubP3KpQv/7saNX9nauNwbq/Zsb5iT89wZXwziYnSmHr03iL5/euY7m607i6y9v9PMholObb+7vXPV6L1YFU2hO2Sbzup0vLq5PpX128zocoxtDHZT5oUuyjAMnc4cWRcr06gNGrVrgn252/3tm8v/5vzNXzh/4+PXty6nbky82piZXzixtHiqUqviLRgCzMNay7wXjE84Q5Pk/R9gyMEqJ+3f+B9ekRI7LBVF4aDxQeAYdUeDje2tfn8guZjGGRRbQxRVq9WZ+bljjWbVe7e23n3xbP/Z59nFq531naXdvvPac+gEvLEUcCtOCCuVD6QpmEm9za3LtcuNz6wtjMkL7TPtstKNyvIQQ63Htsw5GWLKs7rn04Z1BuNodZVdvLz9lc+Oz33Fr10J9GiqIqfb1Ua9WolCaDWDUz5YMNwd3COKnjlvDY5f053W9EynUokLU+x1d9c2VtPRQGtNXDIVehzGiaO/YOzq9u7Gzm66v1+x9Ph09fvuO/OuxZkjLg1cprwW3hA5R9wyYRicciy8U4wkXKUn/6oULOOCEEHTYHtHD/sJ8YhzRRzksJIYkVfCB0IxqkAZ1vb42evd1U07QECNToIZ0saCHuIEuQghOJ/U8McYCcGUEoRBMN8BDsvOOXjP7ng4yNPCGeIcClOJk3pcaSRVYSEW4gyTkyVvmLeS+0g5RllZ9EdD7FKF0XG1AuEuHTuKDYxJYZHgeTkXQhjv0iJHA6ZDlTxYW2KRzVr1yPxcZ+lE1JzuM4UT8Cevb/36uRu/emntV69tP2uiC7y+UZ0eNud0va2gPbWwWZf1ZDZOZkQ8o5OptNreTZJlKS678uNXB79xcfsXzq/+4sWbH9/svpy5vIKvK3NL83OzU51aEksG6i3Cfu5J8Qkf6FuS+O2ehWMHPRhzMjLKveF2p12pMl1sr5+ZnfqpH/3g937vtzWmq9TdvHturuMEbXTHL19LNje+59Ti957o1MY+7G3zrCsol7EI40BCTQotKZYUKh8GNmJWAd5yZ3luRWmlmZSFw+F0UiXY4l5vxwrOW1PjuHllqM+tb6/s7YxNGSdJvVKF/8VN1sbGxtbWFtSr0WoSkfPewQqI4NGEENa5sizRfktATrcEOThiwuKxdslFNYlmO+2jCwtO0sDQtd3uly9f+sT5c79388aLZbYKUhYWk85UOc6DerNeTfxwENni8TOnf+Tuh3/8LW//wKm75km5/oCM9kqNyV/vrW/rQSoMdipYbeHY7ji/tLtbFbqSEAVOVFXYrBbejsvcB6waE2dlqvt9Mxopp5sVP9emhZmv9O3nVnY//tKVT79w4cXlvd2RdzwKo3ar1arWa7Axju3VTxKWz4khvy3QeYHB4zgurcnynAmuwkkAght8yAJ5rVY7srg0OzvbbDbbjQZlBe3t967f2Hv5Un71ZrC1Wx+mtcxYpSgIuIC3EUx7kTuVU6xF6IvIl5HPAypDDxioS8RNFMShiqQMBA85l5AxExw5RYnhLC9LX2h8Mm5zuSjUIpc7l17avPji3o1L+d669LpZq0x3WtjLGVzLH2QE3PFhAwheXFxEXhTF5ubma8vBDlRqi0ZrPHE4KwY181FsuRr0uoPVDZm5+1vV995/93vuvUt6i+kYWYI+ErckLcEjC8TykAJcOebyBx7ZE5yVF8ShcqNeX4+zkDEm4EUFgUjtORGqTEmsVMFOdvr+5vZgu2vSXBER49ipTakngzHCaxwvEDn3+8AjeMZDgOZDoGqMQWi8P+wXWjM20Q1dltloPOz1TVFiWMVhQCCZtDHwv5A1A2lCYIR+v7+5uYmQGWyZmZmqt5pRhH1kwha0ABgfFzuTz4za0IQe5w1MmZqN2pH5hdSzrZIubPQ+e/76x1+4/Nmrmy8N7LJsbPJmP5421SlWqUnGWdFXo+14uFkZuXBoaKxt6UrGikgVVZVWVdY+tSLaT+2kH764/JGzlz97ZeXi7njH0EyjPTfVaVSSgAnS1uGbqbakHSj51uBACG9mKjiaW2KMz+NcBFaGNiCmSsm0dE6Yh+SRrsmWo/7UHM0Ho8Uqfe93vee7H3ucNWqr3TVZNenuJZetfdfbHnj06JGTVO0YZzc2zfpGw7NWiFhDd63VjXrGSBCLrTYs64dFv0I4B9byeDIts44ZLUzJ8VRz7uJAKB7zgan09JG4PT2zcC3HrnjzEze31oUZCkZSrW5t5MzhhNuqt003y3SpnfUcmsO8dYAgFgg5qd/qz3jyXDCpSHDHnPHGMuOFq4QiHe7u7t5wfDy1UJ9fmq9VO0TRFtEnNnf/pwuX/4f1/d9g9UuVE6lepI16kIqpaKreWSiLrJv1phLx3ij8CQrfVqp7b+62rl+L4pFPRuGoeyqMj8xMfV/jrjPBUntUn99l0ubZfDZ1MvqB+UU+H65lA61q2ifDLFORNzzHfhfm/ZrJ2s63DI9xRsgp1/AA4YIMeRBc8OXPb9z8hy999ecuvHQuzXhM9zaTo0kYC+nRnQXDQk8uCtMhTpEcnHXOWgu7ooPkYbIHha/PmKdbgnNZliYttRdShBEx4QrrMxOEotDZzv5Wb38nZnSq2TkZ1qYzT1de3Prcp3Y+//nK+vosQzhFo8DlbWWNZKW0mTHeuYYaJ8WYdbFn7Vf4ICQtKPC+7nhL+1ZuGmnJhsOKsdAnNc4TTUBYshpPgmwgTAEvOAxoP6R+5NMK9w15p24urBv/2bP9D39RPHut5sKZ5qyt1WszDRaqchIBhNwnzITShDFP3vqWx5bw7bo0N9bWL60sb/d6WGCj2S5KSV4pyQNFnJfeTU4GjrhsNvvcXh/1r/a29oc7daLHg/Avdmb+w3c9/I7puNVfCwariehH1dzG4zQc7rRtMdvoMbJCGluGisFdCRlJkkVMNZc/ahRjLE8CyUSVdFhje3u7sZREKhOUtpL6Xcd8Xaq8SFmxEdEgKF3g60nIGA1MbokAQ157UzoNoKA9ZlPElOOKTU6nPCe+0e1fXFktC+tw1U2ciEMfrIVnt5wTVxyGasl6j8dOcJIMDV5K3N7ZPM+zLNvf319dXV1eXt7c3L5zfvbU4sJ0p6kUL3BdVaSVMDgyO1/nFeW9M0MVpJ25aPH4fKs940hdS82Hl5f/wYXz//3+5q9XgwudRhHGceFO9P2Roe2Mi3A09rq0MinCdj+Y6oXehKwaiDbndUus5CMT7rH6wBdlLMtGZT8QZ7u9z1y78bsvX/3EhbXrpcpkUp8/cvTUiTtPH2uEUg/7VakSKSb7hrO+NM7gdCQYKe8E3e4Eht6eIeF+ORSN3OFwjjlQ7ZlLKXXMRFI2K40oqWdEm8Oxrzbv+PYnhtne8vUX7njgxN/5az/xwXe+vUXcjtO4It76wL3vvP++tvX52hqilyAKU++cDPA1oZTKCQlX6L0ncp4jP5zwa/NYqIAHzJHWtnQsY2Izzc5tbF7d3U+F8ELMdWZZaUIIPEf8wL72/T+qrpQCDQiiARSgcGgRQgwG241EHZuemYkb7WQqDNu7gfrC5u4/+p3P/dqzX3l5Y2OU5bxwifPtSrw0OxVl2veGLCuJh/CRzEseVuTUVM6NxnnaaG5L6QzplIo0svqxU3fcO7swFUZ5MTa93SjP762333v6Ll1NwByooisRPYNJjHMOwgwnAMYBcRAR8yQcCU8ZPEkclkncV2olL7+6tfWpS9c/dnW7r8Nma/6ek2dOTU81AiZxhE7EIGbGGOccezVhZID+GElwEhxJMlg5D+gVwFbTssDtZOaKIFJSCT5KB5euLn/hyd6FS2q/WzUu8S50PvA+4FyQ51A46IDV3CAQFiGXoE5q4ob4K7lnFmrCGeSNFk1QnVgGSkXoLIoSJ5LDRSkuIEHBEG96U+oJMS4vdWrHo2x1ff3Fl0YvvOi6u0vVSq1Ziauxlz7TOcJexHfHl448cPfdCP32DtJoNAJnJqPRhGkoA6/xCRQeIh0MvfciDhEW3Nxcv3rjph6lR+q1b281fvj0gz941wP315rB7l62dlPmg05NFd2uGY48VkEkoMDkjSnzwhgcNHJKNfvUky99+YXLJVG3PySlpCsaSeizAucjp+ns85e/9JmnKZfd/X1obMgoVAEogWGBtiSKnDXknSAWCBlKBSghONE4L0kwKVma69XN7atXr+519/EKP0hCHMiScyFeKeDRLYGNnHMexzGuE5IEpzkaj8dg2PLmlrZmZmbm2NGjs53pigpNmuNBPu7ZfBwx0WlMT88ekfWZFW2f3t7/5aee+uLla1ujnIsgDCIZRi5SuhIU8hU9d2wyP/eT/KA4KTgi6D/ySYWIeXKKSkEFEMhxpNa0+er6xu9euPDrZ8+/WLoeY7kMKEoac524meyMduwkELFYghBYKSExBg3kKNxe3LYRAzvZMiZLZdg7neVk+STPsDRF1SBq19qEoGw3fXFtZxxXoyOz7NTcmUfu/Ct/8dt+8rvedTJk1dzUvaIiOzFVefepk2+fn70rSeYCJTnr69IKVQiVcllyxUgJf0C5dG/EjpDCGPu141qbkos8jNYdf263+4UbN1bzwnK5ODWXeJEoiXDARhNjZmwiQdjPId5o5MN2xl7p/KqQJpECdJ1JPVWvnZldOj11MpLN5ZJ+6+rGv3jp/O/0di8xkp25I52lJVWrjnK3vZVvre5cvLh77XrZG0SWCYMAzq+X9mJZmGqoKlEcioi8L0fp/tZ4e8X3txqDojnIwyzPikF3uEvbW6293lJa9BrVcRAYy3zp4HPZQcKOXkhecm44t4wYkfBOeqesHyuehkERV0ZhskHqxWH5ybWtX72y/HtXdjdLChQ/OTt9rFlpNwKqyP1gsmisVCkFX4OxD1mEfPLgzfxNNgoO38nh/hTj8Mih5wA8Ig8Vi6WPmFSOykJfvrT52S/wm6u1/X7H+haj0DnsT36iVo4xzRV5cF2XsrSx40oI+CPBA8EjxkPrpPZcW2FJeqakCIljXOYEg4shhwc2cJ6c4x4NHK+DJG8dhFhkmVGTa+k688lgkF+4tPf0V931qw2rpxq1ai1UIQ8T1Ww35mampxuNKqOd3b3t3d2dvb0RYjRPUirGuC4QOYJJr4C9LlFhnLFWsEz4nfFgbWO9v7WrcloY0bua4YfuvfND9z/w/mOL91bDdtlj29fmAzkdqBoCVk9cKEYykEElkGEgpSQb1FeH/Fc+8/wLq5moNIlxn2fMWhbFpNT5qzuf+8LzO5tZvX6EnDdaGwsGwMlMQAdJcSmIMz/xVpPcea8toIKAcdKGesPhLoLbXi/NcrCkjHGRAAAQAElEQVQNynAIIcRh4TA/GOzWGToIIZR6RYW01oiXr6+s7Oztg6I4iKZbrflWp6FCP8oCYatRMNNsT08tBMnUmuefWtv4P86e+8Je/0rhSpVUoiYuNb1z2NLGocslwSmXgjx7ZXb8YiGoODZpdDTJUYV1ICJhsATCZu51EJp6c9RsrgbRBW3/3ZVrH7u29lLqBzIKmvXGVDtsIBZMQS2YhTGEZFgIIdYj4hzj3WbctiFh57AOTp4ga5SYd8x55ozQYRjUooqKGiNHz6ysfXVlfZ8F6drOX3jHe/7eT//kD7/j0SVlVTGKnAsDlY+6sTV3N4L3HzvyYK1WHfT5aNCoJNZRbt2YUckE90wYL7wn9Yb0e20kcemZNd4waSuNUbW2peIvrW+8vNuF5OJEdZoddICWkBTgMmPs9dz1GP/19T9YhngYY2EYBkGAd1GFJQOduXa1UWnVp6tJtDOk333h2m+cu/z5UeoWj5nalEkpu767/9Xz659/6uqnP33hU7/78tnnNjZWLGgUytrJP+i7kBUfWV6+WQwz7rknn+X5sL+3tzbYWeGjbtgf10dF1XleD0Q9qBJvjnU8LpYrqhcGXkCd+WSfct55D+4UgheSawjmYHECPHMucM44ZizHjFzWqDJVVGbWee1iyf6PS9d/5dLKxZFFpL0w2zk5NzdVrYbQPc7BKIBzjoWDGX84f9DhjQAVwSPQxh2BVLhJbOcYNoqCeqvabNXIjOn65eG5c+LKtRnuO5JV+GSrMTYvuDOKTMiYxa2gJe6Zs6p0Cg7Wi6GnYZAMo3gQVfpxtBuEWyrYDtRWFPTjsBfIbcU2ue2yYiQsr8VstkMOKuK8c9465j3AnUejC72QPgnFjBTN0QjuODt3li6cS0jXA2o1ktmF6SPHFlut2rg3un5peTAejdOJ3XrvBTEAgwCoHgJLPgQ7SPUogc6MCrh+HtQrTIj+3v7qpRu9G8tmL5+V9LbF1o888tCHHrn/3bOtE8WgmWZJmlFqvKOsLDThbYOQGfs1otvV7QFrLn7ks8/+o3/+b0eGl8Yj1hjasuB0pTf+x7/wy7/6yc9mFA66ebMKr87L3JhSw7dIKUFVjiHwQwQ+WGMmsBYSUUpxQcO0WNve3N3fM9bKKGRSgAAs4uCN38++vuX3nxEJAXv18Gt5niPHoyAI4ji2jnZ73ZsrK9ubW9ihj87On1qY/DuMKBaddnNqZk4l9eXcf3l1+xOrW7+7vZs2Zm1lSol6UqpoZFWqYemeeC4JAa+D88XQRAxAqyfmCWnSzgg5yngkHNWliolJiwbhZeyTlmvN2qn5Gyz6zNW1z7x8c2Po8ZDLsFpL5uZw7WecNx4awgjRsUPyBi/fdsAubs+YDOsncsCrxo9xuSPBfCWMqnFdE10dubO9/mpZZiq8TzZ/5MG3f/fdj5yutWveR4HAVY1DIY4VuYp1nXK05PKj3iwSm/cU2Ny6vLAIOpiwLNAE5+In6oR5bgFtDAxLYn3eGmeNCMq4nldaNzJ3bme/5yg1NDU9bYwRjDttoE8ABgLTD4HyHwIYBPpDa9EZjhhVaFiz2ax1poNGe8Dp0oA+f2XlmZXtLQrChZMBS9LNwbUnz176nS+sffap9OwlvrEp9nfL4ZaJXNhOKAhKx6nS2owqv7e385W11e1xoUtmMl0abb3h3DeSIBQUlJY5m1dC06mF1UYQVssouRLwLvaGIK7IEPcp1hrnEA5yvGaxwAnoIDnuHfMuQexUeD52gVYV1YgqHZc0hjL5orO/fO3az7/w/Fe2toyMGkntSLV9R3Uay7TWwpYAFDAU1g6g8KaAcW4JV+pQyJl6vS2l3t7cefkFv3bjiHTajgszHJvR0KZj5XD3ZxKVCS6sJe+JMwEPYSVpVniVhvFyGK7G8Vq1slavrdar683aWqu+0WnerEY3mtFKO7nZCK4Ic1kPbqT9LB/BOAlqZ6wvjYUaeOzyIhLKMVuY3JcpkamTiQbd4vKV7tNf4XvbiJSPtOoznToJ6g6G61ubuBWFZ+EqCCJIKGbQTUvMc8neUEFhFJyYMYaIoigKohBS3u92b9j+leHm8vZOMRofVex9MzMfuufev/LQQ2+ZmjpeTaqMOe20cZ4YZ0zhZasRFa5v75Tkc+c+88xXP/yZL+7ltudcWa3ghvQXP/+5T5x9YZ+55sI8r8Zpf2jyQglRiSImJQZwREKIdDzOswzC9d4zxiBZ5Hi6udNb39ja3NrZHwwLg1XB7Hjp4LodekLHgNcX8MotgQHRDeu11qKAwTEpECYVz/h4nHX7vcFgYK1uNuvHjiyFSZi0GyB4o6SvrG598cbmpcwPGtM5S8pSmrHjg7Iy9tWCalYmXllOjk1mRsY9mD8pH7ag5BmhA3KUIXHEAbH1mDhxPCyZTU0xBldc4WTQnN8a2ReurT9zefXils6saLdmZjozQSAPlmAxAuCcmSxkcveO2u0Ev12DeVj5QVA8MXcGljjlHFxD7GRdVoKotp7753a3l722zZpQ0QcffvTRE0t1ybgIWdS0LMRavTRUre739q9cfCHbvvnYsZkff+Kt7+rMJFeXG1RElDOGDyU2siwoHbeYBfy/9Qq0so7DKRvyxltXaJtbhIpxEdVv9sZX9/NdY4NmhSA9o3muoSKHA0FdDnFYfaMc/dENGow9v4SOSNnpdI4ePcriVioqzw2KX3rx7IcvXLhZlCRjltrNJ1/aeubC+MJNv9NFhNuJVCuW9YhTTcq64rEyxvmxE7zmotaqkWuGu0orTqZUUIvrzWR2Ouk0k3p1yLX3jlRgZlr66IKZmtmr1C7H4fVQ7ikEGa/GyESMMU5QP6yQHCNPE9BhzlziRWi4KrzKrSo9RKc95d7n063L1v7u+sZHb65+ebe3Y0U9rt81Pa8UhOmxUsAYMxkcGsrftP547+FJkVvvLfOa+ZL5gvtmUl2oN+eDSjQYjS5e2rtwzuyvB5QWrNDS64DgsH0cUATJ0zArApJknSUmREhemVLosOLm5+7/wR966Id/5JEP/dijP/GTj//ln3r8p3/60b/6M2/52b/68M/85Yf+6l957K/+5Ud/6kN3f/93TT10v5qbsUk0USDnmXXeOW49+CW5CJRC8Ki9G5nc+IwCSgQFo767uTJ86Xzc67dwXeDtztb6zdWbozxN6g3HhZBBGCXwymxyJGbcc8kVezXRqwlrB4yzgZQVEUjtcHMK86Y4oEayJvS6GW0PuwPEpPvdlrYPVSrfd+L0T337+9919111Kba3Nq4v39ze27GlJk6ESUPyOnPby/MLHUPuv//H/+TTz53bH5dSVD7+5af/j9/8cCp5fRqB/m5IxdrK6mgwlJxxBlXwo9HIWMOJMSV4IEWokGOQQTrahLWur66srXeHI0eccVlYl2tjGY/iCpbgnEMOOPf7hVdX+bW/zsHzkxBCHSTOObQItmOs50xiQ4I+bO1sX75xbXtvmxSbml+QzdYu0Yv7/SdXN17a7vUMl5VpaIwzHg5GcRFLEXMJZyzySQv3E2uWdqL0kONrFMARe6z1AGjEu8JThkXlZeBZTCL0jBvnjHXWJioOk2rXsS9eu/7JcxduptoHseOVer0Op4zXvYfS+YMEki1abi/47RrOMecYNiJnIWnCHuUQIMMr1iiqq0bA1cpw+JXN1U2mw1bTOxd1kq6j59dH5/b0pqPt3BhvBd7hYqffhT42a8Hdi1P3tSoPRfE7kuaMsnVhK8LFnCWOB5oxBI4wb7p18pEvmNY+DwVFUkAGXpOznAeNzX76/M3r+2RyoqRR48bVEE0eWM7hWGD3YeEPydEd3QDoVhzHtVqt0WjUo2Rswhf3Bx+9dOV3ttcvSzcO1Xh7f+3pF/c+95Q+f5n6g1CSiHguyn0z6OZ7oqK8LWxRBoUPU4pSJW1MLhirKlVmmKp7HkfN6ebi0bDTNlJpRNNJ6JJwVK/u12q7tdpmo319bnq/lgwUL7R1hcZihWTQftDGPWMe3oERMce9PYBjnixJzyIS0sGetS4LQ9rB9TAZ1lq7YfVzu/1fuXT986vre1pHicS3l0ajAWsiIqwdICLnHPI3BdCB/g47BCOoiuGkxQRzjfZSoyNyPXj5yu7Zl/3eji9H2XhbBErFChbLlZysxRDXXOScswDSNBaDBeQD7ZSvNSvHTwl8BZo/RkdO0tIJduwEHTlGi0doZpGOnfCzc35hUR4/ER1dYvXmICs2NncFsQkYR84ZA0Ah96RIChWUoRgr0iFTsUiIwvG49+xL9sYqjTOhwWtdelisVLUErACstVAJ0IRBwGNOxF6X8Og1ZLpUQlZFEOSWZSXe1YqPIua8LAtvMkPjotzpDlc2yu19mZVLRFNSUpaP+oP+cDAcj9PRmMZ5oUtDRH7IYh2L3Pn8xrUr//xXf/PyyysvXV757Ge+dPPiVWfKtLudrl7lvbXF2bkawlIDQshhCdbCM2pnRRg5KTJn9sfDjf3dle1NfG+8sbGWl6UjLyGFKBQgAMsRnEuBOb8eePj1jYcth4+QHwKNWLKdJGeM88SFkpkuN/e21vc2+/mw1moPiF7Y7T61vnqxN+x77ihURkGlBew5ET7hOsAdpkdgRnaixtBk5Qg5AM5PpoAY8EMEfbN8kqOGRxgr5/APDpuu515KHoQ8DHgQcA5qlCjqlRvCf35743Ora1dy6rG43W4mSQItIYJMPZ8oymQpdLsTyLs9QzpOB9ZOnrkDDpDwXniqsDhWIebYGqdXdrf63rBQ5Wl6dvvGl65f/ugzT3/q3MXrPVsIhV3Yp0NPPKhWjp48euz4/GBv86XPfz7qD//K+55oSqpJHwkfcBZ4r4znFh4BA98aTjFDpfWlVKISBpFQggQH+1kwTPXllZVMsIyo1sLArB7EjL0qvVuP97Wt/mAzkFJWKhW4qmq1KoTQ5Ptj98yFa5+7cnkrEpXTx4Jmbbzb7V2+FjuZKKwsEqEYUzHCITvh1KlGnJs880XZ4EGbxZVy8gWTfIRtozcuhiM9HJWkorDVktV6yblOZN/k1ze3nr504QsXXn5uef26tVutZpmEBROFNq5E6Olg7RzJE/Oc/mDyDKrpMl1CUiBGKnDFWG54yMK6Ynv9WpCEzekbhf/CyvrT6+sr2WBMND8zhYRlBkGAlTLGnHPGmD849h9d4xCwn3SbGAkjeORDSMbJc9of7l25MV7fqilZr4aly3WZm1IjlfA+44LlVPFhK6gQD8iRceQmL+IeS7KkUlmYsypxKiERkFCOZOb42PKU0YBYn1iPvBGhbM/MzC3Ozi7OtGaImOCTJPnkl4iY885YWyAW5BQFOhKptIZ5B46N09HN1XRtk7r9kLNWq9Ga6lDAB+nYOFsYXZYTWokIIzIGRnt2kNByCKjNIbAbCWLwHYGlkESogozsRtqfjpqR5qafFfujfG/Q3draXl/b2Vjv9/rlYBBUozvuufuxxx47ffT0NKYWsnAMAp5t31abCgAAEABJREFU1T7wrsc7VVmvR49/13e9fGPldz78yZ//uV+48NKlemdqttW+c3H+Bz/wnp/8nu98xzvecQwnOaIiK7hSiCTCMIRj1GTGebrX3ccVxeb2Vm/Qh68nzlQYgHKIAbIWQshAoXOa4jKHDlbG8PS1AspvBLyLRxikLEvkKMN2MHUSxc45yBceOa5VZRJZwUpyOdHK3v6LN5Zf3tzskg1qjVpSi0gVtsBdUsbNkIqezcZQASFVHAsI+wDCExiC8QHoGPKvATvoEHZavpqUglJT5rYsPVTZGmcQnqRlmkfCTDeWmXly+ebZnd0s4ND8MFQTsXKPHGBswoGvGfxPXn2N+D/pUJGPLJdD5YfSwNQTwypGhhq8isGBK0RPymwjlEmqKj0qhPjNa8W/Wun/eiT/6eDmP7/x0nXyBYkyi0uidq11pLUY86qS4f1vueuJx443WPqgtw+l+vTAjnb2d6cbe3csXUqLyDcTTTCTLLC2ocYuM8bA58HtB/nkDKoTNVbFINvhZa/Kc2X7rvBiau7FYXlur9joFrNJa3puejXfgJ7BVBhj4DW0BznKQMk0lqNIRj4ItODaW6stM2WJ6NvHpEU2TJib7rRZGN/sdv+38zc+1St2KjNUnS/GtHd9fbSyGvaGRmYmKssE97/ex6FgNdZPaBk+CLtB3UfUDbvdeLevdnMaBgFfdtUP93YuLiRqfiEd8Qxmi10l3Uu6IklpLlEPH5979OhiszF1LWx9pjG3n5/oytagTlkt9SITRS5LzawJTBiYWJqAeemJWe6MMFoaG7tMmSEvMqG9IAipmur6btaUtfGg7BfczRzdqE//xtre/3bx2i/3+hkNo5pqtaeazblaZYY75bWphaoincDmFyinEumwLQipSWAya5l1uF21BC6KwIu49JVUI8pRkkdFKYqMmNasCCNxamkpmKqQNebZF+jZ58+Qbws3yvvJTL1i44pRtVK2XdzycewEs+jITGhyzmIWxIhS/baqjjd3VqutRVk1VuXW59gvyJuQ2whTuLzmfE0HTdfyuuNoaiCrW/tdUwwmXpGzVLn92HQjOwh5KpXhSTMLm5mqFFwiuCLsHM4FxCtqIc775542LzwfFMVUGGCfhwsvi/EolC4KJVci02yYk9FauL4q4W4AqBYAG2OvJsEptbbv3TiMizDROK9YMSei4WDPMG0rclSV+1XZq8XbSt7I87WNlSvD7bN7azfHPW0IDsh6MvBgFLOR/c9//EP/4u/+zX/5n/31X/9v/94/+Pf/0r/67/7e973v7f/Bh77/5/67v/eR//n/9ov/97/9c3//b/7Dv/lT/9VP//B/9e//8N2LjTDwlIQ5V6lXg7TI0+L81ZWrq9sb+6NB4XOvShYCBQVgtmOOwY2R886A9ZJRKAWWcwgs6hCHKzssf30O+0Ij5xzGhZ541zmHRlakhotUxIVmlSybg/k3W6I1NyT6/Nrgs2P9tIzOcbEZcsxd9UVNJbakblYMiLIwyBgV+ARh8ihjDstJoiIMBQWBD4xQ3UjmkTKQsSblBMy3q2gvYoMK5D3URcoj1+B6dn94tOurrrLPIuIs4JHOZSpb/Zmli8xfWFlP1wc5rlartWOVCKehQaZ1UEniRjjK6HYnfrsGtAcHWE6MQ3rgN0DEBI/rVRJ8lOWjYYouChIhphzZIDRS+TjRMrq+tfP5F86e2x7aVqU76oVxHKiAeR9HQaNWycbpzetX33Pfme96/IFjdVU1A7e/7tO9mbnG9ngrD3msoiQj6uWchA946TU3Jb1BkkoZ78D3/nDoGDmC9CIh1Bt0J4kFeZpoD/7QXwkeSFJCxkyTQcxda7Vrs3N9xl/c2/nU1aur/f1+UXhG3uq01+9v72b7fZ/lnIEvxDwhBGMez2nCK45A31vyE0oYIfecHeLaYP3y3srKzvooG3CbCZeTtLIWSVkEuoz3jNrwZZr0Kq3tZmUDDg/vEcMqJkMTeeKY5EAIaHP4+4Pgf7D6+zVQoRjCPqFEEIVVIcOtbvb8hevnd4Z9pqJ2Pa6GnsrCILJwfetLTrnVeZ4XWa5taThZAc4wI2EUkRfKMmGY8GEEWZskhhFqrS1WLCYsAVeUEKHiShu3vrq/tuFyuDNLzgdCccc5tosJ+AGJjsBBspx0KZyWrpSumOQeeSGJsOkc9Hs1468W8DthDn6I/AGImCMkTlrA4U6Yr/mkgCWghdiBXCadwUrUSBLj4LDzpG1vc9MsrwhjmlDQSiKDV/SHMcaRpECGsqDXJsVM3xDw1iEOe/uDBNXLdTkajTa3tnCJfPnq1WvLN9Y2tzZ393lIQSwqzWhqpnl0af7OUycfuOvuh++9/5FHHrnvvrvuufOuM6dOH11cXJidm5+fmZ/vhHHEpSh02RsMt3Z21zbWV9ZWV9fXEPZmWVYUBWIaTA36pZRKvbIutHyToMkRB1+d0yWmiKOKChJDtDKi3fX1YH943LhjpZ7a3o42VpK9LfL9ROXt0DVEXvGjkA0561vqjuK+lj1v91K9uVeu9Yo1n23VhjuNtNfKB1PFaEaP58p0Nh/Njgczg16QWGYKnZp+GK7NVJenpY7YlGPeaaw5ZExoI+BKSr86GD67sYFDUBTX6tVGJFUgJMQCNWZSgObbC367hoPSYCjBuSBG3qPqOeNSRo2qA88Go35/4A0PuAo8U96bOB4QT5kog2Q91V++tvL5G6svj0lLMSjycYnbhqBeb4x6g+31dURVZ6rxiVgeiewTx2ZPxF7vrSYJMQSawlejuJFR0M2lZy4Qpc2VNbBcHJAP89cKk6oKCmu8EDv9nhXCESVJItgb8uHwETwIVEdL5iS3gGCea2+LMAha0zMyjK8X9vdWNn77xuqG1nkgVaUScqmHo3x3l4bjBJ6JuCTGrCNjmXHcesV4AFflX0ngHkzxMEdhlNDNcrw6HpXaKlu6dJjm8OtSJ44qFSc6Qz27LBfPthZeqjYul04S2OzxIiPhwAdi7mBgIiyRDtJBwXMCDuq3zDAOPDLD5mnAnoCC+u7YPn9t6/M3d6+PjSdqNON6zAMBFrPSizEhEPYSy/GOK+4jVSqWeje0LHdce8pLkxubE42V6mK9zJVaG++IcXhWzimKgziSFVNsX7m8v3YzsB78IQ3+KNKOeQkQcWxXjjkiw1gJGGEttwYQznBXigmswJoY/oiQH8r0MKfXJQfevMIWXH0Jwsge3V/XA8s0zJds4pTBRU4MshN+kivPAk/dtdX1Cxd5ms5GjUqlwgMlsB68RgR/J5QUSJxzxl436jdUPHiJIR32xuyHYFwY7zOjR+N0fzDY7fW2uvs7+/tnr924cHPl2vLG2sbOzl5v0B/lwxQXEEwKRySljAUHEfC2g1G61xuvb2+vbm4ur68DKGzu7mK0/hgGVyJpiMYY5/AqgQbgkIxvXq6hCQgevDUlTF9UG40gqY6Ivnju/Orq6px339GZ/ZG5ue9tNd7djN4xkzxaEe9qxN9WDd+n5HsEva+q3t2K3tYO3hOwDzLxwzz4i1HyfVONvzA/9ePN1l+TtSca0dvr4VvrAfJ3NKL3N5LvbNa+p1m/71RzNpZKc82TQRLtyGJYdPmoz10RKaowFhsKjLdeXs+Kz2xuLe/ukwxqtWYkVCS40eU4S73kdLvTbRsRegPBC2IAcxNVZoJTKAHP+SgvRin2QME9dzB1zrVSQ2v72uogcfWpPZk8u9f/6IWrG4UdMDn2vIT5O7JOJ5E8deyI7Q56Kysnm/Xvfuj+J+YXmmmW7u/KatgzIwSsFaeC3EseWEbGWskmfGL+lfy1AuroUFrnJN8b9q1guacwShioxrNbwk+SIewm5ATD68a70hilNW5VphqtSpLslvT8ja0XtoY3fDQOAx1Cakp6x9OxH46F0RHnE7aAHrhJ67yDEyBOTDLuvD8EHgLE2CvoTO/yyrbBXVA1YrHPdDqyY5tcCvm5uekXT575yrF7Prdw5ksLJ2405wxrC8JqLFbgGLdMOpqoufee6ABsYmN4egBOb+yUGSTEvNflRGCFI1kpVb3rwudW0xdv7m5lhIDw6FRrtlarcBxkJgeOiIuOkFNCVqWQAfeCW++Y59ggQ8cqjsIJGVSSGzOvJJZssGd4LmD5YRi2KnFVCRoNxys3adBvxmHImddGMkmWc8/IM09YFGoOLpTwSzpwRgLeSeeEB0j4CYhevzo+We9ksYzQjgojYoYIcDRJIIJwYlOWQkMwwlhTaCmwVHBvwQdGmBsjTzwyg5ZgS6GqCHxv1L+5TL1BSLaiJokTw3KwcMcZgWrw3XsO3tObS/wgHb4D8QEYFmCMqSBA9FCpVeNKQlLkRvey8e6gt9PvbnX3tvd2t7e3Nzc2ttbWN1ZWL1y6ePHila3NzbTQ/W4f7cvLyxcvX1rfRmS9s9Pd74HhRa6hfYJPdhQxSZgcE2E6a605SIeUfPNyC+kKiMw6q0OpavWmD8KtkTs73Fet2hP33f2jD535qQfu+unH7vvL73jwh99x33947z1/6557/uO77v47d9z59+6+97+878H/8wP3/Z/uOfP3Hrj/P7/nnr93+sx/evdd//FjD/z7j9/3E3cf/6H59k89du+/9/DdP/mWuz70wB0/cd/pn7z39E/dc/pn7jvzgVNzp5qVmlNHMvVg19+9O6hnvSLCYdQpRoq5wLjEKxVUuzI8Z8oXVzf7jlgQB3Ji3qRtVhaWC7rdid+uAaE6GArqy5yf5IxNVFMK67TlhCipsOSYKolnVpPkhcX6oOqh8YEL66Y+tWL5F9c2f/ulK3tBhEPubm5GuV5YXLzzzMlqRYUsblcaD504PZOXx9PyA/PHZkunt/d9PrAuN4p4FEkKhOGYBr7icGGHOQg7LCAvrS0Z2UANdIktovQk/9Cjh3MOr092F+wmRNZiQcYXuiOCI1Ozc9OzmaMXr28/e2l1a8yi1vFCwailKYwejsxg4NKxLQs9cQEY5hV4P7FUqD7wStPX//DmbhlvZcnAVYkiVnA9kmlae8ZVPzbV/sU7ln71+PwnZ6ZebDbz6vSRypLyWkyG9Q6cp4kEUCDyBF8M0GQVNPFKjAh4Q00qneWcKc4k3vWWCUlh4uLadi5eXt4/d20jLSmJKnONdlvIunexEC1PnaxIuj3W3XH5IGAOHnZK8La3M1YvMDdPtuEKBUj0lzgZSC4OCa1HUasaSV+6lev51npgylocCEbOwo+ChEmgB30ywh3AIxz2zDlGkabkAJHmoeGhloGRZA7XxclD1MiJJktGAVWUAUvsEA6VCSxJMxmqoqlSEnIMG2EHBg2MmJ+8jxxwRBNNLguQFTvLuz2zvS29qSnVqtUVwywe6mHJO8A5Dw13fjLFm/+DYgCvf88Z70E4CUiGYbPzTFtXaMMCSdjPBHfeG2PKsszzHBHxuMgHoyFi3kBI5jweWe8gXKECGYRBhM/tEQpcKs+wg5I4SByyx8SMYWp/kOOtCekAABAASURBVFD4poIzhtiBOxcynyRRUK32PV3e657Lh7pZ7UzV61Yn3a0p05sPdVMVd7bUHU1+91Rw71z1zqnq6aq40+anht3y+kujmy8OVl8qdi5Viu1ZYeamo8599QcC+WAjfqCV3NeIzsTiqMmn+nuNrfVHeTBNLsqy0+uD7720+32Xt09nQztFXE+2otzqwhTSizBITFTtRcnzu3s3RlnGWJTESRhKIRgol4f6djs59Jqm/kkHhSzJeW8sxCuIQb4c7lhAb0rtPTxybr1VomAsI6sDMrpIgrCO+NSwNLUjy0ci6cnkUze3P3Zu9WxKeRjzSuwPBvU2b9erdx5bmGZ+9ZOfqL7w0o/PH/lgZ/ZIf7CEAe1wJ9ZpM/RMhhkPYa0K8iWoFQwJcQqAwmFVe2JKWC5y5wZ5iipWLrlCfks454gzJgXjHGVmHQKoCpOz7bmp6bkx0bm90ZMry1cG41xUZNyRMuGkmPY8hxMtyJVwJaWCNR0YKnk/oQPkEAqeM3oVkyqjiTHTpCfxuHThvlE9zzNniiwddsf7W/mWWnyy1vztlnq+wvZJ59nIDbtq2GVeE0AYgTsmHePsIE0a0EavJTiOA7zW8AcLuXOaIUyRcSShdw5Te1tynifVG2nx7NrOuZ0hVh3V67WKrFDeEryeZdHKhr14ubhxjXX3kjJve94eDStb67WN1am97dbedrS1GnQ3q3qsnAuIT8YmJjxrJklNCNvb37p83vT3QizBaeec58IBJK3QBqcMYQrpCkGac8O5ZZwsKcul5eQ4g2I5wZ0iwB+q9GFO5F9d3mE7g181xAzh/ckTCGPyIzxJNwmNkXM3ibU5MQlf5Uk44kSQiwWLmU/LwpiyIlhYFOnqOm3t1UU4XWsGcqJC8HrWOccwuscvhp2M/sf6gz98/XuKJJZtc2hCWWSlLi0jIUUA/3sIhGxFWU5g8NAglGaMCWKKMdwTOW0QyUdJzDwOIJyTOAT00mpnygnVIPhwUs65EEIeJPomp4CziUpYFylZqVQM45tpeXZza3Wc7ZtyOB5srV3bunZ+vLVmhvvlqL/r0y0/7lJZCm19f//6hctf/sLVz36m/9TTey88u/n8M3uf+Xzx0d+rPf/CVNFtc2L5QI4HYZmGOvPj3nh3ffv6pdXzL86Yslrmctxrbi2fuXz2rssvzWxcc6NtZmRubN8WKbOTfRns4soHyaU8v9Dvdq3FZXK9Uq0EAY53xMVtZw+/XSNyziFOqCHA2cQjYy3QY6iF9W4M9S21k6EJZCZ8GfLQeWksvJvyzJc+y23uOJa7V535yHOXPvL0ubXUpZ72R/3+aJ9xg6WLNF1+8jP2hSeXrl6YffGrbx31vr9Vvbda1W58Mxjv1pVzVMlV7JPRxIhuvTJYiwgjTa7wtjscWZBIFKjo1r3RigUIzsRkdYfuuC7D2agWNZojJl8us0+vXH5+1B01KjapdweZ9GHAgpjJhMkQrws28c8Rx4wQMLzHBII5wSwjwzyGPwT6goGHOQqcjOAuD/w41DrKmRqTHet01IiODmUlC9hd9fgH641vj8QC7Zb5Ne4wvMWLHvxkgphgjEEQRO5VYOw/GhAQSNUISZljTBtbWFuSpH7EdwN1bpx9dnnrhbEfB7wyHYdJEWVpuL3Prq/w6zeD7d1qmlbzIhwOo41Vd/lief55cem8vHpBXzlrV69HfQTR2J7Y5FqHwB/ZiCvk/WBrc7i9EZFRwuk8s95wJZ1nxnrHtRaAxREAH9y0YBqemmGB0nAABeGZ1CwAiAcHKzzws/6gOMmg5IdAxRMDQw5zVMkqQmwNX19y0pwmuaBSYMVM0mQaTACuWu9xrVxACxTuc10sZGTtcG1tvLEprasrXIaH6sA+PSNPWJPnngTDvJNZvvE/zHWIw1fYqyniMiD4BiYwrCfFeMBFoBQ4CcDbAqhLaF+oWKgco8JoY6BiZEpdFEVp4XiNzgtTlIDTxhsLIkF2IOThpMgx72GOwrcAEQlunHSuGsbwyDi2ro9Gl7Z3krgRyDgOo9lO5/ji3NHZ6YX29JHqzBRLaiyICLx25e7+4Nwl9/zl1vmNdz78yNve8863Pv7InbI6/eVr4W88TV96WQ16tRBjRBQEuJlJGrXWzNT80uKRk8eZ0xFzNVngi1KurjO+3Mp2Tuz0Y1lxLEilLMFDycFAKpxyfJXMy7gaKtKwkkRRpKQE0woNem8zk960xrzR/NAcPPLWQZycGOfIGNQCBbQU2hTGWiF8IKDu0HtcPvoid2kekESwzL3IjcVWzaaX9r24vLl79tqNmxs7TIpGrWpdQXq8df3lC1/65BHKTxaDa7/yS/75p9830zxRqxoqCpEPQue8CLUIWJg5DmKgbcgZEUBEh1XiTChlnbPejxCce5gPBUGADrcGZ9haGGNYhTNWEqvJsB1XtQq2XPnC1trTm7hQLHyn4aJwax+bq+WaQi8CwjuI8A0xkzPQ5ie2CnPFgIxNHjI89RgcAKMOgTPvIWjU1XpY8syGJqj7RieYasedelJ3Sej4nBTfPTXzt07e8dOnjrxlsVKd1sxZ5iZrwR8mIqwTDgET3WJVYA5wiwdowjmtdDbNx3mR6jK1JvfChpHco3wQyzXvnt/ZPb+3NyQKW0lUYzRMfbcn9vvRaNxwrs5ZUBSm15f9fbu+qm9ct2s3/eaKWV+l7nZcjG2Rc+dDIQXjkotYSXJuuLfndF6NglCJ0hTgAD/wyLkxVmjHjeVOT0CIjh1JCwi4ZlZyqcXEqgohAA07pTdc2oEvxhI9TXYpFIg8TxVlknAT8XrkEqMwTuwwTEZXsBRUYdMLKjFUWwkunRvv7Y/29uD5hPVwjgLqDeECjIgzJI6uePnNAGr2WneM8FqZwAMiJUQkVSAVWIee3tgQuqtUICTmmhDpnbFWg29ukvAwkJQkiVJqQh5RHEahCpSQkuMdgUIgFYC5DjEZ1nu8bA/S7xPwzSkp4txZ4SlUIgxDR9TLs43BQDnlM6uYnJuaml9YSmqNyEtFop5Te+STQSFwr3t+1T93vX1u6/RysX+kau5etI+dLObq3W536/L17a3NdZ9pa8qiyNPxqMgKb+NGbfr40cbdd46tCQSvV6WY8dlxRyf58enq26NOElR5GFIU+iSgkJMzXpeQb4/5jeGwn+cOpsvYITOKLD8s/Anyr32Vf23DH7durRdChSH0lZdlnmVjTyYMpRKyLEuOZ0mE4xWNi7aVraFVpai5qOl4rSgTa+KIUyJ70p6z6/ldrZsz4S9evP7vXtw53631qFF4Odz4/Ojs55e2une6qk/1wuJ0Y7S3dP3K25bXfjAMj5apSneq8wE13KC3Nh84LlQZCsSSBffC8diG5MLUhmGWVWTkeABiIkqbUnNP2kpsd6XRxk2CZkfeeocyxFnHT5EVqjAVV/Ix7kiqNVWfTpIw3uiap69lq2k7ri9hjYPRRms+GHm959NBlffrcptpUthPp6I+D3zIS+WH5HokChkJhNGitIWSoS5Lg73BlgRfRSWxnEntRGhGq4k7V5262Z/a3a2OG1V2f1Ud84NTssj3rlSWeF4fPnRs6ifvPPH/fOLtH6gHb/U0tzGcLiJ8sxxytW9LXom8oEMw7jibQDADMPilA1m/shMwODvS0MBSB5BjkJCIrIhNGJcqHJDvBK4os76sbcSLn74y+spaHlF7KZoN+1fS7Uv93rZTUVKbqVJc62fT2/vF9as1V8y1k2lF06PxyX52cm88vbEb3Tgby/6lcm2nyaaOH5e5oq1xvtYP91LKc8MdhUIJgtJIX0YRr9uwyWo6U7up7EXT3amljdbscqtztrpwKWqsVaornc7FduciD2YXl9zyTc5CzgJCYm7igrFkTvBWWK93DNtWQEnRZ8OiNlq6+4XO4qacXgumV4GwsxrV16NwPeZbsbnernUbyb5OC1d47iz5qmqEaRxlhphPeVFNVC3Ly+trlKWmIqbBIDM0RRoEkQhC6zgYCy0CIW8W/iC99hY7SFaWGnpvRt5lobQqdF6UmR1qJfu6HBPiTG6MYVpXPfjlfUmBCKIoKL3PdaqU0LlWFEjc1LnxUA7GsufZSJkiwPqgcSImLw2+eBjnwDnG4MGFYCADw3rvJ849CFBAFY0g6jBHNyklqgDKaLwl8OItkTJTMmvJNhoNK9UO0edu3thttbaiZq5UaHVAloKQwqr1PExTUrSvim7NU8KunXs+TnjlA3du/tCJdlmn69uq5LXFRutddwRvWVheu6qWt/Iyd4qJJAikqOBXBj4SOtShyqN85YefuPt73/td7/3e//SDP/YPf/QH/saPPPLoDz02912n6r53tWez5ZXxMXXGluHqtFCNmWd2u9fHRaB9Q5Rsmm8pI2T7lov9kzTeNo98SATMHILBXj2pOk+QrSdOTEkeCo47I8E4HsH3oScKhzkKMBjhSDo6oqMw8wNya1X+gh19EXxd6cosjp/fMS+s3NOZY3YEt8jy/olK7fqnvqCfP/tTdz70Uyfuay9vFhtruU+HJoVOYWaYJHlOTMA2DHNeeC4dlMZPjuRcCVavVCXjkoFMpw4SnnLOkUPJoILYtIkLxibuShinPAt5IFTohdx3+trOzuZgWAg5tn6Q54YxHgS1RhJK6dNRkOuGkNy6vMx8JAsP3yDDSrXaaDIhR4NBMYadSDMYBoZCGcYkpSEBAl2gXMBVeKQ+d0YuLnRr9fVEjdt5Mj+YWrwhxHKaqai2cnn55WeeH+3vHE1mWGl+8JHH7mk2ZiS5cW9hulUJRMREf30bvH1TYB4O5xZI98eNpBnXqpuD7pWd9Z1ynBMt7+3YzZ1Qu1azNjvXbjUT5Urb7eab28qaMBBe0ABOjXQYBjjmFxtb3Zs3Xa9XMVbp0tlCMEvjYXdzQ3kvHXH/ytSgGWcT7nmuXd86U63WThyfufeemYcenH/84ePveOLU+9916n3vOvbuJ4694/GT7377qXe/df7Be8NjS3jx1mAkmWRMQKBxtTlz7OgdDz54/1sfP/pd7zn2ne89+l3vPfad7zv2He87+p3fNsm/49s6p465WjJy1nISQuCMb/MSRII/EyKdZxOF8l6X2EiENVAYdGOMwe8455DfmoxvrBXjfE3HCSGeQhXUa7V2qzXVaDWrtUqcTGyKPDOOrMNbTHDAS/41r79Gj4/qpCqcVzlVvI89YpUgtpWq1hqvwAgiePEg4BwXNN5i9ZxjXc657CChgCrnHH4ZTwG0AHgXsyN/s0D0g1cwJkDEcUdmrMcS0Ag+I59Q7j0KGB+AOcUyCogPut2Ssel7TtXe89jc2x/auHzl2c8/dePJr45Ckbz34eBdD6pOJ94pGXEAHHoFxAjwbFE271k42WrODplcdvxiyS6M2c0yHmajR04tPNiozvrxVIvv9NakNo2xFzz2TI1LnxvHSCjGQwZ1dXS709dK7k84PnzxhHkcrJvopjMW3i4UsqICfJT4QJXCAAAQAElEQVQPyCnB0adwk2VhZQD6c0/CU2ApNLQwDmTqU8F32rWzkj69sv7Fi5s3Now0La3VXjEsKjpYELkc7O0uw/3enxbJp778xLWdH25MTZVDJ/PGQmuQjqGg3mI1nA48smXWcc1CFyl8z9eKUSxUu97gsDBPRmshBGOQFkEDoGGHmJS5YDBJ66XxFQoqcTWMqkZGl3u9FzbW1rLMJgnOy4UnEUaBimqJqMLL7HejXu9oGM3gkBt4XlPGM5wlM2O0J+s92ELgBizA2gpXCVfcEOWeSsaNMgVzw3S2OnekeSbJl8r+XNcfv1Y99ez0scv12g0mKWy0VKPDouc/+6Ved/PO1twjMXu43Xj4yGyV54ql+ahXUaoqo1cUEUz/GtCtE9ziLVFTNZ1rfD6StSDn+vyFc+dePj/c6voba3LQTZQJQ0tlr9xZL9aWi7WVyJtAkpZ+wHXOXRjIKC9obbM6TJt5OUO85l0kPAsYlSmuaJTFfuyEg7k4UMY94wTvzCGzsRO+1Zm65/6ZRx9tvOWh5mOPVZ94e/WxhxpvfyR564PikQdqb33LwhOP1e87QzMteqMEtlvSpdeGUxBWZuY7d90z/chj4dsfjd/+WGWCxytPPI5C/Pa3hU883n7wXjE7nYXKKSkDJbwXxkSeBAP3OXeOwQs759PMjgaUF+ogwVU55+CtoDlvRMgf2c4Ye30fDAVIxqMghMbOT80szc4vzc2jsNCZrqgwID7RWnQiYkI5IR2bWCAdJDQDB0VijKVeFF45q5yWthSF5mPPhpxZC6306ICeWAKqyFHGu+IgoQAcFMEMj5WijByNAHoCh6+g8I3DeEOcTZgnQ+ssTh25sU4owX6fCf6g6GEwjApygVAJU4Od3sgUplGh+RbNtni1UmRl3h9XZmbV3SfVfad4UuGbIyIJMKYAFADIEDkrjMxoY6P728+f+7mnn/+fvvjMf/+pp//pF86+cANnO7qDfG240ZxmQzVuNdpzCK54YkW8l5u+dpyFEYmImALx3/hSv7Ge/Bvr9kf3Ygy+jSx5JxiJybDeOioNGYq5asIGGAscYibvOTMMFucccw7nwYl2O+Yd9046pwvtChiNCsKaDmvLhn1xd/jR5a2vHp2LP/jtVyK26TMrdWumurK3PH3H3P0B2/h3vxx8+rMfmpt955GOM92SZ2FNTVygdd4TpgNJlqzDtNJyQU6X0vlqEDSjmGlbZnlRZOQ888SJASig6ow1pXYTRSDcIsTG1VVUrzVYpTrg4pn19Uu94SiIGFpUAGupKkV5Ply5Ui2GxwQ92Gp95333v/ctD8w0k2y4oyoJwXasLfIxNDisVMIowfhMIW73JabCTFKFSUWEoWOMBiPWavWOnnph5tiTUyefnDr9uebSJ6vTV5p1c+T43qhoJ813PfRWkZsvfPyTEVGzpAeXZh46PTfX5ul401DGAh5UKvQmk/CT3fHrcxUn2lqr86ZiLVsWF6/0vvyCPLta76dJnpMep8Pt/ubNbH1Z9PbqpoicZQgsuXOR8pGCm5J5Ucv1iVq9Nsoqw2Gsy1A44og6Rg3rQmsC52Dr3INi7mCEnnPPQllzXgaVVuvoCb54zLWmTaNtwuo4SXS96Zot36hSo07NNlUbGaSLt28JR4wY9AESLXENEYRUrVEtyaJKGsYjVRnJZCRqI1lLVT1TdTqyEC4tyFbDKeWI4/ItVHKitp6QkzXcWqzKZeOi3xNlprhC4hwLduAT/XETY+y1V6Enr5Xh7IIgqNfrrXojlCLkvFmtdZqtShhEUnBCX4/O4JtjXE+KqB20Ys2T4it/1hXeI+6Hi+II9BgZY7PCDEG8EAKdzEHCcKiGYYgaYwxPMTuAAqpoRAGQUqKKzoe5cw4jvCk48sSZDDAY2EmjLE9hDGC1h7QmwOAAxvRgDGM6DiyhncVMVkS0s7bhrq4MVzan7zl1+q0Pzd9xGvZDe9n45TXfNyWTjMQhyINJnJBg6GBT6ZIosSra8OxqHF5pNVanZkZLpze8398f39npVH0+5MO9sEyZGGzmykkmo52s6OeG8TDyssKw9YEWjHg7cUDibRoQjAPXsFiCfADjfGl8aRNJrTiuciat5k4zaK2SRM4zB6s13BnhHJ9Uibk+ojolKiU1BqZlQ15pXgrkr4/3/o1LR48+dvSJbw9cQ9/oL5nozkar7st09+aZdjg72pIXn7+XijukZv3NVsQqzAbWcucYm4hkMrpz5OwExjDr2pVaLCXXOh+P0GhL7Y3lnmB2gZCKCxQEMesFc0xZn3jRqtSqzc5I0pU0fWZle8sxqjUpCMm62OooG9POll++clK69504+n0P3feh9z74l973jgeOzlJ33elREsu4GhGDDlqoMue8LHUuaejtmIxVxCsBj6RhhnRx7OhCfObE2TsWfv304q/edfy3Txz7vc7UU832ShSI2bmd/cFwv9eo8+/53u9KwuhTH/9EmfY7VTHXCo/PVbkftKfigsq9bEAEEd8Sb07q/XJcqaqm0MHOyuzO9j3j/Ph6r/7itRZTVc4Flbbo+d6OGnbr3HbqseSktbaMq0qVR3FZGiyxXalUnRveXBmvbYgil4qRSUe721FWyEMVIAemWkZ4EXDEA1JUEPwdJQ0iaZ0oLdceBekIvjKwJEoHlmIr5YLJN1wVn4wV4mQkBQlhAUaOcZ4TLyAJzgwguBa8FLxQnivRaAT1Jjx4UaAHkRJktWfEOYeqk7eSOZenxbDPTSlIQKZCYE/xh46JMTbpRm8u4a1DHL6GEQ4BN8UEh0/knDEiaz05HwehlEwqwaHjzKGnc+QsIWcH6bVBUDhoQGeszPmAeKRUoqJYxNJEPsdT9AGwOnGQ0IKFoHowLIqvAFU0YtdBAUABOHwR+ZsFZA2JY0KlQhjpKC/GGhIGrxkWivFpsizvyKMbAEn0ipQMdWbml+YX9q6v3/zss8VTF3XMZx440zg2l15e3flXv937lS+qUclOLYBULARUIQdQeAWRpCCQkltcrEm9y/KezwZmvJMW585eOL14dLrR6Pf3fMRtIFgYKmuYZHv5aGAMSWieCCAPZl8Z7fb98Ns3FEFZHWErYp4zjAvFpBKfOrKQ4JGThpKBs8xb8MhJDq3C1JaTEaTF5N8bQak1J1cJFYRT6LA7xlcUmUS9ZnAp9l9N3W++dLN58m2nznxbR54cXe7dkcxMbXUz258+Wq01zPJTn9Jf+MyPzS785D33muuX69JGvpAwFZg1U6DJG29La7TmjAlr59odZUkyMmVZr1ahVQA2/8P8UPugENYT2C6Nj7msJhWe8HVPT2+u3hgWmawYEZV5wdI0HPbqg/0FPf7uY4vfcXzx3Sfn75uuLkl62x3T3/PYA0/cd6fdulYONrlNFddkMGdpPZNRbHDMBLMEh7xNMRrtb5vBLtn0h77jvUcfvvvafOMzU/GXFmeenZ4636itdRp5KPdGA7CoUqts9lJZrzzytsfzcf75p58ejtKpOLx3dqbjtEgHOhuElYgIo98S9KaSVJ6KfiMfPJSod7Zqp4p8uru/6Dy3BC6RM0oXSZlXdCk8wl3vGYMyYHaJ452XGtuz4GG9Oux199fX7TANlAiCCAow7vf5OFPOg0pP8JIElTCcW8bglMngBDP23hJ2SyLmKSKptK94HhAJ4vC05MjiGtQ65Rm9QSqMxeB4KA66eE9wtZk2IYnIi4RE4tUBwsiFoQ/TAk4gkExZ7XReWGuJGYOXOCPBMSExCy02Oiux7TlDRHArHOSgRATjByacoT9mwuuvvTkZJ5A8UCSFZQgAaEIPZmRsokwE2tD9YAMwxBxJz1E/fB3vHgJVNI6929HF9Xx4RadrVI4EoS/ux7HrlGWJTRSd+cEqyrIcj8fYA5xzKCMHDgtoRE/QABwWMDLWjhyzvDlw72GcnEuYIrGitKl2cLucGATOXx1roksM/Ri2XFtaIk7N+tTRI7nWu5dudJ+5lO3tTMTizOjm6v7zF+36TnO6U73zKEZ5DRPWYEDmURiSGY76SV4eEfwI0/N+MGd3O4ObS4LJYf9Mp/HAzNJs7ufKMi52a9FQlakSbmhGI18SI0lMcE6cYbzbi9eWfHuGhUU4EHlAKHPeG5v2x4KolYS4Iog4CSL0sWwSZhBUiHnNPYy4kF4LX0pf1RQYJ7z1ypSiGBG+v3uZBIOg8eHzN35la3DzvkcGb33H5tS0YS7mvjZVXc92u3q3Mt6bvXjl0dX9D/j4TFHWlQuZ5hjDk2KSe+FK73NflgUMCQyd73QCRlEUozo11e602416PY4iDsE7Z43xzgHMCezSwvqJ6UaRJrox6n/p5rVcVGxQzQ25rKhYXcvHx6T7wJnjP/PEE+8/fuSuVqXJC1EW+Bb73Y899Dd+8AdOnJqr8DLvbvoylcJDj7W2QVgRJCTJWKjEEhv2w2xwz/zMD73vHd/zzrefWJxPS9PD12jeKHg88DTEccOZMh03GxVRkSNZpuSa0zOPPfr2r754/srLl9qe7m9OPTY1G+x0gzRvVyr0JtPE4Bl9fR4xnRTp6Yr6gbfc/Rceu+9IUxa2S3Wbe19Yo00hNDqUSuvcFns2xy7LgwheRKe2zBxToY/jsfK5LmG6zVo9CicrJimcsbKYGAmB0dxpTuYVcMMRrepC6VI5EoaolBy7OUkHqRCzBOfEGBOCT5TKaU+Qz60XXIJMwgtkjfZak7UCmgjjlI6U88gBNEmiA1Rk4ktvUgvvJoQwXluvfSQMznPCG/LQcya9xXBFfkAKgRIs7XB6FFA9LL+pHG8Br3/Fez+pSqHJ5VYXzlpOTjDjbGb0qMyh1J47vMVwz0MUEA8mu9XkpVfenRRf+Vsv6EI/+9LW3qc3t5/uDq/jGtyFREmj0QhDFMAYi6Hgc+ODhNeMMWipHSQUUEUjOqC/UgrMQSNaAIfgHD9vCvBzB/35JGfauNzY0hO8CIQDYAnA5CERJoJC13hIghNz8uRc54E76ovzhbbj81fti5eHz7w0GPT8HVPBO+9qPXAyqCeMYTmWTURviH4fSsUJ0SNT0z/z2CN/9/3v/G++7wP/0w9/1//4g+/7m4+95ScffuA40fsXFn/8xB3vD9SRwUo0OK/KvuRFblODQRiBJBADKdDtTvx2DQjeYSgYBtiGwgTOg/Asy7inWFESBiH4SOCNtxN9JiTHyPFXLLAUk0I0LGVekmLUiPOEjczYlGmN854MevOz//vK1V+Q5TP3HhE/8P6rVdetWC8pD+xetnekU393e3b3I5+6/Mu/+UMPPpZIUhjPGeYxAyYWzAmrPfQJSsTJNxt1Tow8BUK2cEt59Oj8/Hy7DSdWgbZJKaFqyImIeewfJBjjUhqirXR0aWdDJXWmYq0tGVcTosnZ8Ubt/Q+evq8ZHwlFk/lmCDtOAzJ3TDXfc/+9P/ZD33Pm+JzTI+7LShRyQb4o81JTZkRJsaOKZzVPJ1rN73vnE//FX/uZhYL2pwAAEABJREFUE3OVGmO0P0p6ZroIahk3RZmashyNWrWqEvzKjSuyEQ+ogMebmppqNDr9nb4a2SUh3nvm/iUVgTdlr09vMkGCt8RwY+1Yu/72u08/tDhz9OTciTsXxZS8Nl5lYeg4hykybXCSgFuDv8iFt4wreGQKypG2uVNBwuJoODn6qUq1Xms2HKeU4Bodc3C27kB/nCPyzE0MiBHGQcEn3EYEkLCFLwx6M+d0SZ4gTY0BiBEXTAoSNDFUunWSIWOcETnGPFRCcaYkjwNluMZmUnCbM5tzi0IhQKWnuMa01XmhhAwDBAmgyos4BIWOYwhHDEMx5411mjAwEfu65L2nP1l6bYRUF4N03B0ORuk412VpzTjPev1+iiDdGkPeT1ZHzJNgMhSSsQOaCA8wxitkMMb2nVrO3Eu98XP7g/OjfMPwnCdcNo8ePTo9PR1FkRACfrZWq6G6uLgIDkO4aIeOASigikZ0qFarSZL8/9n5D3DLjus8EF2Vdjzxnptj59xo5ECACcxUFmVLliy/GdvjCW+ix/I8zxvb489xPA4zY1u2rEBFkhJJUSJNkRTFJBAAQWSgATQ6h5tPPmfnSm/tewEIIhsUIAGiDL/if+vUrl1h1apVf62q3aAQglKKLWO+xpPEaxwvVsQaKCLGhICyRhtrdnSJObtAg8SEITh54CQQAu6ZMDQ5TDcPvP3Ow++4c+rAyvojT1z6wtfOf+m+dtyVt62wd58UB2ehUIAaQaC5YIzABKJMgI2SKWlvcP2bHHEzwM1QHFejt9erp2Ya3mBwQ7X+104e/S9vu/kHji3dfbBOZcaJUlYqUu7rKDDqFC0BBXt9QV+v5jQ1GrRFY9YGLDWUScYLzqPEHQ0hADg0X1lusSpNuM1wCkWeVmI5Mba1iLgFpRpwMXvKDH0VBU5GQ5VAEJsp5VZJs1CtpCgso6m1X37y3JPDwC69c+bo9231avnYTrrhTMCqvOuQa2p42tl8dm/a/svHb7jl8N41mxRBJVuP6gNotBrtelHMh+PRuQ8crewTg9DhV0fx6bX1eNCRWeoJPj8zffjA3mOHD+1ZWmzWqi5nYVCgASjm+9XA99JOsnm53Y/8A1hB+HTG57VhvJTyP3/DHT/5lpv389hViuECQU1oyr1AG21MNjfl/9fv/p5/+Jf/2v/yox+6abqq1s+YjbOQbbsZypzmg6uMRJuXHrvrpn3vuuXgj7/ntsNV0AJ6Sdu6UtQ9/JhQAK00XON0xMTs8PJoms3kpL41NjW0z6L4J7/y/0wfmX7PB97O4nRSw56qveXkkg3IFiEBdT0QjmFcEVpYBJOACDMTZMaTViiLWyYavWZE4c0owfGiJ+inxsuUMMYIkzhF56bF8N7p1nubszVtIwHiLTd6t96iG4vdrKiTSp1PeaSWEj4C5sXOyrYrkrhor5vBZkvI+QoPpbK9xHTlgIb+seP9VgO/JYXgexEI4o4JjtejxGXor1KRUSgoodJUY23HUYVyag1KyJiTGZ0VEttQXIKnqcdwfWggGqimrAADrxB86lOgyoKhjKBfZgxITXJNqcOtcCzDjcU1wLWlBjtTwCjnvGHBSyIiU+pzLdxUkgrx0r5xyJSrQzoc14ligsTEhBYCCa7RzBYWly7RkjBpnVcQ5xWzi0IRwhzHo5RbSzDNmMB0w6mMx3EvK670B1c2t4rOkFxa9c9e9c9fm+uOFuJsJs9mGdQJMWmex5JQq0EXxOYEMiCZYUB816ktWMcSOqhWh7UJhR+prdPixKXRlAt7JppYnae5zTLKWXWqpWuB67poAyhusBNw5aJMmKzX67Ozs61WC9O7NF0UuIxfkU+w1nVhlFsZMs2Diyr3OIiAjyrSkfGAj+t+iFbCNmKa4SbUk/2+O6bgJlpvgtqqhxriPlAGe/Y7977r5O13Ld5y88kPvPeuD37g5IlTC40qk0PIN7hag3TVxlt0NGDDMRn26aDjjHreqDhQDbL2aX98pdnvVNoDt5eGBWt0e9DpQZRMZXJ2PFrKNn708NLfOnLTO6qTtTTjjlCco5UFzCtcc5m+Zo8HNfmd8Yoa/M7Vvv0ts7ALYsuXGBkKikJu8/F46ADsnZhaabRolifjiDCacZrzsgC11NFUaC4MAcB1BZqUKJ/wGWGAIcn7ng19OtGIq+ET4/6XtlfX52dWfvRDHTLZjTxkhBapy0E+O7Gw7+CJKNar4/6zly/N7d07UpJVK/VaU3WjCePJ4WAq8Pe2pqZ5RQDITMZ5utpvr66uXrly5dKlS+vrm1EUVSqVA/v33njy+N69e5cW5ufQfZ6ZKZhzrRdvD1MiPOYGw3Y7317bV2dvO7p8au90yxFcwa7ZlVvoH/6r+nDD0X0/+ef/3N/9qb/+d//G//iTH/q+2w7umeTq+MLk97/7bT9w7z0//+//zT/9h3/nve9557PPPpMbZQEMQRoy+PsCCKrEDAYDXAMoIWFsoe4/8uRjX/jCF97zrne/8463ILFqqRiBKacy4wYTwJuKxEYmVqWgETm1GS5Y0Bgn1MTMpMRguiBGWqMt9mp4EEpiFbNOwD1h3CxuJMkeyu8+cOjQZKvhEJ8RB4Rfa1bnFicPHyqajS1QSiYgmBO6At9S6wUiJNB0vVa1Wg0rIJycErysKXzPX1jSlXpGhKGCAAPu+I6LSxrKQKkBZktQi+YDQAyXhBaGFRYKw4EgrzBSLgmqgWhkT9itwi0Qa1ED8ArBaiRaQwihlBHGqeDAGTiMAmEEsyinmMsE4wiHo2looAQYpcIhWArnwBiNPqDR2AsFsxNTxgQSN2cOoACGgEEHHJhBYaAsQOC1BsYYVlFKlX0BYOPOTqg1GhOtScfhOs9sHBed7XR9nXU78vRz+Znn1cWLen3djofUKO5yUQmMYIxzh+JOQxwcirFSF3jezMZ9N03nlNlj7FQhvSSRSRQn47W1dne7U6SZACosKYbRuN0dr20XReE4DiGk2+32ej1M4CNmtndCv99PsAUp0dgpqkqg3lD81wBCNaEGpSNGI3W4lIeO5xIxk1J5afPqg4+d+fLvP/f5rzz7uS899ZnPPfObn3nyw7/42Ec+/tCHP/L7P/2Lj3z0N5/97f/w5K9/ZPu+L24/d37z6bOXH37q+a9+85nf+eoTn/ziQx/97P2/9pnHPvq7j330i4999POPfex3HvvYZx//6H94/GOffeLXP/Pgr33k6x/5yDOf+9yZL3/50U9/+uuf+MR9n/jEQ5/61De+9OlHv/7Fr3z+P/z+xz5+/29/8fEvPfro5x556DcfROKiUVbRULEMyvujgkpdo85rGOqrK0pfXbE/uhTXwM2OLQKgHWoKBSshXT2Me5Dme7k42pisarDlSZAmLkkcVjAUgLqKBQVFx8zgmiKAdRFo3gClZeMSFQZyoGNrY1d0Q/+RLPnU1uYXqD134ohz6t6ObZmk6qX+aCtywvqJW+/Yd/SG5y+c39zc1taOVWHrlRiMb+hMRKtFemJ6+obp+RngMExlmitKuyqVRid51hsONra31jY3Ntvb3eEoKmTg+ZXQb05Urce7hl/optuxpm5oDRdpuofLd++ZeM+RyUM+NABqxoOXBTRThNkJNrOuhYW6e+fR5b/0fW//xz/11379X/+jL3/s5z71b//3n/57/++/8Zd/7PvuPFYTsL157ez559Y312zZjrFWAzIzGIwp0UgEDMhUaxKb7XQ6+M5hPB6M+u2OCwJrEC9AvfkAByfnb5haWGRODrmkUuFFqGPtDowwmuvM5dIVEle44JZxgiCMAcukjrTKbKYgJdmwGg9Ouc4Prex519KeQ2GAFkklUCDAfGdmoX7sONu7pxMEl4t8pDMcKMlzk45tOpadgRyOsyjqR6Ot4Wgzz4euJ1ut8MgNZmpOBXXiBIAtGYNjMcZYoLggmSVIHwiBJGIN5ghAPnCFEQQ3aqCCCMoYUKBWlDCcWE5NGXMrmC2VANcLyNeYTYAYVCUAqg7bww6MBoRWsAslYRe5yaTVhsDORFAsY4zBQjt5WA+lpZQQThlnLmNlv/iKanAsEZZwgxIaLISdvlrslEMKxl+kY6UU0p94MbT7Aw3l4F0CLcHEcDB89pnBU080zjxfee55fuZ5e/mybW/rbFwQmQmFey2aiwPU1+ApI6zV1CQkn5n0T84137M0/z0Ly/dMTuyrhZVQiIrY7HW2h/20yFEAbkkxitPOQA9jJF+kYJwjtDckYVQCFsDPgOgZIMbjcZZlKCoWQGkppSj8awIByYiyOrdGo659Jlpezc1tMww9z3HqbqVVDeteveq1JmvNudrBlaVDhw7tO3qqsXhgat+RpUMHJ2dqhw/PLB4/tHDs4NzhgzMHD8zuOzC799DcvqOI5bnDK3MHlhf2LS/uXVxcXFpaWtwJe/cszMxOrKwsLK3MTi9MLR1YXj60Mrt/IZyoTS3MzWKZhZWVuX0z1dkpMbWvsbdCmC/1pOM1HBcMqLywma4Cf02DfTWFX7MGX6lRbAhdA/QLMMYyaMqKQs7ABJAW42IwqCFNVCeOTkzOOMKRsnzLISvdHSIUkjLhmlngFnBewBLAFjDGprgBpHsqicok8kTueqNq41kuPt3r/btzl+ydbwlO3A6V+UHGbKs1d9sN9QNLnWLMB/GReiu9eM0Fm/t2Ne81Juo8K/ZwduPU9B5c2lE2WNtKxokIQ+Ph4cx1HAft3xiDHujGxsbZs2efeuqpK1euRcOhMkUOcC0x1zIyVAwsp7I43Gp839G97987c5CqwKQiy0PG0C5R5t0YE2ipu6j7pO5CTUCNQRMXFZgZWszRfEJpMYpWAmry7OKZp6se/+Ef+oH5+VlNwIAxxAACDEMusUhENvD90WiEboS2ZisqDh88dPedd10+e/7hp0+vJXJUdy4VeltBK3BOrOybq1QoQV4wnIHgBOEIijE+UkfgM8XlhaDMpdzbAXrZLqMusyQb4KXKQY+9e2n+Rw8tHwWYMdaTBdEK5ygzIKt1umfv5JEbxNLK2A8G0iDP1bioUGpk7HoeklWm7UjpISNZrc6WlvzDhwe1Zo95CcPZFuhq2CyTRqdaa0ItocxQronQaAeGWgtEFeVGJDSjAAQVoCgkRONcGNydKGiCW5aVxCqw+Ao5CF4pMJwTbFFb0BpUAbKEkYoBQnPYhRHwAqw0eP9grcFhKYIxGiU2QVGoHRhjtAEg3FJmgVkspg2SMrNMEFQBEiA2aeG1B2stNo71sDsEJvCx2x+mSR7HMVpiRfDAFNDdMlvrh8AsxXG92wm6XZGMiZa5yYYqSZTSxlBtcXtzDTiUUI5jtEFolqvilop/h88POhDStLBxT8dDYYZUxdxKh+bUprJQRlM0FFyPyOZaI/MilFJ2J1CK81PKiRJieldIlBMTrw2mIKC0yikoMCiPmHJCFuVtlsWzQeOuY8sfvGfl3ttX3n7rynvunH/fnfbUTc/5jYdJ+Jg/dXF2nxOT4bUAABAASURBVLrj7vDd74R7bqd3Hxf3nAzffnPj7Xe03vGW2Xe/bfk979r3vvfPvPve6fe8c/rdb516z13T733L5PvunHofxvfMvvcdy2+7a+ae28NbTs287c6V97y7dc+d+tCBVQjOxuZiZszc3OJbbjr8zlsPv+3kibfdUG9UfMEn8OwchMAg4TbXuGW/trG+mtJo6K+m2Ksts2ObQHfs0BDAFZJoWegiS0Y0VysVfte+fSdbk8FoUP4XBFQXwuYOris0XwvGamsJAMIAZsJOM4ABm60bZwKQOxlDevGrujlx2dIvrW18Tg70zafC2+7SR26ovfc9/O23nzHDrzz+9XftP/i9e48c03yRsjjpqaod27Hv2BsalWPNehWgGI4Gg9E4zigXStsoibMiN2C5I1zfE67DkLoYXV3bLPKUMtPX9lqcdxXLNCni0ZwDb9mz8P6Dew971NM9lfQoLnOFwgLaaPnzh/8G3d54MMyjsc1iphJXZZ7OEQEU01WHm/zMk4+O2ltLc7NzM9NxNEYNWEBNULA4R5RYwoBRYEbp9fV1NP2JqclcFpTSk0eO3XPbHU9tbv3GIw999KknfvZrX/mlz//O5772MG4nF86dzba2Efl2ezfGRNHuILJOL9/u5u0uxgUmtjpyowQqK5SyJtOWSk80Kvce3vOW5fk6QFXbwGjuUGR0lERbZvwQJlq1gyfnjt0QLO8tHHzPiFsjYa3Aa4pqbeT7fccZ+mHWmFBTU8XERFKrbUjZ1VpxwXAmLfrblAWB9n3JCJIy6owbQJT7OjFIuGOrkYILMBne+4JRYHFrTkmB/ItA7igo5pRQgGsaG3gFEAPEGKs0SFuSsEG31qU0BXld+Bx8xlzCuOVol8jIFgMlFjTqHHCfQJ4yaKXUMgcllwQKgwwFjBCGk2WNtfqFlQCvIRhjsB80oV1gTa21lHKqNsEpjaMILwoiZF5rPMFCV0DFD3Fv1QXTuUusIwhQSE0BAIxwrAIohtWMGJTdWsVMUsujuWQ0n4yaxQgf8/KaXPUAH3QkLJJyQk1MdQwqBS2EQBZGAfhOwAR6zTh3mI96IDhYfGAMu0M5DaoJU68F1KB948YrAQ8pFqqczeDqQ5+oOxhE41iQjDHt+jl119L8ocuX/89Pfu2v/6uP/Pf/8lf+9w9/5u/+4md+/stPPpUGq2Rael7u+bnrp46IGY+BJcATYCkvkQieCBoLGnEeCYQDrDawlZEJR9IrxHQCla88cvEXPv67f/+Xf+fvfPg3f+rf/9L//HM/8+++9Nmnsy30Ja/yNgsYzmutGlKXRETHLompyVHm1zLYV1OWvppCr6YM+nQlmwKgzeJyohYwYJRmudLoCWVJNAgBblxo3Do9td/qRi5dLQsuY0elwmpqLUEYrqGsjpUBbR/KZgGwZVeSGhFVwyBKVBwDobRSh1r9Z8898cUsXt1zVL//Q5dvuesX19d+58r5pZNH3nFy7+2TrR/cf2gFjai7VqvR9taFlZb3lsXF/ZWQGllYqR1mOGeEQybRmBB6J+CSQDNDt9n3fca9SiUIfKcAtZ0m7TTXMndlfOtC/bbp2l6O0uZWSuoI6gqQQAhB2clOQJN9Cc1WrdYIvdC3YGReKFVgEeY4UuVY57777nv22WcX5udvveFGKs3C1KTB4SPr4aUVcLAliEW3hGOtKWQ3pdqdDkooOHcZv+X48akjx7945sxP/97v/eyXf+9XP/fFD//ar3/6tz792EOPbD9xGrH52FOIjUefxBix9fjT248+uf34UxhvPfokYuPRJ9YeK7H51NPZ+XP1Tu+469y7f++7jh9ZaHiQxJCmKBHsLHgwKBm1lOU41Fqjuvdg5cAB2WhuZbo7jjdlcVWQS16wUakNJ6dgeSk4sD/ct4/NzalGvbkwNzE3MzU1Wa14AgcT+k5rogj8nHFFiQWK6sNdCIjB8wHyB3Fo2SmxTKHLqXwwIdCAEAeMAOMRK4hxSqCODAcDZbjOn7FGm/IttwThAMWYGBBaIhyjduFavQvIC6413nQ5lnPszTJLqCaAToOhYCjBvUEhEzkOCMcINA9AFkSyxzFRhhqypT3T60jynbPMjpBlI7SsjI8WWyLEAwK5AkKMy1NiYgaxYF1ZSJNvUxlxKBxmhSCMGtQgQIU4HsdHJonNQSqrAM8beVpNskqvV11bDzbXgnE/pLrueRN+LVMSR4QDlNZIMLuJKEs55ygDQuyEnfWhGe6mxuymcTho5BgjUGyMXxOI4dRSlRe4IsGqGqdztbBq1WGnOYEzMCpMQWjmOCpcvzL+/Bce/tTHv5R17f7myuHm8saTFz/ybz/28NfPpJkjZOCqwMW9XflBIbyMejn4BbhyBxocRXDn5Ipz5XEVyDGarx+SVk1MVKg32JC/98mv/u5v/H43tZWFfdW9Bx68dOmf/Oov/trXfvcijNoBlTJnRk6EFZyVQZ4kzGqGxzp8ek3D/aMLv24tKgo4i0jB2CeaBDNALWCCs4AyJ5Z5e9BJsngCSXmmde/y8nSqfINnRhW7MnGKguG1mdSgHQPcALFg0foJmv6LvKy0VgUoXKQSJHqHOa5YJ/SeduDTa1uf7pkve7MfHvJ/fvriY5E6dOSU5nKh6d+zvHRI0GVunXFnbyDunJ+7eWEOL3x7/XY/TwqHoz14zKloJlyXcm4JkVpnRZFkWZymCM+vo/2hIIrYQVZ0x2MGZt90/S3LEwcD7igFhS0ok45rhCgHDIB2+RIopVgdMRj24ySWuP49361UmFcpLItTGVuigCnh+JX6sUPHcD6iwdDk1qAGgNkdEMIpcGYdarnD+PSL98jYi0OoKZDV9fTSymYqLyZZLym2xun2ene8OZCDBM6v23Nr5vlr+sxVhML47Ko+twbPX7LPXzJnL+lzl+TZi/LcpeLcRYR69hm/3T0VVt+/78DdS0uTKBAxeAVuKdGCSkoKq43SLiE4xQosCNCtZuXwofDY4Xhy4hpj7akm3HKiesftzbvumr3nnuV77tlz553LN964eOzowuHDC4uz05PNasCJLJTOQTDeqKWeU1Ao6AtsAmWwyCyaGp9xz2gWxbrbs522iMZuFjnJGNKExBEdj/lwREcjHo2dNHLypKx6vT+FQoMBsIwA04YkOYxiGIwDg76/9c0OLHjG7kLhQWS7a6KESs0MsiNB28DKEgxKhYc/XJBWcOp5vBIwL8gJSIsdWOwD58UQq8EijcNrDLv8iy1gAnkQawshfN83SaLzrFqt1mdnVCXMa6Genozq4XNCbzVCuTTrLiw4Ew3mep5wKq4faIK7DsqZUpMSo3D2rPWV9Tb77Ny17Iln46eeTS9dMu2uM8z8oZ6tNGZrzYbjC2UdQ5peOFWp1/0QJUHrRezKQ2lpz4B6tFbvBExjmZeAj68JgnkUeFGoIs9B5hWXLLaqkz6r+BUeBNIPIsFGzI14cCnWXz53LayJ//a/+om/9zf+yj/6n/7ST7z/rsHq2cceeWirm23npi/J2NKYMjzS5mioDCQnyoICnBpTgMmBFoAfiVluSdeBrmv6rk08wCX9yNnnH3rmGRN4/+Nf/gv/3//hv/wn//vf/vE/9xey1D7y2IWtjnFYi2ZZg/CV2kQNIIvx5C+5poHB5QGvb3jdWsS5NwQQJRHvcDGxgIu2GtapcFKp2v1uu71llFquO3ce2F8vlIszSnXOTc6tZMYSA8SUPjJWty8M0+DcIwhYTiXeYYGuhl6tHnBqsiyK00jsPbAlal9ZG/3sNy997GK7PbVftZa+8dzVi/0rngeTAeyv147PTJv21juOHb11fnZWMDD5+vrqane7nycoGDPgWZrnOZ7O0OwYY+gXIDBBKTVA4jSL83GhkMLzJEkChx1enttX91oOgNEAyFMCmSBHkQX+vYBdG6WE7qJebwRBQLmQAJmyiTJoFoo4LKy343RmcSUr0HggToqlhdny7Fk2w8FSizq1FBPYEQBHj397e9sSmJyZxiJpnhulOaHPPnNpdaNr0UQUFBl6HdRRTA3TqqEVTQIFvrSIUEFFQVVBRUJY2FBCUFh86+Fa1eAqS7TZ32i+4/iJe/fNLzmsSJMoj8F3ie9b7mhCJRhUC6XMoQRADxTErvD3Ls3fdGryxFFv/8r07bcc/nM/uHDbHbO33Dx14kRlzx7emoTAJ66LULjZRcNht9vZ3hwOBzgEXqkYz1GU7uzoFHMQOGgkPoyFVDRO824/XlsfX1mPr67mqxtqbdNstPVmp9ho51udYquTb7bzzfIR614X2pYmVU4K/iotcbPtDqKtTn7+cgnckM5fljtQF64gOldXB5vttD/SGe7FQClH9xN/FCgDOBsEGAXOmOtyz9do6aRc9gq3KEpwdgDLEIMlMfHHAMqJpvgSI6PlNAK8x3SQmh0/yDmBWnXq4P75EydHrToszTcOHpg8sK8xOxfifWelUq/VaFFunMqaFGSOquUMtw90jqYKUh3loj2wW23ckNxEhQU0JD84u7jSnJ5yK74moaFTYW1+Ymq5NYMyCCFwLRRFgbaHCVwamIkJFBJBdwIm/hjDxCqMOgSEKhQ2DhrdVzZRD5uh+3R//byJr3nmLDGPRv0HB/2vtrd+/9rlg3fvf9sP3r5ytHbocP37f+T2hQPVq+Mrp7fPXiTyApWXqb7M8gskOQ/ReTM6bwbXdHJNRVfV+JqOVlVyTWZXlb6i4IqbnWGDp/T2E3L4SNT/0urTTxft5u2Hv/eOE4enKyemgrfdfOueyT291eT8052rF41nyIQTLPnVAMDgdl4oR1nUFQ7h9cULC+D1aFTjarZohcRQixZKXVUihfHYpEMCY+EMZTGOegHEB5vyR+8++U7XOXmlu7I5roHI8VwCTr3wc6aIsQLP9AXPFKRWKZI6uPmpvqaqYDzV1mSZp0zI6q5YaGyHMaue8fVFmgRWNFT18X7xz9bWfvYq/+SlEQngfaf23OZHP7C3eWezcjKAEKLO1tUh6FRQ5hO8RUhHIwY+ciVhHCizhL4cg2C0WJ92ismzsnKG2iLp3EHi/2yxdkIJX0HOWO4GDm/WoIo6TBydEZMTqwgYwgAEAAdTgkhSgMArVAuWyi4UA+V5j2r49Sj5UlLouZWzF7cdA3XPGfSHmiifQIR7sROqSi3RGdBU+BDLmNRi3FE0+H0mkiyvgnB877SjPnr1sqYeObPttAGUP3ScbRKzIBtzFQmbuCx1Rerx2IHIkWORRl4Whyb2WVoNE0Eyrp0mAzeepe3/4Xvv+eF9zWaUB3lRd1nguEQRSwDH41hwiZCUja0ZGWWAVByZt3sOq/H9x2vvvnf5Rz40874fuuIuthtTfbfVzvyLbfXU5uiJze7TV1afee7s+YtPtTvrg+6ot52Nh0g7Abj+9PLyIOo4PmfcZnhSprhTcXQyXeFtkYj7NBx3i288OPrsZ3qf+dTqZz556fOfOve5Dz/72V++8PmP9f7Dx6Lf+PkUcndwAAAQAElEQVTOp3/1vs/+BpltAMktUXhiQ48boXA2gQCAD8wFwXJNLKZo/+rZy5//TPzpT6996dObv/fbnc9/vPPZj7Z/+1c3futXr3zqI5d/66P5fV+RV591G8ZWDbOqoQkZpSrLdWsyTiM/HweAGjBycjZYXEYiXt3oFUbhwTBVqTLokBlbWK4Fdv3agNbHAPmfUiBGyywd9bob165GopjeMxP4Hu4l0UCtj2BU2UOOvGXfu/7i5D0/qE/cud5aeC7XF7YHciTncReu0gRtTjhKMisdToIiI0CcGKVRtkGciudGtBiIgjMykehWAn4kHaCJKsbMmGaYejQPSg8gTVOl0Fo9DMYYrbXjONgMJpCNCSFFUWA+5xxjzH9NCFK9Rgs2MxVnZq2zUaVwD3dPTIetsJVY97NnVz985tqvXel/+nLvfCLAmZ7ac4ARpkwOkAqP8MnKhTj+yuUrv/DI5s99c/1nHlj991/f/PBD/V95ZPzLD8e//I34Xz3R/VdP9H76icG/faL7755Y+9mnz//c6ad/4fRjH334zJfW1M8+vv5vn1z/6a8/vamJjvq3zdWfn2C5kFMKbg/mQjoZz+z9vV73o2ee+NJo+65jJw9mynQHqM5xztDViZgDQF8Br0kNf1AYm/uDhzcipfCOlTLfcTlleEwdx3GSoF0XN+yZObm0tL9am5BaRMgbBeUg0QgMGOAeDxpOtelWsSJKlSkpOEcwiqUI05YqQ3LFMoVL2KOyEvB63a/XkD1oXmSDQe8b7bUvnjn9+09diePszqM3/MDt9xxvTEJH93qDrJCccsfBr1TozwAQQjmyDVw3uEJQSgmDNI6KOJ6p1vZMzTSZh4XRFhEUCKZ3gSkChO4+vCxG4sFS2EeIU6iUzQznTgT2yfNnPvF7X/zkF3/3/HobHGeUWNDQaNRxRbT7I/y0zSxwSgB0LnFVFILjaQI5Brtg6DtrbJRS7LCbIEtkKjcWTxrACDBAiQknhDGOfzvACWB/EMACWKxLbOnJYUGiilwW2dLkTN31OQC3hFPAsVPCgRIDUBbEuQFwKVQY0r8VFm8pbTDVHBh9ubPtNSZoEG5t97avbq6vr29sbGxvb/d6veFwGMcxLmwcUaaURDGxe2qlNchlEAS1yQmBrh86YdpyLrCjHEvhqE3hG+pbGijiFzZIJbJGMMq9YW7X2+gm242e2txW6CZvd+V2O293CEAJi9xYokxjDg6WsvIFqlJrQAuIUzmK88Ew2Bh6G113c+Bs9dFzFO2R2xnw7REttFUatAEcOAHLKOGMInIVcEcIR1q8TxMsCKjjWiBIT9binADZCXY3tharvyZQnFDs0ZQBK+40QzATn1F7o2gcRRHOkzK6sLpcF7NTeK7fSONOkSjPoZUgAbvR72FdTuhudfuiGNraUdUb1P1uRWy7fOCK2OFF4JpmFWeq0+/lOfoYDOuOx+MtDOsb2C82ggJgI7tpfIsEjfHrAsMpKtZagj5ykmWAdA8w32hOVz2Vpheurj925vKjz189fWl9lBYwNfHVzz953zcvtrv8Qld96qtPPXZtLKf29r3Jzw62fqe/+R8GO+hvfKa38Zn+xm8PNh5Y33xgA+ONB9baD6y3H1jrPbDWRzy83n+6Hz/bT57rxh1RiRuzxfTK7565vH5+s9/Nz64OPn7/Aw9trW9wWDPF5XQ4W0OCCRzBwKDeC53mSEEOp6+LEl7eyOvf4stbxzROHlqG47iMCpzv0SjqD4dRlOCR+67lpfcfOnRXq7WgtZ/GSqeRTWXgK8ZVYWScyzjThcZFX7h47qIKiMVVZpCSKHrSeI/DNBFQUFsonUuZFlZaSoTrBkHlopGnB50nLl/ubnZX3NpRES5S4IP+5lY7Gie4dBgaArZmyzVj4BVDIFxch9jNaDQq+sNDEzM3LC1PAUFRsM5L6sMEAfJSTpnCBwBrrYESaZFhhgvE0cIVFc+rDME8u7H+5Mba6c2tC4PunhtOPv38GcCGsJxUhnuUOqAk+tzUMQT9Dyup0VYTCgIs0RYUIdhnT9org/GoH2dxAYoSi2uaAXUJAhxiLQGD0v5hUMyDcugEZI6NCEZlnpk8u3HPvukg4AY4WFKOkmgcBZaCsgYB/LGgDTHKsYZJbQyNKfvG9trDVy5Jx6O1+ka7P25Hw9GoJI84TrMMmRa/AmBR7FABUziPjFrs0ehEF+B71fn5SnM6U1YaK7zAEuzBYIHC6MAKJGVPgZ9rL1bhOPeHaTiIFzVDzGuYM3zK0haQJmEVyqgBvIZiFl6AgXIzsQAUiYZaQP1YUJLmiscZH+eTg6Q1yCbGWXOcN+Kinub1VDbzwsm1KEwpB1i8PracojyEMZHIgHuEuZHBo4jntyaoHxSoRFn6iWQnoBFSSlFV1mLH+PsagA1gLeQ+rINpxG4CGC2UxF0NF5HGgCpiRAlqW608CIeW9Ao91iYnVAOghvGgiXUZfUGMsk2w2ppoqmH3rzg3HqvcfLJ27AidnupT2FDpKCqnS6L/JDj2mIyjUX8QRxGmOedCCGwBwXaC1tgJvnkdUHACnAGQolBJluN+4wHsn5rd3/DrHjfEk/5kXp1LnDqtVBb3rFza1B/++H3/5Gd/+x/+wn/4uS88NqquNG6466J2+9V6L6whukF1O6hsB+EWwgu2KsFWWNkKa1thfStolfAnt/zpy9bth5ODauuSohs82PAazslbHh1mv/jvfvPf/dKn/87Pf/RfffVr8URdLsyNPA6t2omZuflalRG0nRzpmKSFUNrbUS+8rqGcsNe1wW9tjBpKLApO0DiVNEmGcx93+/28P1j24P2H5r7/2NG7Z6YWBfUUns4Hils8ZmlqkA0oLgNBlEsyl46tjK1KiEYClsgnnBLBiOAGiGWccKEo3nJYpSi2VPVrARWzk7PzswsTfs1LwVGQJ7F11QglyJWRxihtpUbDVdZII79V7hefXS5wMYCAKB7bODoyPXN0soF3SQTDznJDDVIgBAgFYJiwKFBZmQCO2Bp4AZoy3OOVAtAcCK5hvhFl21rB9JyYW1iL0mN3vuVrjz6hGGgDhrvgO1yEUCibp45LaECNMbYwSIMEuLWkkDrTBsv3tbk0jKJuLCNkZGRSwkt9c0YEAUebXJuijLXUJfRuAJTTWAoElCaAhENwvQuH3XLg8KQboKtOUXDAUtYCIPvjkCgBnBSQGWQJFAXmYkd4w/Jgf/uzF599ur0tUTARUMf3tdhZuYy/GPARSYoQwnCnYZwKzjjJVDZMYyRJb7IVTs/mTOSoQhcZmRocpCMAtwVGLcV6hBkQWgupnCJ3MumlGOc8K1ieMVkQlSNA5igngthyFsoYHxAWjMGfslkUAxj3Ka0SViecE/TSLOWWOSBc4noU4blojag7oFgRh0/K3Qj3ibKJVDODlmbGQPnkZHV2Hjh+d0xzKTVYgtISLAU4KIvKIjvp1xgZY6y1lJbDNsbgfGGMjzhZ5YhQJGOU0YoCeCJGk+COE+Bm5KRJkUeZoGIaj4PWMkoZBtQENkdQOJwxk3k+zE2TlRWxsuLPLTK/mhU6UQqL2p0yWAM7LnskxHc9fMQ5xAnANjATE5Ti+z/WwK6nhxQ0oQzVTzRNpRzFY2x6ueEve7pBFEhbsIoJp1IeFtwNm/Xmbbc9GSUf/8Zjn3rsubbTWLn97VN7jkYSppWY1KKl+KQu0VSsIWldUeMQ47ASQhjuGV7ZQU1Vq2Jq0p+alq7bB7teFPO33sKOHPnm1cEnnnz+1888f7nZmH//+yYXl4iU+6cmT83PT3i8yBIMViqh0AzQpBDXG9WfIA9n9U9Q+1VURfvAUkrhbBqcTrA0z/NhHK9eOZcPh/jh8tYZ912H9rzrwNKNreoyUk3Sp3jPSQvPZ16Fi0AAR39Q5eUHQFOwEpIZfHwhbSjhruOFAukEeTXJ3UTVcrjDCd974OC7bjxwZKnqCxgMBhvjfs9RwgmEcAlhON04eDQ4StGnsCjkdeEDSm0LgETGAaV7m60WSmQksUABWZhgoAAEykcoY0yUwDQasbZ2F8LzL293nr7UPrPWe/7q1lOXt55fb7N6qyA8NuxSe7A5zh569vwj57YfOXf1sUtrDz211h+kIS4KlI8oBQoXoWMdhY+cGWpSlaVGFQT6Ul3uDZNhbPOCWUNBEVCUWBSMWCytaZlpKRiUswRKbgkDSrThKLgpXUBqNNFqeqp5ZHk5dLAB2P0kIMHgQHDyMKb4Z41VUqmSfTR3MuafH6SfeO6Zr3a3E8dDOlQA1VbTAaqs0WBfDsxBWIJzTJDpcGEXqhgkUWI0rdbFzJwMa4mlSilTikcIAUpJxmzOqGQguTWc2PIyhRCGjZd6NWAMaAlKWlOAtlTDKwSN4yBgkWMJBUo5JQ5AAFYxlXOVcBU5euioMce0jjn65gxHgUIaRhQWw4FjE7gONZFK96XJgsBfXIGZWQ18PI5QbAtACDEEjMUkmgJ5IQGvISD/WlvOHVomtrb7iGmvXApu3Q9rfuhQPDEZRSw4PO6MTKLRTpp+bcINq9SpGOZpYlFUIIIy7BsbLKVCwQjoTErgfW23kzxJtYkVk4DN4kwpg1rFsmXvlBBOmcM4ymAwH+XYAQ4THzETm31dkOM4ALimjJTRKEuyJGoQuG159vj0RBVU0utHw3GaKeBObWqa37Rn6u23TL/7npW3v/XEve+cXdmD66ApWCWPKzIJi9gvYi+PEE4euUXs5MkOMgc9mwJjRLmXEyOLeGizMccvSjZXKptZWlg+cnDP93yg9e53Nt73zrm3vmX/8ZN1ZWej9CbX29NwudXdcb+fRoQQnA5CbG5yeL0Dfb0b/Nb2OEEqIEbh+iGUMsqZBZpLnWu13l7rdjumkEdbznuOLHzv/j3vn52+wYVFnfDRxmj7UnfzctrbFmlaUzag1qNGUE0I3uAV2mTSpLi7MyMhj4tBx3S2nNH2kpG3VcN756b/88MHvmdvc9GFJIF2b7jV7a72uuvp2A/rflDz3UCgKISjt8YEJ6Xdfqvku88eUhmAAshN0awEc/WQKjA6w1nBAsSiBwIEsAGCjxRwmnZyLD6BAUADN2ARX/3mk//sZ37up/6Pf/lT/9e/+Vv/+uf+7v/z73/hI596+vTlUT/dXOusrnc/+lufe+LSxj/4mV/5P37143/7Z375I7/5hatXOxURVoQvtYqyXEkb8qBgxjgUybXAtQU5WkQviS5trKskA2UEMchatLRyhRJg76hvzoBTwhnBNbYDwRnjBEtZjLEYQwl1wag9uG9ldm6SoTZMTjjDZayMNlDOIDXluMAoi4NyRO6EbUMvxer+9c4XO+2rriOqU1wCAWAuz9OoUBKxUx0JBgCXOKOEUYPnkVwRbXDz0FLFcZzgduN6Ym7emZ7JGR/GGXJyqTtZIAnjDoRiSAqaE6yjuQWEA8z3SeDTwMUE93zuu9z3iOfjcBCWwAvABwQBiv+zZSa2BjgMaLBypwAAEABJREFUgyaJZ/Q85jbhFuOImYSWyAiaFGqSckotLRlWU0BNosxcGqAstSRihM1M1/bthVp1nGfxONLWEAxYxVrceJDgAMpaGL8mYEcIbAmBCYTjOLVabarenGm2FlvTi5O4b06EfiCEYI5I+lEyGOk0rzrOXGuq1agbLbtb6waPPhbHTLB3QwBbIygbQGhFvdpoTM/UJ2cn65NV6rG8gCIrjC41hsKj9o0RjKNtaKVQAFST1hq7QxjUm1LYGjb7ugDbF5oKRTgRIMSoSEejAR7qjgnnzj2LNy9M4hKu2cKnhlBuuT9wtbM8PXvD8caB/SGeq4zqd7drLlM+KNdKHwoPS0MegNxBSOBFkJDYkJqdWNcZo1Fk+/2KzCcoq1BS5LiomVqYDk4emr3tpPTYcH21FY3eOTf5tplGFSBLxxvjdk+mBi2D4/5R/juW10UJL2+EvvzhjUjjciTGEsJwFjGmlAGjnHOoBN0surhxcW3zos5GKwBvm2r88N79P7Z3zwcWpm+sBbNM1XReydJWJGfGupoXtUJW8qIipS+LQElXFq6WNT2uqcGkGe7z5d3T4ffvnfzRgzN/8cDsO2YqCwD9Tvf588+sb65FUZJHMh9LFMV1Pd8PHLwZ0AZNDW2CcPZKY/egfIXEp6xpNGr1EF0ySwSlAHRnSAQI2amMOfiLHE2hzMBmSyA1WIvrM5Lm6ctrX3v+3FcuXPr6pSsPX7x29spWElnVj3WikJS/ct8jW4n57EOPf+q+Rz//zaeeOrMWjbRDPCrLZoALShyieAZSCmscpWmhrCy06Qz6F65ds1oxYnAcFKSFwgK6UMpiz2CA7ACFw3QZl3+43gDbIITQcqUaVTiMHty3t9qoGoaVNTgU8A0BCggiLJSeqJIlPfnBiMKz3fHvnbn4wGZnq1JJp6a0YSQyDKCAvDAJAOy2jc2zF0OZhp1dVVuB7qqWeAYcR0khlb8w11xZhiCI84ICcyizhRLWMm3RoWYWaMkYhlhjrUZkRZHlMs9UnkuZK5VqnUhICtyrUEJN4AVQsDgAAgTlB2Rkhm+B4FutrNLWCOCclMCEgyvecF+xUDFUusY/ACxvCcoKwhLHEOo5WnBdrYTLy+HSAjDWH42LTOJggVFLkbeN1tpgXQKGwB87YAPGGNRYpVKZnZ1t1Rp1z28G/nR9YqrerPoBviqk1EYWRZEVaW6kpEpSGemkkw20RAOAUirY2RgwRQjKU3fcqampmZWF+f0rC0tL9WqotcyKZGJiot5sOK6LwmPXAX5urdUqfoD1UAycwHq93mg0kJRxROX6xZ/XAw4l3AAtDMEJ4yJWRT8a5HFkZbKv4t88N3EwhEmIPZXladYbp57GTSiJRrLdz9Z644Rw7TojlWeFQeSFyaXNVIlUQ4KJgmYF4KtM6kzKTKpMFYgKDWssrBGvYoQjScCDcTe2hm/1u2vtrXEaRb1t0m0fbVbfferQgarI07gf9Xr5GK9PC0rRP1DoXeA56/VQwsvbQGt9+ePrn7baAFBc/4xwC6DBMsa5I5TgKTEjlXRH7e7WWj7ozlk4VXc+sDz3wUOHvufmG99/+633nDh+fGZ+xtBKN/aSAhFkKih0gC6zwa2PhoTWIV4I4KaV1gduPvJj95z6gRv33z1TOUIz2V5Lh1vd3vo4G3PHaQZ1nAC3EHmhrCGCu2jQaLVFUaAJfodhC0IpmAKsBh0EniOQx/Cq4Do1CBDUJvm2N2Ynq9psWTcAtDlCehracZ5s9NavbUE/conobPfSpHCrzcrcEtQmgsPH3LDueFWLxpTkBFhYrQjuyVTlRBlkKYZ5AGCkLsbjUbvdJlaXecQiJxBQxGgApAXkBqn1LhSO9AUoSykHYygQRiihODyDnD89M8l9B6dJEQuMGuxhB6grgqNAv0sqS0ABHVk4u9W7/9lzF4cxTM9ArTkexjrKsa62mjuUvBiwAWutMWa3a4+5gjJetgjYHn6qiuM0STI+OVmbnRFhKA1aCHNQGgsOYa7Bb6Hg6BJMGaoMaHSxFaOCUywkHCJc4B5xPIrrQ6AAJUjJhqj5Mg2AMltM7SaAgmDAGXE4COpphmd8TxFXg6/AK6CS20pGUGADdgdgAHA03BIH6zpcO4yFYTA5Ac1Grk00xg8c2pKyDGAXO4O1dqc/fH6NwI4QWL0UwBjUUxiGVd/BLYoBEA3IXy7lOD9Fmg2HQ0OJFURSMy7irVF3c9wbm8T4hGATL5OhbHNnTjhllDEJgDcWhUFtgnCF3wgXlxdnZmaQiLVFs7HY6dTkJHI35xzruq5br9eRkT2vvFl2HAdep1AaA2puZwvThKJIeJtSFLmn7VLoH5ppzPukSWXdIfVqtd6YnKY1X7oNv+V7E+X/52jYcFqTPaWaKmyayoSuYNwwlaatTuCjrSoPUVEeIlQewldeiWRUCOtWRZVKlo0KZh2pWK05vzw7S1SOXyxmKpUDs9PHl2eXp6saBkk8TvIIN4ycaUUBdYRbtRGvkxZe1gx9WfpPlCTlbSQjFhukuBIMMZqWIFQDKGWVtgrzLaDSbS7NqNtnilXdprDhqBdvXF1dvXax296uRdFRon+gWfnv9kz/L0cX/8apxf/ujqX/+q17/vM9k39pafLHpic/VGt+qFL/C62Jv7Yy+z8cWf6nd97292+66W8eOfzjc1M3utw36ZjJns+eT/rPb65F8QgF6BWjto3yClceHQxGoyjWFiq1er054QphCqmTzLFcACfAAI2Z7CjcKFQ+XmJSweR4E1tN0q1+pKqhy60LGNDijQGENgRhLMUnQi0hULaCbh7lhjq6RMZh0Ln09huXf+rH3ve3f/R7//aPfN9/+4G7T40vHyr637/U+P6DUz9y+/579jaOtdz33nXjrICiFmfT2ebkeN1JY+2TQc0fhrMwQegiFI5KR46vR1ur7OJG9fnLC+vr6cawyGVqdR+cxJvR4UyB255fAAuBeUhAlhvDEHpnXiCHDJgGShS1iVES1KGJ1gf3Hm4UjCmLC8+YgqrcQxpXcQ4pmBxwWJUw9muPJvkvPn7m1y5eeNQVG01vIvUaz/RdUukEjoQy5AFlhFKsYCzsABkEc5AOAIqcqJ7ME0OqQcvnjVFmVpOsUMrdu+Dfcjjd0xq6zBrHTT3o05TFGc8ShCgkI0CZY4RnPB1T6jAVFmM9AEKSYSIcJzdDphnqnGmCt7+gwWrA+bGWMAp5AblFA2V2lIpce44bUzUSNOIso3gFbf3MeOhhAe06JK7QniuHPBNcNQgE0jAL+BVok+dx1W8cPNI4fCPwYHsYDbIIKzmo+zRWWW414cznpXCEZLv6gFcfLKOl8Wl0AIwg1AOGuxFamyryPM3QzphLFTESFxRopYucFSCIoIIWjOfUN6JKvSp3gTOL8wVAKSWEaFUuQTTugpJ0HIUGJjkVQtDAJ6436Mfb4+EgjTVYVAunLMuycZqkRkkpkX+xJCYQmMAGx+Pxqx/RH1EyNzlJszDNnFxJG+g6T72tq5v99b4cjW+oBX/u1uN3LjRp1B4MejFhw7RNSGzSjgejpqOLqIcOte/67VB1fNl1iz7PI5ankGekkFBwopiRIBPIIsjHDG+WdRLYzLil6gZ5QvwqOJXcMDesoI5Sqprcmdhs307y983y9x+ba1k8a7PVzX4xEi0632CTWhWKFi51RORAuV+b68V/xLiv/xrn65VevF75OJzdpogt/0ESNyB0CUocY6gsbFaYtNDDNG8Po41OfzREFh0XSUqlbnK2t167cWHpzv0HPnDi0PeeOvwDNx/+4duP/dBtx77/pqPvP77v3fvm90w0F+oVZFY8xxeDcdYeFP0xNhpWaxaINsAdRziO1CqXhQHLGNNao8GheWHa8zw0ODSyHZfC7oqKMXkxSGVBWwICT8fDXp8BkXgcktK8OAlYZxdYawf4ZjcDE3+ApuPceeLEHSdPvv222370B7//r/6/fuSHv/97Vham4/7Q5rIeBNOTk63JZqNZr1arzWbTaqOVRFJjghtcboIkjh1RLVTqEO1zcLIs3diOLq0GG+ODsagFzYZXFYSrrIBhBKPMTexkIYgBYi0xuFFQivNtAYdQgjHKXVQFIdTxXEHJ4vxcvVqxHkltMcoijbriTAiHlCUZSA2OH1HxzKB/39mzz2xsJZYH1UmuhFCCGs4tpYS8oAFidhLXiVDPjDHOOeocgWmUIY7jfpyAV2nMLzj1ZmwhtYqHLmvUqKHMAsXGLcHmDICmoAlQgvNicIIpMODcd3HwwlVGGbSmXNsC3+EQcJPUoMpHwKscid1iA4SDAa2Ixu+zdicAlLopY4uDIBgymTsOx1OR1jqNYoV0ThhwlrtOMDddn5/B+R8MIuQml4uJegPNCQBc4aBF4eiwBWwYY8x8bdBIyBYronJKlMSKQwVUFGaCsfge+9Jol0obpa21xpRVrC0TxpRpg7vQH+61rLuTk+c5ahv9kv4oGQwGeGuEhbHx7e3tbrc7Go0wB4EJfMRMfIvdYQ6OFIEJfMTMncZen4jicnmxJUPKlCWgtbbK4qzUXb5/fubowuyUsKaz2pqeoD7rmaRnsywUolllnm+AlMRiSoZhFg2+bAT/sDUcLzaFA3R3AibwETMVkIJCLljmMRkwyUyWJfGwnw/aPIkXK5Vb9uw7vLjoMTrC7CLF9suWAU0RGy5hARBl6nX9wyG/ru19W2OoFARmo96ZARyYMOBqtF0X17tFomAMl7NmNDGqX6Trvc56p72xvdnd3k4GuOFlddDTAPuFPiDMQdccCeBEjR329R4q50E6WUzTSI2G4/Zme+1aZ3V9tNFNOyNkZOa4hjImHCa4BJOrXFlDGCuUipIkzXNL8MTrCtfFTPuygOb7EgxwoMz3qsSwYX8cOIwizVuFI7o+iLIggShC8RCmX0rsqVU+9K53fuAtd9y0f8+eCT7pwcrsRDEeeLlEsg8oFdbKPEuj8XDQyfNUaMmV8okNBcdVqZjKHT0WuW9HVZouWLU0SN2L68MzF7Nr282+zgZpkSrKhOt74HnMUD8x3qAgmpQwhBjLLGGwCyslviB5mmEKjNVFvn9luVoJUFGSSkUUnnJwgAoXn8EqruLBEOD5NP3y1dWvXlk9F6UJC61T81TgKNfVjkuEAIr2ZJE0sOYrANtjjHHO8T1B/Qsct8WlPswsuKF34HBz/8GiUulrneDFC7ECpxBhCZbHyOzQsabGYZxqy/TOoiCUo5cold1uQxFRnVCdMpM5NsOYY1qnuPpcVnhQOFDk3U7U7+RppE2O0toXAhBCUaQdWKRsHAyn4FCUlwEXGYGhlH0/8JeWnT0rJnB70Wic4EFWyVz5uPMTBtrILEfgsufI3dUKiv2aYF4kUxRKg1VGJ1naH2WUUoKmZ41SyipNAZ8ox+WD5aw1xthvC2Qn7GajDPiE6STPRnG03e1stpGDO6X81hDOogjXRIJsi8UQmEiSBDMxbYzJ891V//IAABAASURBVBznCIEJfMRMbPB1AXlZKzi/OJ04xQYgT/J4HGVR6gMcnZ1428GVWyaD+bQ76K5nOtZVSKpki+WbMk6IFsi2uvTzuAYkmXIHQ7okgA2+rPk/lOSeZ103dkni09QnLOT1gE8Hbhj3Z6m6ZW7mrQf2Ha4FUGTtQaedDtHSSijc4i1S2W5b5uXS72b9iWP6J27hj2jgJaWg8MyW+kKtcQOUosPPLXDKXOGF3K9Y11fc6Vi5VcTro97VzvqVa5cvXjpz6fyZyxefW710fu3K+a3Vy1urF9evnFu9dO7yuecunXtube3C6trF1Y1LG53NQTQYpvE4SUfjWHA/rNQ8L1DaZlKiQVPOpC7QmNAutdZFUaDZYQIHgG8xcxf4uAssiTBA8H+ucAk441FqNeCqxT8c13WBlvByEKy9g3nffdett9x6aH+TETnKkn5Cs2i2GdYAdH8QbW9vXru0fuXSxtqVzWtXxu1NOxyozrYY9uvZOBz3/aRfMWPPjgLdmcg6R8fjtw30yZ4yo+GGHLVpVlgcpJJCavQYQmJ9orEjC9bgDQADS0sAeSmookBaxLUNFgwe4Kw9uHelEYisGAtKG14oFMnjFFneaIrfCocCnh6mXzx/5Rvt7jXhZY1J6VTSgrjaE8oRljmUCFZqDtVY/rzyH2obXyKz4NpGtkORMN0bp32pwQ8nT9xQP3JYTjSGBEZ5Qg1DEEMRABTXALIRgjPcaQwzFIAYMFor2e+Nnj3Lux3e6Yhe1xn0xWAgBn3W79FeF0Z9Zzjg3W24ek1dveYOx1Ouuzg1Y0FZqwHDCyoCQiyhRngC2SdLcjynO9UGuD5e2fbwzeKyu7ICrSathG4lqFarOIRoOC5JUWutsDWLA0Td4rhwgNjwawLWKg0MUCyjtE6LfDgebXa2B9EIE/3hsD8cII2i6ZbNWosxVkF8S2L3EWOUAYEFEPiIs1MUBbIt0ivGmMYcFBjfIlBs9PERmMBHBI4OgRVxjhCYwEcEJl5flCMBMGQHFNI0Hw3Gve123u9PAdwyU3vn/rl3rbRY2qFyRGmmHVmwPLNZoVFPGillF0gyO4xZSocr1HVdlFZrjbOJwAQ+YuYoiqM8TUw+VnGUDZPxth533Kh/slV56/L83XsWDnnE15D0+v3xsJelxFj0AIi1BAW1+Fe2/0b8oUG/Ec3+0W1KpRA4xwpXE+CasNoaTBeByAOeuTQmeiizbjTa7HXWOlvXxtmVYXJx0N/FpeHg8iBGdKJROxq2s2hMdVFxbM3PHDIq9a8r+DWv2lCFyuKEUeE5bmnj1iCfooOB3aV5hl+VclngzL2SxEWBfA4GQIOIM73eHku0Gvqq9IYG/RKQF5uhF1LrUyu04jKbb9Z+4kM/+P/8/f/9f/pr//lf+P73v+3WG4/tXZyrunbYk52tQ83KXgcOE3tU5geG2wd7G8fG20fjzcV8e36wfmqr/Z5Odhven0B2hvWf4P1Kkzp+rvVIpm1IOwayNKRyEgkfaRJBABDwB8FCxQ8cx3EdoWQ+05o4uHePx4CmMgRekmBhGbhBWFVCbIyy+zvF55+/9OWLq5cLImtTJKgroMYYCgwZjVrDGQiOfRjkJvIdTRYpABcGTj3GmMYVguu/Oxo8f+VqL1dkZXn2lltrBw8X9WpbabC8BFAoAS8Fi31oxYAQynNqLSU0ibPLV5779U8++xsff/bXP/ncxz7x3G98/MzHPnEG49/4xLO/8svPfOSjpz/y8dMf/9SFz32588iTyaVr0O4iCQBSetn4bhd05xEvioTKlS5QAGEk2c7kMPCdffv33fVW9JGBO4M8o46YmpqZnp6t15s6K2xRyuN7XhiGnnCQNPHs/5LArzJBAHZtBlAyAhYgU3KUxFc2169ubaxtb65vb3X7vThP86IocBemSOCE7oTdipjEBFbfTeAcIXYfMcai2AE2i8DES49YBYshcEYQmEBgJlZhOwFbQ+wkGWa+XqClHC80hklciZoAggqO5jEeDYbtdjEaTAPcOT/9vacO/9CtN9w0Wa2O+7SzVVVFy3NCAiqKXmjiVf+gVXmUhpxViA6LpFbEMzpbJOr9Rw6898ThkzWPK2ivrg56fV2UmkA7UMQiDxh4wbh3lfOqO3y1BemrLfjHLUdQzTt18RcVjd4Nmi1+rCQcz0oGmAaiwBREF1SVMNQgXRLBmesx3yd+FYLQemHu1BLuxtSJKE+4kwm/2MmkLADmae5p17G+pxyWgRzJZNQdOITXw6rHhZUaucJlHGO0NjQsBAqFawa3TaQGzET97gLzd4GZCIY7ozW4Tly/Sr3KmcvXCs6AORZXy/UAgGVLEKAlCCU7ABcvzWMCxmrphW7oOALgpuPHj61MHFmo3XXT4R/6wDv/x7/6F/+P//Vv/l9/53/92X/8D/6HD/3AX3nHPX/x5NE/Nzv1Xl28c7D1rv7GvVtX3p5GN466R7vto+1evdfp9K5cbV8ebl9j2xcnovY+mywT6Vu8e8gVNZFAqmKWslLXBDULaFiaGARoHBQDY/HkC0l8YP/K3EwLRaqjwnFshZGWkTAcAFxW8I2Njd949tkvXVu/mKoULyusm6fKyiIU1AhtWGF4wYRhHCgY9CaI4fAKAZWMBo6LDd9ba3eVjz6Ly9kgGq/H44S4ZGk5PHiYziz1iDCEICzyPrYNQDFl0DU2aDHYDqXccp5RAh4LOBNRVNncrm1sVza2w/X1cHUjWN+srG1V17eC1bVwbWNiuzs9jOeknmPOpOMCo4RYFAksBctKYA8oltUF0isRgvpZDlvjtK0JXViZvestE/sO59y7cG39/KXL3W5PKlUJa/Pzi4uzc816A098eZJG4zHaFWMsqIQ4zNcE7PyF8pTgbRv3XeoKXDW9ZNxPo0EW4/kqUYVCXuAU87FwKT8AxrsAKNPYzs4jlsNkOUZ8BACUCkEpxZhzjjFmYglKcVvDzdRgGoG6xRgzdycI6+IjYjeBmVjr9QLZacgQNB1AirA7CT/0mKAoRhon406niAZN0Eca9R85sO8H9u97Z6t1XNupziDc7vlxUkdSpoCsgsAWsKmdJoFYwIlAY8NhljbmupjAR8ycCAKsFQzHlXZvNo5uCLz3HNr7I3fdeM/CwgFGPIBuZ6vT7eKmJ0D42suYzagtqJW0lBPbR7E5YITJ1xP09Wzsem3hEkLgG1QTGhCqDIeU4y7LCOG0NAlC0BbQ0XKAhIz7qXIz5RbW0UjajiAep1XOa1QD1XiAtcwaQcChTICDnOvaQEDAwLXICrmRRWGUpMSOuuMilgHzmpVG6AY2l8ggHt7IUlzhpU5Rnl2UJAWWvCyg5b0EgXfeRKHi0V10wvrpC1fxSnIMHF4pWNx9d1CW4QRQ2BJAAddSASaRKVhr8EAaxdwaRxuiFe7z06FzaH7mtkN77jm+71037P/xe2/7wVOHPrg8+57Afet4eM/2+js3r967eeX9m6ObB6OFbCTU0GRdm432Wv5eMXujzt5TrfyFhcU/P7d8j1udyRSN4iLLFeWKshKMSUIksbtA8dE0i6IAPJ9Ider48cmKl2cZcdzCQExIEQYbAA9H8afPnvns2qWHhsN14dj6JOGhSQ3LC0cVTKUFzyXLtSiskIQZALwEIQwJDju4HlDNxmAxwNsATKMAUkpcJ4EnkAx7Wbomkz7Qyp79M8dvCBZWJOWaUAQAkieluInbkp5Ru+itAECBKjUStwBf8Io2zaKo5lk1S0L8gJ/ElTSp5EklSyeUmijyaoL5SaCUQ6w2OeQxodguCoJg1hK7G8Co3PgC7/B9qZgR4cTeQ9M3nAoPHbaEd/rpVrs/GkWDwWB9fb3X6xmg87NzczMzSMqM0GQnEEar1SpK+JpAXgxYi2JgDOXTxmiHWU8Yl2MCHE49B2EFyrwrsTXGvJDa+cHq2BLGZidgGoFv0NqVNQhM7No/xpjGrhBYBucCgQl8RFhrsRGsaHYCJnYfMX7dYXGZlQZULk9lcm0VoRQoSaJ4e2Nz2N2iOttvzdsnmj9++MRPHDz59vr0ioJGLkNrkVIkA8VAU9hth9iSkV9JSDUewmBYHyX7Nb2j2nzH/MLdywu3zbTmLOgkubZ2dbO3nRFDKBdKIB+nzGbM5tTi8kF1YbPfuX0s8McD/eNVe/W1dpRcFrcENIGSkRmg7gqVSp0ZW1hTgMqpLgRol9iKJaGmngJRAC2szUDnRufACyVkIaR0tfKM9ozB2FHGUcLVjmsEFoZcgtQe5U3Pz6OkiFNGeL1aq7i+LrC3wsEPQDjHALuGhZbHOacUdwRLdkIp6M4fFtgFGKl0lgEYRix1Lq6ujwoYFdJgzvWAqxoAtUp2mtmNsGkqtcyUtEAJ5eiouK6L73zu+fhkCwaFkXEeD3QcQZq7BnwJbpSyfr+2tdlau7awvnqo2z7W7x680p3pD0LIwNe0Shcnmx/ce/xvnXzXf3brHX/5llt/8tiN759aPG7ExDAp//k2EOwQcMh0Rx6MEGABLNvxF5CBkBlB8EP7DwjA0iYFiIzVrpMSuJREXzj9xGefe/zh3mZcr7GpWb85SYnDDVQY9xgp0pHmUnGpqUSaJMiXuJosEFzlcP1ACPZZahv7Rf0jHSOwaJ7EUhXDOLrWabdR3xOT/qmb9h47iS0hHWOMwGKoWbwoRKAUSHm4NjKlY5nnRlFimTY+pyGjPgEPtAsGY/R3fLQrjpu2orKAArVthMt54EIgUBwEtvwSrNUIatE0HEK4trQ5Pb90w03Ng4cTz+sPs9E4Iowh26L8/X5/Y2tzMBqqvAg8f352dmFhodls4jDTNMW72peafZUJThkjFAsjASrcM7VWSmWyQBZG/gXO0A53ocAqa6y1WNLuhJcnsAUEKacbf/8AWEa/LGC93XeYwFeYpjsBE/iImfhEdgKmETtJgplY4HUBsX+oGUvQgMqcURwleYbzi5QotUE9b29uddvtcDyc0/bWifB7ji798K03v+3gkWnPy3o9RUFSQIZB2BdHTS3gQsNpwhGjX4zABD5iJlVyJgjv2H/gR+5521+69/YP3nDoQKMmZKqGo41Lly5dPN9PxtRzmfBtAZAZNBrsAoGN75oiSontY/z6opz717fFb2kNFbQ7AFQ9NyA0uKqEZwPX+FS75dphgWI+umdjyzLCM0oLSiUFTY1lilBEIRm6viCJyI2bKpFqklldUDmmcUbxCF0QYwVxXF41JBhmNA/oRtpPbVGt11y3PK1Q4eSF0swiLMXjvAVqkaxwBXC8OLXKGIUbJJodWEoII8AJ4XKE4lAm9XJ9Mqm5j1TsT3/x/ikporF0gDlWq6ybwiAjmbaKG7RYC3gXYNGeX4C1uGyM4MF8a8GxzHN8g+QRun4YOIDkBS71rOGMhZ5fE3i3i64QGOmakQvQrCgPDAwaTQIV0hZAXDVvVA2y2MtioQ/l6l16fGdl/ftFcbxzkZ19UI2e75jVa9BTFRfA82yiU0YTAAAQAElEQVTq2MSxObMSrAE0KDyeA2OJ4MxXuhgMO8Squ286Oo7x7qf8BxWXrPOJi5t/96uP/53PPvi5y6OuM8ub+8G4uKXkcWRVYkmWMxU7Jq16q/jtNLMTwOvVqku5F4EdjfIpCa8QjFGocyRBKXNMu65A5ed5Smi9wiZ4bPLt4ag/3FJZPlGh3/fOie//kejAsQ0SFOAFPHQN2kfM0hHE0qEc1xjqsMaFzoqYkX7NzXxWeIQ41qHaIZoCwXuxnHCbMJJz0KScFQtWg0ygwGMG81NLJBTKzTM/y9hYqHQi147PB0V2xarOwcXiPXfCPTdlM1PtXK3Hg74qIqVG2GNeFDj/MusNO8+tXV4bdLTDZham9+zZM9lquYSZrKgIN2BCEMosmluJXcXg2r4u0ID0TkAzkmDGMot0oQVFdlISNDCNxkhsrpU0uC7oDKlOkUqF+D5zXe46RBCN49GBg52CQyEbjCtEtLya7IwrmhdFRoh1XeG7wqG4h2qutYM2CigfQetQRiMwAZQYsJTSUmPG8J2wm8bM3VH8yWPJiUExgAhLHFMCEwwIdVzu+ZZx3HFzHBD3B1pc7CYPnl+71OmrzMwTeHcL/taN0z/3zhO/9s4T/43jfUjK2/r95V6nFUehVlxpnRcmTkiBLo4MiqgV9Q7Evbfo9IMC/rdDwd+7afpv3TL/Y7PkZgYLEqqjgnWLJy9fGUlTrU5VkElyXai08PK8mlckCRTxNUEhUUKC04Pr/EXq/5Pr4aUW6EupN1kCTYcQgraNcRAEaE64evHRXi8Qs6Pg66kglRosrwrW8MKqH3i12oV49EvfeFbWvW5RDKPYcbyAuAwgTsYKF831Gvnj5VFCcJm8XGZCCI7rutDFmOiMEyUY5XjZw6i2gJ6jUmiY2Ab6fRYbJJQBY4RxEYi8SFjoe5XK3W9/B3GgLdij3eFnnr34hSefeej81Yvd0chwK0LKAoMOo6HUUDAEbRGVZYnRCIq3BRY9U9famueVw6SkKApiaZl+LX+luFZzQrH9LMt6w8EwGRfG0sWZ5VtPLdx4fOzw1fFQCwETk1CpxnkirWSM+IGoBH7FQ5KhDDmklMsCboJgNGgD0lCkLiVxU3JMznXBraRKcWs9Ch6bIKJmuWcIwx0ZNUsEuD4JKlejcRp4kwf2LR0/2lhcBFfEWRpFURzHKF5ZEDdtVgYcJT5iPBgM1tbW+oOx67qzs7NTU1OVSgXdZDQ8nDi0QEIIllQ7gSIBXg9YwBLA8pRSbnEnIdwA+jEmkyZXVFoU1QPmIwhxwW7qdNNk2zbrghowOxIk80XuO1tpOjBmTCDzRCz4kBh8O+QQVmvCxRMm5LI8N2ptDdIyec3zheN9o4ErdbcL1MZuAmNUS7vd3tjeShKZpibOjOe58/PzH7rj0I/ddeon7r7xJ+848WM37Puh/dPfu9h4/2z1vdPhB+drP7Bn8seO7/nJW4/9xF2nfuyOGz5068lbTpw6PL9c50JZ6PTjK2sbF65dQRgC1wV2/aeDP4sz8bqMHM/CyEO4fjDRaDTCMMRHnNrdlYBdEABc/AB/4LZg+tuRaVpIywFajtdwA7/VuuzYXz7/xDfWtxN0d+vNItEyLXCF1P3QKIVdXBff3vJuDlrYdQFgsR2wVhWS7BTFtYqEhWZ6XXiQeFQFDq0EHu5Aru9Tz9F4z7hbeacFjHD4OGpErOL+sG2NyqJxZXr6S5eHH3nsiZ/+xoOfvXj1y6tbj/bHq5pmXgPCSeo0gVS5ZuWFtCkZE9tBRjbIxEy7oJ2iqAOdrtawWQs2znJMYJnXBGYNNZZZIpBEsqzd6W32+6Mi1bMtOH6ofusp5/C+8UR1nZGu1ltK+bVAeALAmDTTcWSSmOapoyU2QowmVlsEsYpoRZCUVe7owtGaa0OVwc6YtdiTx+x2n48SX4FP0WkMJRU9ZdeTLJ2d8Q4dmrn15vDkcZiaiGTRHQyGwyHSK+ofmRhp1/M83/cxgWyLJJpmGX4L2m63R+MxobTeaEzjzXKz6TiOlHKXx7EkopzZV9COBmze4ktOKALPBI4GpI2AVkIWhOAFloforCk8s2hP6sxVqSNTgZuNyamWBIGjtjga4gkFgLtcwUxi8RBAtIfzz5UmCKMpKpsyF4iwBj0K7PPPHFAXuzKhxjCNQM3jJofKJJzhXIxGI62NI+gBF25u8Pcu1H947/Rf2D/7nx1Z+CtH5/7LE4v/1cml/+LY/F8+sviXjiz9+QML37M0efdkeKpKasDRejKpu9tdvHfa6ncHSRSpfLe772L8pmVknLyiKLo7/xmS7ztIyp7n4drY1TXS1C5rUFtm4GP5c70/BXwcJ2iwNcrrzHGCMGrVzjf9j3z5649d6+EEclEnGVFJwVJw8H/Xa+SPkYfUxtBzkUrmeI8FOE9Ga0rx9/qNCShcIl1KOKO45inaG2dIb5hGIy5BCBiLjYDSViruUjf0gooPgT+i7PfOPP/F1fXHDJxn3qob9ivNpDpZ+DUjKhpcrQXVBHXFDKWWIisbYizBTcO6VnoynXO9mUrFWsiszooci11fylfOJTgyrZk1gnGcmjhNesNRZzRaFzB0GCwvLLzz7Ytve2sxP3cZ7CVlpS29arJDsEIap1AIgR8Syi4oujmW4qwaYMZSQMIxNqfEMGqxdeyFGm210Vq7VLjAraKZJiMDfeb0cPhhbe877p258w568BDU670su9rptgc9vBo2xgAAIdh4GZeKZYyQ8lEIgY9RFKGnjF/88jyvVqsHD+6bmprCiZNSWmtxOtAIMcYK1wW2b6wlO0EQWgKJU0Po+gG4rqIsM3hLxwq8aiAOJZMenfH5YsVdrPsr9WClUV2qhUvVcH+juRz4FSnDImtoPHQnLVB1VX5zRDqTsrxWQoERFKfUWvgzHFBCBAqIysllwYSo1muOQ8dxtN1pr26sX7y2trF2edBeV+NeKKMZyFegOOqSGyocccxnB7mZg6KhE5oM4s7G9uqlKxcuXbl4Ze3i5c31DaR1CQZ8R9RCW1o1fHuMvf/pANfBn05Hf9q9oPOCXeJ2OhgMlLLoNqKbjCsBXZASaPUW/TzkvRK4VLDw9WEpWrGW0HTZtHCEVAUXZm726fXRR79w/29+/czAErfRKAo2HiZAkbqv38xrzcWJQRfJSIULm9jSnbdKM0J3lur1Iq2wMNK3TFWRSdyNlC6sQSfpD3qmFhDMIE3hRWrJDplR9YXZxBVbhGxzTy+sjL0wrVRltV54fmLZOFdZLg0e7awmSEYYgwHAcTIKjBDqmtzP8731RlOgLUOEfSuDrP0Hvb66FGEAxFjQyEEOdxlhSZ53B+PVYbIWpQO8rFhZrt55x/w9dzduvJkdPLgWx91M5+AIpxIEDc+tuMSjwDSe8gmOsgSKWWqqlMZypVxlfAOBZQIdUWm1RIUZaE1K32sbfTUvtqgjZ+cnbr5tz7veN33rXe7eQ5kXrCEdDwdbo2GaS06o2QlKqXQnoJ6lLLVdaGUpoYIbAnGWdvq97W6n3esCAPLyXPkPMWbQCLE2VsGdAPNfJcohEKLyQha5wgOTAsGcsFJrtGYm5hcPNicOtyaPTM8cn507ubB0anH55OKeY0t7DrQmlsJqaMyy6x6s1fb73j7PnTXaF65DcVdCA9C4MVtt0B5wXK9SmD/NYnYnYI+7GsAEZiAL1xr1Wq0WJXm728Uvflvb29euXTvb6Z/b7lzcbF9Y27x4ZfXy6tq1zc2NTmer11vb2sLHK1fXrqxtXd3oXOr0LneG4/4gwouxKC6KwpSMAGgUuf5D6wV7/NMHLvw//U7/NHpERt7d/5FPcdpwLpGRcWqxbyQ4jHHJEvyBkqQwvZO8TmSUkloamzd9WK6GNWnNIGGWVw7ceDYnH3v4iV+8/+En8AqgEYjJJrqy2NF1cZ2mv3MWbhi4DrH3PEfxsE1czN9h5VDiEBAW73VxiWl0CwmxFkAjU0iDDKCxBUqIoIwzJjiHBOIoV6MRip36InPckSadsdTWGEItQSPVxhZgCsaUw7Wl0lBliSrbsUANZwa3JpcXWVDkh1pTlXJr06M0RmLCr2nfeXDf/lZSYygKDOUwgZSkbFmW5P3OaDhK1/vxRj/SXujfeOP+e+9dvuce7/gNZO++uNlsU76Zy46yQy5SLygsyy1TwI2l1gJBt9hQZinRpXwcGDFgLJPAMs4KR1wYbZ+Xaafim6XF4IYbJu986+xb3xW+7d0Fr3RychW7HqWDXElkd8Zcx8FNHe2KMYZ6QLVijGPBWGqVFfmOB8eDSoi8N4rGV65dPXv2AlL31NTkyspKs9nEwkopHCNB2a4L3OUIwWIITcBQohnBI4qykjAIQq/ZmmjNz08u72nuXa7NzjUmF4PGLPcbioUROF2gPUu6miRBWISBdV1/era1sm9ied/inv3TMwsLs5Mzk41m6Anc/2Rm85QY6THs7c8WCCmVgIolLwaUD/WGyp+enqacb3c6qFg0ZZwLx3Mj4ANFtxO10U+v9pLL3fhCJzrXHp/ZHJzdGl7cHF7bjja6MVr4OCexZbvz6DiO67qO42Aj2BdOogW4LrD3Px28aRkZJw+nEr0SVHSn08GdED+z4HTicsQctEaMES8lXkndOs0J1ZmMcXWsNBv7wmo9gyA2en4POXzkYr3yK2dP/+uHvvZ7mxvnte5pwH6vC3iFcN3CmImyMaBaKSklpqkFo8pbC0xfH8wlNGAsZDQQxBPAOFhu/2DP36UAagHBDDTchqA+tKaqi3NOqykZDf0qJNYxlhcFyTOqc5cq39Euw34zSfFYXxiq0WKJJUwzYRyuXCzmKbV/alpIpD8bpQnjDoXXHDKQ1iFIOiovdCHRU3a54EjNGUt7ab896kdZT2nDHZiZmTh+bO5975p4+z3uqRvknpXh5FSnVt2uhO0wTA3NLMpqpSZaEWyVFkClVRxFZhnYBEhCIXZ5Wg3SicZmw0+XZ6o3HV94x9uW3vq26olT+fRc5orNbrzeHm52x/0kzwxYgtsZ3nkApXR3Me/GaFGYwExCCM4aAmcHcxCYg+SL92btdrvfHxRFgdbYarWQl9FrfiUF7W662IiyRoMtGChBEWFN1CerkwuTk0uztbmmqro9gFWAB2P1tWHyua3hJ65s/cq51V969uqHz6z+4rnVT65u/tZm59Ob3S8PoscLc57w7Wp9OLsw1ajMtupzk43pZrXmC5dobgpQ2SvJ813MRyXs9o6aRGAac2rNRmOilssCz75Ix47vWUrKpU05tagsYjVDv0RbL7NupHmkWKaEsp7RDCRlinDNXOCUMay443lYbJwxbIy7lGMv3138MdbOd1fgV9t7lmXGGM/zUN14tYdrA9cDPr5Uv9yCX3wguC2+mP6WXy0LAJMWUZFFE4Gz0pycccO64ReiqOt6du9SvDjzQG/957/6hd984Otnun00muviW5r9Ix/pjkhlU9rsFsY0JnBQ10UhmrsQtAAAEABJREFUaaGRFKhFV1MD0rfOC1XkSA1obQjUA7agtcZXqA2bWSPBn5ggvq85G0VRw6vWeVBarswhS4nMkNAZfgTScZGPDCZKH7kUBmVjwFjpJjOkPW7UZJWA0kjJaZFTJFLzcu2i1H80cqstMh4hKFuR5VRblzoOdyf9uk2kyU213nKD6sZguDkeEb+mVhacIwen77h1z9veuvSW2+tHDxfTEx2P55YUhmhDURyrcH1SwF2pZGSeM5ISiIiNKElcp6iGsl45/u63H733bfvueUv9hpN8aSHy3WtJ9nwnxuPsOC7iJE9zlUuN+yIKhtrDBMY4BTgk1OdujK9Qw7vsjK/wWJbnpeZ3yRevzi5cuIAnayw8Ozu9sLAwMTGBOrwucJoolNrDxnfF16hjQYO6X2uG1UbNcSl+6t0e589c2/jm2fO/cfrsR586+0uPn/7Fx07/8pNnPvL8hU9cXP2tq5s/8/jjP/v4Uz/z8CO/+OgTH3nqmU9fuPJQop+zwK0NHWeiUZ9BX7te8z2HGK3yP4uMjOpCJWCMOkFgAh9932c4iVGEH+3RtlHbqN68KEJggSW+Bc9SDwQjnGhqDLGGUuAOER51KkRUCKtR3mAOWqixFmez2Ano+lg0GtxWCZSvvi2GP61A/7Q6+pP2Q15j8AgjyoyTOKdWOwwv9aL+cN/87KQb2lHCpKmFFWxSoffjOSk1mNCAjqglpgQYi4+YOVmtD3pyGLGqV50M8wnR96hN0nA6M1k/GvOKXDiyHS4+Pea/febSP/zMZ//hV5/4zNrgomRKohcphBHW8AEXEUBM7FirWMoslzJX6L4hWeDNoDHKQmEsno0Tm+e0sFRRwhwagV2Na5nwSS2ngaxMbecOSbnNhQNBxWuGoslVKGStAtNDudQeuxl+l8uS06PhuNaCagsSKSNlCgKWGcoVpTmDzCG5x4owok38RKQmp5fylHLrOATJbKS1TyH0GG5lnFkL2gBlaM+6sIHLBXrCpqCl5QdSWU2y8db2299yF6dAuF3bWi+MJlQ4ToVa9FlKMMOFLuFojggk+ApcBcKU3rol5QJQFITyjeQSHOP5yvOQOjNb4EwUMvFDb2lpsVINttp4LTjcHqdPXblEjEvcGpleIIcPBbffMfXOd+95z/cd/MAPNd/1/eHbP2jvfHt64x2DY6cGh47GB45m+4/HK8fj/TdkJ29jd99b/8APLP7Qj+77oZ9A+He+j994T7FwMOL+VpR0e71Be2O8cWVjtJGpsUNNxSKszzmu8QQ0ALUoNNDdhNYWHzl30GAYQU1RYgETgnFM5Gk2khn4jlerZEpevXr18uWrOi/mJieWl5aCejUjRhpdZU5T+MwCfu6vJzxMwZXKJVLY1CfFcqt+x6HDJyb2TAYTVxL7mxv9f/bk+X/w0NP/4sGzP/ONK1/ejr8xUs+AeyWstxvNTqW2jQ4+o6NgcpV6Z7l3f1F8ptv71QuX/9kD3/jHX3nw0+f6p1Nn6LhFpUaatcrSDF+ajhvhAIYRSXEiCHGNZrLQUuemtGJqcGpBUFPCAjV0Z6LgjQ0CTU1K3LQ84ZhC5nHCtQ2YWJqd3+4MxnFUaTUkGG1MrVZjQHLICy5zV2eeTB0cSERZ7JLEERF1I+lHiR8PvbjvxAM6HsAYt9VCK0nBesI6HFe6MQanDGfhunhjR/uy1tGwXvb0pkuSnYDDQnXjXpjnZtdTxmwpJWZiAt9+B0hrNFibayPzgPLJWq1S8RUt6pbUNKnm4BckFNVwcgbm58bTk89cPPfU88899vjjD33zm+cff7J95WqSxB6BTGZoAYwxx3Vd3+WuMIxoa4TnMu5Q6gChxtLC2FwZKW2KbOrGBR2O0400WXftqAFxmHedpnEa0vhJQnsRdGIxyNxBJLq23qeNtJTJB0YJlQAJgdQhhKBZo6lhjCAAZWys1Bp9BK9awbFjGRQM9UPRn8Dn60EwHAQ3mkoLUmN1k6tcarlvsrVQq1YIgFLYgjK6UEhEiSZo4CWQVTV9IYFpXPM716NgSIndrlAkQSxuAAhiDYOyiNUKoWwRVnBVMjz0pHkWx8mgP05T+dSVi8+tX7vQbeOFVOb4vDUdruxvHjzWPHXD5I0n5265ef6OWxffcufiPXfNvu3u6be/ZeXd71y59x3Lb3/r3J13TJw66e/fT+bnoDVJhY+bY38cbWy31zc3Njpbg6gf5xEO6LrYFfjVx6hSVK/ZCWhyURS12+219a2pVmNlZWXv8koYhr3RsN3tYMml+YW4RouQSdSCVHhq2T+/d25yHoA+n+v7Vrc/++wzX3j6qYevXb2WpWk1tDMTBr1ewLP2DuwfxEpzpV1rQjCh0WEhvTRxoph/+LFv/uojD//u5a3LuaTVxkR9ar4+tVidmHErNeowbdEr4UJ4QegKn+E1ti3HivZT/gAQKMNLj+XDG/OHCkO9oU4wobXGTnDd4OLV1uCj2gkoGpbBV9ZaNKHrAt8iXhL4pQRm/tkE/bMp1usiFc4WzigCEziDuKTH4zHuqNVqFTNzpGeDR5pSA1jglXpEF9sAUUlmhnHV0sWpiampKuHSUXEgCy+RzkgKJXh1Mm1ObVYr3kxjYnZ6anbKr/hjmVxZv/rUU0898tDDG5ubuBS7/d4ojhKF/qW1jFBBk8JkykpjLRHM9XgYsIogIQnAOBwqvoNUJQimKYCp54lWkdWp0YUsUm0ldwi4NqfpoDbqVooNKrdkXoAVhLrME/4EtwQ9CGqQDEurZaZkZPQC0L+wBCYmWxqsISBcBxWCvIy9vIhdlVCwJQQIq7EZbqhjONeggWhcwSdmJvc2aiGASqO8SLF1LJ7JzFJldqAxJgrjXeDFKAJ9E727uAHwFyEIUCOJLjjBY7ol5Y0DntoVoapWC6iAKBplaZFkKo5zKclmHK+Nx+tRtDpO11O5UdiuYUPwYWkW9izBwf3s2BF28ig5dRJuPAGnjsOhA3BgP+zZqxcW8tbUKAg7QDeVWt3urbV769vdTXSPR8O0HILmHkVFXRfwGgOalrXWvBhQyYPBYHNz89pWGyeq1WgsLyxOzEwx38X9rBjHHZpknuW+qIW12cn5Zr0pCTnb7X/s3PnfvHj5S2sbT47jVaA9x2szvobbKiGGELCEWsJsGQNq1BJGPcEDR1SFqHNat6Se22oiK0877u/2+79x9uynz5x76NrGWpQJN9g7v3iwOjXrVh0AraUpLZNz4lLJ4LsUtNZ0J6DmlFJomUEQ1Ot13NVQUWmRYya+spRgQEt+RTEtIRbt60XNQPm4k/OKNb67L+h3t/s3unecLZxWjHGC0zSNosj3fSRlPBPhjFpr8RXKsBtj4tuhOCGUqkLKQeRJvVCpLEyEoVvkJAJWCGt5DiIX3ASK+OV/5Ba6EzOtQ/uXj584tv/o4bm9yxOtRs0Nnnv22SeffPLhhx9+8MEHv37//Q88/NAjjz322NNPX766ehmvGFc31zY2kRc2uv21Qbo2KvobeXc1v9o2bTbVqy11g5nYn9yqzo28maE7O2JTQ4LxTF9MbZrKxcx5cFR8tS8/txbfvxGv42UFMrFneMPhhCKzwIuMjLZJLeCjsYa6ojk1WRgNlKCWciUxxnc7eLkm0EhQBQxJ0lhGHVc4HqXgU1tz6bGJxryHJA1pNC5QK5wJl+MmoCkSfQkkV0NtGaPfh0RLwZASliCNALElUEKHGIYiGfwug6tspwi1jBPH534Vvx3K4XgkjebMAcI5d5nwMJHkpjdKVjf7F1c7Zy9vP3dx/XxvdGEwvjAeX0qSy1lxOVfoDF7O9TO98TO9IeK5bu+57fbZ9e1ziNWtK+vtzXZ/mGTSWlSI8AV3GBUUFXVdvFwvrzKNxIHmh4WRVjgSHcHjg7l4+dKVi5eG213XdRf37Vk8uK9SqeTDSMUJN2a22Vpe2lObaHQBfr/d+63z5+/bHj4ZFRvEK4IJW5nUXi22rI+TV14pcABOzIvY9ZSZBWoJQZBSoUxoziXeJ+09MqhOPjOWX7my9ulnz37h+bPP9ocjBtON2dn6ZCOoUCAS+S6ToC3F6d6ZIIoxACqkTGDD8IYHVBpaIwJVh2khBDJyGIb4nTUtcuRlqRRaCcph0ZDQvqAUDyX8dgCgJjAqLY3YMvFn+Y/+WRbudZFtl21xUouiSJIEEzi1yMuYvwvMwcQr9sUocbg2gF8SdJrUARarzp6qMxZx7hbEY0K4AhyhmKe4bxzFLefUB/C5CBuVuZWFY8eP3XLq+A+874OIe9/xzhMnTszOzFBKo50D7KUrl/Gzz5kzZ06fPv3YE48jU3/5wa9/4etf/fmvP/d/f/25f3eh95vu1G8vHPnl6ZVfmFv5xJETn68t/SZpfnjA//26+umrxb+6lPzfV6L/+8roUxeL37pEPnWR3Ldh1w3PmIxJP4UusgDBdYmbzw5eSgOnbq0S1KtSK3SolDGwG9BmX0Jp7GjvJYi2WlsDhDIBxFCV+TabdmF/s9okoBOZxHFhAEkUKMfR7Tb27TEuacwk+AdAbLlUXsjBpbK7rkj50mCaMdf3G40GQV0l8XA8xk2UCU4Z0wY3QOZIxjLQkcziLBkn8TiJxum11Y2rqxura1tX19uX17curm5eWN2+sLp5bbOzutG7tt5e3+hsbw0GvXE0SvK4KM/ljBMuKBcEGHaLK13hMQNen0AIwYZQ97tmhowsdoIT+HmWba+ur6+tDYvUbVQXFhYOLe2ZJe4sr87UpoJKsAXwe5u9T54//zvb2yNRSZ2GYlWlXRlbkxqPORPVuqKgCfZQ8hGzZVw+AOQ2knqUywEiM1FuxznPCk+msVTW0ZXmKJh4vrBf2dj+/JVrv9segMvCRr01OVsLQqKULFJjNRUcW8NpwhinCYGJ3UdMvNFAKyI7posJbyfgY5Zl+B1PaW3QKq1FC0VTsa8sCjUUAZaW+5JFuqPUlnjlGt/lNyjid1mC63X/OuTh5L3Uym4aN1vcWvHiAlcEbrYY4/LAMpiPU46J6wInHdBBpICfaAbxkEG27ImbJpvAikJniU5zUBIMkgXIwtO2GgYNN8BTPDNWW5XhW6NsoYe9fjwacwPzk9Mnjxy9+7bb3/m2t73n3nvfctcdb7njjrtuv/nOW2+57dYbb7r15pM3nzh66sRn4ug3ovGvU/it2ZlP7d/3K3uWf2Fp4Vf27/tIvf5vFPmn3eSfbo//ZTv5173836fmI9T/Ztc+nlWek60N2rJBU3gW9AB0FxjV6JaC3b2dQNtFUzZgweGN1gR1RF4yMstlgf6T1BrA7ODlykAjQQ2V6x4r4n2FyhNIRw2TrQRsodEQgA5ynBRaWqqRq5XFzpgpz4nU4pIi1OzEluCjMIBAPSAYSvNiP9YwXDawc/KWhkgLzHUrjYYf1JIkH4zGOHeFktoqIDrNIvye7mERQnzKfEpchgMyrgNaSoNF80KluUqlQcSFShQ3nGvCFOANu1DWAeozHt/3QjgAABAASURBVHIhHEYZaC1VIWUubQEcHIcGKNp1Aa8x0J1AyI72jEFjQ2q21rq+5zFhctlrdy6v42bRYYzNtaYOTy/P1FtWOOsaHtwYfOnStUd68RXqj3IiNWfguloIVFBR4KW+i1c8VFmqABS1iuzEmLZE7R5KCMEJ0Dhm6yrjae1LEo0dACeoqLC+zbznE3P/WucLz19+op9tWfAawfREq+m7HgNgxghNUAvwB0T/wuNOJryRgeyE3R4cx0EvChWZZVmcJEoptGpUF1CijUFlYjEU7LoAKK2X2JKRMU3tC49Y5c8mUL4/m4K9DlLhVCGwIZxcjDFtjOn3+/iIE4ybLud8NxNzsMB1gWvGAOScjkzRT4Yyi+Ydcev09B6vWtFGZWlmVMp0DDIxmSKpzgompV+aLEHSB2AEjVub6WZzolat4jrkjENpJkYZpIB64DaqfrNWnWzW5lqTC5NTczOzMwvTtO6SqUrerPaqQTus9CuNod/s0GB7onnFcWLm2HDSNGZUrWUb03R+aeyrvOYXtbr2KkIgIRtuFAhhWGmNCpAkrSFQsjMBTIDg9YmmJSBLRqZo66gQ5AsgpgSYF7WBFlIC17a1aP845sLK3DdyoeKenJ+scKFxv4miDO8UKC80xQ2KYq+G0x0wjC3HeBeuAkeXYKZ0kMmL3WiLVykM8P6DImMTBZQ5vl9vakU7vRF+yuOOa4kBophLNCnobkDdCovNGUchtJNxHDHH/izD7olB9nGRtYFgQlCC9OvQ8i1lhmEzVGqdI6yWVuFFC2UgBPE8GqCirosX5X21v2hghBC2EzBhXgxxlhqlBWVYYJwmnfFgOBzqKJ2YnuK16mqW3X9p9evnLlzsRTlUXGd6mGaZVAyYL5yAcxyFVlmWj1HokjUJzqQtL4cAKccCWGIDSkLOKkyEQvjAheIEP4pUaoS7JjV5D9nNCMnqUeFttNVvP/PM4+1BSqBZrc3Vmw3PtVRGJiZQ2iq1QHZAdx4x/WrH/8cth9OLVVE5qDS82MFDLT6iO5XnucLdmzEmOBCC6sTH0p7x9fWAoiJ23+AoMPHSI6b/DAI1/GdQqtdfJJxXBLaLdwUY4xw7joPTimmc1N1XmP52aKWQhxSFjJg4T2SRNSjbX6scbUzPOqFrweL1nc9yz+RcISYb9bobEA2Q5UVR2LJFSpCEMWUAkBoLo9HHMYDnb88V1iDHSasLqxUgPZYolJUzRbxo9KzStX7U6CfLOTtQeMsD8OPcH+YQaU+xCeX4Q8XaY3d7xMKIV6VxlVKZjsd2PHalrTmV0moJLtASaLgoBa5dXLHAWVAJlTHSaEsJioo8rjXKXUp8nT80fjDKKmvxqleFgs43a0emZgiQLMuSNFfGEurgH1gmmMd2zoYUm7aUGbqbIJZyA0Kj+wXMArEv9GMIaEMMwcYoEKYAQYhwXCfAhoeDSEmDGwbuoIxR1+XCIXGRJTJPtcyhkFRpobQrtVNoghuRVKbQBlUqDTq9Fo8H5RwaFN9KICioNqAKW+RGcmodThxHeK4rmIOi6kzniULRrosXJH7VP7sqZYxxzjHeJZoyJgTpBmfbGJQHLCFYUma5ciBxYDWNn1q9em6rnStWcSZCU3UCZFWOk1UUmVKFtQYEUJdY3LwQgBa64yODAlKiKISSrtIOWNdaoRTNCjTgAn9TE4+ycaq141cnmnN1f4oW3tfOnX1mY2OUg+9AIwgqnrBWjvPxqx7o61yQ7ARrcRJACOE4DqaTBE9iChOUUlQmFsE0Avumttzgvz3GVwiCfzsgZXs7qe9W9Ef1S/+oAv+xvi/AoBdkcamjpVtjOJUOTbmNdLG6vckdNjs5rZNcZXk1CIuiwNm9LsKgJhhgbRCkp+y19hgvH2YofO/i/M1V4RSdAWyOWzptUDxBtRLuJ+C7tOAKAsudUOElnyHAJDotJZjFdignZRpNyVpa+k8CY8JpkUtqWR3ctC0vd9J0lDi9jt/uskE27iZb7e1R3MlWZRGlwVSQ+6o3bhNq6LDNts7KM5ejZ55yti7Vkq5td/JelETj0eYlpBgptXUcCCrYNy5O4odQCeeP36qDBvPD0PHibmemUWcSmc0QCwYA13fKIRElMJEzkJCbkk7R8/JINl7k6bsXW7cCa9rtKF3doP0oRP2xmnJqBBczLvfQssBYASVHGpwBwIapHTluJNyMe5p6BDxuPGE8x3jKGGNJKhWSku9VFmeWJ4MpHZv1jStcWMelqpBEEytBRoorl+HZA0EoxWlWnBaCZg7NPHxk6AQTVCkyFreE4QwgdpSNEdEWQbWlBhhCaopQhiiwmhrFtRYInIhXWuGonusCrhsYoXi0QOHRxgqtcHMwFMcBDo5T09ypcbcSSumO2mDHpOXiHv/0hfXffPTs17bpNbHScxe61Ok7tOcHQ58kQWr8QcVtz8P2oaR3vN8/MVaMm04NcoejAJGnR2FuRNzKi1qmnYzojEKmZ0fjuzc2/vzFy/vX+8c646OJnmDQ8YozIrlEZUR50jjxOxe7H372uUehIM1werK+7FWXaEjpiDiJ8YtMyBgtFAwx3FEC+3pDkUVx4LhKyjzL8FsC7seD8ShXcrdTYwyqFLRxGPcoZ9oagpJdB7vZpe2BQdFxinex2863x8TCdfHtJd+gnDctI7+SvhzXxQNjrzdgjLVaLUppkiSuwEPt9WsoVe7JSDZgqVIG15XWGosuVb3lRn068Bh6vKrAbZwJVyqLDdKyNBZ5VSAEvdjyD0sbY7Bxi+51lj3y1a898vv3P/r7D5y+78En7nvw8fseeOr3H3jsvge21jeS4SgZjYnWru/feOTg//zf/NW////56//8H/ztf/S3/+bf+5v/3d/9qf8WH//B3/rrf/uv/3f/5X/9X9x0502H7rh58fablm6/ZfGO2w7ccceR2287cPut9flpXg2AM+JwVAV2jeD0W+2B2JKYCArHHc8P8VhBiqzGyN6pybl6nUMxGkZpmpZiI91Zi41gWVSCTJMij7XJNTFKkFzYMVcDJhNfj105FFmPJog+S4ciH4tCO5b6eBIlwmg8hcwLv5bI/NIqtvamBCFEuA53BKPU4Rw/bATVmvX8M0n+VLdzIY4HnOY+jyDLi0iYJGDjCTteSQc394fvWB98/+X+hy52//yF3m3tzi3d3uHhsFHEhaNjh1rj1GNXefjpL59Xg+PJ1q2DjTv7W7f2ujf3xnf1+3d3R3d1B7d0RkcG8QQ2T1THNaOqt2HVc1tbz17b6IN1KhPBVFNxJDRLyv3U4CygzAhMoKOD8RsKzrmUJf/iBaPjOEVR5Hlud1zmN7Tf73rj37oCv+sCvdEC4H0FUvD29jbO7szMDH7DyNLUYaV/cd2utS69NzxVWktwh85zmWEoij0uHJ9u7ce7YSMhidAt9IRniXApZ6RkMDAWlUt2wnVb/kOZFnkYUCTM1ABofNAeqO7ADmIYRiX6EQxG0B/hhyAoDKQ505bJfCpwfuJ73/2Xvvcdf/kHP/gT33fvn3v/DT/6gRN/8fvf8pe+/94fe/87PvSOt8wdXpk+tDh5cHny4Err4N7Gwb21A/ur+w94Uy3pitQaSxll6MmiiwicORZQ6hJ4AMRhUCidD1zlMbohxtAiC4p4fyO448C+PV4opIyiuCgUio0sjLHZudYAYhiVnBsuCN5kAF5pc10wnTMlSS5ZkdEckbK8YIVisgTX6LMSqj0Kk543GwS+lNnGFrb5pgQFQjgD9Je19givV5o8bIwYfLm9/c3+4GIho8CRFdymck+OWnJ4V3ftbdsb71vb+t5rGz9wdeOD19Y/uH7tvRvX7t24/L5r1969tnV00At0kjNDjVNPQi5kiwyPpWtv753/nu1nP7h54V1b62/tdT6wvfaBzbXvWVv/4Or6Wzc7+4dDbvOur7su7Qp+MS4ev7p9ZrOXAw1qLa9WQfs1OwFnoZxiQpCO0Sbw8Q0F32Fk7LFeryMj45pFaI2L46Vu35wJ+uYc1iuPyjCitB6ORzjBgc9qO/8JJnLhK9fAl9ZaQpCvGBIvieO42+u4Gg41qjcvTO/xHHc8gvEYyzH0edCUCHILQMmxgMEiseHPK0ApQDtDmy+rMya4wCnBHFAmMLQG1CUitNw3hBvmI7fl6I87QJnLuE3zpLM1E4AnUx/GgRoFSlcMNEBNgGpZ1bQy8yB3yssH3DRGAkaCDDjrUYs3EviZcpQlyhr0kQHltXYngf0jMAOoBWKBWUMRlOs8c7Pxis9ump88NlMPAaKtdpYVWltKcdicEIIDQWBj1KclFxOJF7ZcFkGu69K2JKnEeS2VTWVbQBETKG2u6mlJ10U60kXsOsA9EpO0Z8YDkZVyvDn/iDYmkanKi4B7jVor5975cXb/evdqQZXftG5AKTRIsU9GJ0a9Hz135YcvXnv/1dV7NtdPDNYX87UqXBPiyonx6t3t1fdf3XjX6vaJ3rCVZcIoZmFOjvcl7RtGV9/SP3t39+wtgwtHk429Sfd4tH7D+Ortg2v3tFfv3t6+YTiYlYmgeaEkq1SsV7vSS586t361FxNgsxOTHhdoAwavWwAoLY9/SMcW3vCA9oSrQAhRq9XQrnDRpWm6Y1pveNff3Q5eWHvfXSH+NHsvpKQC/TGLpCwV1Ks1hC7kK8nA8M7XWmPQHB1H+IxypHJ0sXUynPL5zbNzt0y0FpXl/YGOxshhLuUOAYLNWYsRGlOZLv/w6TogBBhjhBAgBC2eAQGAAu+1JV5wStBlbIvCyoJISVFirfEDPcdOKEPfAa9duQGTjEGmwuY+UQFRjs4QvjU1vPkVTApWMCjwto1zjPFSOGMk0zrDL0RKM6AcL7ZRdAMawAAuQJSBEIsyoZtvCVhmbdXxPFlMU3vzbPOWudaEBZ0lW+vtPJOywGMEGA22HLLFBrByarJUZSrPaFFUpJ0Bbw9vHHYnjwUzx2pzJ5qLJyaWjjcXD4cze53mHlJrcMdR2iXErwWZYy9E2+d0vzf9irdJqKX/qIGMg18ekyIHsM2wWnPDvrSPb24/tzWWrF6vzrhaOHG8LNNbstFtW2snuhuH++t7ovZk1g1Un5GB4v1C9ELbX0y7N3c671pt37vauaHXn87HnMYnu53jvfaxwca+0ep8ulFXHdcOgEaO7Xm211RbK+n2ydHmTaPuyfHwUBpP5bJlOaN+N6VnN6PLmyMpYSKoB54v0D6NBWsJzisBYy2S8p+C8nE54GWO53l5niMj/6dAx6hVin//SaHQigmOe28URYPewHfdVnMCreyVlIBmga+QbigRnHmUOkqpJIm204G2cm/gvnVm8fZac6ZQNI0tSPQpOCApAba5Q2wYwXcIjJUvyc4PWjw+SAtof9zh3OUoKO4fRBDCGXMY5giBFYyhBD+CUc/Hwqk03HWYEEjQrhCcUYazaqkAx6WBEZ6hwiI1I+fSkvQpscQaRojDuS8cQRi3hBJiwCqNnIyVESgIViiq6/05AAAQAElEQVTBsDcczGgQ5um+UNw81zqI61QVRhoRNHCdGgOoE63R51M4bEqBMiBScrCB4zYrjcmJqempmfmZudnZhfl9e+aWl2YW51oLM9MLs7MrS4srB5b2HlqanV+cml2cmZuZmqaO6KZR3xamiY54Kcmb78/lAggBQaqVymS1iTazOYqe3MBDBxgW+rziZtofjxbi0clR7/bNVSN6UoxSJ0od1KwGKwNp65nBuURdV3SyZzy8Y6t99+bmieH6QrF26+b2iU5ncTSsFSm1UhFTUJtTWxAob4p44pDeXN45Oure0u/d3usdlLIap1lWdIGuEXYlLXqZ5ITXwoorHEJKMzYE92yLdgK0fHxDJwXNCbm4VqthL4PBIMsyzjlF28LnNzVeWHtv6jH+ocERRnGTZ5zjlPf7fYyr1arDxR8q9LIHY5BlcO1QpB6LLiOgNSL7iavpaKvfDRTc2mq9a2nf8eZETQB1NKeMY3WLfy+A4O+OQePvK8KWFexOjKyY57kkqgCTg0xMHss8lWmmZQYaxVdWI4uqQlnhJxq2hxF1Q2VZoVluobBEatCaFgVNM6I1jpRphYvJMm2F1rilCJUTTVzmutQp/5GBNBSHRrkCFJYCphEvyGoo4FtDh8N5z7lxfuroVKMO2mYJc4Lm/Eq93sBvL4K7ZCdgJWs1YoL4U25ttjk9NTcXLsyZmVan7l0NyBUGZwk8rtQjef6Yks8QezWE7QYNm/XphbmFubmGH7qFcTLt5yYoSrVgm28+4DZmCDiei/5w6LvawGp3cGa7Y8JaammeKWp0YGUjHyyNtpE3fZ07oPBEEwuaCKfgHljX1R5TTsJ5H7dmnixkg1t6W7d1128crJ/odfcNx81MMeMUxJcQgAkd5To6MMQrhAWWVfRoKe4c6rXRoZ5PoiAdG2rGzeCyR09Hw8vROCGkusPIlKBhlJOAJlqiTL6xf7jHIyPj2sQErlMppYvW+v9n5DdW69+N1hljePyhFG2M4M0U3g94ThleSRYsjAxFCMNYK2s0cHQtfXcjizZ7nWIUTwu4YXbmwORks+LjCY8TWhqvBXQrX6nNl+dLWVq4VgpJdDef0p1fV4DLrWCWU7zKBYxLMIl3BEoxfEsIRx+ZiWFWWCKAeIoySaghhDo+czyKng3zGPUYcxkRTgnmUeoS4gMxueQaryPAFFIVpRCoGcoZCr7TPaAUxJY+MsaYUxd8/+zU8T3LU5TZLIrHUWEM9bxWq1WvN33fdxwHWyCE4HiUUk3iTPCwUan69ZoKxKbQz8nRo9HmJ888/bHTj/zaEw/+yhMPfOTpb37mwjNf2V5/YDSMtKLCEVzYVKlB4o1VOFRiM8Ku35RAFWlrmBChH+AA08R2BsOtcURrtcySOC9Qk65DXJOHMpoy2dLYTqc2VGhdPMX7DMcbI9zAlW5GeTuAYSA5xPPp+NCof3jUm43jZp77moB1LVSIrQjl+oXry0BoxxJmqOKQV4toKhnPjkZ+GntG8aqnJ6qb1Dw3aF+NRgoAeRANHoVBIa0trcOU9o1PbyxQP9i1Jygm4jhGz0kIsSvGG9vxd7t1XHffbRHemP6RR64LKNCoiSJWcpISc7Wz1U3GK4f2ToRVmxXUWF84Ki9AGzQItIPSCIgCkgNNCcuAlHemSjI8LQ5VtjrcTiN5IIQf2rvy7oqYX39+r+2CzDLBx547znNidG5NRoUxYGzZUAFQGIuPxBBi8erAFIakDL0Yx0X+zcYuhW4/B2BS2yLXoAgQhxIXDNE5SuI4IPQgJY47zEaRjkejngOG20qdeYHNaREzS1Cp2ETuRIxJrGitr6iDHDymcUR14oRF1cOvfBEF7QvqcRSFaulqTbPUFLmyoLiDo81kQYlthd4H9jfunWveErqhhM52cmm799yli51+ZyTJUmv5tqXDM35jXLRHsOVxvWCrcxNicqFhmtUrBXzzWvr5pzZ++ZGz/+L+x//9xd7Pn2//1mb2pa75/NXRp86sf+yJiz9//9NffKL92Ka+qsAEzsLk0nK9PHM46M8rRQjBHRT5S1kDjOIupSiO740G9nFdfMd+X/XLwsVZSifS3iKllsOjFfKFze3ZcMEbF1SSUYUN6vlM0b1rq7N3mHV9NhZ4wqG11MwN1WIXwVsjLxyHPIr3RHohLiIa4Xe9qjPeE23sH15pKskLGTFvGEwO2URB68CraHvGC5BoEyWAVoDwCjWTdFhNL89nq525iUhWyShq+Gwdap+K9GgAhnoztalZWnGjlMmcccuNcaV1NGUGRac7u3aZwEfM9HLFpUHzxs81hfAROXVzQ9GoGEiP5K6NA5o1PFFzfde6ocG1gY1wzUROcHXmWKzu2MqUqTbpcDTorG3WvWqjWovyKLFv2h36JcNBm3sp/Z9EwlqLyxuBCSllURRoPoQA7sCYiWnUwm4aCxBSUhvmXAdJya9Rlq/3O8PMNhvixJ69t67sS5IEXW+s5nLhu65LGbaTypwyAhSwPYLkRyBTspDSSLy3LTPhZcGie40W/bKc75BEgRFYIB6NCllgAqGl1Ap/Af3W8qf8M2X0wh/FX66BGWAWUFR8NAR5GzQFvxY6eI0pPGYYsnjLsD2UHuH05gN7V1p1l0ASp8NoNErjQTTuDPrtTner3U9SaDXre5cW5lqtRj1sTFRrteWCVZ+P1O9cvPqrzz7+sQtPf7m/9qRNrEkIkZxp1wHGjbZ5ko+HUefD5775rx///V96/vkHsekKTO3Zc8vCwSO07jC8dcEjRMnLnHMUFfWJ8RsNas118Xr1S4wlFiqVClCSGrjaGYyVzBkFogloZo0wLxxQqAFhjOagOMbaljMHlmnAssQWVSYDIvE8xAneffi5qqSmgdxmcgmKUuA4wVYZXVjICU65TtASLWE58EITtBmm8gmqPUOEBkeDZykHqq2JsmRrOCK7gVH8BYBd5e/G+PjtML7QDsEBaFDGlrdolOSU6YlKteF6LkPutkYqlaVFmhTomCtTpXwiCOqV0PMczU1i0qGKp5y6IyFL0kxlBToLFChjvlueJ7690zdTDn0zDeY1jQWtSimFjIxQyuJXXeQvZDfMx5WP9odpxtgrtelITrUYZ8XaoNOO+mgpN85O3nvw8KFDh5q1RpJnm2XY6vb7w8EgGo3X2+3NXner39vsdbZ73SRLAa0THSVrsQvsDmMEJjBDSonp6wILvJBPiQYrtVampPWwVnOEw3DNGTMYDNrtdr8/SBLcN3Dpm90qxOIixyUBrHRM4KU1bwggDUiG33xgkA8T1IqxOjNOLOeVub0SfHBu8shEpUVN1hv1Olu4VjUjStCCkmgUb3Y6vUGXEjNVq8w1GxMTzcZMq6g4VyTcv7p537Wrl8ZRGNRPze69d+HQrZXqHZXaLWH1Jq9yo1+5sdI4HlaOBBXdbD4T9b+0fvlz22tfH8ZjB6CG99XlSQW0QYUwQsUuI5e3qUgzu2N6o2JS7lComG/F69UfN6gwW2vUQfDYwumrl/tapZxrllMoHOReY3b7EgZ8ZQpHFo7OHEwYLaQUxqDTzFQv1JFnFbquYJ3COFERJLqhWebSnFucaUGNoxUxmcWzGUdyiwW1OP8pDWLhp5YIWcyA8jQLNMObL+xOEKoN9JLkan8bx4+ftFH1Fu3N/kHYle3bY8OpoVabQqsIdCJM4hEVcmOSCJT0HHdyYnJlZeXA4UMnThy/6aZT+1dW9izMz7RayMiB7/ieEwZutebvCaZC3JUKqbFBl0uqpVZgysXy7Z2+mXL+U2RksxNwFpFwkeCQkcfjcWUnYI5SCl9hEUxQ+or6CcGjlisgkZH9eJgWeQ3g+MQEaNPttJ85ffobDzz49a9//cH7H3j44YefePzxbzz8zQe/8Y2vP3D/79//9W9886HHn37q3MULW9sdtHFCAIGd7sIYwC97u+lvj/FCwpR1yje7QqKcBiCNojiJN7Y2nnnmmSeewA4ff+qppzANgC8NELszEkIMpYZQXIcaVyvQHQu3SD8UHaoSHTkak9yA4kbVidkfurdNN9++MlXViRl1Bu2NwaAnraG+y3zfMMuYKKTcGvQ2NtbywTDg3K9UpM8e6JvPnb/0uWefvLC9safR/MnDp/63/Tf+g9kb/trxm/7KkRv+s33Hfnzl0I/vPfaTmD5120/eeNtbpg62bLjZz++/uvHbFy48ECe9quudOhgGAc6CVZoQIhgn8IKbVo7/jfyjtlTOt8evV5+CUJw+N6yg75cAXGy3cyEywQ3NKEihDTOAIqhyuoBrqhngRzolNF49SQ6aYQmNIho0OCUJUrSyFElLGckZqVf5bNOGrjSaSOUAXlLg6zxn2HjOiDZY1gthcsbW62hNXiE5odwSpiyTlhliKRmbYiuONFjKGReCMoYld4dPdsxmN/2tcaFIrlieuSqvGNkQbDL0p+vVG2+55ciJU/sOHp9bOVhpzVsvjCkZWiWma+5kNZyoTE1OrMwuHp5bPjq9eLQ5x5UjE5XEWUnDDkGTw3Vq1Xfo+FsF+Y/0eWed/kcq+x9LbIombgyyGK5w13U550h/+DFXCF6r1fALldl5q3cCFn6lTjggZeGSIE7oS5Vvra2NO93A2Ea9Pj05ffDgwVtuueXuO+/C+PiRowcOHMDEzTfffBN6BadOHTt2bP/+/QsLC1NTk7tWTsgL/RBCtP7OjExKAiVgCdaxhZIItFPkwTAIp6enV1ZWjh49eurUqZMnTx45cgQIvjQ7rVtMMgvMogooVqa2fIkxvjUAdgd+q8aFYXo85RY3LDbuODx/eKHZwK+h8agYD9MsLtAB4swKUajyX4k6yJOOwPPnVnszHo4cx1ckuJjor125+M326kUdp3VSnQtX5sIjk3CsQo7OhMcXJ04sNY8tNA8vTh1cqK9MerMz9dkaXnW0qNfYzMmjV9vfeP5q2yBZ4dEl9HCaGCPlRlQOgQAg4A0OhsB18Xp1S4EQnEIucDZygEGaMS/Q4EguAY8fBqeGFZRlTEjKDKEMd0EwhhhNjWJljLrAx2oBQWqCnAToTBIndng8Wcv3zvHlBagGEt2LLPe09ShYpgqSW6opTrS1rBIGe1bYwkLmVlLFc0YKRiRYrdEkCXaoKYvASGsso9xBOV/QOoMXEtdVhZMav7B1YFNOMFtrzk1Mz08vzs3s3cSbmdyeieVTUf54lD05Sp4ZJ+ez4oubna9sDZ4YF1sATIhWbWKyMhu60znhsYZEyUJLYzSCoEzCuW6nb6ZMnJ0303D+6LHskiwaHSaQjjGWUkZRlCRpEATVahWbQFLGArsxPl4X0ubKSCQKjzO8Fxv0+p1uP0pi5HoG0KrVVxaXlhbnF+dmV5aW9y6vzM/MLs7OrcwvHljeu3dlz9zUtCccJRV2hNSK2O2FEGKMLYpi9/HbYyyAVdBRBFIuLDwcFkoZMEWaalynhDYajfmFhfn5mWaziRuMJQqIAaQXix4VEHR+LC7vkoeRAH/SLgAAEABJREFUcewO72AvaAfYHiJUxI+jVto7Hsh79zfv2Ts1HTj9uLwGGYyjROKYuXEcQikDwrTEoyhWV4wQLnyv6tJmB+CJrcHpjfYmUDndiFrhGd39avfZL3UvfD19/smtS8+3L18abl8ab58frT892L6/fe1L5x67lHc6QufViq1Mptq7dL578elNPYaKH9TCiud5OGRdSBw7xUFYi52+odCEXxevV6dGacbQ0TWGkjg3UhPHq1hLFTXYBU6TBifmHm5xY0dkTLgFcSThCu2DoBIs8rFFlVjPup7mCJc4hDmF6+WtCbtvCWYmdVjVhlBpHQ28NBekcjQVVrYPxg09d3nWLC52Kq1tOolfh0fCZozmYBRYw5iitCBGWk0YxYsLjA3Ysi4hjKClYPI6cCyvOH6rPjE1OVufmnGa01lQ6XN6NodH+vEXLm/++lNnf/aBx/7Vl7/+r770tZ/+yn2/ePq5n3v8iZ/9xsO/+ODpTz63+vW14cXYjIGoKc+bn2zMzDQrtZAxFygGS+h1unxzZb35R/gt80UIkgllDI2KGNx5d3xhTODFKxJ0tVoVQuyWwYpo+hhfF4ob7jGB5o00kRfG2KjI1wcDhWkAawEbxopouYwSTilRBp3L8hHAJRSdc0EZyNIhwWIvAbu29jsxsiVIrjvFCcFucAPAjjRY3FeMMfiCMQb4CgAf8RUAlLn4AgB7RyYmllJbekovNUUskhwwU8Jvxwctf9dU43sWGnc3xSyoPBlubHXxI8+gkBnlUniacADqMopX1wIpX+FBl1QbzcbEjAR6daCf2h491y3WYjsuvCiy/Y1B5+rWeLOnRmMYRyROaJKyJCNpBlmSx9FwOOysXx12O8P+SIJLqrObxHkmzy8HgF97cFJCz99VCzEoPQVj4Q0OplTGrkr+UPx6dYubrnAdpBjKYTyOQYNDXKJwXqzFPtChJSLhYuS4Y+El3PELcGVJykwRLEQMsYYQPMxwIQkyOyVaGM2UFdYL+cQUOK6kzBLBLCeGovkZsPibWpw74ljj+gCTVaTvTjC5HcxtsmLgksQlBWeaUCRlCSbXWhljgRC8CSEE5SKkXD6UviJvcM/3arWwNeVMTWaV6sVCPbAx+PzZrZ/7ykO//ODjn3r2wlc3h4+l9hnwzorwkl99LFYPR8Xvd8e/dW31F8889zPPnv6FK2c/0t5+Vuo+g3B6Ym5qeq420QwCRmgqC5ThzY1X1OybeNjIWXznG5FSSkqJSx1z+v0+JtAXw1docJiDxmeMeSU9UAe8QDiMqjRXeA3HeUHIdjTe3t4ejYbYLCUE1xb6rwpv1gAEp4JSjcdIPEgCMASjjuNgpwQAAS8GzPkO/aJUWOCFstZiSbsTsCnBBQGCOUYp7NpxKN6NIzMDsWX8Qh3YJWVNAIEvdrOxCIFSjFbBbp1b/MFTp96/b2WRSNVdb1+71u4MLUcnzGNeaKnAhZrnuckLqpTnCK21ssoPQ3RnJcDmMFkbZWljRnmTHBoLZPJWb+/3Nk78+PTN907f+p7lo+9cOnzn9Mpd08tvn9v39tk979tz9H2HTr11euVUONVUwkoycsRpnX1uvPFZnQqKpOzh6HBcekd1f0gD8EYF3HWui9erP7QQzhwcC6o9STKrLUOG1ci0mEEBqKZUUpFwvLhgOWNOScfAkCwNgR063o3HnMTE5BZwUmRhVWGspoI4ibY5oCELQQUYWhoKapCR3BACjFF0ggE8lrvu2K2O/ekelWNupEMNfkmjoC0akcJtAxNoJIQQoAR2AtkJO8nrRDTwWBjSWqgcv2vs873+fecvfvbpp68kclOTcdCUk3NyeiGutTrCXzM0cqswNS/2HlB79lyrVb6ejj5+9fyHn3/iC48/fHprPZNF1femqrWJSs1zXFVa6HU6fTNl4dy/mYbzR49FS2OUxVjh7k8oc1zgAs14mKv2MHYon6pNOYZxZUPugNIORTeDEAaWWUONJbgaNDVaSF+nrDDU+r4J/BhUnMd5nmpp1ze21ra2I12UlIfUy40FbWxOifS5dawmeQHSggKUxAJeu6HYxjANllPqc47uYxcajYwAnmGJsPgphhLLuGOAMUJtNHYDBwjuFtbxKv1IWeIIgKJIDWARKkHhNx6woPI8ZBNcGl8UVvdzFWtuB3YQ+z2gNjdFTPNBRQ9qmaTdqWT7hlHn79544C8fXLix6jMgq/Ho2XF3nWRpjQhwrSVSZ0ynFaNDQs2OB5cWSbMeQprVuOsCFoAr651L7b5nbBAb/FA1aMCoMjy6vyUCpiwA5VGUJQqu9ceSgwSQ4+hQszE92VyLtqo1t5LlAmzsiryvJh+Ni0LXAwdP2DgmlzPcc3SeOZRYAghU3C6oxQGVwKlCYDcoLQIT+IgYRUNpJRWcoA/ImKJUEpKBlbyqWWiYqyjPLUmAxtzPvPqF9fbTl9buP33uy088e98z555Z29hOk5xD5NDCwZuAAmzqomZtGsm4EOXAsK/rYVfAb43zSZMNNieE0yFwjaqw3hj3OiQAB7/RViKUYmFAbFH7Zmvi6UbopSR2qhRCX/quZdKBxDeUmQZuUTTNJsXYM05hcJYGXM2cXOluX8MPzlYw43NTd4csjylMVFuVtvKCdJTGm6JKT9321DMXwlExOVF7ADbPTTVqNm/IbHbY6I9pince4w3FuRMVYHQhSCaIJBYNGc1UclIBylBAZhTRoHNbRExk7iTx560/Xy1c95kh/PaT7Y89vvmVdv68W78Kla7XjIQ3zNV4EOm4CHJaLQQtnCKj3XGxOi7GboMuHpQz+9foxMfbq588f+73njvTGSVVL5itN1xBXXSUjXUYxxs/tE9cnkQbDkSQNw+PvXlG8q0m/xqf8bJiVIYE717r9bq1VilVqQSYQKBbgP4GY2XgO0EwAmDQ00E/Aktib/gO34zH46KQaZ4NBoMoSQiSPhV5kWuNpFxSBBZjjgNldcDqlALFlgDQ2rEja0EZW0hNjMUcAgQAMB/jPwApMzEXCMFX2LvBd6QM5S/mlsmdMgBJb1iMU5BEsMBzqsKpMO4DFakqPIcjI9TjxFvfbo5HN89N/eDdt+9Zma9WvFzl3WF3NIxUbrQEBLaMeKFRKKWFnUCBFEUhPBc4nqchNdBNxoqTwijURiiEZ4iM0yRLDQXVgKfM6MF463cvPffQ5pWntjvIy0G1oi2V1hhKEMqakt4cjvvZKEtiKQsAjR/6GbeUWUuIIdTSUjlYbkeGVxNVw5rHPdSqLqTNc6oU05orLcc9nUV5PJZJEoSVxsTsdj/+/Fcf/ORnf/eXP/5bP/3zv/ovfvrn/80v/MrHPvW5Lz3wyCNPnxuMYuF6tVqdAMsyZBRRDUKXC3iNQeAuSjlWQkOoh0G5zeCBiQNuLZi5C00hZ3zk8K7joBIkjtdqaokgpLwzZgyE8MZKpEZQQQRGfKJar1imN7sOE/ghQRMyyDJ0GiRnUZKiGkP0ig2r+a4cdXVn28isy0l7fqJv4+o45jYfThDhiwpwY0BnSjh4C22zPMdZRqlwPyPoYKPZ4QLAcx+uCgs4llC4jaDWrDRE0IiAPDtI7zt3/puXr2ykMfJoqdfQrYAN8qRZRHuoPBXQ2xruHQ33Ayutt1T4cZ0eSKKpYZ+328Wgr4q8Xzjn+9k3V9tfOnvxucHYeN6e5b3ztYYvHLR8rRQlhAukYmqs1QRFe5OAvknG8Scehue5g0G/1+t5ntNqNZFNtJZI03InoDl+CwwGXQZqweHCER6nglgqkSC1xu+E3U5/MB6VXAnEaADCjSVaWYTRuLYwp+ROSoDBHwRlQCmFfVpcEEg/FiiWsmiEO1VgJ0FKIsYUUIpSlIXxJaXYCgFSxoTgSsEMZOap2kQtqDLiFAXEqYlznUmQmjm+Q9LU2d5aHsfvaDb+/JEjP3T04DvnKtMhcFCDTntjbaPXGerUUsVJQV/OgDjkshfsFIATmqap7/vUQR/TjJReG3Zzj2mGUhpH2TDXoaHaki2VPTeOfuGbv/9Af+OcyVaN+urp019+5NGehk6S51YjpwOnhdHIRMRzcmo78WiQxikAHqWJ4EAIOmjYNYVymJh4CYbALl7K+ZZEHmUFDj4vhIGAsQrnAaWO0TM1v+HSqifCMMwK88RzFz79u1//lU9+9qmL2+t9ZcKpcGqP9aaeX+v/9hcf/Fcf/vWHHz29utEzxCWEy0yjQA4wkyFhfkuHf8SjMMJhDjKLAJiqVXSauQ5XFKhB15NiZUtAExpxthF4F2p+zGjOUPE4To3bSWlJaCFaVzPqZKg7iI3qFUkQBDyR/TOXcSeuV+pAnZjQ+uKyOzU91JqEAeSuy/2ZmRZJe6y/xdNszeQXZhqc2mOdtJEPe+GYE1vPuSGcU2E5RWNijPm+jyrCRJplnWE/JVCAUThZRc60qTgB0nGzMpFR/1w/+trFK1+5du25Ihu7vsQDZ1rIzkYl7h9y7fsWW3/1xgM/dffJ/+2eG/63e07+94dm/peTy3/35iN/4/jBH2pNHNK6kiQO6sWb3Sb1Z6TzhY3Bp5678Nwo8113xqvWgooAaqRC28ZFCoyiteDUo8beHCjn/s0xkj/hKIQQeZ6Po6ExqlIJqrUQG4yisbMT8C0CLeAlyCKTMgejMcfFwAUBprV1XR9XCnoUBvAlJHkmtTZgCWGUcgtcaoMdSamAgOMJsEitaFHGWqwBGLB0gYtHGWIsBWCEYKa1FksAspy1QKnFGMGwR51lmdaAmYQQLImgZXjhIUUekhnynaIUcCy+F5Sj80Ueh8l4Rat3tCb+4rGjP37s0K21oJkXWZGNep1uZ7vfG2aptppxHBN42Cyi5GX8AUBuwN/ykRAcjuO5RCAj68TIdjLCQy7xmNJSjSNX2oYXur53dTz42vlnNte3G7XWzcduOn7oeL020R2OHz99hvhuDtoygqPQ1mj8FbygtpfFI1mkxhrOCRelj1yqihBSkhPKgIAXgyWAePHpW3+r1SpyCrqRKDuStzUEt1OFIqZRkkQ4idwLzl5e/+TvfOmLDzzaz1hsvZxXtFuHcMoGE8qpx9YdKv7F+x566LHT7V7senXPDa22tlAmU9/a3x/1LBRhhOPhgQBMusxT0mVUgWWG4zAssWg+aDYxd6+F4XPNWtevDB0/oxStyUilUelpUmQJMI8IgeedUcBHLq3MtAjnLMr7m9vM9UkQSK9C9u1n07M9YyLKthLdQ0Ns1bMspklCMzlOJd6CnTCVt7XVgUGfqJ4fJ9WMMNcL6yEXuIWBQZvWxkqFCTQu1/PQonB3tEahU+Az0Qir1coEd7znetH9l9e+vr5+hTEzM0MbdSVl0evfNNt6z6Hln7z52H9xas+Pz1TfJfJTg7UjG2dvXH32jsHqe0z8F+v+X923+JOHD7xjdnYZjOM2c7c5qM8971a/sLr9lbOXUfKqV0HH33c9CqVTgqtAW6ONIQS1CG+OQL9Lw/gz2K3hAsPqXTcAABAASURBVM1d4rWDsabRqPuBNxwO1U4wxuD0k52AFokQgqL3QKzRqtCFNAoXEUXaMEBzJYVwJ1qtsFoZj+L1rc3+aBwlhdSEcyoct+STsjkATowsDLYAO0uaEKCALShLrS4vLiggB79Af/BSYAxrI5EDY8YYdFE1MjLWBUB63y2184RFLDBFHCs8dIq5wy3eIKjRRt6+OpmOb59u/sjNN3zoxhO3tBqNIie9brG9tXbtUq/bRlkpcxGEOpyiYhhyHwIbR67YNX98RGAOCmPxh1FDSWF1gSqhAEQxsMwCNZYQhvvBSBXr8eh7Dt56lE/Wxho245OLh44fOHr6zNmC4V0NLqxSYGwNcCCcKkZSq5A3MYfsBMxH7CQJtoxiIF6QAekYa+HrV4AyWmqFB/8CiHF8Elad+qTfnMt4wCpNWm31M3364tUnz11KMl1f3JMTPpZmGOeDUTSMslgD8ateo3V5q//YsxcvrG0Tp+KHdWsYGOIJ5xW6fcVsI3Gy6Cgdo9RVgBnX41IZ3OAtBzQCrGeR8WjM+LofPN+orQWNbbc65IGkvFQIGNSwITZVaiTYOBRJ3S/qHquHeRIjX0NagBuISlPVmtCaNBOtLAhy1+1O+OlELff97STtFUVvHEMCzcy5pe/fONDHRuP9cTSX5NXC+IK7dU8wgZOpsjwdjqPBSCYZuh/T09OWUJxWNCiX0Wo1rLYmtMvahXloo/3IZvdSpvJqHXxPZ0ld50cnwvcfXn7fwfl3TnqHZRpcPG2+8rn4c781+tynNz7x0fav/0rnI78w/p1P7Vm78APTjR87uPJ983Mz6I8ko6FUY79xjQWPd4Znu8OEk0otrNSqjueiEqSURmlS6qo0QPx9EwC1/SYYxeswBKWU43Bc7cNRP44jPP01GjXh4HfjsFKpVKtVvFzG/bnVak1OTk5NTbUmGvVqBR1nrXWWpnkuiQGHO2meGQ1+JWy1poTj9oeDjfWt7a1Ou9MfDWOpgTFwXCwo0KQUPlvc5hU6IfiIJm4AtIVCGZCa6pLRUCQAwLcYG1ImCN2ZNWsZY0bj6suNKS0SyxjAVJnGwvhjjKm61oHCxD3VXaPd9Ym4sw+SU7764UP7P3Ti8PsOzxxsiBBUNux3u/1uZzwcjAvs2vFFWGFeYJFncfED9oxNwi79EQvlMigzQFnDHFHgnQgAA0YB3bIApdBSIpHj3YgCO0zjKEtxL6o1Jj5w0w3VzD791QdP3//NpuedPH4gztJxoXGYKD+xFkeNixHTQAnznJC6HqFcU+R7Wp4ZUARKCEMZMLUjQhlZKEV8Qcoy41v/EpVJnN7Qt2Glb8jZ9uj+56984bFnPvuN01975vIXH3nmN7/09fueOD2SBmo1iWNxqRMKpxY6jQqv+sShuUqSeGTC5oWt7jMXr7VHMV5a5NoYIJy/dka2TFIby9zawgc4MDlNs4Ia3NdLRsaBMAPUgASn44SXw/oFv3XNa/adSi5CIhzhctcXboX5i/MT+/dN7d+/dODA3NKy7/u97TZHU8QmNOOVCp2YgGrNW1xcPHFy4fCRhTtOLh0+QkV1s2AXmXs6TnRuZnpqesuCyudkdttYrhSmYkjL0mZAtVECaCOozDUnZ+pNj/I8SYeDgUVFFQqv2AQBHy9DAnc1K75x5dKj/f41Y6RfMcCKbt/pd0/UvR+66dBb5utHWBGsXsge/MrgK1/oPPj1/Lln+bVVee6yvXS1OHem89BXr/3up/NvfO3mdPif719+24yzFzI66GgAqE9e0/SbG+2Ht4eagVMJglqVMqaVQo0JS3C88GYJ9M0ykD/pOJQukOAIsXEcj0YjIGZiYgLNeN9O2Lt3756lleX5xeW5+aXZ2cXZmZnJqemZyZnpyYlGM/ArnDKUAM/ClHLcw6uVujR6iG5FFGdFXig56I+2293NzU6nN07TAhnHgFVGMkAXEv2NkmzKFizSsS6Q4LRBYqKAEmF2ScRY5QXawjy8sgCgSM3GYGGDtICvrcWEscaWAasgbLG5brY3/FF/0ehbmuEPHFj+b+644W++844fPbZye8uvZEUy7PSG2yNZDAvbjpQhFC3cMmGIUECkxf1Fa1KgEAT/AKjd+QEgO9DWoMOCrGqMcQCJi7WqdaoMs6V4mpGM2ZxaQxkF5li6YcE2fKdVq89P5tYkCiqTDe6wcmhKW6k5oARgFHIw9YKgwl28MWG4TSmNRI+9Exw+lOElUrYoSpmBqtz5uV7UnJt0q2EnGT967uynvnrfv//N3/6Xv/bxf/orH//nv/zJf/wLH/vnv/QbH/vCV89c29Cuw0M/N5KQQhVxMW4X/W0Vdwlk1ao3OTvBKs32ODu3tnZ1uzPKMsrwCMHTPL9en98pD4mmAMgMRoZJc2hugWcF7tJgcYgUaxIwSMrasjF3tr3gmj+54dX7Ti1hruSoSyidaWZhuuXPzU7Um06tUQ/qfm5Vd7TUnLKpgnHE3VA0WxnjpN5orezFg1ul4rssjLeL9ZRdbDSfoEZ5TivVRW6fr6mcJPu7UT3KXKWWgK2EgcZ9Qpuq6y9NzhxYWF6emm34IbckII5HmAPUc1yvVkE7vjju3Xfh7CUtkyDkQUUUpin18WZ498rkW2bDfVy3kl5y5sn2Y98cn3nObGzDYKz6yUJlZipozFRrTYcmV5+/+tXPqYfun2pv/tD+5jsXK0tMeTlu7d62tA9tbN23tj5MM+KKoF51HAe1JIC6wKg0mP6zgj+ZHOXc/8laeJPURkLZHYlSMssypVQlqCzOz5fr31qtdaFlVq7RfJxl4xSPgF6z3pyZmZmdnW1NTKBvAkCllGEYNhoTSFKjYdRut9MscxzXw3u3XPb7/dW1jbW1jcFgkBe4FMsOKaUM+9iBtdYYwL6kQrq2GLAEvoEd/sX0LjCnfGUtJvAVirorPGbuYrcYxpg/63mHJifvOnDoAzfd9H033vjeQ3vvnGreSPmsgTDJk/bGtasXLly7cq3bGRa4KXlIMQaJWJlUqUyjIGjs0uIHLGwOShaGnUBe5GX0ER3HyfOcoH8HwAmtBSHRxmVUqSJBXRIjQt8JHFXI/lb757/06W1P7X3LDcfvuflSd/1r33wgLfCAbXm5u1hiLQVCsXFtCCGoRp86LgDXhGogKBmh+ALxkgA74pSRJWX8Sn/98eC5C89/7qtf+eVf//Vf+vjHv/7AN6/1xjqo0umVFPyBZn5rZnJx2QlCpaS2ihLlCOC+YBVBXQZWZeloOGgb4aJjOIzSUZJYQoNa3fWD4sXZfKXevz3fUGYZUTgMYomSs40mkVoQCi/o2FALRBPcZAoqEi4GbnUkwoi5GaXKgtRK4cat8nOnn7lw+vRTjzy29chT3dPPrz1zduvsBRdnRSqZZEQ4zPcHad5PMtw/rq6vXzpzZnT20tXTVzYHcqtaXas4pF5tch5zca5huiQKe0MyjqySM0TsqdUYpTIvkuFYZXngeEtzs0cPH7nx1Mny4tgPK0FYrYWValUCDKy61O+MKJEucjX3LexpNu7cv+847hfoZvQ2N557avX0E/0rF3me441eI6x75W1ard+LOt2+74mFZi3Am4rTT8j7fv+ES2+Zre6pup7GsdqRNGtpumb0IIsNI57vM0cwIIxQVBrHDRveJIG+Scbx6odBrTIl0RCC3ogxsuBgq76XU5XL1PfchYmpGa/a0G6goJqz8/nwS1sbv3Lm8i8+fO3j92385oMbH7/Q/eh4/Inu+PHc5IQvBeGJRms/Yw2dNz02H1aWms2Q0HQ4tNr4fohrb5wVGq3GZ8ZnA1tcaG8/e/nq1a1unFlFNBceNW5csBRlcmA03Hz3bUcPrTQmQllEq0n3vExWwXaA9Sy0uR9bPzMi8epaRRdBbo2LUdsQOxhSSoHhYiS8AJIaV+t6jd9+aOUv3X3bXzm17yf2t9476624EDCeKXOtc/7pjWcf61xdlVKjJ+X4mhQJDLEJFBu08igEnAvKUE8UuCawC/Mi8RGkDAuCqXE25kHQ7/aFggVfrMxMJGpgIKiJuWmz3OhPNNJJNYLGYsvbV9Fd+vyzGxe72ZOd4WObW1tReuOxU/NArIEwcEaVaHO233WuNOOr7vq5uSW3NenFmRwVQ+uYlGQxy5VvBxC367YXmIgpZRUeWh2gCEa4FaLT76TFsFa1jZqdmw737Zmbn518vB1/5MGnfuGrjzw3NHbpKCzuxxoySQ3zIGiAqPQi1elGOtPCWNxhcJfINA6Vlrch0lpJrQ0YbTQdASpPkg51crdOYhgO5cCZ8C3hBJijqS8B4SrDASlXwysEn1LueLG2nXZ/grnzLrv16FSRn9Omwkgl8vmlihxzNZ24M3Ez1xOPNkdfnTNfmwsvB7NuujAxbiniXJzQvJl6nQt7os1acqmWXG21Lx+uuwPTjcy15+MN5+CJiYlj6YNr1QfOT17uFOfO168YWFWRrl1oLj7dXFyr1LtqU7FzXvP841V9/5477tt/1/2LwSZdW5mu90Foj60Oehe31q9udy9cW7t49Vp30E6L8f59tWOHlvet7J2YmLcA10byqTOjSO7h1tE5pYVg/dFxAaccOOH7tUzIzVV++tK+i8MT2qt4okOToR5DPCzoWE3Scct0si4dDJa1U8/J9vqaWusdEo3b5+eqIhmYLTrj0Wbj0rXeE2uDBGxVWF8kqR4nzOSOzWn+Cmr+jy+b/scn8p9MYkIIpeWolSq/GmEac5RSRBahx+u1oDbVqC/NZHXnbA6ffG71Xzz01M88/dxHrlz65Pa1T3SufXT9yi89f/Hnnjj3mcee+Z2nn//KhbVz40IFrLWyPDU3E4Y+XkCjk4v3HlEUoa+dK2ms5ZxTwbFjTcESkEbHedYb9Ne3ty5cvYyJwmgDNtcl3e1f2fOBd7/3V/7F//nz/+gf/POf+p//2x/78x+45Zaj9XptHMHqRnHueXPmOXj6mez0s+bauhiO5Xr78hOnlaC5VqnKsfcdDVnQhhl6+/LSDdOTS54f4kYUxYOtze2Ll9bPX9ja6o6GsZQoHd7HWaPBcbxqtb5T9zVEQuAp2MOO8BBhlQ4A5mrh/npt1L0YjVZT07U8FTaaUsWt3P0LC4fedWr/hOpvPH7f4PnH9/nwtiN7j083PK1nqO+MJOkpkbu+9ifc+p7p2aVmQ6M/KCX64Hj+MMZQCxQIqrLIc1UURiuLO0qemjylSjpEz4XevtnWytREsxLgjdLM3LTw3Ha/+5nf+Oz5py7wglMW8oKQ1DrUm6hMMG2oAWKBmRdHTZGIwXVcl3EGpARjAtOEEkI63S5Q4nlekmeDeJxrWYCJZY4zaygoCmWClLP8YnPX/9VgFQY8K2UlmzQCMe2HE5Yag3uM1NZgL5aguTBuqUOdoeNuB96Vmn+26V2qu5Fw3NyZGTkCe86JKbjUfia9AvWHtiz1vIJmnvow9MRAZ6vR1TNw6fJSv+g74rmW98hscGaidqVaW68sxJpdAAAQAElEQVSGOXVbMRvmLBVe4jpjbrRHWhP1Pc2JJe5EcZSmKYqJFjuMo+1+d21j48q1a5cuPb/d2TRG+xXcgGCYZf0sjyzFaeLGuFJOELrcqE1XPY7qpHlx9hpsIQ9nVCo8buQyU9TYituxSepat4q+di3wQmaB5TgG7cXpghcenpxZ8CqBNLjVccPzzHSjJMoKLOU6geuEBOdNo6XDmybQN81IXv1AGGNIxLi88YzPGMOKRVHUHLcZhvVmxa1Vtgh8pSt/5vTVf3tm9cm8fg4aq059s1pdm6ivNVpXvalrdvobQ/2Fa/2PPX3uI48/ff96v0OhMjM5tzBnKcGb6P8fe/8Br1ly3YeBp9LNXw4vv36dw4SehMEMMgEQAAGCIAiCJsUAkJJ2vSt7vV7JXnu9a1tOv3WQtPbKkk2LS4mZFMUIEgQD0gADYDAYTA6d+/XL78vfzZX2fO8BYwjsoTjEYIjQxf+rr27dulWnTp3617nn9oCj0SgrciRf7BxHAUYNp7hXFViNziYjpdWjNO6NBuu9/as725u7e71BH6Mc42kaCnLuyMLZGn/TiYWffNtr//7P/I1/8Z/9R3/6v/zjp3/zN69+7KMXP/YHT/zB733iX/76x/7Fz//xP/tnv/+zP/s//N//w/e94S5eq1LPw3k5jge+C5zhIRBxt5lBOJW8F5dbu/HG1mRze7q7l+z3rOGuU4nCpueGYJmUVkmU92XbA75BOtQThsu4yOOpA3CyFj0w31mt8XpFOTVl66qEWPZ2ST89FZPvObP6tvNr33v+xHvuOv2ee25/8/Fjpxq1FrMedYQUXDpu4ZERNLV3e3fhTKWitMnLrCgybeSMnyhwiuqEiIiIipDQAEgwc5pYOwoWatFcrXJybe3E2om5udV6fUVD8NSVa//qj/70+aeuT/tlyKoRixzFhWKOdiiGKLV2jHa0pdYwVAAAYJES0MbikV1KIxUxuKqEABhsTKzjeWgqjSCoBj4jFCU0lBQUPTVbMkAoFJSAtRaMxf5uCgNGKaXxWMlyLVXDh+PN5nE3YKQEW2rQQFAchr8grdAsdqIdP3qmXf3cfO3zc9ULlUibsDkJG4rUjOtBhUETaB1IyAkXxIRaCj0xelPT9RSu7I6em443DbUvNNxPrER/stZ8ttnZDuc2wvqEB43UHZL61GuMfK/PCojIymLndKu9ApBlmbLGckoE08RmWk7zdDQZb25d295Zz/IpIZAAXOkNbiTxgDLHcSLHC6VqG3Om1VipBhxSKspwlLlxbsvCKM0IdYQgTOTEJLYsy8IW0jXMYQ61tEyydH/IJqMqY2ea4VpUjSRhEiw4uWIbw3E/KTRQ36v4bkiBa01eWs3wbZfot53E36DAxhhCCKX0MD9kZDzY22G1Vo144O2C/MT1Gz/78Od+5cKVJ4IWyJooQ55TJAZdSmuoa8JKWU2bK3th84ncfPT65u8++/zD6xu7uHVdrpSK0yTJMhzCDXzhOIaAwWQtenSl1YpYEAxNkgqOO5kHwShJ13e2dvb2BoPB7s7O1vrm7s6A5omryzruMw4dBxZdWAlgLaInGt4di7UHTy29/szK6+88+sZ7bzu2Mg8KMsDMEkO0tkVRJmkap4lNS/SI969d6924MdjbjSejQhXAgHoOZ77ggSMw9wkRWhmllJT65aq3VJoTwYHlaTEY9HRZLDn8wbnuHNEknYyy4dg1cSOIqyGEAVRaU0gqQW2tc2S5vuARNy3lKCtRrBtQyHrkVusuuP5UrzmVB+YwsgB5MUsoGwUiGMMcjKXahrmJclvVrONFK83u0YXltdl31xUZ1XM33AN+uYBHB5M/eOrSL/zR537hjz7j1OadSsswt5QW/W7heJqxcZwJo5nWzBpqNBCD0z+gZfR1jVVIjAbthDFGKbWoYa0FisnZvF9ZrTYW/VpgKC91zQnx7uFZqxlB4MpiV38BsDH2SA2UuZzEUw5wqtG4v92tstLRKTUl44TiwWFAlRolESoqeHQjqDzarT003/hSp3U1qMe04VtwgQojmHGE5cJaz5a+zQpbKjWR/Y2id8na4bgOz3b5F5aDz3ern1qqPdFqxLQpikZpkZErGQnGlflxUBsATE0WhuxEt3k09JwU8jTTWhPGwBXEc7jnCoTreB6ael6oogToTdMbw0EP51KtOdz1GONlGVk5HzgV1KzOLJHMdzOHDYkcEw1I2SJyiaMzvSD8RgZBv+BTVImjvEDN/j2Mz6wGmUUc2pHvUsilTClPvWArTvbT2X+Q46CPzF1iCL5OEC7gOyXR75SJ/GXngeZlzGybCSE4x40we5BSGnh+vdlNiPfoxu6nr208G6ejMKBIdlQLqn3Q3EpNMstK1+aBzK0lolLncwvjauOprHh4e+/x/eEmgOt73HEoZ0AJJkPAAFIADgnaGoVJawBgjHFHoJvqBKFlXFlAIsCDYTIZ7e3tbG9vXt64dHXryvr29Z39zb39nf5wbzId52my19uaxlNtMAG+1HIPWAATnV0f7Ozs7ff3+tubW5du3HjhxvUr6+s3rq9PimQi08QWObUlJ9IVpYdwkriYTpN4iownUR4hBIpE8LTAi5eD4uCIcamD0xwm0+FoPzLy9kb9DctrR7zAZmU/L68BeQzIFzR8rJAXSu/pzD4xzR8b5I/3iucS8oIUT5fii8V4N6QZVYEpT9f8N62u3D/fqGRyGk+SNNayBLAUBUPeVPi+a5xco+Jafn2+szi/dLQ619F4tln2xan5wxvjX3zs8s8//MwvPPT0z//Zl/7k6Rt9HSXCS/EdnNhcZ4XNC6GlA9IFayUQVL/EvhHkq4lTxg/STC1Ix5Roa7TVSb93duXIg7fdNu+GfJy40zIorFcYaiwyLPaAXIyfnjQF5GhrMcO6m4ESRqnPPWX0/qiHxLYcwv0LC8vMNFTmlgkDw8SsEfZGKTQKHhSuhHDTq365WX94rvWFbvtLrUafiqGlmTVK50RmTKVUpkSlXgG1kfEu9PmTe9GY8+bKxfnFj7arn5urP1erJixqZMHS2K1nfsKjK9V6r9LsEZ7mWdWYk5XgZLNWIQDjNBmj+eRotqWUpVa4yqgQVEy9UUObwQIDyJVOtNa+a2sViWdsVhILoe+FEa4YbhuVaz1t19Ijc8mx5VGn3rdkkpgio0b5UcnaBW8XnpOLaQn4gY+ii/Hae/h8HXkcwxNh5AqXp7qMGeSVYF+WgzJH/wNV41AHBwJiUVE3U/G3ZR2q7Ftb7ldaOtxxaDy4VdCYkIixjDVRFAVRRQO/mqhPvbD5wij32u163dPx5ojulSKhnoGAyojJSJXOROqtVjoO8yknJhVsXekv9Udf6k1eyKBS9RoNfKMNpNFJmkopZzMghAFB68FxjdZKKa21QZY2Np6mWPDQ5XAdNPe8LPBBwsnmsH99f/fi9uZzG+tPrV998urVJ65eeuzKxRuD4ZX93ctbG89eufj48y/c6Pe2kvHF/evXNzd6e/3xbm9/Z3+739tNJ4M43tvrJVZlBApGS84Kxym4yJiD7gZjAizFoVEk1APjmBE07pm0L+dPM6mtQsogrphauT8dyizuCvKD50+//eTJO2vtILVX1vc+8tzF/+9TT//9p778Tx9+9n/7wvM/97lnf+4zT/0zxOef+qePPPFPvvj4k9s7wyw2k/0lGr9xpfb6I2FbQNLbxxBQlmXyUI0omMEXaOa73sry6tKRo52ja85CbRTAU6n92GbvNy5c/udPP/fLTz//2xdvPLwXPzNVzw+znqLR0vFUFpJbN3JoJICVSk4UoGtIS6YkNZpajf4qnp4AFAgAxQMSR9NgcTkyVWZloYxC/SweXXzvD733/e9/1/L8ApTKZ8KjvBinjrTC4H18CPBZTUBT7M7Orm/2h9ZAtfXQqaVsbzrqjXs+Bnya9Xtq/hFuozLjqqC4PtipAzRwQmVrJQ1zx+pgz609Wa9/dr75yaXWs/Xlq5X2XhAWLtcctQPG4dIJqqUfxl5xw05uiCJbnoiT18SRx1n3atjOoeKXLJKqWapmSgsSPtuobfliWJZeUd7h+69vtY8RF6TaS8eA9KoNx5lZq5Sa2a3SRum0VHmpCREEAFVUGqsYybFJYXKpaMUX3WZBIAN03yuMVMTZ0603vW7u3W/3XnvfpNPdI+7Yrcr2QjKdloUF7WRabCiz7vBsddG//25YmCtcYSi4DsNdZmxpGUbaYEzVSMscbZdSh1EKRoMGRm6m42/LOvptKfU3ILQQAmlIKYV9YEFKiWc+cqhfqY4AHr2y9/ReOuUR8rWX9mrj6045CousmtNK7obSCQ2t6aIpx3cK2c2GMO6VqphQui7tc+P8iT4e6uAFIqxE2C32b3B7otnAbJcLylzKMWcGiDZk5nBYUyqi7cz7UkZZTTgFh2kG1ItARJb7mvvW8aXr59zJmLs7ybb7093BtD+Ox0lqKAnCIKgGhdLYIcNwmzYiCupLC9W5Nr5jZlohcqNLYw7GJMZSsMz3XT9wXU8wZq2VWhfaFMaU8HITlUUZ5zLXnKbc7hfxcDLUSdlV8b01/13Ly6+rd9sZDHuTF6bTL+vykYlCj/gqq15n0QXDnyjUo2n2+emk3EmXwL+3Er5ntfWuY51FAXhwxcyUupQGTzXDKSBcwepRON9uVVfnRLcy8eHpHP7gRv+XX3j+Fy9f/JWNG5/aX3+qTDZdktQrtl4DjBqVJZQFFZxZI6wMmBS0BJ0Qnbi0KHEIpjA31OILDcwSZZYoazDKJGfnp7Ra4aKwauR123e89cGj993GfQg6lfbyQntx3q1UrGCuBqGsMEgOxBIEGIvLOevupn/EziaIOaF0XMT78dCCrQvyPUdX72hUW9QIk+GilVYWVEohFVfc6CrSZ+Yo7e+40bP12qPt2iOdM0+1j12vtgaBn3tu4YWp14iD7rRSuexHn48an24f/fTCmU9VjjzmLm03zha6Wkk9X6rETVMXI2PKWPdGVO35BIhcdMVbOgtvbM3Ngx1PR9fTIVXGATqLvgnBKaNACM5H6SQtS5wvd/GqzHJZZFrLUhWhV5GGpIz2iX02zq9MJ5kUAL6/uFY9fVvtvvtqD762/sAD9dc9UHnwAe/1D0zWOsN2OIyCtNOkx46KMyf48TVYmgc8jnATAnCpaJpG2lQYQ00k1GS2RLUwTh3BOJu95Wj78u0W5f6WBP2WlOqbKJQQwlprjLF2lh8ycrVatZRc3Bg8cenGFDw3bMosd7LhbS3xnrPn33Py7u9bu/vty/e8/cg97zx5z/vO3fPDt919OuBzVkZQ1mtRbW7ORLUbSfHk5t5ogqYJ7kFijsAPHYwxrbXVSJ7EYdzhAnNCCCWEE1qvNlzhGKWKoqCM+UHABM9l5rCAI4Gjq0Idiy46ddBJyJQRfo0wjzKPUXxlo0YZqco4jl0uZtuGcVe4tVZjfnm5g6Rcb6AAQricCoZcYSnVhGqGyPNcykJrAtOzDQAAEABJREFU5GItVYGwoCizL1f1lupMpmmelERJCtMyH8UJyhPZye1zlfee7Xz/yTN31Vp1wK1DpRDToLatyKXR9FqcTASXteo08naI6pT+3a2ld5449d5zZ85VPVKMJ8WYdyqUUlQg/2ryHBcXq91u98FuavP0aPrpK5d+/9knP3Ll4mfHw+c46GZIuxVT9RMo0zItkjGMeun+hk+oiqfTvd1iNHRUGVIbgHasATweKQAGl2ZMA7guyJIAQCilnBHOQHDwXb9W7SzOL68dqR1fvDjYeqI3HBoVderVhQ4NPbdRFRpmmJExYEJzQn63BIs3h7UWzxrQhjBaaJUUSSlzauRdre6xZr0hONNKKvysluW6yC0aBDY1noSgZOgD58Tpu+5W5D/tL1xwWxsi6lF3QvkUnBEJB7RypRt8qeN/fKn+x+dWP3Zy9U8b9aeiVrx43JVhNRdcm0GY9aJcM0ktmQo3dylwsuCHdza7p/zQBzmMRzvFFL+5UW0ZoYIyigkIMdZqw4Tne2EYRqg8NCCjpWBUOMT3w0zKXppc6u188dKlp69d74/LMgct6bgwI0JIZ37h/vuOv+Md3Xe+vfHm17XffB89d7RcaLnHjqw9cP/p17+ue/IUUD6OM2OsAIC0gDiNgNapcEspicaT0gA6LSBwSPQuwGj4tmRknNyfB+rzz1d+J9fkaeE6PlhaKik8ETjCAdvycOnlhXHxHLR3adeO4ze69j++7bb/5NxrfuLk3IIrt7PBdtx79tHPXvvsn11/5guN1dpb7z/3777zDX/n1NEH9kbz1/pVNBsuL8iNT22NJxyqYbBcqUFmCA8zsCWXGmYHAHocQhqmDNVWEpsRk6E5U0qEw4Rjkd40gKGceGAsmUEzrbmWrpaB1SEYYaRLjS1j37EuNzLLIxbUeUPmdmJg6jCFvuAojzd39/q9TUiMAdz2uKIMGYaAIECtIkZKV0qhgCnGtOAEQRhoiq3hpsla+7X1eGmM0VoT3QTqg0scDiF4gfUss1MvlTE12XRZmx9r8H//7rM/dP7kmxv+j0pzj6NPkHiRZ/N+Wdf9Vn/9tWXyMwvdv/PWxR872/zBtbk1gHKqL6z3tsb4yhsdPX6qHtadXLaNPRFVj7Za9bAGQD4+zX7t0o3/9bHnf/PCznOxr8hyza62ki7hc8G+WJi4XQiiUXxiJz4Xw0JWRLB5Qk9er/k9MVkYyUXJTxR89fpgLdb39OQ9Ga25VIuSo5IVyZKsNFRJ8JjLgeJaLKytnnvda1u3nX6qNL/1zLXfePL6ZzfzF2IYpHSh2bljdWl5tR14VCZTPY1pXtBSUwbCc7IiL7VSFPBzBPr5SNMAMDv4iOI1f2DLYZa3onaDVmCqXeE2cnjX4qnvP7F2lE6C5PpcRVWb7kgmyrDS9YqqD1x4KfVGnpbtqb96pRF8qdv+vZWT//zo+X925N5/OX/bJ2trj7sLf1A9/0jr2LOt6LEw+2KQXI0I2lt1mCky7oWycEQz8Ssln9T0pN6r0Wtq+vTfCPm/d2rl3JoPGi73po/abLPNymYz8cRUq1zm1iiCVkIFsGBHcWtJRZY8k5VGEzk90aaM4+1i3Fiu0Krqe+K3r/R/6bm9R/d6xoVYSOE6gQq5jCxtJW5lyMm+S8T5e4K3fs9zx5b8d7zDveu1ldYqE2GvyEIQIY20hdGU8GgOwubmdKwDl1EvcgJfE6+QYW5wi0nJeNCxQG8K1Pa3F+i3l7jfuLR4SBtjGGNYKMuSUup5HnY7Bro77Jfj3qrQr1vqvOuO2+49fSIK/BuD7LkLVx/+5Mc//Qe/+8LnHppubvRubD3+yFPbca6sufv4sZ98+5u///zZahGnO1tEqUmelhrQvWIzkiNEGdx+grxiekYqRGn/PHBGWFkqmWUZuqhZnORJKrM8CILDCeJkJXoYuKUO5o6NXxHIsvRdL/QDozTGL9CHrVdreLk13d+Z7I2mPa6Lo7XgTUeWfujM6R+//c73Ly384PLi+1cXPnhi7cdvO/Phe+748GvO/9Q95+9qLRyLaiRXGJC51tsbmnK/TF/Y38rLvNNprh5bq3Q73vwCaXduOOL3r6x/9MtPPHz1yrVpMhXCRhGJPHCo5lap0qAoGh3Q3KX02Fz7/pPH3nLu7Pd1F9+7uvauldV3HV1776mTb1ldeN3S3DvPnfzguTPvOXns/rnGPClhtJtNepLl0BTUWsYJapUKzv2A+b4SHCMzGTip8J4djH7zS4/+wfMXNzjIqjd1HYfRwPcqvhdwLgwYWeLLizE2qlS462hrUPkIsJYaSzUuo0V1WW2q1erq6urS0pIQYjKMTSoFh1NLS/etHV12XN3bg+mwE7nU5lpNdYlnrmlGXrviuoDWNvlcVzzcdR+a8/5sMfjoUvT7K7XfOVL7rbXm83541Qn3wS/wi5uOAun5pSsKvhguRMRThck1UqzOTV6orCjT+8P6/d3Fk40WzWGyP1LTPJBQK17SbiM3YExooy2nXFCXM0INZbZiiJPr0PCIecJSl/KKH3hsdggxA7NdZzGnWBBAZ/siqpeOUzA2zFOZxwUuH1jcm9zzCmuHKexl8agsMim1NAxdCEqEYJyL0mh8t5g1taAkxrXgOyPR74xp/OVngRSMnh3nHFc9z3PGWBRFFqAHbG8yqUDxQNd/10Lte7rVZdyRhDx2afvZy+tXn3s2vXHxzrn6D7/lzcfnV7/4uccfuXK9NxqtOvR1Tef7j7cfnG8tumiCZBBPEgPAKXcdNFJqLFPWtfQvL+G/sSVKjsBms21tLRZwUgwIFmb1lDre7NW+02ovzs13u91ms+n7PjbGiWOOOKAGCijVnwf28nIgCPE4xqKNlSp0vYX2fLPasKVZH/ev7W1v7WzGvZ0wT44Lcn/F/Z5m+GPH5n7i+OqHTh79qVOLf+Pk3A8emX9rq3qewbLldQnpaHR958bGdDAhZlzIja29UX/DdWFuYSFoze9T8YyGj9zY+ZULl56cpFekHThuGUYycBQnpZXSFEA0czh3OOqk4bun2s17Oo27Ku73Bd77WvX3NKN3tKpvm6ue9+E0z1+/UPuBRvSeTu0tzeA+1y7rrF2MRTkBHWudgtHaYnieUjyzXbdgJEeidlsj4m8L/wKnf7R14//3hc//4Y3tdQD8DtHpdFYXF+cbTZ9RrpF5QRAhjZZaaa2NMZzMGMpjwmUzAvM8r1ar4TLV63U0yEk83drZ2Z30tCzWAu9Nx06+aXnlOGVRPHanA49pZnMl0yIbF/nEyNKzJGQs1IFrQ0KrJW/FXnc/XNisLK/Xlp5oNC8E1T1eUVBxLR5ZgYt+iLbFSJYxvjgR7jpcEKqlb1Sbs/fPrb59bnnNJWWc7O7uJuNpUEAzZy9lCy5hSqlxkRoOAoP7vhcy4lAbKgJxjmP5PLDKMsLRJ8BOuAZmgVjAhUE65pQ5lLnANPjSiUStaShqjWFXHKzvOCC8UZlfGU/XkZGpkUj7hvmKeYQEvsuAZaaIcbkpwYU2hcYhvjNAvzOm8ZefBSEEKQlXEQvoNmLB8zy00Bgg03Kx5b/hxMK9NdZIp65V0yTeGCZbe/1id5tNBker/v1n1uab7WtXN5+9sR0nmUmn3mR01ML3nj19+9pqNp6ij1wYhfLgHmNogdpwAy68wnpG4XEI3OQ4FyzgpcU5AGCBCe66ro+73Q8bfgQYBTEGNw+SApZxvtjm8Cm8/MZR8T1TFkWS+txZmptf6HSpJv2dXlm6eU6Hk2Jnb7S1sb23sTvdG+WDadNCl5kF185xaAI4xXi6v7m3dXl7a3Nrb3tn3J+qQoHllvmG143D0pRK1CdJKXvsRv/XPvPE7z99+emC2GrbRm3lVUtwStR4VjCtA6DMKs45CGYZFZzUQPr9bfXclxfjneNqtKpGC2W/lu/InefSnWfccvvYaPd0Prify3c0/Q8udn6w3bmb0cp4BDK1tsCkcwxg0JKx3NqcEatcQwJSb9vu4iZ1Pn198/efeOZPLlzf0VJFQb3b7Ha7NT8UFtChQz4vZInaRpFc4XDGwFqiDVEmCoJuG0PTC77vD0bDa+vXN7a20Hz68XA6GTrSnHTZO46f/P5z585VPN7bgLIUhHqOQzhD/klKLWczDE6O4NiYrsS8mznVInR1ldqmheZeLRoEYSZcyrgjCBVWujJ20pyBEpQJJqB0y7gjy3urzfedOPfWxeXjjksy05sM94s4LguQNjT8pSyEFibL8348kUT7gs1HYYWAixRpNTo60oLkbKpNQmzJydRgPMxiSIzYWX+EUkYohoOQlC3gyVBZWVitV+pMBAdtKGQyJ+61OHmuv78pM+n7Tog0zENFmkLUHJcCJDJLVYkLLYSD+pz1+x3xh1P7jpjHNzwJAiCp5gGd7zpzoQdZmo/HmSyVNVPcn0Y5Rj/2+Yd/7mf/+R/96Z9lGrS2uM04aEhjx9pu3am5QYL+MYEDq/uKQKhfxKEhfqXqG/5BSj3sw1prDoiYUopDEGM1WPTI0jybjsb93b29ja1er9fv95MkwafwvZgxho2xAIAzving5SWDb67Sc0W302nU6qrUg95wNBhXWTtwOow1YiU2J/nlwejSaHgtnj6zeeO57Y0Xdm5c2Nt4oXfj0nD/ymR8cTK5MOpdGuLRlwIX6H+5uZyz4rb63Hx9znMrIw1PbI8/c3n9Sxt7u7kxXsPk1ORgMzCZtJlylK0AawqXSYM8mEuDH1gtAW4lm+zKrUuu7Dt64NqRCyMi92W+reQuJcNmPqyn+/Pl6H6X/dj80t9eO/mB9vID3AXICdEG97xUhDrozyHLAON2nIfUxfgFfnk0otJYPTmh4UcffeqjFy48PhgMAUTkNVrNahCCVtk0DoQbOqgehwGRBwkjFnhWNOuNKnquhEyn0729vf39/SRLAQVKppN4Oh3sk0l+vCq+99zaO0+dvLtRqWoIJAhLHBG4laqIMKIgRoVJSZzQeEKTAc933XLTU+u+uRYAYUCZoUQTUhiSljxOnPHYG/kLVRYRK0fOtL+qitc3Gj9w5PgHjywthdU8nl7d3thKxolgqaCFxWftSyUmQVsYFElhSg/MchC2LHhJWhJbcEg5TRmNOZ0wMqU6JhIdZAAghKBMluLvDKgTrkWNR6vdFVegzkFlqDUlC3YV4Onh5PnBeKCM9RyOSSpapGtBtc1RmTIrcnShDKd4R5CXPDng2y3RbzeBv1F50cLQFpDIsOA4DhbwSKcUKoDbDTbzyeVpEhOAKOKez4NIp3u+MA+88fXv/7f+LcW9n/v1X/vspz9VW55re8LjzAlqMDefeuTaQPamcTWq4Tua4PiKBkopHAIoNYC2i9k3KvnXPo9TwEvsH4EFvETjZgeJcIaXWG9LZfISXTAhRBiG7Xa7Xq9jY6QFzF8ppHni+f7c/HytXseTYHN7azAaWkKpZsRyYA5+N8woHYMZGT02+gZ+dMwm6+Pepd3Nq7s7241EQmcAABAASURBVNPpUJuUuQNHTBmVlnJlPalDbZuuWGrVWdgeEucLO8Pfu3DhkcEwrzeDeoeUwHIlpHEMCaiIhOsyQXG3Kx0xjxomDS2oUI5wI2d+rnruSLsWCYfIgMmaT9qhc2yufmq+Mxc5HlHoDpPpfnUyOGnUa4Lw/mbzjlYTmBYOACNAuO9V8BswBcGBV3wiZE6zwjezOU5SM7KirHZ/e33zj29sfjnOkJSDVn1hYaFZq3NLMKYMpVJ5URYFrosfBM1uu7u44AknS9K9nR3k4hJfKDzPj0LuOEUu87JM07TX38uGaRfg9UfXPnD3vW9bWTvtuf5wUO7v4JsZo8jNRFNtca5MYwBdM9DMSk4QGMMRpRJK4+u+MVLi8DpWeHyRYti/psebzWx0l8/fc3Tl/WdP3duu1yRM8IwaDDZ7/RF63zhz4RlGpH1Ju3Wpw4QTo0OsS0eZY2F1mYtKPvvXy8QVirOcMusHVojSWEo4AOABqYnVBBRgbvESrIUCcAXcKAIgwKn2PRU4ph5+Zjh+tD+6luSZpdTi6ZvqfMJsfnu9syB8bsqyyPEwwN5Qq4x85/DYd85M4C+XkIIZm4XAkLM8z9Na43cwAoAWUa9Hu6b84xde+PzmNn6TLh2Pet7Rjn9ipXUXfnp63RvmT58T7TlY7M6fPHKq06oHYQZkj/AvDvRnr6xvDKfVaq0RVV0G1qDJlAoNmpK/2LL/clL/a63QBBEo/yHwHl4e5pQxx3HwVKhGFfRYO40msjAGyqvVaqfTwRwfQUameAQBLv1NgT29HDBSa9arjVoui529/eF4IrUBynITFwibGCq5sC4xvCztNObGOIR41rhlOYtIxJlIpciNZa7rRAG4bgEVItqtetQJc6+8mpvPbO5+5PrVT0+HV3waV3zFKJEycoUnmOdQ7jDqMsNpbvVEF74WAlzCA+V4GWeKQ70dHTu11BIemaYwisNUdgxH7/v2xnw3NcV4avLUqMKWCeRT0KkVeCBYMBl+R0BTASEqfhQIn+FxIbUTWW0TF8qWj7wAm73+ZlaY+bnnnfBz4+nHL116dHNrVJb1VmN+rtuqVWmhNDbIS8E4rkV7rlttNtxqOJ1MxoPhaDTKMjywqPBczpHAcTRPGzIpy2Ey3dvfGg/GTWtfM7fygRPL71mbf3CuetzTVTWixZ5jRoFbhMaPtFfRTlU7NeU2pNsqnWbpgCTWMqDCIJ1pIkpeL505FUbj/TMeecfKwg+ePPqu42t3tEKHlOt769e29sYpkqcgktGS+QxDAxz0LORib5YEE9wRmZZ5njtKHqtXTlcbK26gS+ngemuLUZXACQLi8FJXgSO1WwJIoCgXQgGq0eDrAoDB+AgEfMpNwaHv0msAz6T64xvbTw6mAwmUuEwayDOHmVYruKO9OC8EL6UqC22MMhrxcuz1W70t/VYX8JWWD62LUopEjAXnqz4yDuLkabvVlK744vr6Qy9cutQbTEpZGvOG+247ujy/3+8//KUnruz250+ePPOau2vz9TuOrC5Ugxjgyxv7D71w+ckb23uTOM2Kih84aGVKG6lwCGDUAkhAg8RBvlkgmHBQY7TWSs8SHjy4tBRIURTocEkpkVw4n7kq2BYp+5USJawEUbWCmw1d49FkTBh1PFdpa/xCidSwhNHc4zIkys0TOhrAZOrlWROgS1kbSF2ZKJN+jBF56xo3MNxRtuL73fmWqEU9ml2ZTD+3fuML+7u7VTfuVLZVNkmnoeuiZ2WMKlSRK5lalVGTM8g5/iiLywasBDbO8/14HBcxc6xf2nJ3mG72zP7YG+dd7XXRmdwaDvb7RS6557qRDwJyKPok3mYJaGmJIcQS5uDrEL4XE6ltrkd5nwlDQMbjEWpyfnWVt+rP7e9lnc61Un7+8pVHnnnmxu6usVAJ/EoUhsINuBM6Xr1SbTabQRQWRu0PBxhKmnExIGNxtBN0kwtZFkoGXiiNTco8N2qapf29vXR/4Ct9zoXvOTr/gQfOv/s1584sViqQkLJHy/6AsiFlY2CTAySGJJZmhirgmjqGuZbiyeGHym+p6qKpvfnE2g+ev+uH7j7/4NLiPCWAo6jJEOKN/b6xPPLrwnBWWg8fo5wq9VJ2Qoy1hJRKljLnBloOLNebS5WqyTK8JKUlmfaB4/CiNCHMHGQDoCnMuBhAEautNWDBp9phWB8zNQS4ksSfv37jo089/tTe3nqc5sA5c7BDlCQK+NxCY7kS1BhQZUBhB1YaNHhrcY+9lKDfbvX0203gb1ReZg01mnFCKJXaaCBG2vEgBS+4o+m/VihWyN8cwv/zWv4vrk52El2Qzt0PvGv55O17mlXuuG/lDd9z/7ve+ca3PSiC8Jkt+btPTn9lXf1LSb/kCs6rZ4vWuXrhQSkF35U6sSpLJq6Dvga+eQGxgFsZ3QQEFvCS2lklFv484KWS1IKyEu2QgheFWutkGvvCFYJZ0IUqkjIdJOPdwd7m3tZ2b6e/3yvzIh6O97d2tq/fyCdxt1IXyjpAXcJsITGygQUMUCLjeHTmplkCfx6CUBwAt4HKCyuVy3jk+dUgXDt2ulR2c3tvPE0tYbhTMK/Ua1YHxEZgI2m92Ioh5eMwiFt1yyrgVtCf3V+/rC9e8S5sOBd2T9PW8YTySZl7LpmvOnXuemEBziNX2P/6/PanY7LnNEsbOSpq0Uak62rIbO4qGsSeP+asMMAtcyhnjNVzpBRecOtqhUsybdSm9S6HuWDiVNwGq1WKgJGAMiaLMpmW6LQPByzNM1ktiOPSZ0nvoY3LVx+/0amdAFpXPHCarblqo0aJdfKsXTBqNPINl9wFQcBNbDv2j6uO3M080kqdlYdj9zf3pg8rHftuoxballubrx1dWz2ytiJCd2u8f/36lf7Gdcs4ME4pp8CIpcZAaWwJMDWJR80cd7vc9S0p02y4u79z+XoZF3UFdwr+/c3uv3381P/l/G0/fvLY93ar5+vqCB9Vih0n3Qjlbt32m2qzml7p7uwsDQdreXySyTur9PVL1fecW/qR+079X2+7/R2txjJVDuRJilZydXr1iru9V+UsV9ORHaioYF4py2T2EcULAFn7ZiAOk3heiWhvb6IwTC3hzq734KrfqE9ovluTqiIJzc3U0Mf2iz/esx8ZOx/pZY8XRQ7MBx0W0iOCCHxBkr7r4Dp0gtpI2j+7vPGLV7b+VWF9fy5gLZMLCBtp1UsgPu3SH/SjUyHYcbo/ymPjlYbasnSI5pwoZhCaGksMEEPA4E5HwLdbot9uAn+j8h6ep4RgoAIImeVS61yWbYBFEbSqVRvwiUP2pHrq+tYff/qRJ5+/vDMYVBrNO+658/Wvf/Ds6ZNIsHtbGw/d2PqjFy78ycXnn+pt9cvYUNmseSePzC022g6wMs2QK13X5Z5LOQPcd9+o4Dd/HqeDIIQoNXOOsew4TqVSabVa3YNUq9XwZRnzQ7xYFkJQSrE99ssYO7w0SAx4fTNgAyklNkD/mnM+8+8oXVpaKssyz3O8VEqhGId9YiX2YfHvAMwAsjl6OkKDohQ1g0cKQwbfG5j9XTvah3FP+yonKaEaYyxupdaz+vPD6UO9jV4pM22p5b5hjrRMG+4St+qWDDSSmQFXgatn/RsKJTOZYwBMMAsxQ07JyKEx5xLE+nK9tzKXLXR1rWGtDzF1hrYyxJkEQgVAQk28knCkRTDGJSQtM4xhguc2Wi1RrRQ+jwO+58JeSPsBHbk0cXAuAMTithfaNLyKYA5Saq8snt/f//L6+o00p9VGq97ottrVIJBJtr+90+v1pnmWa4NKQGUiDpcA9YargMDRUc+FLBHoJuPRFetyIvPr0xt76a6CvBWRs63wjQtz7zm69oETZ9611HnP6tz7ji794NHF9y53373Qeudc810LrfeeXnn3sYXvO7rwvlMrH7jt+PvPHX/H0eYb5/iSYA0DdhIPdve39nc3J+M9rYaCw8tMeVmARkYEo2yaZaChWg1PrB05AmKRcLco0ngsKZCgsj5K/uihxz7x5ac/88Szz15aHyQTlUnINcKUEDiGUOkHDJdtmk5fuPDc+vq10WA4GWRVvzbX7DrGQhY3And5pdNdaWkAdMzR5NDeUGlolmh1qDEUH90azL/dQb/dJ/By5ceXra88Yi0uocUFNirOMy+1pyuNu1ZXF5sNpOo9KS/HxROD+JFLVz779HMff+yxhx57/IvPPP3M5YvPX7ny/KWLf3p955N7vSfKdN+x2tUhlUshvWOx0WShzvMRvgtnOXCKrFFoVRo0pK8M+w3+oP0d7mEsYFe4pTFH00Rg4fAWMibyMuZYiQSHHIoIwxDLCCzgJT6IQF5A4FPYEh/HMuY3hZQS+QI3ADbGBr7vI8VXKkEcx0mSHO4QFAn7wW7LskQvBZshqAWEo+EQWjBsFlrWLCAcjqLBoDodhMmeccaWTF1mO/WmCKrP9Ucfu3H1TyZ7fUJT6gjiBIphIITJguAra2DQFUaHiBtA8g2kxYImNucw9HFk3chNICERZCtydnxvwsLNlfbgSLdcWaDtrhNUK6za5a1Fb67pz4Vuhzs1wwIDNOT8WLVy73wnUhaKTNSjytpC3vRHLsQuSwFGLpu4JHZoxikeAJYYYg2zqkodqknB2MQRF5P4M1evPra1t6vBdX2XOmqaDrd2Rns9LRV1XOU4Uik8QtEaLeoINUIpZWwGggwPhVSF1pJASSEFM1ElMvL6eGN3eCOb7PlFumzhPHfeFNV/cKn1Y8cWP3R67W+eOfbTp9Z+8sTST55c/dCpI3/r3nM/ccexD55cet9q5/s60etCctaohclU7Y6y7d3p7v6o1x9O46k2uefLSg2leFlQYAlhDjBZ6t5wtD/sW6MX/eoHzt5x1AId9TDI4LVqG0X26Obe4/vxo4PRE/vjG2NZQuB5IfgReIw6UMo4SUclsxNQGef7Wcn8aqs9F5dgmGuULvv7URqfa9fOLnebHqDzhLs1TVM0SE6ZIwSut9ToHwPFcS0QwFMSvn3Tdx0j41LhEiIXI7CMewHpclpmeTr2AV7TWfye9sop4pG0HAZ8cnRp5NUnfi0NGllYz7x6zMMpvoNrOmCRbrRZq8EErZbZSUHva1bvmycO2Hw4iUdjpRQwirsu19Liex8O9ooCJUdyNMZgzhhzXRdzYwxaalEUSZKMx+N+v7+zs7O9vb21tbW9vY3lQ2xtbWEz7IFzjo+jqHiJz6KAqJabAjvEIZCRkXwxX11dbTQavd5wMpmgg4zPYm/4OBaww8Oyxc2BVQDMwIs+cgEah/MJaQCv5aqSTKOkRwc3XDVqOLoTBhVB45w8vbH/5b3RuuPkYQCuzwkPNPFLzRQyQBabBKnKAnBjXQ2ewoLBZS25mfoGiAqlctF3E3w7cDaDcNuvbO73dvYx9QeDwXQ6zlRaONJEELbrvObj10ZtCqfMF416sFL9waWl1znto05U7TbUsfZug/eIEiWtjWxQck9g5aP4AAAQAElEQVRyjJjgpHBympiS60JoLk2ZF4pS22hOo+oLSfn5zf3PbYwKwguUJE6T/gjyMnQ9N/AlIfjsTcFdZDmKqlMUrGDG5YqTnFlc4TQrtvf7V6+tX7p0Zf3ylcH6TrbXb5XpAujjDjnjO+cCcS70b69GtzeqSy5Z8/g81fUyYcmo3N3uXbuwc/G5q5uXtvpbk2SirREUjQadVJ9p96bC/AWVms6ITwBnliRlOUymKs9CgNcvL9zRbR5pBJFvC1rsWzkOQ7m0Omh396q1HTfaZ6JHYASwa2ELTzgR9dxoF4Jnc7NNgwmvWr+VSkfXKkOV9/rbbjK8v15918qR85VqUObDNI6LTOLmMpaiBcAsGXJAxABYg9Y7q8IXJYxckMPit1NOv52EfSVknS0eIQRfhbTBX+RKCSYu82eT/bicrmnyA/WF9zUXTzLcSOmmSPeV7Vs2AjEyzkDzQcH6BRtLUfMqVTfwi8Lf3z1VynfNz3/PysIyhXyCX5Lw270WriMcB/unlHrCeSVkn/Uxk9nOEhbw2pgZI+MQWMYaBBa+Foc1swfszH4PL7EB0mu1WkVWRX8Z7yJLYiVyOtr0TYG3sE1Zlo7jtFqtRi3CS2R5ZGosILMjTWM/6GVjjpfY201RlnmSJcYYbM/B0jKTk/5w/VIjnR6tVOeb7dTCxZ3J0xu93ViyqM1czxIKhqAH6gDlFDSoVOXonALBQIVhdhY3oNbgHsQZlqy0BOlCU2MlsDH3NoLoSqUWTaw7kKQfm/G0lEnm5pN6OWiXcSVNvKSgCTFYN20myRFZ3Ebpu+eP3bu4VlvuTufC3YhmljQSenrkro74woS3UlopAR1zxUwuVOwqAsqocqYK1xfV1kT4z42Tz1zf3JFWYUWz06zWPEKIRAegNCAJZ3hgo3kYAhqssvj2PwNlwjJuKAPCcLqEckuZsaRGm66tqNId57Ad55dH8Qvj0Qvj8eXNjWub25vb+zu7g92d0d7uYG9/uDcYX93Zury1eX1n79rmztWNncu7e5uT6Z6UPaEnji59zlzHZY5fEneqnF5+08X6CyqlVVoppojDfOq4mVFFllGVsSx+wx0nv/e+c3WbTncvBwFUl1qxC2UtHLjuc0X+ib3R76wPfvPitX/1wqXfunjl968NP7Yx/f2t8e9f2H1spIvKvIi6WQo5zXIzipz8tcut95888fZ2bU0C703603FaFpYSioefQQdEob3huwUekIhD0/0LxP7Wv0W/9UV8hSWkBNOsTzs7Yyln+J0tN2q3yHujoZNN76oHP3hq4R1HFta4JPvrguFXOiW4wTdnz+FIZK4fuH5F7d5whnuddHqP4D+8svZDp0+ervplGg96/RlJGW0Pz2fkfWWYRq6YjfmN/31FeIDDAtokWiRjVEqptUYzRaZDIZFnDwl34SDNH6TFg4QVc3Nz2KBWq2FYGQuMMYBZh4d9ws0ShjvQO8bhut0uMvI0yff29pCgcVwUAMfFTvBxLOPTeIk5+eqkZwRJQFGQDHyGu0Yrh5FmZFsRrYUa9Li/X5/mc9WWddkTA/jM5s6VSVkqr2IjnBgoZZXEZrgPkaSAC8YE+vZsxsKA1IsriMMhbXNruNWa60wYDGJSDRKcbT98tl6rNI5Uq8uVcD70ao4fUJ9BSFRFT4I490rqE993hRsQwjJp4kLOH1lYOrkSdKsFN4YSx7KgYB3ttVLWTFmlIJ7E+ILV1BYch9MgDFIEUcrkCgwFtzKm4kKSf/7G9pYCUeOLS0u1wCUy5basV33CKAIoQaCpGLDaGgQGsrUBY4m1xBiwGpCwqSEioTznnHgY0oFqLfOdESc9aq7FydXx5Gp/dGVvcGW/d2mvf2lv/9LO3pW9wXp/vD1KdqbF1rTYKy0eTmlUKzxRCqekRBkL2mBkPzC0BgJeZqKuYMBw82BeGjOcjPd3Nvo3rjV8b8313rC68PYj8/eETjPtq73rSX8dHRxl9I00+fTWjd++fOW3rl7/nWsbv3Pp+r947MKvPrv+S49d+IML1x+9sSeJ6wMPc+WOtpYd9bpj3e8/e/yNnWixANUbTYaTURrnGlVPMRljlJoxMtoes4AgAAhq4ds30W9f0f9qkhNKCSFIHLicmOO64saQxJKp1lmRFVNLk/kWvPV09986euRHmu2a6VXUXqQHdZjWaRaZDCb9ZHu9RbKjAXnDSueHzp35/pNHjwlKdLyT9pIsLctSWYP8iED7mNFxqf5q0v75p1D4r6005sBHJoBzwVs4HbyLZloUBYqBAmDELUmSOJ5Fe5MkeTFhg0McNsNn8UFj0GOb2TSK/XXA/pG7O50OutX4IEY/RqMR+sv4IN7CBxFYRmA/KMCLuwJ7RJQMDlH3HMaIwXfluYZYXQyOLAbdNnEF9KfA3W2AP+ttfWY82HMcKiKWAMtyxxjGiWYkJ1AA0hd3mOcqoAYMmTGvZMZQyw24yrhaSaYmrkEmFZpz5Y5FeLEePOnUL4ftXthORL0shJxoGJfORGmHaG4tE8SJrNsYhK3rUf35eu25rp0uBYYDGyTNjFSMKKwde0IRbgjVCAoWdTQjTwOgEhNzD0LOWIwWUjDgpeP3CTx0fevJvRgD0F4YNKtRJKgH0qMze0C9oa4Ocag3LEswCs2TEiwTY5E4uQYXnQcpjcZDDSVlXBA6ox9NkFM9t0TNGJOWElGUKpEyxsZgcUW0slpbbYmlTDFHc5djawm21ErhfWMZpR6nkcDhXhYoY8QCMygnKY1NMGSTpayQIdBAq5Vc/vDa0b95x23fU42OlNMVk9X6oyiX2pgbRflcIS+D2KDhdelt+rUtN7qqzYiLvdGgGPfM9tXGZP9NnvP9K933nTry2k7YkaYcjncmoyt5khkMWylUHQPCCaWAUoABnOGs9KLVHc7lYIEOi982Of22kfQVEhRNfwYAXFTsEtfUUoJ2xfsZK+1IxZcnN/pluhLAD5059u/cfu+PvvOBB07NV2R/dP3p4bXnRNpfa4Z3n1i95+zafeeOvu62E685stxGLWZpplK/U6WcM0cwjM+iD8SY77g+Bi8AW+Borwy+IjnBzfDVWQBgoABBCJFSTqdTjCBj0BTdWIwmI3W+mGMBgTXD4RAjqojJZIIMi30itNYvJSJSObrGy8tLSPq9Xg87wfaMMbzEglIKn8XRGWOHl9jPTD78AXRjAckD6QR9ZGFBa5lRI0PXNitupx00m24YxqNUK3PDwOOj/RdUmlcrzA90qoQsHcAQBwPOMtCZUkpbSjl+J0RSwoWTbEbK2D9uTfT4XA04UOrYks44mmuaMr4buM9E9euN7ri9rOuLjtOsmEpHVZq2TihXhuQFjQs+st6uE63Xm1c7nS/6k43QFDh6L2lNTaDJCNSmZ6YOwc96Oafog+OgAHgWGGbNuJgiR0WOcBVAjkJRwp2csj2pb4zGm2MotI6CMPIcXWbD3i7SISrqEKgkVB09SAYsmSmVoiZnpAPEAepS7oWcuxZICTo1MiVl4sjMN6XDmWAUjCZGoxhYdHBkClxpNAWqJBZ8QjzUGKUMINJOqB3PusjqhpKCqAkUQ/Qz4OUl1IyU0mrgVAjXDSuV7lz76MpyPpnY8bSeFscMecdc8ydee98P3HnHbY0K39n3pil6J4UlKXNLv679tvGaMRcp5wWj1XYjDHnLh9WQv+ZI+71Hj737xIn7qv4cBZbEZZmPQN8Aqa1V1ugDQ6V0piWU2xiDq48FzL+OlLHy2wv020vcV0BaQ0pcVi6o6xXayEJ5hkeK15c624P0+edHW+v5ZHcIhZwjcK5efa/T/XdPnv/HP/DuX/+bH/j1D73jf/v+u//hg8f+u/OL/8Wplb/Zqbw58poO7MTJhf1pr89UL+DtbmNppVat2iSWo6EwSgiRHRjQKyD8jN1MqUuXM1sqLFHKs1yWFtCBLbIct5lLWOT5Kysr7fm5SquB0YYwnP0ri0ajUalU3IOE8YpqGK0uLc93MAbRPnX8xPLCIicUtMEcQYzFOKHDeOQHeJlOYwxWYBhEKr2LND/oF1ZbwXKj+IGrQhjFg01bQ7QJNKkbXpFkxmfCphHtkzQxqQemIhW7sX2k1hS7SWdXXfjMY48+96Svi2O7MX12Z/fhxx//5EPPXLna98KkVpU0D2EgOUEiTrWUoBgjDmcMLJRl7BSKZ4Kk1KYlumimZJIFRQWKPC/TmGVpZLPApkShX+ZQ90+PVX51OfwfF6J/fHThn6/N/dlC9WLFmLBYMXE03hMefcaLfqt99DeO3/c7i2f+pLb0Be+2Z+xKHK45zfmCGgmyKtyogDEZjdk4FgnaDfWRjYQwFBVR8ZsZhQHL86oSkeXIVZll2v1CCB+/dvXi9U1wWNYJR43QiloYR0WWEmssqtFq4XLCkGxKw6xvjaOQRktuFSPaglS2kCbfUnHOASi1hWK5drE77hYWSGxoAYwCdSzGVijTnIAHDBMV3DpUo0MuwBBFVcmKHN/+S6IV0XicGIL1X7FKPBJuCi0Vp8x3PcE4GGu1oUAYoQ6jTiiMq+JyRFXRiRrN2grxm0/sXPvCxsUvb1/tTQd1C/cL+Okzy//p2x/48Ted+aGTc683+Zm97ZXBTmO46e9fqQ025iZb7b0rp+Odozeeua1/5YeW/J+8d+XDDx5791r3BCtMOb4+2nxiuvnscKdI8qOs7hvhWGEJKwkpwKBV4CTQJAoOJZsBT0pDvjop+5XCt9EP/TaS9Zsq6jiJLaNBFOKbDpLO5UuXbmxsDkfjRUuWCF2hYo35R0VlzW2s+bXVsBH6AeMOxij2evvbuzu7+3v7/d7+YB8js0iCyI+e5xE0moPoARa+qcJj51mWlWVpraWU4m50HAfFaDabnU6700He7bbbzfZXE3q7KKF/kFBOBF5ie+RcrbVSilKKlVrr8XhsjJmbm8OusBJjIBhNxuFwRjgW3sLy18Gg30hAUwNMg9W0LD1j6pRUCURanvX8/LkLev2GN5wcCWo1wrauXgfAuIMe7Gwlm9uVUtUoNXmOBwwS0Nd1/r9foldkmDLUEgpcAHMs44aRoLHsRl3CakY5KucWma0QkIuc+r3Av9QIHq2LJ2veFcu3drLtJ/d7T+zo2JmSYCMKn/DZl6ruhZX2lSNzabWaBmGB36wojTmdOGwQsf0aL1tOErIxyF4SDwfTfFoK6dZYQyjhKIdphl650JQb/O5nuDGeZinYi+noahy71F1wGxHzjGD1ZkO4jpQyTdM8xSNbo3o5oahSQgjnHHMs4xJgAS99x3W4cDinQJAZwRgtlSqQl/D+DPDVhOuC+OrVN/orhMDe9VfToUiYo+R4YKOlYRmNBy3EcZwbm7uECGtYVspef7i10xtMEhQTI1XvOLv83ntu/8D9d33gNXf80PlT7z6z8r3H5952rPOuIys/cOrkB++668de9/oPPvC67739/L3Ly8f80HU8pcxwOO71BqPh5NC88xzDP9/ohO6AegAAEABJREFUjL7Fn6ff4vK9auIZTvFjBfVdYLQoCmSiQa+PcPqZN8yCcRElspLrqFBhobxc7gyHW3u7m7u7O739YTzJZJmrIi2z0WiEjIbUhjaKlloeJDTrb/ZEcCx0f3FX41bBqAWGLDDUu7u7e+3adUzXZmn96tWrs99r165cuYIN8C4CXd5DHEYwcI8d7mcs4DZEVeBOwy+CyN64KzBekSQJNsBdivkMX50YAcB3RgtgKGgCGZWWW5fb0KqG1i2lKpMx2dr2Ll0uvvw4vXxVXrk+73jLjU4e56AsHnBy0PP2+0cJPcKFq2ZhTuZ58BKJGXTZmEXSIw5wzwqh2ewE2NhL9kd5WRCH+A2v1nIbdVYJtCdzkotgv1a5WPW25jqDsFaWAexTdyBqztxU+Dut2oWm/4Rvn3XZMxgNch2L7KfV7NOiLCQppqIYukVPjTNa8NCJKrUoqrkktIUoYyq0SxXnSqBg1FCUjBGL8BUbU/hi3Hust8esuxJ0qo5vIoG6RTtBqsWFw8PP4YJYSOOEAhGMIxihWIM5lvFuPJkm0xi520hFjMVbYCx6rLgQL2K2HF/9ewm1vexqtCjkXDQqzLF8CByRAUHTNlpXKhU86F3XmSYxuiZaUgKO1mw8xcvd7d1tDI9lMjkCcJsLb+7U33d09YfPHP3x24996O4TP33vib999+mfufP4j59Zee+R7uu7tXOh0yyBx/n+oL+1szfj9FGsLDie73ged52XPYFvtwfot5vA3yx53ShQ1iRpWmjlhUFUqaCzjPT62OOPfunxx5544vEnn3z8iacef/ypJ7/05FOIK9eubWxtDUbDUmouhB96wkXHSD///PNIc7jT5ubwRb+Lmw0lpvSbrmcMTQghcCwE7krcQkigSZIoo3EiCCxgVMGARWAZG+COQsLF/BC45ZCFcYMhBSNZ4C2cRf0g4SzwiOr3+6gQbIzTwT2Jo2COwxky4+IZR+AFzOhYMUigtBw8ClVramkWjsawuZFefGH47JMLVDdVOd3cILKI2s3a8sKwLAQnYZGtFsUZaRdLGaiSU2IJh5dIFCg1zFiEUJgDx+VTqvRdFjnUh8IrJm7cC+OBP+mJwW60t9+ZJIu5qoziWqF4qTlznEql3uz4UYTfdF2P1X3W0Ko1StcmqjPanx/uL/X3lnt7y4Pd7nCnMtx0h+tevxdOxzVZNghE3BXCNdzJuYMyaMIU5fh+oRkpKb5B25JpX9FE8Kdl9jh6ejmAJJETiIp3yMiocM9xKRCX8WoQVvwA2dYqLfOizHIkXwYEa1RROlwEnlcNo0a93mw0alEFLzll5CC9qCRclEO8WPMNFrA3FBVtAxcdDQNtjB0kR4iyKNBClhcWK5XKXq+3sbWJdqUlCiS44+KLS2n1NJns7e1srF/fubwRb+6R4bSW5QtaHgU4RfhpJk4yOEKgra2fl2Y8HSKFX7u0fvni1tbOYDAuC8uZHwb1IIjQCIXg3+B0vvUfp3/9In5rSIBmh/HYrMiV0ZZREExaE5d51nKLplvWvbLiy9DLAicNnWnoWEMovlwyB+2Tc844saBxGyHTTSaT0WhkjMU3/fn5+UPvEr7JqSgKpGAc3XVd9FmWlpYwlHzkyJHlI6urR9cQWEAcOXYUsbKGtavL+J3uoBm2RKyurh4/fhy9ezR9ZGTsLQgCrEdOjuMYfWrMrbVCCJwvbjucEF4iHWOBWkBgAS81BUVBcqKNIaWi0xR6fb25Q/b33NGQmfzEiSPIKKXJh2WyV0zDk6vTqpOkwyBNVpNiZTiK9nbdLKGUJkphnzcFA0AZCGHaUm2RxEpQBTNl3UyaZtxR/Tm1e5yP72nZtx1rvPvcwgfX5j+0tPi3Gt0fMd73s+g0te22qJ5uQlNompBkfyke3DkavispPpiq/9fi0Q/N1z483/zwUudnVuZ+enXhp1fmf2qx+2MLze+vt9/AvWOTLNrZhb1tnU+ob5yWW1B7AF0wyIUpHDuDIMQS5Xg9zi4m+Y1hCgaQ14LQ88MAJ4hWh1GL8XBotVnqzp85fvI199x1/vY7zp46jbjrjjvvv/v8vefvuO3M2WNrayeOHD1x/Djma0srnXY7dPC8g292mi2xMTgK2jkKbIxB20Dgctcr1flONwxDnMJub3+aJoQzQP8dbYEw4Hx2STla5mgw3u2N9/Yme9uD3Y3d3au7W9c297a2+/t7+1vXNq5fuHL52ctXnrt+48rm/nZ/Oh5mmcLzjXueX3G9yAIvSpPmWVbEKMl3Nm4x8lfWV+aFwzial+O6pVHIxQUxNHD73A6YGYIaazWWclLqcaGmpQq80HcDToXRWpa5nX3xAPRYFhcX0XYxDrC9vY37rdls1mo1NOuvDPNN+8GxjDE4EPKUMaYsS9wJmOPxgEEMJFPMEbh5kGqTJEHuxru4tfBBxGEZH0cBceMhhBDo+1SrEdb0+318ECt930fGxwICB8L2luD9GfAXdyleajJjZOu40iJJlmYSl3t9ubcf5HKlWgFPKGJzYhQnY5WvT/ukW3NXu1KlfpYsp9nqJGmNpxWjfddTlM26vtmfBT1jOzYzYKM0K6VvdYXaxmDnJBRvnq984OzKT9578mceOPdTrzn9E/cc+1tvvOtvnFt9/1zn+6LKu+Y6pwInqOCZadMaVU45R+Vqf/fc1uY7rPwenf/k0fl/+84Tf/v88b9594mffs2pv33/2f/DfXf8nfPn/73b7vp3z9/zMyfPfGBx6S3N+h0BX2KFVw51ugO0AILASReGGIQmYBjRjBk0Ehb2C/tMf7hXAPP9muuh/gtZMsY8x2GEulxUoqjqu8SAkQqtEX1kPGcOpjdTo8eE6ziB4PgSEHjC5w7FBVCzFcdVeFFDWHeIF2u+wQL29mIPh3aCpoIjCsaXFha77fZ4PN7Y3sJbnu+jNISAxhlohXE81AVFl0UEjDol5xgDnpQSY++7g8nm3vjqTv/yVu/5na0r+CUmmfalHBkTE5JyJl2cHaNEEHCUJFmqsjTHIdDveVGY79QC/U6d2MudF36+9Sj3HHwPFZaSklglqA2cqFKPwlrFq1Z4hBHJJo+aotYSTVNqooGiDZbKlBK/XXMgaEeEEOQyZDp0KpGUkf6iKFpYWHi58rzc9pxzx3E8bxZ4nW2SjY319fXNzU38Srnf6/X6/cN8MBwi+oMB3trY2MAchdza2to4SHiJz+Z57vs+xlzwfErTHOkYad0Yg0MgkEpwT+I0kU1wZ2Lg+OtERVJWFAwVAMwhosJ9VwHEqWtst9FItN3Y66E6hR+gpjz8lIqhV5dVK0GgZDPJlqTqah2Axe1n6EsysjElocAYoRRXwQgwVUY6Ln/PibPvv+3OHz1/9w8dP/nWVve84MdBzRd5h4MtJsPxRqyGUTd0qrQs0+mwP/UcTWhHeK1Jskb0a04uajHaUet1mjdZEfDC55pzCBgscnaUug/WK9+7tPC+U8d+9PxtP3rnuXccXbgzokvl0FOpp3LXFK7RrkaAZwhOvOQMFPGtnyr6wnh4Q+cscKuEoxoRlFJUdej5nusyQspC44YUjCMo4IkDBIBTcLgo8hw/dRaZ1BK0tOgBgLHW4J99MeGivIivW5S/8iVKiH0ePm7MzFl2XbdSqbSbLd/14jjZ2cFPKkMgBM0P35CIlUCUIQqjf7nS2jJGkV9DDOCUREqrJCjFQDKaEUgITIWfelHhR9IJCubigSVBaCpKrQqpC2mkBo0mhdbAGeX8UJJvl/yvICf9KzzzHfmIIFSVMktTdC0JpcJzDacp2n6mSKpoLHkiRaycqfET8BMjc4m7ggJhhBIL+GyRp/g4sptSCt/3MUdj7fV6aMGrq0vfbKUdsiSOhRsDx0KHAnPP8w53EZZx32JOvpqwjMCrr91yeDkcDvEUwQcx9IG94SUyMs7l8HEs4N2ZighBdsZnsRMEwb8DIEHjtkQoAwRY5EfNarPqRbOjyyhgzDIhtQmPHq9VG6illaVlFBW1VK2HTCqRpDVlIguklDhKUZbwEgn3KfqhSMeMAAeLX3xCxmquc//K8bs680cEr5TSmY68NHVKExKuQW3Ge88nO1uB4kfmmseO4OtLXYQTaZJUCUlEaRY6rcqdx3ej/E/7z4BKkzIeltNdmcSqVDPHD6UClsd+mS449FzTe3Cl+uajK28+svLG5QVfFZ4pAqUCqXxlPG1dBa4iinOjrKOZ0XS3yPvUGgAPWLVRZ4zhHPHlA1WKtuRQJF+GpIercKhbgxcwS3iJsSM82j1PIClR+qK+AdflELN2B3/4OOKg+Mpk2P9hR7jcQgik41arNd9touR4juNpjQ3KssSgH85I6YIQXGSOZWuJ1FpKoxQYUmgoNL5GUORbAGEVJ5JY7YSGB5K4haG5BPRtAJhgLqV8BsI5Q4vGS4q2l2bJoSTfwTn9Dp7bzadGDNwMBg2BMY8JD4RTUDe2lYS1ctfRQC0YLkunyL1p6feVs6vdbRNARsuUSOUy63vadbXjk6DiVyIFNleSCA6cTdJkfzgYJ9nZ5bWWF7FSg9LYobZGGq0ZoZwBRYEsSsuAzGABQ7DU0kMQwig2QivlDuMON54vqlJTZWilWne5SEcjm8ml7moyypNBRiV1LOc4SCGZtk5psClu6VSVOTG4B3rDAe6lxmJnqPKYUqjWkJXy0riEyeG41GpucQEjzoWS126sY3wQ5QRGmevgpLASzyrkay2xuwKPIpwLSq7xXZUAEjFeugrCEuYKXgmrG1BcD231/ClnfqE3KkB67lw0svm1i8/7J4+K+cVaa9HbLo5vk/HeRLiG1NKe398Oi7HHqeLdfEa21DgIZjizQImkJAOa+pEf5xMFRRAASXbrk423NOmHzy6+ad476xsMgtQ1+DwE7mnBC4dVQRb9cTYxuQ4/+9wGbR4tRGdYOscYeGk+TXXWXRuvnPuTL17I8yrdZTl1OPVaNOxQx+eWiMI6BXdRp27pCMmMMqWvy9vd8oNLlb97x9H/4jV33CNTsr+rhTty/D1DcgKolXpsKhk3BcOaZ4z8wnBvS8tqpdbiTiS4lbhaPOo0E11e3NzZHeLaxIN0mhppXV5SO0jzUV4WxOzu9Xb2e1vjyV5W9MpigiznCK9eRza8KeBlJnRDEQYsHpBGKmKsQ1nguNg5Gg+lVCKzGoOvTUjH7Ubt4s7O1riPngm4Qvgedx1sQwhxuIdhCzQPiqbsgGKyEIUMpKV+wb2J4w4dJ6aCabeTuUdir5YVUZaHWe4rGVDtCUMZusUZoSXQxNKxISMDE7zknDrCxyFuipc53W/d5vRbV7RvDcnwNVJRKBlIBgWHnNFUkBTfJF9aPDRivIkGijDG5HmOfoTneejmYEwZ7RsAGGN4V6HzgBd/IbA33CTYUpYlIsGgmlWO5wrXKbRK8izXEvl9WiR+LWQhH6Tj7Ukv54rXQxsiiwCycAlG4SuuMZQQQZnHhSxKPBtg1jtubqXweM46MnoAABAASURBVCBgBcNgBb5H4/ZLkgQlx6FROhQV85cFogwpVRHncRyD41S7bSvEtY1ri4vLJ1dW52o12RtsX722v76ejEeqLKlxcPiS8lTMNIxUrBi6lQawI6oIKACDAhDDDSBNi6REJQTUgprGTYefWV48uTi30qhq0NpoVDugg4k/BieG6tFZXtx1/q61Iyvb29uzfwzjuJVWq97t4hzdMCD1SiZI2Gk9/ezzrWrz9pO3E2AIsBTzF4GXQL9CCBQItzNgvAtxYq762lMn7lpbqRKtRn1T5gy9YwQAPsIwUY6LmOboSyqgDN8/hBB4E91kVDVaCH4N7vf7165du379+tWDdPny5YsXL164cOGFF17A14i9vb2trVl8CXMsY3vU7VekIQS7wsU8zA8LWP7LA1VFCHEcBw0VZcMHy7JEwdAAUE4UH/sMw3BxcRHNY7c3wFuoOryLT+FdzLEBdmLxyQMQC3iC4moJDQhm7SGotQDWEIs+g6RWE0DgWY7nAc4BF5QZQBz08TXZd02RftfM9N8wUTSIl4ZBo5EUSkoLTvMZ0Hhu3iGaJt5A68QCWioWsiwbDodxmnqB352fw5dlrDdKIyV7wsHGNwUSqEaHBSwmbIA5mjuCCqQoJFCliLbEEGTmMKCeo2yJ9CBB8VBErQrxuRQ6pUXp0MKleJwYsNgPI9ShzKFcFyV2RJGsJPJhqcysKycK5ubn8dtmkqbjySTNMmMtoRTIS84X+7wpkAgdoJ5lGv1YxrxuO5xvg8NBG1cbMonHN67L/j7JMo/SwMFYcqDBLbkXC2fi0tQlBQNNjaUSCAJPRo3bFQDPDdeCOy0M457KUjnYXwnce1cWTzUbi5RTgINm+EOAEgBAakBwTMDyJPU4O3HiRHNpUTIxUBq/3ztz7T2mqueOL919p+MG2Tg70lggBwmPooPf/z0DfHU5uOKUciDIxa6lvqHLFN54+tjbzp08XfXquvSMBMCzEAwSO7Z0BOWikHo4jad5qYE6jiOEoJQiqeH5hzkuLubIhngLgfKineBQ2A+uPjbGMrZM0/RFNsRbWHkILCOw5SGw/IoAPV1VlOg1V8Nort2JfL/M8mGvjzLgWYIy4xQQOBaOi/IbAgi8xFVAYp0xsgFXAxYQWIP1eNfgbmIzFwcbHwIrEXj3EFj+7gQa8HfnxP+ysxZ65pUJA8wShh7TAcDyl3r+RetEAz3cKugZoe1ubm9Nkxgjp3Nzc9VqFU3ZahP4/kv1Y0Brq6zVgBZOLCfgMIqo1SvGqEkyitPpJEtKKRMp94ejbrVGpBz39pDg2vWaLtI0nlCjC3RDkIsPROEE6eSrAyItAk4KkCIJgHCdsF4NWrPgJjpH6LKlaYpTwOngo1j46mN/2V+Nbi9GhEXAudcvyiEov11fXF2yW3u9y9dG167DYDDnuhElHiHc9ahFh9GVlJd44AlWcDxbAPcthmfQTQZSUlAz98pSsOhyuczxOBCWxG0jz8+17pxvL3JSBcWAMkyCg2DAGRUcr5A98R1BFjlOtt1oVgIfHMdtNntScb+yl+VFp7n49jfHWrXb3WZYQ+4ghCEA6NfnhBzqhAJBfaKbzGaGQbwyX+Pk/m7jweX529v1JgNd5AUqjuJ9IJRz5pTSDqfJJCsLmJ209CCheI7jVCqVRqOBAYEXgXH8F8t4ii8sLHQ6HWyDLdFLPSRuzMlBwlXBX8xxwENg+WUBZcEHcenR80VzxWdRqjAM8WBAlwI7n5+fr1YrvV4fXzLQehHYHpshsHCIWZlgNgP+MgtIwVwD6pNZcwgKuKrGEKOoweDPwUmLJg4WZmcnxUcOAN+tiX63Tvzr523IzCz+fI5R0QPQg5y4irqSu4p//fNfvcYNhsUX7RVNGW0dkebZzv4exnAdh3W73QYSqLH49Rwb3xxom8hAxFgkZfwmZjUKiK/r03E/y6eew6MowN1iKcGdQzijheoE1YgIjh5YnOtxEkioE0dlhS4llIrOXGo0e1CA7rSxnM6ohVJOaCDcWqWKEZVKrTqcjPuj4SSJlTXMEQgcAsvwMpOltswLooBxd6LUVjwZZjFu9WI8kYORW+R4KNUpGW7e6O/tAgWcHr6jUMBjb7aNmSUzBSBzAf7ifUPtbCdT7Be4tU7dqzilqhtzfr714NriycCpEvDAMphtbMCErj2j+EvsrGYymQau95o772xWq1/4whc2btyonThRO7JWevWL02TxNfeBI/7ZL/0Sp+wNDzzA8QDEJ18a5CDN7hNkntkvpKlvykWAuzv1+5bm5oQwWYImZRmVFlD3jAlrIc7KYZ6XAPQgMcYIIZjjIiLPYsQAC8izWMbDGwnxReBai68mLOPTSIJoZgdjv6zsZTa2thJF3U4nDIIszfq9XhLHlBCUAYGSY3coBuJwInj5UsCFwLVEjsYCtsHlxnggFm7hazUwM9mvvf6uLdvZ5p8d1F9XQIWgASEYHt0GhCbcEMyx/qbAfXJYjwUElnHzoOG6gY8vevhtut8feZ6DnjJuuSx+yW/HhDOkQgMWbR2B/SB1csYcCs1KeGRlZa7Vmk5Gl1648OSTT375y19+/vkXFhYW77rj7tWFlVZYn6t0FmsdT7NI00ARfG0U0hCNnqKRxOYcNCOG4SYijhC45Rq1mu96Vpv+cDCajLMitwQoZ0AJyoBleJnJq1eQVAF15QQkDEqXD5Pp9cuXVZYJMA3XcfBoyCbb61eHox6EnhSKUOlqVZFQkzaS4Gl0L6lB/iUU9Y8HEgGFuSXGEBB5zqaTFVfct7xwuh5VABw8twCMmgWRUWZ9qDk7+wGlqyEyNgSC3Hn2LGXw3OXLmSy9hYWrmWqeu4N0Fz7yZ5/stjp3nTsXRUQ5xlqCQOY8yLEMgMRuCYGvJBwCxdDEHhwUILhHtHWNXBT8XLO+4nu+wtA4oKsutcJEcFTq5MpMcx0DIJ0hwaJtaK3xoELPFF9KptPpeDyeTCZYQGCYGHFYmEwmWM4O/tdLsDd8CoEFe5BQJvzFnHw1YfllAW0MH8XzAE8FPBLwWfSX0WJRzqWlpU6ng2Ls7OzgoHgXb7GDhPJjS3z2cHS8xJXCGoSF2SmrKSgGimLZaFxMNAgw6CxTa3CtEEjQCGoBFWvJ7LYm2Bg7+C4F/S6d91962rkwCHyJLimVlGqCxsMtvKSPjCaLfaNpIrCAxopAeyWUCsfJi+LGxkZvv+973ly3W6tWsc1NgYQAhwcEBSF46HvVSlSv1247eXJteWmh3Qr9QGXF3u7u5YuXHv/S41txTCqhXw/rc62FlZWl1SML8yuVoH6ivXCk1p7zKiFzuCUYm8a5ZBzKg31iCUHPsRFVa0FEtBkN0IHLMViJMgMA5rjnMcfdh5cvC/hCSh2csauAlJR59Rq6ezLJMArJNEphII0dYgQDdBMBrOQZ0MLXRb0om5mp5eApPP9Q2wIsB6AU0D02gDMAY4kh42lNyzNzrdsXOjUAYkokFKUsxaZwkCgBxMElseAGkSxUkcrFZvWB+1+rwD6/fn0k5cSt1Y6deeLqelrq977z+44td+MiT2iKS4bAuWNuLXwVltgZsFJbi50g15TU5gy99gCIsIWsGjjWaJzsdNqeLxRaCiu0KqQihDHuKAOplFMFqFIkOzQSHAKVjDpHUkYG7B2k/f19/MUcgR/x8FMk8vUhHWNLtDEUAOeLwMIh4CBhzSEOrl6BbL7TjfwAV62/t59MpugWOIxjWBllQMlxgK8bjlpAYP3suKIzLpYUCjYrYI0lgGuBwDYEAIGFQ8BBwjaHOLj6bszQgL8bp/2Xn3MqAIFOJRKZZFAyipsQj/GX6gEtFXcI7jQEtkGrxf2GmKYJUhL6xfiJHD1l9DJazdrq0jK2uSnwQfTC8BZuXRfjrVFUr9fbzVbguyC1VbIdVh587QM/+iP/1s986MM/8Td+vLG2MqVwZTDZxZAFBeYFUT2aX15enZ9ba83P4YXjMULR3JFHJANpjUI/hRIhROD5LmeqKKfDEY744h7DuSgkOWtRBqx/WehNRig/5zxL8+F0SphA+RsVjBvjrjRQ5DpNeOB32k3usmS4r3gJRAqrQ2kqpQ0VwQARRRIGBhiKsJTM3CgLYHBPW2LQm+4EwemlxdVaKJAblcRAraEM54iaJ5QBoQRLfFaBhWQyEYIfmnulUgkqUSbVuCy6x09d2e0/d+X6O9/5bpmWeVI6LlPIsIZYVBYKMCuAxckYAEtQDNSDxURAETsDnbnuuUbZZkJiWLzLyZG5uVYYQlkSRrW2qEZ8ijEBhCljMYyEHWANCngI9tWEsSP8zHCYo5zRQULLwfYIfZCMMVjGxwmKg6UDHF4e5liPhZcFFAO7QbPEg6EoMNAN6C/juHPtOtZsbW3haYHd4vjYBgtfdzDgWPg4AkkWywhLZq4ubpaZsaG9MWPwOy1BJR6+VMzUiipmFhBIyqhY1CCqHN1qBPbw3YlDE/0umjsu/M0BaAw3QVhShC8BnT2hgaNd2Vmzl1IZchDaqzlI2AYNHfca5oJQJSW+rLdbLWyApNwfjCvVYG1xOXJ9bA5sxvVxmWdaumEwN4FOYhYZP9eo39ntLDdaUK/uhP5Vxjfb3d/aSH/9wubvf/5LKwvdE93acpVf3Cn+0e9+4v/9hS/911cu/z8uXfnZrZ2P9YqLCp4V0GvwypHWySMLty00TtfcLlduNvIMeNq2fG+x1cSA9P4O+mH7SltuwOcOcjROBMV2uBBA0fXDudwUuAlvijmnnVp6XZdl4C+Ec650h8If3Xay53rUqeWlgbm2TLNonNc1pJFlWjH0KKVtFdlq1psvhx6Tue9VlUssz1xnx2NXuR74TIeBAb5b373z/PxbVlqtXBfZVDscxXMyizJTINQilc4825lsyJOchpUwL3PqgpJljcCb73/N/LEjl/PxBcimxvyN9/5waJjm9HJ/Z6qk0Fb4tNQJdzQTynB8shjJVHKgoBloSjQHLdDHB4OXAmsEyQnQwMVbgbR3V7w3LLUbyW51d6NdZ15FpKOJ8bz9mnNl2FsFAGs9JgjKaAznnDAmHKfRbVerdUTlINXq1Uaz3mrXO93m7J1nodVs1qIIw0uCC4p9oNkQRg8BOE2CRwYcnB2zed/0bzYWIVrPYjuUUrxEoIkG3MGPDbjQaKgUid6YWq126tSp3iRJi5xwRgW3lMxMnwDm+BQ+jjLgKJiTg4QFfXAXCzg1tCXcMq6a7R08X7mm1KDY1MAMALMytkdgh/gI8vLhI0Lj1XcpUCnfpTN/lacthMAR0bNAdwk3Erohg8HgxuaOHwToPFbCiBgkEfAdl1syGY48l4fVEPdibXGJNVoTx784Th/b3vu1R576xYef/pXPPf6bX77wpUn5hSR/yvKnIfh8MniijJ/Lsif2eg9dvPx7jz/+q1965BceffwPP/fsF64N10uYhj40Wn612Q6bq2G3ZvhSo7Uw3yWCbvW3N/a3pukYGFifybHVAAAQAElEQVSU8s/hppV/rtW/VoHhWwqEEYrUU2iJZGt9TzRqxA+sEAoI4LZERUgFClwqcCuW3FihKahmLpfirFFmwmYsT9EdZkr5FNqeV9EymPab5fhtrZXb3XrH4LMsFC4FqnB8hn8vBeO6Al3oPEsG44EFeuzc2ff+8AfvecMb3/mD72suzUmr0Q30HKe3szvqD6AoqVImL2SScmlCKkKCfI76IRbdP0tR/kPQgzJeM/wDY5QCq3wHap5oeMKUhSlLMJYSTpDpCMABrwnKKKVYg9TmHiQso3lg5U2BqkIc0h82QA7FBxEvNduXqsceEDgWAttgGbtFgsb4NV46joOd43fFTmf27zooBQye4K0sy7ANNsCnEFi4hW+SBmZG9E3q+la3X6sByhi6JaWUSmuCvoK1k+l0e2cH7RsZea7V9rhQSUZK5QunGoRzC+3u8mI0vxAz8Xwi//TijY88eeH3nrrwB5f3Pr2XPQfBCyLamVv+xFj+1tbwI4N4c3HuRq16Fei1wm5qscH8pw18ajr93PruR55+4Tcef+6TW/1dxwua3eXu2mplbsmrLkT1wHHG6WhzvDvMJyVoAwa9FQRKjj4OAgt4icDCywLBDzlgkHLwjaJUOkOiDQJoNUSro72gIETZ2au3LQ2WHOI60hbcjHyF0eTlODk3jFfjUWQGAdOBYEgHyGyCUJ4m/mjvOM1/YPHEnU4UlADGOgxPO2IA0H19KSHTZGoBPzJBrRqiAzoucvSnTVRdvu12HYWptsKbjUIsscoyw5lwwkqdOT4GQwhzwKBcpZ7GKDQCiewQYC2uIAPCwApiKBhtJLOqTmGx4q5WXcdKkDkj+DFAGEukttoajFqgnIQQZEPsB8tYKIpiOp0OXyLh+Y3MiN/3kmT2X+6UZXl4tOOzLws4ELbHoRE4NF7qg4QFrMFblNJarTY/P4/svLu7j4PiiHhUHN7C/PApLNzCN0MDtxj5m6HVm/SJFo9Aa0a7Z4yhd4Omj+WrV69madqu1Y/MLzUqNQ4UP9ktLi4GC/O2WtsA8/D+8Lcff+63n3z+oY3e86kZRo2iPU+Wj0wr1Q1KP/LMU7/2hUd+56lnNnOdstCrzNdqK7XqqldfsbXFOGpvEPfLo+wjV9b/5bMXPnZp44XYSILxj9ry3HIgvOGwv7m3kckkbAR+NZBaWQKYqJ1F95gFLODlYSUWXgaIJkjKePwgzwOVjOcOn7oOX1guK5WE0BypmjCG78MGX/Spp2hJyNQxQORikp4ejk5MRvNFH1sQz42N6CuWWIdYOh+4Dx5buneh0fEZGA2mNNYgMYNF/xpQwzdFUAmxjZS5LAuH+yXhJWPScRLGr8d5TEmKtwk3lkVhY3t3lFOaUlpQOmViouzeaHq9t6c4MTCDJbhxKLUULEWREPiDHVgwxsx8ZBdgKXJPNqOawPNEMguMMWVAGi2tyeTsvx/RB6ksSwzUohOKORIfMuBNgbSIwGZI3NgMHz2cJrFwU7zUSqF8eIscJCzg5SEwXo0SYp+e52Egm3OGZ8CVK1ewIRoq3sIc22ODQ2D5Fr4ZGkDD+mZ0e6vPr9cAbkWDZMcoMKqRPMAyR3hhsLW5uXF9PZkm7Xp09MiRdrfj1ypRq75NyBPjyUdfuPx7z7zwme3964Ym1aZpzYvIzW0xnvbG491ktJeN+0UeE6sn1/bcGOZ5vWEDOtF5L58OiulI7lFnXKmNq+1nMvk7Tz//a5995NOX9rcUmDrXoSgI4N4WjEZ+4Lsubj8M6h3yL3IxAqeBl1iJhZcHgh+9DFGSGxAUvVsnAz7SRs/PlfVG7rk5JUjFTHBKHSWBS64tKRlYKCOZLSWTo9PBqclAFdNSq4J7Oa/kLBKOvxiFZ5rVFgXPs6VXlo4pqSXGCEWIfUl7RuIihFk8Howtrf2zzzzyq3/88M/94Wd+/k8f/vjjzz/0+PO//vuf0K6vmG9ExYnav/Kph37h45/6xYce+fXPPvrrD33hF/74Tz79zHOp62lrD4HEhArB8Q4B1tjZsuIg+K4PAqDjilOtWtPjjlIWZwhUIl9TxhyGBx3aA/ZAZ21nS4C06DgOOu/Nl0jIkngXeRO/tvk+rpWL7YUQ1GJnNwHKdlPgoFiPC43AMuLFS/QS0DvG8fFWr9fHpJQ65GKswZYoJOZYxkp86ha+GRqg34xOb/X55zWAvAaUUM4MWHRFSyWVQQqC+VYnncSXX7iwtbVPGGvMdYJOAxnw0XH+J9e3/uDC1c/u9LeYq5odFYQTVYLMTDxyiultc803nFj78e95y0+95a0fuO/BNx87dyJqwHA63trL4sTjwiPMJDmtVnRYKYIodiubhj8yHP3epRd++Ylnn1KwxyDodue7c3Xu0bS0uRHUn8kJgGcHQQ5DwCwdVs5KL+MPN6/E2QpLhGHUcmlJbti0EulO0zZr0hUFtYRxyhytCCiHa8EMMURpVvg2W0mmt/VH7XS/nk3qxIbMEbnxJqmzvV0+8WU+3KJZH7g2nAAh3DICaMwER70pRuMYG/he4Dvh9s7gn//Kb/2//vv/+T/8r/+nv/ff/H/+s3/4T/723/tP/pP/5h+8sL79Wx/903/2678dE//f/2//0f/1v/mH/85/9T/83f/hf/5P/qef/a/+l1/4hY/88RcvXzNAENZiTq2ZnQHEUgRQVhorUQbhYQNqbQB2tVGfqwYOhoOKAk8+bSxxuBP61GUo5CG1IQ8isXqeh2yL8SsM4N4Uh4yMdIwtsT0+hY8j4K+UvvZBSin2hq56EATdbheHmEwm29vb6InjJZLyTPKv/iEp47MowF9p2FsP/Zs1gEb8b250q8U3rgG0Y+zkcB8eltHWi6KoRhWXceRQ/Jqn8DXfExMrL0z3P3bxxuf2RpcV7fmVOKiknGaqyNIpUcantO24x6oNpzdujPJwZ8Ku7lZV6ehC2TyluQpBND23HnCfedVQWjtNy5J5pNWZNhpP6Px3t6/+5gvPPDqN8eV5qbu8WGk5yI6pIRYpESwKCnDIyACzS0Pw9+UB3ULKwGXUBcY0EA2c4gesoMe5aTb8uTYEfm5mEQegnFAB+OFNCUcSZP8MvUqet/Ls7DC9M+8dG2+uZZPVvJgbT44mycruNnnkM/2PfrJ44gU6GDMjySz6DUAJUAsvkfywBsCRMqeTPE7K7f60ZKHfPRLOHU2sN8wMBNW9ab4xTK7sDq/2xonxC9EsSC1WQcnr1m0aWtU21DN9AB6r1n5lLGJnurKE5BoUcCCupSzPc2Z0N4pWOu3IFdRY5DQ8hPFBymZ0TClFSQ1KTvAgZniJDfCpvwBoLcibCLQcpEtsjwUCcFPASyRykPCmPUh4hUMjIyPjo3eMdI+x7H6/j6MwNpMKJcTG2AaBjQ+BNbfwTdLAzCy+SV3f6vbrNHCwBXDnEtwACDRu3FTbNzaQRubn5roL82GE4Ue4sb/z0GOPfObSteupNM2O213QrpcrTYitVSP0sQQV2Xh6+fGn/8X/9E//yX/13//sf/0Pf/6//Z//xT//35574amgHTSPzWW+vTbZ2Ul6BddlmVswjCHr8QLImNJR5KXdxp9efPaxjetDAI+SbtiocZ9qopQ5lBlFQsuYwR5WvOxcIVESIhjnQEFi1yAI971wYhQJA7dRJ54ojJIYAyBAuQDLuUJvmRoCmbAl04GW3UQeL/rzo535aX+xSI9acz4M7qt4p2S288efjZ94zu7swySzBR46Fs+TgnxFfvhzyRqM+WJogUVBOD+3EFZahvupJMlmbzrOnKgeF/o3P/JR47j1heXfwIL1sQi8ClqUUmQJrF/bffSLT4Gls1cbO9MN4NQswaGInfG0MlYBHj3UYICiKLFdyJ1uq1nxPM7QeUf1KqktnrulKhlBN9oipSKMMVJKpMLD/x5k72YJ7yIwlIy8jI3twXmALImjvyyg1R3ixaewE8bYwsJCvV5BIsbB4zjGkAg26/V6eAttFYF+MZaxEodGgV98/FbhldUAGtYr2+F3Tm+v8EykRtNH/0gSDA+o2b+4IMQhLKlVkyqjddJsInnBtan9wyvlz18XcaMDfj1Sop6bqrEB3rQsj+WYwLTMW/VOpbEmg5ObeoEv3DlhlXhwMc37l596Zv2xi8tiYdFZKXrEs+1d9azRu3VZ1rKSF5m1ujR+ktTi+onfu7r9C88+sw2AFHO8u7TWmsP9NqE2o+jrEaJAaOpazoBZZdG5m5EPJYTRQwAlCNylxhjcyQgsUIpTZJTS0IZcU0NKLRJwM0ISG0/03iDOzJQF4sQd7Lb7e9XuxDIPIxLJcNoqZUg8CCNVC1UQKd0qBqvZxrtf2Hv/+uUfvvHQ+3d+5537v3Vu/SNzVx/p7G6e73r5s1+88Du/Ov7yp718wIhEgV3DU80sY9KworQoKwPCrGGECAalliVTMZFX92+Mkt12hbz+7uOvfdNbHnzgwdc/+IZ3vvsHRNQaZOaPP/XFzzzy7Pkzi7cv0Dccs99zT/3smiuzrbBC9zYvjEurMhMQ6llSxplCDjaA+rIEQu5yfBsAi8df5LAgT6NpstYq+bKZtAy+4ByVUXu/nKtUZWA4QIqPF9J1PMaENrRQOk6yicxxfadlmRZlnskilWWiVaKT0V6RTzSkkqucyNIoMEoYIIYA+u3KylIraZS2GCq3+LJANBPEweiVy1AF2kqEAYWB+zTP0BN3uQgc17GkFVTOHT1RCYJhb7S+vp6mKaG0lDJXknuuJiCtKY0utMKCAjx1ZoBb6ZujAfrN6fZWr1+vAUIIGIuJ4HYBggkvkcIqjDT9EAOIiro3kuKxK1evD8bg+bMGB31gG3wKgVdYaS3x/RArh+MBullJPNreu3HmthP/8b/3H/znP/FTHzp/9u5y2N14ajHbXvLyyEk9EwgbWgg0uBgZoMYRigukWrzU/OmLVz+7fiONAmiHju/4BJi26NUK9G3xDCAEN6EFoI5AsVFg3O4vAi8RWmt0oMIwrFarmGMZa4qioJSikFhAAAAGSRcXF48dO3bnmXNHVo82FxY6p461jq9ljpjmBUQhqAJf7MFq7BPbA2FIbJozPBMaxp6K7f19e3+PnJmyluaOEKMkD62o9fPJpx/f/ugnsxcuSTmeioJpyQCQ7zB0TQkApRbJEiz2iYeH4AIlRHcPY6atVgsdwzfdd/Lesyunl5srHf9IOzzarZ9aap9b6f78//hf/OI//ge/9D/+w3/6X/6Xf+9v/R/e+Po3rB0/2llbunD9EngMGJSlZK6wRI6zNJG5LpVQZcXooJTucJpcubL5xUevfOJPL3784eS5q05SeA5KLWrc6xJvjuCKoERgZyIeFKylFggmO7vEP/xFNtQUSRQU5lFUeG5M+VSrqSynqkgtUrOyhABnzHX8MPAwSO44hDNkaWPQAddSKoRGkgbCGOdcKKW8g4SFsiwdxwmCgDG6vT37f850uFj8qwkVhZLcwqupAfpqDvbdNfRjVgAAEABJREFUPBYhxBiDbIVKQLbCS2st1lSY6dYq9Uq7b+zn1zc/fW39WpzQsMoIZYRY3EvaWDXjKbzESq2toMwSiJOpX3GYZ0sTv+5N977j7O3vXYy+PzCv333yrkufvmfw5NlyozG9Wpe+Y3xJ/BwCCR41LrcON44c5S6PdhP5yYuXn4hHuQMsYEc6TafQrNREGw22BIM0qRhQziLhhtzxKXeBomOF3hkCCyibLmWJXleS5gmyhA5cr91oVioVpDxk4dXV1SNHjmABL2u1WicMcb9PKYFuMzp9PK34O1kKwrU2IyYnyKfWonKAMsPE7OAQWcOUp2N13765a0+fHtmWtBietswJwWmNdfXirvn809NHHk1vXIasz01GrOK05KAB472AbwBW4mQOu4UD1iMEZUAycl1358rj4+0Lcrrt6JSbVMeDyfb13rULVWnnQK8SOOHAMme0SLUto27j6rWLuZU5gWE8EsJ4DpJ+5lWIY2M23YerF9Wjjw4/+emdT3xm87MPb37xEfPkpfZe2taMeyIDHRLekbytMLgBmligxBJAM0AAACN4gABSM5aRVWd0TEHS2f8uxFDRkWYp0ByYwVYIRiwnGPkplMxxBcoCc2m0tRYfp8QBy42miNlLAggCAitxCDxuQRsMfaAGmp02Uvk0SXZ3d8fjMdI0O0iEEOyEkFmOhVt41TRAX42Rbo0BQAkh6CMbQy1wQgnMNh6jtMJsK4o0wPPD5OH9/nOlmvq+dUNsTizg7rLGzGAtXmKlw4QsFe4lAEMYhFXfMGWF7lShBXCn3H9LevVNO19+YP2L5zcfP339yW6mA2ksJSlnKRclFYrMvGT0o6x1C6fy9CT9xMbmU1lJK3478iuUO8YoVSrQ1iHgUmCA/psp1ddiRnLKgDK4f9GTOvC6PPS20FPudDroe3bmuohWp11r1B3PVUZPk7g36O/d2NrY2rqwvbGpJFld8o6sJr6TFBkBzaxksxdiDcZiIEUClEidZerKzFMFkTnkJRSZkFLoMnJ9kNoFaFeihjbpsy/En3vUe/YC1RlYfFRbg/mB5VE2oyg4UCZYJB08F/M87/V6165da3ea9U4jaNSIH2TajtIsLaWllJexSMcknrBJCaNJORoyQVdOrplpNh2OtIVKJWTGwmTsjHsw2uo/8+j2lz678dAndz75yfHDn9PPPRPs7bTS6WoBZ1jQYawQqm/iyPPaTkAIFKhkYwzMTggUzx4kggm+kixBygZFAX1+RF5aowkepSF1A+q6QPHgNHkuPMEchgukrUIQYoVgnucwwhG4eIcgsxagpRGUqaJEXxhPo26322g0Sq2293aRoHFgfpCwYIzRWmOO5Vt4NTVAX83BvpvHYkBw0yHXEEJQD8QCpdQTTr0aeH40MPDYZu+JOB836lBv4PZgh81mbGzwQWRzfAorkftwOyEPUs6S6dQwUpbFxz/1yYe+8OQXP/fprcc+0dx86tTOU3feePyNe1feU/RPDHfnsh63Y8VzyeyBw0UTRmrNxjhNM+Jta+eR3vCZ6VQLhuPO1eue4NrIkigjCLpWxihTFvi1J8sybIBi4HmA5IteMPJvq9lcWlw8cfz42TNnTp44MT8357ku7ubZGVDke/3e1fXrF69cvnL92ubO9v6gPx4OsKv+JNnPlWjPLZ2/019dWi9iwgAYJdQya8AgFPKLNNLDk4CYka8HFTmsFlO/KGjBTGFVLqHMAqtqQvoA0wSe31CffrYoS6RehEIhtAIChFLsmWIOYLBnANQeFvAz2vPPP/+P/tE//fU/+OS1QREsnlw4c2/nxG3VpaPRwiqSWhgGgNTncM8VFAgn0KxX14L2cKc/LXLhB+XW3uhLTwwffuTS7/7+c3/0+xuf/XT6/NP+/m5H5UsElrhdYFAri0Vl3DSe2mnMi26nNlerAIUYg7laWgKAbrK1KI+1lqJyXwIN7tVAVDQNCutn2kMUxpN4gimL1E0tQZMyWpV5Hk+T8chqjcAJE2sZIQgsYI0skYFVGARz3W5UqSRp2uv3p3GMx+ohUDkE+7J4TAAWXkKcW9XfLA38BTbwzRryu7dfi9uGUEKQL3AHCs7DMKy22yXA1V7+5P7osiVxrU5c16YZGIsgMHOlqQWCWjuo0UiKZVGWpeAuGKDMpW709LMXf+5//dlf/aVfevJLX2D5sGsm85PNY/2rt+1fvXfr2dODy3P5VmjHDqSMGI2uEoGRnqaqrDTnodK5OC4fvrq+ByCqlXpYEUJIa3KjFKCYBpAbC1mr1er1+qH/u7S0tHqQMBwxPz+P9ZxzlCtJktFo1O/38Xv9xsbGzs7OYDDASjxCUGDM0TOlrnBcnwu/lAa99frqkcrRtR4nmgpDKKB3imcVymhRBAmmdLVDiCgcNgrpILRDX+WeUq4p1JhXqQlZXyUTq3mjZZi/sTkcpHIWo6DcEK4NqgyQ5QUlSMiEYE5RVNd1MUeRhsOhWDozscHDT1/7+d/6w3/0L37lF373D7/4wnMjme8k+b62BVglqIki4nCbl2SSnVs7meTykSuXPvnklx/6zGeufP5L8skL7PHnusNJexo3VFFhKhQ2ECa0JtDKT0dzRVZNY2pz7uilZiVgWuk4zvDTXamItZQYghZhwVhc5Nkf/gAe4MAscANCz+DK0pXSLXKvUKElTT9aaHVWF1aqYdSo1edaneV5jM1jJKjqCwefOiBVVIAyRlmr8TDCGoTMi0oQ4ksMesdZlm1vbw/GI2BolTMTw1MBAQCUzhSFWsLyLfwFGnjFb9FXvMdbHd5cA8YyIAgKZLb3tHEYD/2AOMFukr+wvXctlT3ujAkGC0wFdymyibXYFTlIWEAYY0qZH7rJhHMRNSx+BPQbTNRgd+rmptVod5cXo1ZVkIyNb+j1J19745k7di+sTW50i15DxRVZeMhYWvfKIQmEX6mDiHIePbW+/dTmrnVFEPpe4InAdUIPEQR+q1pbaXcXVpYQnYW5ersZ1irMFRgGzVVZpNmw179x7frlCxevXrq8s7k16g+SCb7Zj9D/MtY6rhuEoecjCwsgBByOH6zwGCElm47QR4/w+15wYiUHUgDRSER25iYzqwXBcLA21uXGCbQXSeYpQPXkQk6DUleUZVgsvEIzIpIgvNKoPtYOdif5RCK/O1a4hgo94zpUIwqCzxJy0L/WGpWJpIMgzCtLGE3z/VEyHY3HyURZKTw75P5AuFdVeTHP+sRQnATzGuAsLq44c51H97d+6/EvPL2xLidJbZKdMO4pL1pz/BrH07MsdFqoXJuSa1WT+bLWC7lsGtlgcCQMatTmxSRGRpYlLiiQWUIePASyM2ImngVmDhjZgKuBQCpYGQai2Yzm5rrzi/OdpcXm0sLaysqR1ZW1paWjCwsnVldOHzt+7sTJ20+eardq9RquJecMOV8zahBYrkaVTqtdiypIx3h2ohgGLIZ4UCdKKYnH2YFyUCaUZyYeinILr6IG6Ks41q2hZq7Hoa2juSMdoLNWAtsZjbf741iDYhy/0ihV1j131gCZBIACIQcFDFzMKik0m3XcPNYQ1/GTOE9z47mVVkFr1qfEnSjTK3PlkkrdbdbZyd7G2mhrPhk0i0lNFqFUnrKOtKLu8cAZjcaTcV7vLCjuXdve3Y3zIHArtWq90Wi2W41Wa77TXVteObWy6keh43vAaFYWveFgfXPjwuVLzzz/3NWrV2/cuIF7O89zXGDGGOYoXnjwBQ/90Ol0Oh6Pcf+j8Oh950rOWhrLNBRxDoT6qysr504XligL2uDTWGcZBQ6GU11aTiWPUuhMSTPWHioIyikvoQJJOrLDUY14NR7tZOXjJH9yKRolMlOgAIgQhFEyo2AkHGMPdGjBokgoAOYoD+ccJDJnqbOswA+MZa5UquSkyMe/9Ht/+HP/6nf+8a/++j/9l7/xkU9/6tlLF+PR2MFDw4Xm2mJaCTZ05nTq+LlSFApyA/tDmExImVNOiMfAofh2Y6xyi7xRmFpRVrStg10NnVbAo2qEbwylVl8RC8AeJDyqLYHDhL/oIzMDXAM34FecerMyt9hcWFnsLHb9ZlV7PAVrpCqzPE2SSZxkcQZKh47XrNXm5+darWaEq+YISgkhaHsECxg7rtfryL8YRselQQt0HAdXB8kXgfWYw4E8WC7xsMKLW3gVNUBfxbG+q4eS3FqHU+pYRUASR4io4lbqbmLJVZ/8/uha4kdzg9qx7UqQm6tez4WcECQAKalRFAwVQD1Gg8R6camrQRBaKQdbjpy6UJbF9OHF44+s3fHZ5dd+Yumtj6y884Xq7SMFlWw7Z0k12z4yfKGZXUncYa8CmrC5KbUDrjjph+OkGZckc5zo+d3xJbAZwEK9fr61ukbrLRJQ4Pv90dUb2xevXnnh8iXEpWt4tdUbDeM8K41WjOC8wBWYG8EQWKC+i3SjwRLOmCO461DBLUUX2LLEaE2UI0rh9Au7k/GyesTc8ZZLjaObpk14lwbtTQbbnmW+H42l67rGsVNRDkWRcu1Yt5tVV0Z16INPu7JyfN1Z+Xyw9rnls585eu5jc6u/IeVDaZEC+GBM0lMqQdVlhjMqtcw4kKpw897oNaeOz4miInc7ISxGtOvIlhw3HVJNyzleg5H9hV/7Bz/7c//413/1t379l3/3l37pl6xb1FerO3JPOXq6He9M/WeqR55kQTrMw1SCk48CPQloLtxC4adHH1jFiGopogUpFc3zfNTY3PiepbqowBQAhq4nWeCEUvDEGjbTEC+JQkZ3hScNyS0pPa90RWYKC6oWuk0GjXZNNBdiz79ByLMpfGaoP7IX/8al/V+91PvnF/u/fGX0ezvZw1PzQi6v5HnhOHkj8tYaS2fm2lWm93fseNqtdbrtJr6/XLtwadobCkuINnje+0EAvmNcbgXTjChiNRID8jjDH3iV0q1hDjRwS+MHavjmZ+gD4SCHORboQSKETMpifzTJpCaUOw7n1BBluEIPCVvdBEbOPpQXSlrGSeBDEBjPIT4SWH3od59vLX1h+cQXVs4+1T21UTk6clZrynTzcmUSL0/iZlowo0phE89QTdCTpNricFLqTKpJnu9O4zSXWWH7w9H27s729vbOzs7eQUI3Ct069dWEExFCBEFADhI9SFjEesShn3UT6bGKUfT5jdZFmcm8wMlYANfzvJPHk1Zt31pZ6EYOtUIpyEYNHYtpwhNJc0slA8IMpZoz5YAJYxps+P7zNf+5unu1EvQdP+X+ld74mc3tZ4cYXCbMiwR3GAA1ViutFA6rOYUTa6s/+H3f+3/7O3/77//f/+5/9n/60H/6f/7Qf/Z3Pvyf/50P/xf/zk//5//uT//9f2eG/+7f/w//wd/7j/6H/+A/+m//g//gv/67f/fv/a2//b43v+Xc0krBYUJUQqHkNBV8LOjEpZITfDkgODFrce7GaMwJAawEU5IiqWuz6nuLjgjBWlDAVKNSrVYqgeMiJ+qsAKUD4dt1PHcAABAASURBVDZr9TieGI2DaCYLIiVWtuqNdru9unCKicZ6nn56a/tffvnZn3v4kZ/93MP/7Itf+O0vX/idpy7/3nPXf+OZyz/3yBP/5KHP/ewXH/+1Zy88eXU3SawPNW6CwKutnTh97NTJWquWxlme58oYoMQSMHaWCNxK3yoauMXIr9JK4BZF28fBMCdktoFxu1KgwyLf6I2SEpBhPZ8zUMxobjhYXBp6kONDCAPEAFhfcGINBiALTnPG8fsbkto0jXV1fr+28FT7xEPLd33y6P2fW7736dadV6rnBOPtojw2HJ3oDefj2NWqEDD1tUsE1xa9JEGo1rrQeijVxmSC/pHUOi1yfKWdTCZpmqqiVKWkFjihgjKHcZcLTzi+4wauZ61F4XBGmGP5ReDlTUEY4MSNUbJA1z5L00Qq5YeBOHt6Z6HznCcGzKnSWqPgRKZJUCo7AogpyTiGdy1hRlgdKF0Zi8aNoP6lVu2T89VPz1efqlf23EppapsZPLq1/9CV9QvDqWQusZRKJcAAqpw7hyJ1m5U3vubOH/m+t/+Nt7/pJ7/n3p9622s+/I4Hfvpdr//wu17/N9/1hg+/63U//a4Hf+rN7/zpt77jp9725g+9/cG/+d63/swPvO8td92zGFRKYodGTsAq5saM7/l86POcMorRCmDWWlxo1Cf+EmoRlGmWx/NW3lONbgv9KpRpOemraa1SnW+2l7vz8/VWxfU5xqzyIp1il1Dx3YojXK19a2tR1Gw2w1pdu8H6xHz22vYfXV7/2Ob2J0bDL2lzwa9MFk7sN1Y3G4s3movPh/XPKvjoaPqR3uhPn7n8pav7WwloFkSdlfr8khP6skjxW+skjqVWSMf24K3FHqzgoWZu5X/tGqB/7RJ8lwhwaPeYIwgh/CARIDGB7VGSW1cTwQUhUKDfKrQHQL+Gjg+VZAAMNdoYYynj1ai5vNw5dbJz9uTyuVNisSEbjZHf3HWXNoLjl6qnn2udeKpzfKMV5o5uZKOlcb+VJEJrS41i2qUYaEDGYj4TDJlDiJyznbwEQihn+B5NkTgZc13X9/0APXFjlFJSSoPuFcphDLpaGCBG9sEanBQCCwgsEEIOJf7z+UEog2CiOBewBaYy4y6ji8u7C+1HW/7j7cq43QFe4QULJES5jQoIFfGMIODlojYUzT2n/XRt/rF297Pd5kPztUdbletBlEPkykBVOuslPLLTf6Y/nGicKjGF5JQAQZ9e4JysMQxkw+VNRgKQHkgfJBYCKkOqPCJdkMLKSGmhgWDcKAcXoObSCipM5tTYcVFkGhj4JXV7Dp96DjUCgABQgsC5EQKAzjBqQoMwUEwXqLmn2bitElVMOYlH18b76WSKC90IK6ud+aPzS/ONliAsT1KHAwdNioTmScXlc+2OW69OCf30rvrT65t/dvnal/f3ty2UlYZoLXnt1YnhPWmGwGW17q+sukuLulqdcPbJ/s5vP/XU733p6edGasoB+83j3I6myTTGhdPW4DsSwhIwYNFVhlvpW0MDtxj5VVoHay2ORA5ebDHnHGmPYY2mYhRr4DVtmQFpbEYocHLAyICrg4CDZAD3DjFCcKRLxYjh3K9HS8tzx1fnjy20whXfq0CgZJRYN3czWl+P5p6dW/nyUnOjJjRJg3Lqy5Ia7JQ4RlPCtURnHBygzALlnuRur9BJmStigTNLiUL2OuBfrKhEURSGmDcbjblut9Nu46Xg/HBeKCEWzEHC2SHxYc1Noa2ilHIKLuUOF+gqT9NEGRVVqnZp/tJi4xPN4JPN6qVqO2HtKiwxWye2ZmwtY7W+V1sPW8/XO0+25h6en/98t/tEs3Ol0th3ogI8Lp0gF9avTB3vuizXszK1QICiUPh6oTEKAsg9qEQkIkPBMtC0xJcNhhRtNTOKgmEzWA4g8EACbEtVWsbZ7GErqcY3EqFpkhZlYXzrKesOhcgcjymmlQWghODUZ8AzzsyOsLIk+FM2XH6iVVsKPNR8nBc7cby9vT37z+R6A5XmkeMtdOeOrKwsLi5SzlEnZRJTrapRxa9FEwLPjYa/dfXZT21fu5aMLCHzQbjC/WiUqssbRE5dmAWiaDkhcc+bDhrppJPHWce9Uo4/funZ33r8yw/1pnsEwlpjMazDQTIEJw+Yo9BYQQ9/sHQLf90aoH/dAny3jI88hUyEs7UW99RXNi5elgbSAly3oQwpTaYgw9dfCwLsTZfGoHdDGNVgS12Gnji10n3NidV7j3RqNRLxNCpGUT50ZCEJ7/m1G9W555rzu2GoCPJ9SayxFEnHOkorYLJEetRUz3JLqCbOIMd36gIZizsC6QU94rIsNTawdjgcYhADo8lYiTUILBQFfkByhJj5njgXc5CwcDhTLPx5SFBAcW5EcOY6XJdyMhlN87ThiSOLK/7ckWfd6KOe/7Fm98vtoxuNE8/XjzxfX3mmPv9kvfNoo/25TutTC52PL3UfbbdfqHaGXsNC5CvPk4Th7ADfyzMQAl3CntY5AOFgKMtn/EPgICkDxmKZgiVMuIbSGRi1eAgxCghKgEBu7azscOYjO+NBRiyeI8Kh2k6LIlXAwJfE7TnO1HWIQR+ZgsVFJgQYIQRwEKuNlRlhxvXqzUa7WQdi87wsDS1nr0SAytzf29tYv7G/u2ekqlQq7bnu/OJSu93t1JvoHVcazRjgqf7o4xevfH7zysjmx5Y67zh17IdPnfqhI8tvrvtnTVrx1VyTL9VY3Uzq0/1TRL21Xfvg0SPvufe2d7zmzm6r/qWrF3/vyceeS3PqMRrWq2HkeR6huNwzpRgC5CDBrfStoYGbbvtvDdG+s6Q4MPtZdjgtSileWLAZhmwz7bk1bagy0lD8ZIc7lgOQr8AS3MlfAdhxkuRq5pBhD8vd5lvuOf3Drz/zo2+6r26Mo/EL0SB1RtMom4R06qBf2Z3yrrJVR3FPAXrDkglDKMEOhJAwe7Oe/UlDLEEGSguj0H3mlDsOYcxYi0J6rov+8cri0vG1o2dOnjp94vix1aWjqyunjp+449xteCsMQwxuMMbgsEMAfApeItmDemPwTNGcoJOaj6eTJIsdkOfbi/d3Twkx95TX/KP5+X+1sPAbrbnfP3b8I0eOfHRp4U8WWn823/iz+drHFxofX2xsBrUJx3mF3dRfSHlFmYLlPT+xSeJ6jhJ0L57ux7PTxQpRMOBo6RYMAOX4xsClxWsOlqNWjAWNtwzg+wAWtAZEXmARUDmoZwaUAB5pxKVOyWBg5RRACnfKZ3HkQSBySigepIQAUIPJKjx3ccnwWfCrfrPVXF6CWjRO09lX3BJVW+GOYIJjWzzn8NMp+sv7fYyzjCvVRqvZWVxcnl9cFmGInv4Xb2w8tH6Vc316sfuu06c+cOLYB1abP3yi8f5za++9c3V3urk/3RqMt2S8vxDyt50+9mP3v+Yn7jjz4e7S//Hc2Q/cfc/CfPfiZPDZ6xdfmGY4/1aziUtGBbcEFFigZJYOFuVW9q2gAfqtIMR3gwwzuz/4m+1V+ApnWbBFWshCc+ZincKdzDRQqwzg3sa/rwcxQVT1wwplLE+SZDK0aUEl6EEvzA1RRcLzXlT0ajAJRclDbatEV13pe4o6hhCgihIFgHSIPipBwqBIJJRaoAS3KFMKZv+KwwIhBA4S8izGkWuVSlEUSB+EEK1tmsk4TtF9xssgCNDnchwHW+ITh7PDwl8ASyy62NgbGAwHqDxPsXNVxEuM3lc5suLMJ37zqUbzT5rR74TiU8udTy82Pztf/3wreqzpP1nzn6m7z9bclHjUuJXSbWe8mWOU2RZcDn2J/mrouZaY/fGwPxhlBRiKc3FkkRsk2gOxCKXIwlLh+MBmcwdswsgsx6YEkKxs5AfEAgARhOJRw4FwNeOwggMGgBMKBaMZZyOXTBxW4BnGBKUcp49TQ2ABlUMpOFEt6nSr83Pgu8Ms6Y3Qw7YU/Ekcl1pxMUvYfoznR7+3tbszHIzRj2bCdYOwtLA7ma6PxptZdqzVuXNx4b5296wQC7la0LAS2rW201hbdFphSbVhttusnVhaXHSApfq2QXKbgjcvt197xx1Oo/L09o2nNtYTfKGIfFwvwijaAACgkAi4lb5lNHCLkV+lpeCUIgdZwYgrMqtKoxlj1hqLdMgzK0YiKpHogmptKmPr5ZKCJhRhCL4yM8Cwp2XEiLCM8l5aC3zhMxqFn3zq4s/+wed/8VMXb/Bxr2iBOlIB1ynGuNlzN+qFaVWqoMjWa1nmKmZwXNtMPXCqUCYCecTzFXcKSiyzgitGYp/VkJvGWVYybUOGOXFZYcpRNt3Y337hyoXnLj2/vrneG/Z2d7cvXbqwubm5sbExNzfH+YxekL6RX5CsX0qtNU0hVyV3Jl645bvJXD1ve8+N1gfDkhdwvuXee3aBL7ibjWC7fmwTzu6W9S26cM1Zu+isXYO5WFajqbM8JJ7UOS23/OJCLb9UV32fcwibRbXWXe0PCgYdA52rPZUzcAVlRarDsOR43AGxgAwrCHABVABBbkZvWFtjrDbWWGsIILRSiZKpVZIzAOAAxKETlaeWx3tp04rIBMWIg2nEUXi1aQuaKZoTqjzOIhH4NKClU0zoC24tOH8XObE6LNLhOGOGOdgWennNLTkurfW44K6jOJFgOJDdjfUnNp9PPF2WMJTw0UvXn9jbPtPuvO348Tu8YNlkVTMFPaYmr1t3roxWc+bsxHXqR26Yp1nLJTQeVcwYPLGX74a0fPt85Y3txVEp/nhj/EwOQwFOs171K0FugkyKQkqZS6a5AWYAlQMHCQt4iZUHV7eyV08D9NUb6rt7JPvVhGo4LGIB3RNBZttAFSUBEHz2GmsMYAO8e1MQm4CMZZJkqdoalc8Ny0cH+gsJ9atzrlPlJeeTnI/G7qTvFYNQDTMOklEAis4gxy0HxhKFH6KQcZA6cTtijmIQHBNZHKwxBltzCnZWnL19ozhSmSzLUB7GGBZ2dna2trbyPMd4BVZiD0jBCHwWL+lBwsK/hq9eFByQfTQjGNrG9giwlFEBeabygjhwttW+z28cTUwlk27NUZLYknDDfO5Xgzq+IljfS1020xpYIBqIwfg44Cs44PRMUZaWAPrIuSrG8XgwtIUEC6CMRkiDLj5GZjA8hLBKW8bITeFw7gqB882LIk7TNM+11uhe5oXR+CguEgDhDBi1mJCJS80M5aU1MR6sGRAGlYquV+dPn/C6bSAkK6VW6B0TZpkwDHBJLBgCKC3mBq8PgMuELxz4BpOC3c/spCwdwuaC6rHu/NF6s0p9YCxPk2EaSwZeo2qBOW7oOEFZaKkgNyCCKrghrrNgbHZiAFsLmy03xElsjZISdUEJeuacMnIwIuaEEKw+uPrXsptW/mstbl280hqgr3SHt/q7uQaQehC4eQ9vYxmBZY8zh1qZpUQrVzigDYLizsV7N0MlIKHHQ+HWo6YfdWhruVxYlcdOK8lMTr2C17U3R/057nY93q1I3g7uAAAQAElEQVTwTJACWQMoNwhg1mKoumQl9m2tlUgvxjCGO9Iwo0PGqcGdDoxQQHcRhcF2AEopzjnuWyTbKIq63W673cYaDJygU4wF7AoJC2eEbfAJvMT8pijx1R97p3RGo0rS0gjNfXCKeLg/2UYmvb0T/kB94Y2l2y0L5SrthIoILTlTwjGcGKqAFNg1UdgTxdkAkjI63mZ2CWqSxNpa6nAmwFKVlHGcJXgvK/K8LPKiSIo8w0JZYE0qi9FoclPs7e2naYZzDlw38HxiQRZlWZQ4ZV1KYxSK4DgOZUIZVBUI5plMi8IG1BNETJSe+C45ujp3952k2+or2YvjvCzxrUcYYKVmFjuYwcCMlJGXDyu4hoofUPBGxF6dDHpF5jNxst6pZVpPM13mILVXr/m1ZgLq8vZGnKokyQf9cW9/FE+zrf1pLEmOjcEg7XqgO4qdb84fjRoo+cXeTpxnlhIMXMyEB0ItkIOEKkKgQDhTBBbwEoGFW3g1NXCLkV8lbSNJIWFhjuNhjhyHFIbl0OEV19VlQZR2kTqNsciDxuKtmwI39nga97Z345294fUr061Lg81nRrvPkumExgkvrKs9K4PxlF7fzZ7fmBTcaoq7HoMmhBmKFGZxJCYZFYdMaolxOKNGcynrniM4Q/+NIvOBwa2KFIxiWGuxgO3xCx4GjpGU0TtGLsbLSqWCBbyFDbA9NkYYgyPi702ATOQY5lkIlPFz4xemUvKq8kfFdD3tbeV7EYM3tJvv6M6veTyWPd2slGGgOJ4X1mQGYu1ktoLxFWvw0ACCzHhYQFK2xNpGo1GtVwnVo2nv6rULn/r0x3/l13715//FP//FX/nlX/qlX/rFX/6lX/7lX/5FLPwK/v4y1vzLl0i/8zu/8/GPf/y551+YTGOcRuB7If65TplngAxsLVYywYHR0lhNqC8iWx6IE1Z4EAytnVQrwflzZGlh4ojNeLI3QUY2xHIqgUgUFQgA9oLSawIovSGzSw42cn0CLDbq0rjflzkS65Fq+3TVWQx8HxhQDsKd2PK561ce+uLn97b3HebPN7rL7e50NP3CF764P0l5NbAM14QzqRqanIvgaLUptVpPhtMsNZTgkjlcMDOTARduNjRKA4AEzSwe27MCAOA5gfktvJoaoK/mYN/NYyFb2YN0WEBGRqBCkI7b1chB+tOGE0rUQY47Fe/dDCRoWO4Nh8Oty8/vfu6Ptz/928Pf+6c3fuO/ffoTv//kZz9+8eknt3uDjAS0vhItnGseuVeYkllFrMHO7MEGxAJyGQGYbUWwyJ7WalsUXKmW74cuRizAKPRljUDfmSBPUEsYfnxDakAiRrG3t7cxcME5X1tbw95eFoSmrgZfmUCaqAT8JuVL7kmRUtI3+XqyMy4G1RAePLVwx1Ij1HFK04xl0tHEo4wRz5Cm4osmoHY2LHpzCCwd5ljY398fDft5ETcb0f2vvfsH3vueH/2RH/mZD//0z3zow5h++kMf/tCHPvTTH/7wT//UwfWHXzr95E+9513fd9uZ0/VKJCgBfHWRWkvNODiuINRqUBS/BAAttTGUqQKE41vuyDTZV9LMtaIzp51TZ1LCekneG6dZjn4x5wR1yglhSHyHMiMdKwqYH9IfjhQ5Hh6KhYKdaTwhxnBe8b3JXpyPJhoDE9pkSqMmVtbWXnP/fe94y/cs1Oo7ly91fP/B83fedvqscL2NvRhXxwDqCDNdB2h7ARG8Z+W0zICAwEQobn4KhAFBw3xRAFQsAjWJ8mAlFm7h1dQAfTUH+y4fC+3+UANIgshrCCxUPGeh1Qo4ByUxXoHuF6cCcNPAzdNkklDuNpvNe+8890Pv/d6f+3/8e7/7D/7TL/yPf/9973zDG19//tiZ1XCuVgo9jofx3l6xtVGVuafxSxfGjkFSfGmeecpCUa1wu1IUQBppAbkm50bPV2uR5+DAeTy1VuOuRpml0cjds5dcSgmZvfCiH4rAGinldDrFyLJSCrvCxvgsAttjfnNYPA5wQMON5QQYwV8qNQVe0SBGabo52rZcNipw31L3LbWaN9wh452i7EuWGs8SbqmxTgl4oBBLieV0llNqGbEEUY8qvuC6yKzMa6HXjHijEoXC87iD8JE1EVz4M3Cfc5T55jCmyPN4mqRJJktFABzBEFHgRREuF9daG0Iw0C6NAS5QDdyPcl9cTAbbwjTvvG3+nrtlvTUap+NJnmeSESGEC5Rbxqnron+KxGcIIHD2mFuYlS0Bl3EXgJR2UpSZoBnDT4F6sRu1W1UR+CAcaUlcZjs3Nq88+4KdTs8tL5xfXX7g7CmWTHob18s8abQjoEKCUWhK3IBFt1czz5lSm5ZI9bPDGEcHZbglmGZrhzPEQREWCAJmyR5Uzkq3/l4tDdBXa6Dv9nGQpND0UQuYIwUghSFwJwRCzLWage+CVlbhZywrOLIMNrw5Gpw1w8DxHO67lbB6+8ryA0sn728eWVlZbi+0vLYj6jqI0kV3dIbvvIbtNYosVAUBLSkUjCrKqRGumhEKioRAeRihfPay7Cy2W76DL+ZpPBlrVVL03bRWShHGgyBAadFT9jxv6SChfJubm4d0POuEMUopTg3r8RLzm6IULGc2J6bgID1WeiwRdETRca4EMmCJ6Y37l8bXC5B3VMIPr517gxecBh0U41SNpiKdeHrK1diWxKLIHAANmFH8UGYpYA3wQLiB4wprOdEum91OcS5laaVCgNQIK7VVxkgDpXEcflOEoY/MW6mEWMAGlIJSpihkBdOMkanSWluDUNpSjsznJMaOBOjFVu3OU807ztBWe6zttB/n4wwKcIigILBxCUY7gsBX0otcjAWsUsxySxwNTsm0ItZzU25HpkjSoj8cjMajXEpPBHXHb4fVCnVIMm55nEwGdSicYrpQD6o+rmAJQAqrJCrAo6MCUlkYDqmRJYoMs6S1BmNwpRAGE0HentUTpGM7K2BmXpRyVnHr79XQAH01BvlWHePVlAvt/sXhkLZwCyCw4AJBH84Ts296VhswSCV/0aL4RnnM4rOplIkG5CQPqpAFW/3edn9/Z7I/ynZUtu7FF9rjZxeGT4Wy9JWe8QkFySg+QS3lmuHLMztInHMx8/5E5HvdZiSAyDLP8mS2YwEwR6Dk6A5jQSkVx3HvIOGXIpQfb2E3zkFCRsZLlA2BhZuiYIBOX8ZNIUjp0NzhM0ZmVkjHzZnITZakG73tneFmF+Ctc9F7jx6/r9lsUWNsljKZ+pB4NPYsWELRhbMMkIuRd4ATS6mhk8GwTBJGAbm002wKgND1UDqPc4TgzGFMoMSMMkYJHk+o8pthRrcH9UjEUmoEtnddEdBZEJbiUGaWtDHKGktIFFVHSTIFs3D7ySMP3kPnWiNZTvKyjDOVS6Isqh0fKKTKlZbWUAsv0p0hYL96gQWCMyqAacKAUOFkxEx04QRupVGv1evARVKmBmC+2X7N7edlPMJT1AUZUeCqWGjX5ypeFDhg8ehRCvArgp0U2cEjNld4FhnUHS6cNQZzNAMKBAtwkFAqCjNtYuGg4lb2amsA9f9qD/ndOZ5SiglakDw2MfPA4TQfZ5ONYV3BGYfc4SVVOySVMK61t/Jc6xgjDAVACjohGr2k1LWIxLPKN2RygzbhxlIzdLT6X/6x+0v/zYUv/Mq5a18+tf2Jv9Etvy917nxq8w2DF07uP9TafvSt1/6sU2aBuv16cOaGy5jemfiJIJHSU+6HE13t5V6uaTncfcux5dsBBMBoUEgSEajYlDXdKjJaYYtsmppSa2mKrESS4tzxwsgNQkEoB5JNY6KNQ5mVyuOCGvtSq8yMRKIBKkpCM2NKk1OShTwt3FHmSOXUOF1k07rZUnJvBCW8vlV9x+qRBxsLnakhvYRqYYKoD3Sk3ZIFjDsEgyqq9A344DDlFB4LQCwk5AStOJbkAMYFsBL/DoHf1L4WjMJNQSnMgiDEMkY4pwh8HJkrtvI+p3oXUh2MrgXTPWZdMe/Y5X46le1mcO9rKg++FY7cPtTOpb3eCzsbGLo1gngOdpZKMrVeIYQUKst5aqHEeLqnMJCB7jNzDa6KraZOaPUkSPYWrOS8s827A//G3uQZGE4BCICXK19rgFzZkXAnd9XmqxnxU9Il0TG3fnu7zWCawRawiaMUKQhJ3Qsj/wvDUonopArmvBD1IY2UjJScpbMlAErwtQmoBUkh4zNgAS9dBbfSq6wB+iqP9907HDo+QBkGToEBGr8h6IWhx+RQWGxVVzuNCJCHp9QY13XRPaooUTGibpya4VUFUWGCrAySYttz912WWGPHE3l9ffz4l/uf+NTgd/+w+fnrb1LN3Y981r+4fSrmzqdfeMd+9JbnjJ+2p6J1Za57aaU7mG+yqOoz4WkChiSTqc9YUwhnMjkShGc6nVCDlGDAcmQg5CQAY2aeFAFAN1MIgfWMMVxEY3BPy7IssR4rD2vw1EGgK43AmpuCGbgpKBBGZwkIQcczVeUoT8ZJMu/CmXbtgSNL9853lhh3isTInHnc4ShmqXRGmQ5DgUcDsDIvh47DiTWMkMBzPXHwldJgS5zBTcV52ZV1InzOKCjKjO8y30M59DCZlK1q5cSxhdvPufMLSJjjUZJPc1Polx6A3vRWIos4LwU4EXO6lZrR5bBML06GV3azoSEWqMxzmeUOMF9EnFauZ5PYJbriTbkd66K0lIHj5QIK1ECdubVNBZfHg93RqExyz/EizxdArEIdG0IIkjHcSt9KGri5WbxsCW898G/SADlIFIggFHN81c3LMstzKPIOh7MLcyuB48RTgT6mF1jHozmIkriKhoZHhlUMqQKtAjDtUuIG1KkT7lGCQdU9nfWTpC9cura6W3V3696gHjwXxxuZtf7cmBx7pnrkTxfnPjVfv+qjgwWQqSKPiRBZWQiq68zUsuSuTvtsK3SKYjSZFkVBCAGKZ4Y2Uhml0TeEA3ZGIsYy5hjEQDrG/JCRKaWEEMzZQeKcY/ubglm4KagFVAujs34UsUhM++nkxqQPeW85MG9enfv+Y2uvb9XWrI3yjMvU9ShyotJlVqSjdDIppyUtKdKY42ijXEbbEQZbuQAghoCFVypVANqu1wy9gGoqU6Jyy4zxhXvH2dZr7hZnzkAQ7o6mvf2xTJU3889feuSDQxpw3rMmdFawNCOAZE5BhAbW6jWH6ikzl2Xx2auji2M9AbB+wAPPoHVYPojtejmNXSgC2oficjK8kSaJFNTUFWAHwY62n+8Nn4qHgzRjmszXm7WogicqLpwy2h4sGeDAr5x+sLdb+EY0gHbwjTx+69m/vAbw0xOlllJgDEnJktKYaVmOhvsOwMlm5e75zrKgXppSZdBtTbjNOE0ZzAIXRmZGlciORLeHRZhIpzSEurvtzmNnT3zqvns+f+/rH1no/s5oBHfdcy2IPhUnX+60/kk6/sjZo186e9/Dt935mRMnXmjPZ6zqK0dQUgbE+Bx8mqoJZIOjFe+1R1dDZEeBaAAAEABJREFUgEKm+/1+kmXoVQKA1hp9XtAGfTMXY6hilrCAH/eQiLHg+z7ubYRGh9/i3OhhIoTg4zfFTR1krMTGh6TMGSOUFvjmLvN+Hl/evzSebrepfnCu9d4jR97e6d5F2MokKfIczwbHDYgTZpbhS3lMQEUBMKNl5lLTinw8wPBkQOEBKPb/ioBIaPneQj2s09Kd9Nwi7XQaq3ecarzuNeL0iYK56+Pp+l4/TUoBImDBSw96INKMlLEJAUvwB2EcNi2lVtbXcKwRzkXcqfgDTj99Y/Tpzf6TMWw53r7nXwXzxY3BZ6/sEOpoJFetp7q8mIwe3tv50ii+ZkWP0M0cPntp8083r1/QCb41dBzv+Fy3JlwGUBaFUgoowYRq/MrYOPwt/HVr4MAs/rqF+C4ZH+0e2YFbQgE3AlHGlEb14tEk7nWBPLC6dFezXs9TGk+RlJMqm1ZoHJCRY4ZMjYicMJswwrgqHDmmqqfpBaf2ibkTHzt630NH3nx1EvzJHz+dPV+qL052Ht5Ni+7ndeV3ndovLnb/YG7+2cZ8KppB6YUJMRK7KizTPKJJvk/1+Pxq586jHWUhJuV4OilkCXQmIVIko1Rw7jKOHnGWZfg1L03RDUum0yl+4sOyPkhKKXSccW9jjmX0sl/umuKzCBxRABWUIbNjqLaw+mo+udLfGYy22kS+YaHx/rWj752bf5tfcfKMZAWV4LuVqNplUSuhXq/QJf6fzPF9vuk7PgADjX0BQRZ6uRK9RHsLIWctZhatPsn4+fnOHbedOXb/HXx5dcD45Xh4eXsnTjLUmaAeSPsSvRxWk9kPcvFXeJkCUEV0oXRRKo/Y1ao42Qzqjshyfd2yhzZ2f+v5K394Y+uj2/u/ffHKRy5c/uz2TlWEXgGhhMD3Bww+sbf1mzfWP9If/8l1+Ynn9j57aePxyXgHSsfIBU6OtgI8/o00JfZoDWHUECAGhyczSW793UwDr3IdGsGrPOJ36XAGKG4BwB2AG4FwSrjBCCihIyP3RriVittqtfvmO8d9r64kj+OMFiUrNfKTw7jroDMY+NUwaJTdMGl5KnK5CLXbmNSOJI07SfW+3OtkpX/py+vpekwnTgq1Yvns5xP7cWUvanSjKg1Va6jI04QZyUDSYuKarObIU53ojvl2G2AyGk+UnrlnBNhBQloUlOH4nFDHcfDSGIMMXJboYyHrFki+YRj6vo938QlsgDkhf5XtrQEJ2VpjqLEciEuYQxkjVInaIDNbe/1Rvx9YuK0Ob1mZe+/xIxjHOM6N2NvGezTOPYsfGBl66sYoRm01dOreLGTBjMIpGPiriAQ3TRQcDk1i7/T9d60eec/ZO06fPMobtYEpNib9G/t70yxzHM93PbA6L9Kb9jGrtBTgRWAFPXCTqdGlBDVKY0H0vLDn5+sr+MY0VdVmcycrH7q29dsvbP7mhY2PXtt9YpoMhGuFw6SpGT4f+NwPLuTpn2zv/Pb65q88e+mTl7bWEzUUDF+wGtQeD9mch2RsizjN89xaS/jsoMICewX1g1O5hW9AA2gT38DTtx79S2uAEIK6JvarG5FSgszB6JTR/ekomQwrYG7rtu9bXTrZqIdSulnqF0VYyCBX7kSS/UxtxMX1sbwykusj2By5GwO2M5r2+8NeP90aTh3qr833fL3ra7vSKKu+RI7KNNlW0Zatbxtnv5wOx5M0JkXWLnWrLIN4eOdc53tvP3Pc8VwJxWA6mmQamZGS2cGB7HsArbWUstvttlqtZrPZaDQO81arhZVIxxjLQDVgW9zbOE28dF0Xa26KWc/k8GD613KgqBuLERJQhikrLHGAIi9HqkvzMJnovV5vb+dGHE9rvjmzXPvgufl3r7UeaHhHadFMRt5k4GXTmi0Jg8BzmlFQcQSDgmg8CpHmbirLX6mSGzybTrTbb1g+8r3Lx+5qNT0CN9L97b3d/d4gTzM8Kh3OtFZKlcD+giHI19xD0/jKlUM1msj+qJfkA25G5xdadzZaZ4J2zWqfuVPwL2fsuURs2bDwKjSK9rnJOZ7t2ilBUE68Sh+ci5PyMQ3XFU+ZnzImHHJ+af41K3M1GhdJmiWpLEocj1JqcM2QmsnXCoN3buGvTQP/uyn8tYnw3TIwsQYQMHPYKCG4HRhlPAUyzvLpeCRAzUf+maXFo512hUND6Xqpw6zkvTi7ttd78vKVh5+8+MlH8489n3z8+fRTz0w+8+WNz33uhUc/8dQjH3vksx8ZP38R0rRa86dqzBxbBwvPXK0OrH30evH5S4PPPnvhM49e+OLnn3v8kUtPPzt+9mLbQJhmt813H4jmalLDWJs4mwwmBzvUIr0io8iDVOZFkeVJkmCYYjqdJkmCwQp0srABNsMmRVFgzWE9XmIPOLeXWlVL4KYAMjsGwFiiZ24ys8AtQWdZTFwv91kp4iRb39++vn9jUg6Zb+/22duOz73/vnPvPn/6tk6tKhM+7Yl0zBhzXREFnseZ1RqsBnwvNwZeoTTME2Sv4+3Gvcurp8KwomA46F3b2ZyOxnmWMSAe5ziLIku0NV7g/puGxc4OmiANH/yGnmCM9CfDaTzS6XhZhKc7c7fPLev9fd/QKGgRv6u8NovazItwWvtCJdyWSpaTFHId+dWo0iJOpBcWbbWlmFMoFbru3SfW7j624tESl1IWWKdmox0Q8Wy9Dgqzmm/q363O/xIauMXIfwklvRJNLJWGK4RiUpJCQ2GhJEQuy3IO+HR/ev1Gj1t2tuN971L44VP1LknctNfkxAW7feFifOWyX8ROMtqm26m0dkJgNHR2yur1uWizGo72PBbQTJbDvZZLRDFVk2kQzeVjxjm1hVSjAjIC1gVl8/3N3ecf37v2pb/7hjf/ncrq/I3xQlAdkexSMZyoNHA9TqjMC2ttGIac8yRL0zyb9oZxfxSjl90fDnt9THt7e5tbW4PBQGuki32kQgQhpCxLrHkpnWEk/eYwsw+DGGJAfkHkghTUZrKMbZISnTGRkyADdyzLreHWC1tPs3i6Ssgb56IPnGj+xLn2B0823tQWJ2l85/jKsfHWfF40mctZkBWgyoJxjdN5EYeyoaiI2VcxPIBmZ6W1AC+iVNLgFSF4VCC0NVIrrCSECFAVgCZX6aR/4+rVeHdYKbyyDBxd9VVkCl4A04FPOSPpzBU9HO7r8sBKwVTuZplISx1rlWogmoupVDZLVoKoRluBf1yBONt0PniSvGO+3lJ7cXpZBQNRLZJiNBiMJrkKzVaNJQ7QNGV+fXljEps6ldWchJPL0c6u2HjAzf9WN3qgFeJpYcet9Z2t/niER6bDhclLIrWHnrUyXyfercu/Lg3cYuS/Ls1/ZVyl0WlmBniRl/EksQU0Q+/k8sLJ+WaV6WS8U5TTaKnduPtc9/zZ4MxRdtsCP7dIb58nty/S80v0zlV65wq5c9G795hz9yo5vwq3zZsz8+r0HDnXJbfNRffc5p095qzNR0udysp898jc2lJnea7xnjvOn2s2ug5UIx8Yfh9z52ud5Vo3TVNkLoxFIHDfos+LvjDKyjE5AhMTHHMEkj3meAuBPPUi8PIVhOczFzlDUOzfGCtLW+Qqz+SoFyejlBSmyd2TrfaDx4593513fOCee25fWji3MD9fixwAasFxHO75lIkXRcJ+XixjgVPG8H0FSdciH1skZ4TR2hUOBXJY1kqh24sHCdYI18FASFLk+8NRbzgYTMZJmqV5xqxF4KGHveBzllhNZ8AhbgoFJNdSaoVKDoIgdH3QKpvGlLEgCmu1mu95upS6NBXuLjbbrz26fN9i95jLg/FQ9raNTkTTcVfqFd0heaXqLxDleploxsS9MoquDMRzzy+Px/c3229aO3bH3HyHUJZZmaQ3fUHBypsKeavy1dcAffWHvDXi12pAWReIayzFmMBwfy8dDirErtWjd5059uDq3NGq0wrp3EK1c3K5dnatcvup5TtOLtxxYu7OU93zpzp3nUa0z59q33G6ftux2u3H6ueO186exLx17lj3tmMLdxyzZ9Yqd51Zuufs/PGFTjtYm6+97b5zH37fO370rnuOYVAgx8/68WgyRm90rtU93llFIkbuNQZJSaOc6PYikDUIw4xijpfAKKEUC5Qi6aEnOQNyGmJGazNOwkdfGTBuEDgOPTBVo4mSVJZstzfd3R/19wb5YBLlxSnPeVO78QPL829aW33w2Nrxek2ANVqh74eubmktEjECBcb8EH+xfFojDyuNcQ8AVMgh8MHeaLzV27u2tbW+v7MfT1OrjWDcc7kBZmeggEcsaDKDwouXGEYSqxmeBRzvGy3BGAeoL8T80vL84nKt2dJa93b39jc2yuE4svCWo413nz7+zpWFexy2ksdR0s+zvb3JjX4mnt2PN4h4YTId5HmdO820OAXOWym8r9P50eMn3712/LQbkSQbbm3vb29JCjcFinEL3woaeGmT+VaQ7rtABkMdS130mLKiHA9H08G+HI9oUbwxqH7/qePff9upB1bnVqvomKVKF27kRNYLrOuCw4nPWcBEwFjIaYj7m1gsV4SoObwSiErVqdVFRVUcGjHPJ+2Anqh7rz+y+AP3nv+p191/olmVg/6NzUtX9q89tX3pxnDfcOr67urqaqVSQdcYnWUkBfQxEchEBjnaYmak0Xr2Oysoa6y1uErY4EXg5WElFr5xKI0Tzy3Igz6RUTklLiKmYlDIzX7/2o1rO+uX4+0b7nTY0OWdreb5hbmlRuSCIVQTBqXCt3OlzcFXQ20PC8bCIaRE5jVK4ZTAGJQXdwSOwihDCEJnPjTOUGk7mSb47W53f29rb3932B9gPN1oXAfuely4zBoEOtUABoixxGg6A/Z4U+CKU+5QVyhrUNWyyCtReGRpqV5ruq6f5fl+r7eztd3b2UsHAzVKKgC3t7z3nj3+4+dOffDI6tubjTNKVfd3L+1ufvbKU49Nrz+09dRWvlGv2qMtft/x1k/fc9sHzxx/Y7e+CmDjCfa1N9wf5tOX/LJ6UylvVb7qGkD7e9XHvDXg12qAMEsobmIF1oCWeT4djUa7O9Uiv82P3rK8/K7jR9+6unjOE5100piOjbJK6kyaRJsUaEZ5zp1cuKVwpeNJN5RuJHlYEiGtReps6MQd7UWD7bMeec+5kz90z/nXdLtNCyZPd3q7W+P9nk72ZLKZjfezZJCmtVrt8J9SBEFACMGgMMJgQvEMDm6QGfEKeQQL2hpDAGEpeRF4ifjaKX4jZWNxHjioARyHEAA6g6XK44VLE6LHKu3Fw95gb3dns7d5g4wTVyumdalLSynhnDDqCaExSotMSYgG+FoQivFVCrgESKKWHPK10rM2hkJayv443ukNr29uXb2xgZClVtZoQpGLqcOxUBRFHKcvd46oOClVWUiwNAzDRrPWaNRq9cpgMNra3t3c3hmMR+jdC4cZWcaj4fUbV3UaH3HZ21bmfvK2c//HO+7+O7ff/W+fOv89i637upXXHrfx4zQAABAASURBVOvcvRi96/jCj5xd+7E7jv/oXSfvW5vDg5zJYjzq7fZ2++k0QTe+4b9cOW+1f5U1QF/l8W4N93UaMOifWaWJQXeJ+S5xBG7U6SQZbu7o4aRj4N5O5f13nPuR8+e+d6H7+oof+Jo7UrOsYEnG8Ot+kbEiJVkKSUIyxNQmEzON1TRHsjLj02r6YCTee3z5g3eefdfJ5TO+4xT5ZG9nfTgcysI6TlCtRZWKJdCfDLZ6e3gccM4XFhaWlpaQKZRSyDhaayRcYJQQAmRGvoQQoIRSig8C0jEBzBH/+yW8MolSTikjZDa0tdYYpTVqqChlqq0kDiW+o10Hz6dBnOFHqytXrq5v7Fzf3t7s9wbJZJQmRZY7FCgFxmb5rECBkq/AMDiE5oCv87nVqZaJKvtJstnrXd/ZvLK5fnXrxvZgf5wnBWhV4loRVBF3XeZ6FDWAVI5CUaTpmWuMJweCYK925jXDSySqicqVLU0lCBcXFxcWF4XLh3ga90eDwWASx5oRrxq5gV8oud/f2+2NdvZ78WRMcjnP4O669wNHF//m3Xf8P+889R/fe+d/9Jrzf/fOO//eHfd8eH7xB+cW7mL/f3a+7MmS7LzrbLndtfa1q6vX6ZkejS1jjWVZi41lI2RLYQQOE+HAERAEECZ4MfjFD/wJ8EIEwQNv5gETEOAIgwnLFpJsY1s4rAVpRj0z6qW2u+83b25n4ZeVmtJMd/Vomulauvrk/PrUOSdPfuc7v7z3l19+p6aIMXIajlrdTqvXH4VxKGXMSerQx7hju88LA+y8OPK8+mF0qkmG767hTAkhKUuMSaRujKdQx163xWbJ9YD89OX5X7i59YXbNz+9VP3kXOkjAX2Jp1fkeCPurU06K6P20qC5PGwujzqr0/52OnmZpR8p8U8s+J+9vPx3Xrn2Kz9+6+Pr1UVCRtN+s9fqzsK9wSgx3OPlKivNO2XkTbLJLI2idhvTDiHESCgvLi4iXkawDN0p7g/e34v4N1deQtAs+uk7jqLnaZWUCESRlHJC8s+qMUpDxnTqJzM/TYSSTDNInzZuovxYut1p3BmHe73BTrez2+3sNw76nS5RZDyZjcZvYxKNDjGextMkm8TpMIz6o0l3MOj0++1eD3hrZ2en2WzjATWbTdMUN8U4Dg8Ck0ktFVI1RlNjDBxzBegrSUbUIcAPM4TrHIhKH8cDdivnSpWlQ4b9IEBE3w+H7X6bGsoIo5wbzjNuYiJDlcyyGE+e0SS+12i9sX/v7sG93qAnU1Xl5FqqX+RkS5vL2mxmhvWjuD/ZP2i3BgNocW84iRKt8Tg13GRGJikz5Fg8zk/bf8oM5J/yU57STvcuBqiilBB8mSletBE2oaT4ZvUy1Y2ig277YP/BbDjwU3l9zv/IVuU3fvSFf/YjH/qHt1781a0rX1hZ+/z84mcqtZ8vV/5GtfKZav0XFxb/9ur639u+/k9uf+g3X/2J3/r4q5995eVXN9ZWuKJJOO43uoNua9TfGw2GYSIl0fi6jmIxlc4s47H0kQaJom6322g0oiiq1+uIlBcXF4UQWmuFfwWIwc+i+a61nEBDSapzzaWwjegccgW6GDdLwq1T6kpFkgyrUJJzWnKceqm+yMuVlPNpqoazWa/fH40HKkkP3j6wNFRRAqjc3X0A3Nvbub+/++Bgb6exv9s8AMIkAj1O4JVqFb9Sog7PDJJFie96PqJZxsFAmkqZpCrTRBvF8qwxwmVCNKGaEjxkc8DtYxEIf3VxZWvzEkhGHvmg3ez0erMsERTvBMhiYVlpGEeJzLjrlOYrLinhsdCdThqTwYNJ+3v9gwf9vYPxoDNp9uL+wbjdmg5a8eTeeHjfZN9Kps1uvzMYzWYp3PKYj+lKwi1xnxmryMfekPPSaRX5lO4ENeRYaMWJZoI4DnUcxjkjhmSKZL5XlkTExh9m/H53uN9pD4b90WjsJfGWIz++Xvrllzb+0Y9d/6evvvwbH//x3/zUT/7LT736W5/80X/+ky/++k9c/7UPb332ytJfK4urGVmOqRrN9g56d3ZaDw76414UZ0xyt+RzxojEro/WQyUz36UVNyKJ4zjGmOl02mw2IVgQi7m5uZs3b1ZLZYEVaO1yAVVijEGSJKJTipwFQeQKVSoWqKWSafbUaKVSUynxuKIGu2EEoaMRrnKHgo64E3NPi5JwArjNWGpMKESaTIdVIxZExUyM49Vqq5fGnEMjM6KnKu0mYTMaH0wGTWDUH46no0k4CaNZnCbY5YO6EmYox+3As1IlKosylSjUBcFOnBtRGiNQVwbxr0+owyhlKiMpxE4ohpFSInfBqeNqx0kZQ0zNDXEZR6ny32bLBGWVoHTj8uWVuTmRqOFBa+/u/VajnUglKpVplqQwQLnDXQdJGah6RlRM4rRHTFqiboVUgrRiRmS4N9y9c//OQffOW/vtvS4eIzu7+4NBb7SzW+6PocTUEcRlCUmmahZTmTAzMyCTaDwuHsFTu1/W0AdjgH2wy+3VT4cBiGBh6KhCmUGP1irLkmiWjMdTJH57vf502p2G3TgZazVlLA0cXfZpDXpQ8h3fFa6gFEkQmWTJNIknUdTudnDhZDJJkgQaCiXFW7brujB+LCgUBjpiDMaPx+PRaIRgGReurq5W5+qcc/SjRykFU77jwmEAplACqAghPM9D5UwAV4t5C2fgJIBFyUwrabTGSYgoZ0xw5gjh4tSxwLgnQhzHGA9iAVQy3LYkSdNU+J5wHEJpJvGkkq7jLC8tXbu8TRgdjscHzQZI9n1/fn4evIXjCa49HowaSh4CjDzUc9TEx+dYHG/c9p4bBqwin/2tgCLACSgIgErRRMhJoB9aQ/vw9Q7jaDSeDobDg4O9ZgPYaTX3O639bm9/0G8AnWEX76ntXqvVbR4093cau/cPdu43dnq93mA0nMxCqINRuSDlU+Rqj5/HAK/JihjCGeRrlsTDybg/Gg7GI79cWlpaWl1bQ8gMXZYIWwmBvlBtODl8fCCLkUkjFYQAYeAxpk+lC4pMDw/Mhp+InQFUwCGAsyAZTSyhAOrHApc/EWAZdqCqKHHLwA8ux9RI4cYqi9IE/UhQrC2vLM8tVH0xmkxwXwDcWZzCSJRZ9th3i4zlG48oU2oAVB5F0S85xSnMbvEsMmAV+YzvGr6Hj3qAToMEqkGK2RQhHiVcE6YIjSMzDeVoGHc7o9ZB/+B+a/f+/s69vb2D3f3GXqOx32o1ut12Z9DtjnqtMdLR2AGSkKHvAxKfZjJJyWMOiAIEBQ5AI6AvqCNMRgaj2WoZQlZXVza2LiGgc7iQKaL3GGOAYjA0DhdiouNtn0ovlBHzFG6AOkSs8AqrwNPNGGrwxo7AknBC8MlHhgjxMsYeAxh5IoABWMFE0GL4UEwdBEH+ShHHUqtarXbp0qXV5RWVyb39TrPbjpKYu3mmCnodhqFW6j3eLaDsANw/AppHQCeeo0cl+ikhx4LY43wzgM/l+XbwonuHr3GxRAgZUNTRyZC5NJANyinDGzbl2H9nhDp+sOa5S45YYLRuTMmoQKeezlykLyE6RFNuuGCO43gcW1BByeAFnXMGOIIxRiGrxuDLX0z0aCmQRyZEQlq0pgwz5q/b4Wx20Go2O+3RFKkStrCwgFiv7AdpFBPoHCGMUsG5IwSACn3U7mn1GPhDKUqtNefc8zyQiTTL0fxo4iyAAQCax+Jo/PuswEhhE+PBMwDjSGWAmUq5vLK0jAPZCahwq9Pe2dsNkxipXtwXEIeRWZahBHW4/FjAftGPWYCijk4AdfQUQB0oOlGxeOYYYM+cxxfS4eLrVJTFAgUlghHKoKAQPaM1kTlMop3U+Bn1NPUpD5gbuF7Z86oO8xziutT1jANwXE2RvhSImxAxAZRSKBQgGCSbF7M8WiKsE0JAkNM0hUxgAJqINClno8l4d3+v2+0ifby5uXlpc3N+bg4hYRzHCPGgemma4kKguBDXnj6wTExaMAnPocioj8djQhgADkjOBUcJ6QarOHssYOSJUKwds2NSx3FwLXpAy2K1fmllbWt9I/D9Xr9/b3enPexn1IjAk9TMsiRTUrgOxBoijoAaF74H3unqo8NwFp3wIS8N9mGPAU5ZnGcG8DE9z+5dfN/w/QHeuU40AcRWFBGvxrcsh8YIxiCLMxXNVBTLKNFRaiJFEslSzRKjGJWMZcxkVCVGJyaLVRIrXKwPD1QAKDwnVNDH3ndsgEHECWcAXoQBBHGO73EhDCGQXSSmIcppklSr1cubl+aqNTwTYFalGVEaFWSWUYG/ZwJQBxyuOI+RIY54QkCRUaITDJyQV4VlTI0K5sIsEFnk3FfqC3W/TKVG8gfUDabjlGhR8kEmoLTGeAzGhQVQPxac5E9n0PtOoBMoekB7UUGJzmON2M7zz8Bjv5nn3/WL7aHWuZgaowxBNjkPbSEuiKVEifDAMF8TVxqRKpZoFmkaO8hUAES41AEEczjPYSjJYYx+9/E49qbTKQTFdV0ICmbEMGMgHQR7g4xhAgdx34PDI5lF1WoZudGVlRWocxAECEgL4HJceCaglGLewmewBmDdiOJBZw6dn6GUAfnzjXG0jwWMPBEwEYBL8H6AUJdSCjne2tqaC8oqSTutdr/TjbPU9bw8OhYUu6YYDJLxqEM0DQ+JNiU/QOexKHQWJZQXQAWyixI4qqAfQM974FjjtvP8MGAV+YzvRSEH73Si6Ekow/Z8xpiiRJFMm0TJSMopT2KRJjyTXBmmkRfmRgtlhDTYzk9nIgudbObKlEvDFDtMRlNDIBAF8MpeoGg+WkJS0YlcBJQFWoY6fEOl5pfwzeeUlUolv1yKsvRB8+D1u3eVYKX5+tLaalCtTKNZp99DHA1FNjFc0NyQHIQWUTm0HtaeCHDgeOTLIFgaIVpTQCoGZCTJAiZ0mgH1SrXk+RA7+K9LRPvGCEVolr9BkFRRPM+y441TWNS4Ee90FU3YQYknE8QXF2I5YAklOv1SoInB8yyLk8X63K0r166ubdbd4H6nsd9r96YjMJZfyBjJVBpGJeGCT51JvE9gm9QVDgzCGspjgRcXAIsmnAGooAlIowFFDOroBFB5D7xzRbZ+Dhl43hX5HN6S8+kSROcI8LCoa60RLk8mE8j02uFRqVRwajabQdkZY6hjMIZBa1Avgm70nCgwEewjnwvdxNQAmk8LxRKgwgCkE7MAmAhLxmMMMe/i4YHlQ50PDg4iHGmC5WM8PMEloMVh/Gn5Y+1cMAasIl+wG3pSy4HMAdAUlAVQh8oMDg/IDjRodXUVsgx1hjZBelBiAAQImgW3cBXqqJw04Bgmcl0X86ION57ijDCIhcAgpgCwTKwxTVOjdLVc2drAlucmHkthHHX7vU6vi7w8BiDexiUYjJJRbAfY7x2YsDiGAfvJOIYU23UsA1CiIz3CANQhdtBfyDGCwXa7jZ75+fmlpSWkUDnnUCLEhpAhxJUALkEPypMG3MCkeEJAkeFmnJ/qAAAQAElEQVRh4cPTmhTiC/vQYiwQNrEiTIFyZXHp0vrG+upSqRRgI7HRaAzGI6QXKGMcfggk9gW8QpqlAK61sAw8ysDTU+RHbduei8UAFLlYEJQFFTShTVAblHhD73Q63W4X6lwul9fX1xcWFhAqYiS2uaBiGIxLMBLliYKx/A9uYN4iRoYcA4V6PpV5i4XAFNYCIcZEWCYeQpe3tsql0ixKO2381xlPJkpr1/MQIyPPi/QuLgGKPTdO8u1HNC0sAw8xYBX5IUJs83gGID1AcQ4VCB/qUCUkkdEMgvyXBPr9fqvVgigjnQpFXl5ertVqGIMeyCKG4ZKTBhwrRBNROeqYFzEsHhtPa14IPcxCi2EWQg85xjI3NjZ8QceD4d27d3d3d7FezM5dB1o8i6M4TVKZgQds4sE3iDFn9nv3tG7IRbNjPxkX7Y6e0HogQ4WkojyqQ1+gTSihTQDq2OCCLiNeRmgMtUJaGRkMCCLO4iqMPCH3jsxioqKOClyFbsIr1IvOD17CZq6thOCpg6UhS4P0CHoO9tudVjscT7BGyDFzhCYmUxIZZEMIriKHh9F5B9XoO2zb4llg4DR9tIp8mmw/w3MVmoLyCMVikEdGBVEholEoEcQ3DMO9vT2klTFyaaGOELJarUK2IItaaww+UUD3C/tFBXIMiSzqRf8HLLFM2IRBPG8gx0jRoAfpmnv37iF1gyZeDrBYdKZpCgaEh6g6B5hBE7NDjk+BB0xk8SwyYBX5WbxrZ+AzZAizFpqCOoBmIbLoREiIXazM6FQrySn13eagd+f+3f1mB5J94/r1S2vrARMkSl1FWKaEMh4X0DWpFWJJx8//+gQMQj1RwmABNB8HZhgnXFDhYG4q0CSKGGmmXMfMVObqUMx4Fsk0gxSOwynMHovH2YeqIhUDDxH1Q1uhqehRSpk4rXnBpeXV9YUln/JoOB61u9PeQFRLJHBjo0bhdJbEuNAVDtEGoXIuwVJBhfNfE2YU/ADHOmM7LQPMUmAZOAkGoHRpmiLL3Ov3R6MRmnjHv3R5Cy/7UFucQhSJDS6HC5yKo6jwAaeKSlE+1Cw6ixJ7ZbnAUYJcLaQYdfQADBmCYgQhUkpMpJRC8P523/v9CUmFFsNJBPiQYywBsT/S4ti0XFvL/yQpzCI0bjabWOP7NWrHWQZ+GAPshw2w5y0D/z8McCRStUZw2js8EDbijR5atrC0iOgVegexg6hBlDlliCWhy0fToF7gqOfRCsQaKIYh/MQANGEWASnqqABQZGyspYjahUDnEwHXwjgugfGijmcJHiqrG+ulaiWR2WA86o+G02iWaYVHAkZaWAY+OANWkT84h9bCMQwgLIUoQ9SgxZPp4RHN4ixF7nVpaQnJ1pLnY5sLauZQVnI9jISkFoA5NFGiifJ4UGiv0eYHQHBMGVNSMkJdxxGMQ0wRI2dSInY+3sjje+M4RmjMOYfrsLOxkf+/H+gxxgyHQyTKO50O6oigkZZ5Lz8fP4U9Yxl4lAH2aJftsQx8cAaglZBIiDJETREzi6L+YIDtPigdgs2VlRXoctkPmCEkU1R+f8cP0gZA6QD4gDrKY1EMQAlgGIBhKFUmXS7yP0cHdVaqyGlIrXD2iaCUQhQPLUZEj9AegPJKKRvNZqfbHY3HSZpigYxzAE+CJzL+NAZbGxeTAavIF/O+nvmqIF4QNegtExwHlDGKosFwuNc4QCrDcRzkZOdq9YpfYoQmUQxhhc+QVJTAQ030PARlNLYECaPvBHoQOfvYg/M8OJDKjDKGp4JEXoE82QEbiK+xK7iVH5uQ5n6/j1Ryp9NBPzb98FyBZCOCxjPmyO0nm8OOtgw8wgB7pMd2WAaeBgOcKWIgi0prQwljDJtvGpnl8Rhv/YPBIEvSclBaXlycr9d94RxJMNStqBOCGJSSxxwwVQyDZVwCoAlA/xF6Y8MQQolnAB4GSDVg6seYeWw3IuIiwYJKHKfYxEM+HPt7WBThjCEp4ghU0MTDBnisIXvCMvAkDFhFfhK27Nj3zQBiTKghdBOijBKKmUsn9JLz2WwGdYMuoxN7ZYvzC/V6vTCMnqICbS0qjyshhQCkNs8R80O5p/nvvyGqhQRjLkSyACrCcQhC6ccZIuTYMzCyubm5urqKuHh3dxfewhoiYkTH8A1yj3VhjchpYCTeBo41YjstA0/KgFXkJ2XMjn9fDOg4ZVI7jCOryymDikFtoY8QL2hZGEetfvfNnXt3G3um5G6/sP2hqzcrjjcej7H75xzmHRxNPEkocRBjZyaLTRKZNKPGOJ5wy0ve6jybr6WiMpWl0bQ06vmDptvf86fhInd8qZPBmKWm7tZLKqADhUkhqUmSoFJ4YoxB2sHx3CKEx06jyzjL1JxXunlp+8Urlz0uOo1ma/9g3B8k4YwbMlepwn+sHwtBCVOwgOdN0USPhWXgAzJgFfkDEmgvP54BqF6Bo9NQQMBxHPfwQAXNKIoQL3cGY+E6lw8Po3Wv24V0YhTlLEhJKSMlwwPOS57gLpU0mepw2juIhp0smhCTuZ4oVypzCwvzS8u1tUVR9bVjMioTHU+jYZyMKJMQTczoeZ4QAvMWwoqeOM7/bw5oK9LE6N/e3r527Vq1Wt1rdlqtFp4Q0FwsBPE+LBytxVYsAyfEgFXkEyL2uTT7jkVDxY4ApTsCQS9jXAgA9SiO+4NBs9WKktgNvPWV1dXllZIf6ExGaZLKzDfMpzwwtESoZ7TQqVGxlLMbl1duXFt74dbVm7dv3nz5pSsv3d64fmvt6gtzm+us5CmHOBXHLwvGUmbiwFXY8ROUecJB2I46gIrvuIxQAIE8dhoXFxerc3WEzOPp5KDR6PZ64WyGPDhljHGEyAT1dyzRVi0DT58B9vRNWouWAQKxpTjI28eRIiPkRECKN/23zxA04zhudTu7u3tIMV/ZunT71ouIUtE5S+LIp4lDU2p0ltIk9qRcYHwjKFHHEJch46GqpczzUsfN/CAtVYRfzggj3FteW79yeXt9eWGh7M/7DmZUKs9doALHGMs/+ahDpo1UmO7GjRubm+vIFN/beXDQasIrnMVIRMcIq1HBEtBz5LatWAZOgoH8c3kSdq1Ny8CxDGAvTkJdtcq0Qr3YlyOcjcbjVrvdbrXSJJuvlbcuXVpYXPR8v+OkPZaEJMV4l/AVv3Z9YePljWul9Uvu8uqwXH0zSb82nvxpf/InrcmfNcbf7E2+3Z/uzFIpvPr80vrGlZWV9aWFpcD3Ocv//xGoMiWEUaqVSpPEdZxqpTI/Nxf4bhSnCNjhSZwk3HWYI+AYPISfQFE5dlG20zLwtBiwivy0mHy6dp55a4gogaNlIMYswB1BOUNmQBMDoPJ9MOo4zmQy+d4bb7aa3VqtcuXKlcWV5UwYyZVkxC359YWV+ZXNyuKaW618I9VfbPf+4ze+/e++8qf/+vf/8F/99z/4N//zS//2i1/591/6i//wp1//b1+/85W7rTuh7FNO5xerm5eRkahUKpgCXhWhLsJkxL8bq2tXL2+Xy+W9vYM33ngDDlDB8cyAV3APUEYDaELFmeBHK7IVy8BJMGAV+SRYtTYJhO8IhRYXZUENTqGCHpSoK6Wg1HlYakg4mbYazX6nr4iZW5jfqtaXg/JCqTQ/t1hbW5dz9bfS9KsHnd/+82/9l2+++QcPGv9nkt7lQbu2NF7eiFe3v9ybfLk3/mKj/bt3vvdfv/Xal+7vvR7LNiGLc/PztXrJ8wVlSCK7XKAJOa6WK0Sb8WDY7Xaxj5fIDPoLaK3hGAAnjwBvLSwDJ8qAVeQTpff5NQ4tK3BEQaFrEF+tc7FDf9GDSj6SkAS5As7r1ZpR+sGDB41GA/tw1+vzW6XaUlCt1eYc3+9T8lfd5u+//u3vdMdvhVnXKcfzK9nyWlxbHDh+UxPvpdvsxs1hfe47k8mX79796lvf+/rBwesJUs2u7/uu6yI0xowIlufn5zfXlxEU3717F9NRStGDlLHW2vM8DAMQRBfA2dxJY3CthWXg5Bi4+Ip8ctxZy+/BACSsAMYUWgalAzhlBRihCE4Bagh6HE18x5WcTnSauSyolNPR9I2vfT2apJdrG9dXtsfV0muE/Plu54/uHPxBrNqxN/Dnp7VlRSvVqbcSulUpFKfEiDRmialPq9u7pa0/G/tffH38lb/s3uWE1UpXN7de2Fi6cXnp0pV1JcSb93sPHuyGUWxcN2O4ylDheI7vEAGvALiHxwOACpoAlmNhGTg5BtjJmbaWLQPvn4FCtVEidZuXOo+joemzaaijKDG6n8avtffe2NvrROE4TWu1SuAwpjMDBccIM0O6mbu5rOpMJ8ZknpDVYFpy7pv0r0adv3yjtTPS2iVz88sIlpNZOO53psMuPzwQDsPVYl6tNQJ5NC0sA6fPgFXk0+fczng8A5BCyDHOoVQ6V2RDqZZJLGUqWCvO/ure7rf3G4NMRVykRCPLkc1ipWTC1MQkUxOlPAtYnnCQTEvX0IqrKn7Hod/V6Z/ceeu1Vi8khLvCYXw67o/73SQaHQoyhyJD/TE1RFkpJaVE3cIycPoMPIkin753dsbnhgEIsDQ6PyCKxiiloMuUs6DkUcFjTpop+W5/3IiNKtdIuTLhPNKCEs91yrxUzXwv4UJR5jCkLlKmp140rM2m9Ux6hBnGvjudvTmcHEwItFYpk8xmMot8lz43BNuFPhsMsGfDTevlRWdAUwIJxsaZYXm2FuqskBIWolwOlGCdhNwbhwcJnTklEsxRJyD1ebdSC7jvKE405YR7mvkxob2d6rS5EXZeGLRvNxsvtXvb43AhTnqecz+c7vSHoSJCuA4XDNe4PH8GHP7DgwAcI1JmjHFuf8sNZFicAQPsDOa0U1oGHmEAUog+6DJjDHWoM0ruCOZQydjeMHyzPepnTLm1TDsyo5mZuSr2pxPRaYt2qzYdrYbhWn94rbv34VHn07Ph58ejX+oNPt0f3Z6OV+PJLHAPZuH+YJhIUipXglKVcJGYIizX5vCXKDAjAAcAOGPx/DBwflZqFfn83Ivn25PD0DinABWWJxMMIRyxqkOp5/TDeL8/ialLRVkmhCQk7r1VidpbenKTzD5cIT+9Wvm5xfLPBuKzSfrZ2ewXe4PPt9qfbfc+Nh1dV+N5PjFlb5hF3eEgTmVu2fclczIm8hkJgRCTt49Cnd9u2Z+WgVNlwCryqdJtJ3scA4UmoiyAYagQzoTDXBcRMQkzxUSJC58oIoxgs4NFEb686H18e+lvvnj1Cz/24hdeufG561ufVOyjs/SV3vDyXnOx1d6Y9GsqZCwSJTc12TgKwwiKTrShhgnqeAiHgXwu8oP/qwVpDDhgYRk4fQasIp8+53bGYxg4FEgB6RXSlISgRscy0lynfH6YkjgeYoePl4JUuBJDTfTh2pW/9ZFPfObHb//iq9s/e03consvlnuXK+0ryRuLb32t+sa3yLQ1Zd1vOe191k+zrg6nmUn6LGpm46nWKNo3WAAACpNJREFUDuMO5UmSMEIBVxFfU6EJzRMYRhJzjIu26/0wYMd8MAbYB7vcXm0ZeGoMUEphC0kDgFKK0BVAF9IYmqjMZJSjZWiWlQxfLpfmHa/OvHImROJkiRtmbkTLk8q13eWr39za/trVrS9e3vzOwuWht+nqbeEGlDhGcworlGEKRgzsG5hEdJzvK2JygnnzH/afZeCMGLCKfEbE22kfYQBqCEArAVQglwCVymNQTR2TxCCINYqnqkqdMqeeMXOOU3WqnrOk3eU+m+8HG9+tX//axgu/d+PF375143euXPvy8pVd72qirnAGRXYZcxzHE7AHFTZKcIItxEP8wBtMfXj+Bz22Zhk4NQasIp8a1XaiH8JALoWUQo4BaDGACyDCASeeywUz2iQqi4mUPmPdWf6LE82Z3puZ703lNwfZHx9M/7gTf7FS+1+Ly19d3/jfK+tfm1/9TnXpvr+wx6ssIw503PUDz+eEwBjCYsymKAEQKee6TElxwJOicqalnfx5ZMAq8vN418/hmrGZBh0EIMdA4aFSimviErIY+AuB48hYQ5ER2Ap2L0z/Yv/gS/d2fvfOnf/02uv/+btv/s7/ff333tz5w5L5euA3/PqU11LqR47bLbG9imazyZxgK7XqfODhQ2+0zCWY5CljZI0VMfpQjuFAgcIBW1oGTpkBfDhPeUY7nWXgGAa01kdSWCgy5DhN0yRLaEY2q7Xr8wsVZZjOaCCmjumZ4Du92Vebnf+xu/9HnfY3wvCtOBs6/vc47zs+YeWqLFWl60FqvTSsxEE83Si7VxbqNUGokmkUwz5UGbps8mg538uDA/CMGUTQ+GlhGTgDBqwinwHpdspHGYA+orPQRFQgyuhJ03Q0nSTTaKNce2lpdZ4yhxJWDfpcimCzb8oN4j7gvOl7cb3KS5V6dZ6mFa5q3FSMdolkHD+o8mgyZ5LLc/72YtWnJBoNwnCSSplprRgpAmTocvELFvABIPawDJwFA1aRz4J1O+cjDECCAUghgJOoI2qGKIfRLI7CukM3anNV7gjOaMmZMFUOlrlTN6V6Vq7IUpAyGk6mUX9QTUqeLBnlR4qHSmdScynLSlW4XC57S5VAGBnNwjiaSamhxflclGA6VCwsA2fOgFXkM78F1oGcAdcVUqZaS8aY1oRS7joBJWLHdO7y8TRJPk2Df7Fx6ad4qHfv1IZj40/4HA1J5jpVV5ZY6vhLiw2W+WVCuJrBgj9Xqq7JGYmbw1KY/f2rG59eW1pgvDuO90MV0bJL/SDUrjaAYwz2+ohRxihpJJD7ZP9ZBk6dAavIp075Mz3hqTtvUpXMoiSclhx669L6R65fvVEr18aDwe5dNeoFRvoMQqriSErFmVvaL6tWkA1FFOspT0fLNLtdDT66vHB1c2u+UjNSzWazOEsJxnqeG/inviA7oWXgvRiwivxe7NhzZ86AUEKGMhyMaBRvV8nPvbj5mauXf7JSvsTSJT2rpjM/jgNlfOZ4InCdyqCsRl4yoyOVdqrZ4JavPrlS/9z2+qW5Jd+w8WDY6/XC2SwzWnOq6ZmvzzpgGXgXA1aR30WHbZw3BjwWME3D8aTfbvJEbxDy81e3fuWVl3/m2sbtklMZdXi34U3GFSm9KFb9kT/uVSb9xdlwS09fqbKPrc/9zPbKp7YWHGnSSTjuY08vRPqYCS6JiVV23tZr/XnOGbCKfFYfADvv+2KAKkoJy7TqDrq7u/fULN5wyE9d3fjZ7c1PbK58dLH+obK4xuWWjtflbC0LPzaOPyX1zwfB5zZWP3/r2s/c2r6xUkduedjqjnuDLE4cxylVyp7vc0K1VMQeloHzxIBV5PN0N6wvjzCg0iwjWjksZFlj3L178KDd66ooeXWh9gu3rv7aJz76Dz7+E7/yoy987sbaL91c/7uvbP/6zRu/fuvFf/wjt3/1ldt/fWv9aqWqkninddBuNkf5H0fOqOA4kLRQUjKpH5nQdlgGzpIBq8hnyb6d+4cywBhLtZpRlQZi5tH2bLzTaj1oHNRiiQzGTZd9bLn2mevrn7916Qu3N3755ZVfuLny6etLH1mubrmkZHQ0nbVbg71GP4qiTEmSB9w0y7J4FtFMlZnzQx2wAywDp8nARVDk0+TLznXKDLiBr4wOVZY5wpSD1BXDNG6PRo033th97U7n3v2k164kk0uOvCyydZNwpIajyaTbaNx768Gbbzb39qeTmGjP9X0v8GGNC6G1Jkr73KmXK6e8HDudZeC9GbCK/N782LNnzAALZ2UiKqxME19PPDep1uRCLatHoZ6FajxKWo3xgwe9u3fb9+73dneG372389pu6832+ME4bUzT3jSMwpHKRqlDE6LTNJVJSg1hjkiYGcj4jJdnp7cMvJsBq8jv5sO2zhkDmhLg+05RjYpmBj2zgE0dMqGyr+LubNIY9fd77Z1Oc5zFoUxigwyxIYwKITzPK3n2947BnMUzwMC7FfkZcNi6+HwxYJD5JYQSwgikmFCjCdGGqoFJByQdMjllKuQ65SQTVHEaGhlpmRiFiFgzSjjDPh5A7GEZeBYYsIr8LNyl59hHQ4ih+fqRaqDEEAo5lobp1CBhrLUxlDGXC99xy65f8QPtcuVyLRjUWVIjlZJSqkzmJuw/y8C5Z8Aq8rm/Rc+3gxpybBjkmBvNNVqKIE6mqiK8KnNLhHuKsFSRWSKnUToOGWMEwxEdQ8pNfkijVR5ZP988Pverf1YIsIr8rNyp59RPRRlkGIuHKFOSpyw0lYrJQDNPU5cwx1BBKMtBOKE6kzRTVGoE07gKYk4ZM5yhbmEZOP8M2E/q+b9Hz7WHRcqi+CvyeSr5UJQNhDfLlFJaa0WJcbjxHVb2acV3pOH5H7bHEAMRB3cQdOgyKhaWgfPPgFXk83+PrIc5A8heFApL8h/IHxNJTUZNSnREVEjkWKdjkyFqBhA4M0PynIUxSFlIrXIT9t9TYcAaOUkGrCKfJLvW9gdmIJdfQhDnIhbOMxiEEcOp4dLJcxGMUIivJwngKILo+HAYQYm4mB4enDLgAztiDVgGToMBdhqT2DksA5YBy4Bl4H0wYBX5fZBkh1gGToQBa9Qy8DADVpEfZsS2LQOWAcvAWTFgFfmsmLfzWgYsA5aBhxmwivwwI7b9LDJgfbYMXAwGrCJfjPtoV2EZsAxcBAasIl+Eu2jXYBmwDFwMBqwiX4z7+PRWYS1ZBiwDZ8eAVeSz497ObBmwDFgG3s2AVeR382FblgHLgGXg7Biwinxy3FvLlgHLgGXgyRiwivxkfNnRlgHLgGXg5Biwinxy3FrLlgHLgGXgyRh4NhT5ydZkR1sGLAOWgWeTAavIz+Z9s15bBiwDF5EBq8gX8a7aNVkGLAPPBgMPe2kV+WFGbNsyYBmwDJwVA1aRz4p5O69lwDJgGXiYAavIDzNi25YBy8CzyMDF8Nkq8sW4j3YVlgHLwEVgwCryRbiLdg2WAcvAxWDAKvLFuI92FZaBp8eAtXR2DFhFPjvu7cyWAcuAZeDdDFhFfjcftmUZsAxYBs6OAavIZ8e9nfniM2BXaBl4MgasIj8ZX3a0ZcAyYBk4OQasIp8ct9ayZcAyYBl4MgasIj8ZX3b0WTFg57UMPA8M/D8AAAD//9WZAhIAAAAGSURBVAMAivLnnGpAIMsAAAAASUVORK5CYII=\" width=\"475\" height=\"421\" alt=\"\"><strong>All Clinical Registers</strong></summary><div class=\"register-sections\" id=\"cards\"></div></details></div><details class=\"register-section staff-database\" id=\"staff-database\" hidden><summary><img class=\"database-card-logo\" src=\"data:image/png;base64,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\" width=\"447\" height=\"447\" alt=\"\"><strong>Staff Database</strong></summary><div class=\"staff-database-links\"><a href=\"https://tech4phd.github.io/dataverse/staff/\">Staff Database</a><a id=\"staff-enrol-link\" href=\"https://tech4phd.github.io/dataverse/staff/?view=enrol\" hidden>Staff Database Form</a></div></details><div class=\"staff-database form-creator-launcher\" id=\"form-creator-launcher\" hidden><button type=\"button\" class=\"form-creator-card\" id=\"open-form-creator\"><span class=\"form-creator-art\" aria-hidden=\"true\"></span><strong>Form Creator</strong></button></div><div class=\"staff-database form-creator-launcher training-launcher\"><a class=\"form-creator-card\" hidden id=\"training-database-link\" href=\"https://tech4phd.github.io/dataverse/training-tracker/\"><span class=\"training-card-art\" aria-hidden=\"true\"><i></i><i></i><i></i></span><strong>PHD Training Database <small id=\"training-preview-label\" hidden>(preview)</small></strong></a></div><div class=\"staff-database form-creator-launcher photo-launcher\"><button type=\"button\" class=\"form-creator-card\" id=\"photo-admin\" aria-describedby=\"photo-admin-status\" hidden><span class=\"photo-card-art\" aria-hidden=\"true\"></span><strong>Photo Archive</strong></button></div></div></section>",
  "</div>",
  "<dialog id=\"account-creator\" class=\"panel records-dialog\" aria-labelledby=\"account-creator-title\">",
  "<div class=\"records-dialog-header\"><h2 id=\"account-creator-title\">Account Creator</h2><form method=\"dialog\"><button class=\"button\">Close</button></form></div>",
  "<form id=\"account-creator-form\">",
  "<label class=\"field\"><span id=\"account-role-label\">Role</span><select id=\"account-role\" aria-labelledby=\"account-role-label\" required></select></label>",
  "<label class=\"field\">User ID<input id=\"account-user-id\" name=\"username\" autocomplete=\"off\" autocapitalize=\"none\" spellcheck=\"false\" minlength=\"3\" maxlength=\"64\" required></label>",
  "<label class=\"field\">Password<input id=\"account-password\" name=\"password\" type=\"password\" autocomplete=\"new-password\" minlength=\"12\" maxlength=\"72\" required></label>",
  "<div class=\"identity-fields\"><label class=\"field\">Full name<input name=\"fullName\" type=\"text\" autocomplete=\"name\" maxlength=\"160\" required></label><label class=\"field\">Email address<input name=\"email\" type=\"email\" autocomplete=\"email\" maxlength=\"254\" required></label><label class=\"field\">Contact number<input name=\"phone\" type=\"tel\" autocomplete=\"tel\" maxlength=\"30\" required></label><label class=\"field\">Designation<input name=\"designation\" type=\"text\" autocomplete=\"organization-title\" maxlength=\"120\" required></label><label class=\"field\">Work station<input name=\"station\" type=\"text\" autocomplete=\"off\" maxlength=\"160\" required></label><label class=\"field\">Supervisor name (optional)<input name=\"supervisorName\" type=\"text\" autocomplete=\"off\" maxlength=\"160\"></label><label class=\"field\">Supervisor contact number (optional)<input name=\"supervisorPhone\" type=\"tel\" autocomplete=\"off\" maxlength=\"30\"></label></div>",
  "<button type=\"submit\" class=\"button primary\">Create account</button>",
  "<p id=\"account-creator-status\" role=\"status\"></p>",
  "</form>",
  "</dialog>",
  "<dialog id=\"role-creator\" class=\"panel records-dialog\" aria-labelledby=\"role-creator-title\">",
  "<div class=\"records-dialog-header\"><h2 id=\"role-creator-title\">Role Creator</h2><form method=\"dialog\"><button class=\"button\">Close</button></form></div>",
  "<form id=\"role-creator-form\">",
  "<div class=\"identity-fields\">",
  "<label class=\"field\">Role to edit<select id=\"role-existing\"><option value=\"\">New role</option></select></label>",
  "<label class=\"field\">Role name<input name=\"label\" required maxlength=\"80\"></label>",
  "<label class=\"field\">Role ID<input name=\"id\" required pattern=\"[a-z][a-z0-9\\-]{1,31}\" maxlength=\"32\"></label>",
  "</div>",
  "<p class=\"muted\">Choose an existing role to change its permissions, or select New role to create one.</p>",
  "<fieldset><legend>Dataverse tools</legend><div id=\"role-tools\" class=\"identity-fields\"></div></fieldset>",
  "<fieldset><legend>Clinical registers</legend><div id=\"role-registers\" class=\"role-registers\"></div></fieldset>",
  "<p class=\"muted\">Account Creator, Role Creator and Google Sheet connections are reserved for full-access administrators. Built-in full-access and HR roles are fixed. Delegated edit review applies to general clinical registers.</p>",
  "<button type=\"submit\" class=\"button primary\">Save role</button>",
  "<p id=\"role-creator-status\" role=\"status\"></p>",
  "</form></dialog>",
  "<dialog id=\"my-profile\" class=\"panel records-dialog\" aria-labelledby=\"my-profile-title\">",
  "<div class=\"records-dialog-header\"><h2 id=\"my-profile-title\">My Profile</h2><form method=\"dialog\"><button class=\"button\">Close</button></form></div>",
  "<form id=\"my-profile-form\">",
  "<label class=\"field\">User ID<input id=\"my-profile-user\" readonly></label>",
  "<div class=\"identity-fields\"><label class=\"field\">Full name<input name=\"fullName\" readonly></label><label class=\"field\">Email address<input name=\"email\" readonly></label><label class=\"field\">Contact number<input name=\"phone\" readonly></label><label class=\"field\">Designation<input name=\"designation\" readonly></label><label class=\"field\">Work station<input name=\"station\" readonly></label><label class=\"field\">Supervisor name (optional)<input name=\"supervisorName\" readonly></label><label class=\"field\">Supervisor contact number (optional)<input name=\"supervisorPhone\" readonly></label></div>",
  "<p class=\"muted\">Account details are managed by your administrator.</p>",
  "<div class=\"actions\"><label class=\"field\">Profile photo<input type=\"file\" id=\"profile-photo\" accept=\"image/*\"></label><button type=\"button\" class=\"button\" id=\"remove-profile-photo\">Remove photo</button></div>",
  "<button type=\"submit\" class=\"button primary\">Save photo</button>",
  "<p id=\"my-profile-status\" role=\"status\"></p>",
  "</form></dialog>",
  "<dialog id=\"sheet-connector\" class=\"panel records-dialog\" aria-labelledby=\"sheet-connector-title\">",
  "<div class=\"records-dialog-header\"><h2 id=\"sheet-connector-title\">Google Sheet connections</h2><form method=\"dialog\"><button class=\"button\">Close</button></form></div>",
  "<form id=\"sheet-connector-form\">",
  "<label class=\"field\">Form<select id=\"sheet-connector-form-name\" required></select></label>",
  "<label class=\"field\">New Google Sheet URL or ID<input id=\"sheet-connector-url\" maxlength=\"500\" required></label>",
  "<p class=\"muted\">Use a restricted spreadsheet with Editor access for the deployment account. Connecting copies the existing response tab and sends future submissions to the new file.</p>",
  "<button type=\"submit\" class=\"button primary\">Copy and connect</button>",
  "<p id=\"sheet-connector-status\" role=\"status\"></p>",
  "</form>",
  "</dialog>",
  "<dialog id=\"training-dialog\" aria-labelledby=\"training-dialog-title\">",
  "<div class=\"training-dialog-head\"><strong id=\"training-dialog-title\">PHD Training Database</strong><form method=\"dialog\"><button class=\"button\" autofocus>Close</button></form></div>",
  "<iframe id=\"training-frame\" title=\"PHD Training Database\"></iframe>",
  "</dialog>",
  "<section id=\"workspace\" hidden aria-labelledby=\"form-title\">",
  "<div class=\"workspace-head\"><button type=\"button\" class=\"button\" id=\"back\">← All registers</button><p id=\"mode\" class=\"eyebrow\"></p><h2 id=\"form-title\" tabindex=\"-1\"></h2><p id=\"form-description\"></p></div>",
  "<section class=\"panel\" id=\"patient-lookup\" hidden aria-labelledby=\"lookup-title\">",
  "<h2 id=\"lookup-title\">Patient Lookup</h2>",
  "<form id=\"patient-lookup-form\" class=\"actions\">",
  "<label class=\"field\">Search by<select id=\"lookup-method\"><option value=\"patientId\">Unique Patient ID</option><option value=\"progress\">Progress ID / NID / Birth Registration Number</option><option value=\"fcn\">FCN</option></select></label>",
  "<label class=\"field\">Identifier<input id=\"lookup-value\" required maxlength=\"80\" autocomplete=\"off\"></label>",
  "<button class=\"button\" id=\"lookup-submit\" type=\"submit\">Find patient</button>",
  "</form>",
  "<p id=\"lookup-status\" role=\"status\"></p><ul id=\"lookup-results\"></ul>",
  "</section>",
  "<div class=\"layout\" id=\"entry-layout\"><form id=\"record-form\" novalidate><p id=\"draft-status\" class=\"muted\" role=\"status\"></p><div id=\"form-fields\"></div><div class=\"actions\"><button class=\"button primary\" id=\"save\" type=\"submit\">Submit to Server</button><button class=\"button\" id=\"clear\" type=\"button\">Clear Form</button></div><div class=\"notice\" id=\"save-status\" role=\"status\"></div></form>",
  "<aside class=\"panel quality\"><h2>Data quality</h2><p id=\"progress\"></p><p id=\"quality-status\" role=\"status\" aria-live=\"polite\"></p><ul id=\"warnings\"></ul></aside></div>",
  "<button type=\"button\" class=\"button\" id=\"open-records\" hidden>View saved records</button>",
  "<dialog class=\"panel records-dialog\" id=\"record-dialog\" aria-labelledby=\"records-title\">",
  "<div class=\"records-dialog-header\"><h2 id=\"records-title\">Saved records</h2><form method=\"dialog\"><button class=\"button\" autofocus>Close</button></form></div>",
  "<form id=\"patient-search-form\" class=\"actions\"><label class=\"field\">Find visits by Patient ID<input id=\"patient-search\" type=\"search\" placeholder=\"Type a Patient ID…\" maxlength=\"36\" autocomplete=\"off\"></label><button class=\"button\" type=\"submit\">Search</button></form>",
  "<p id=\"records-status\" role=\"status\"></p>",
  "<div class=\"records-list\" id=\"records-list\"></div><button type=\"button\" class=\"button\" id=\"load-records\">Load records</button>",
  "</dialog>",
  "</section>",
  "<dialog class=\"panel records-dialog submission-dialog\" id=\"submission-dialog\" aria-labelledby=\"submission-title\">",
  "<h2 id=\"submission-title\">Submitted successfully</h2>",
  "<dl><dt>Patient ID</dt><dd id=\"submission-id\"></dd><dt>Register serial</dt><dd id=\"submission-serial\"></dd><dt>Receipt</dt><dd id=\"submission-receipt\"></dd></dl>",
  "<p id=\"submission-next\">Select Clear Form when you’re ready to enter another record.</p>",
  "<form method=\"dialog\"><button class=\"button primary\" autofocus>Done</button></form>",
  "</dialog>",
  "<dialog id=\"emergency-guide\" class=\"panel records-dialog\" aria-labelledby=\"emergency-guide-title\">",
  "<div class=\"records-dialog-header\"><h2 id=\"emergency-guide-title\">Emergency Unit Guideline</h2><form method=\"dialog\"><button class=\"button\">Close</button></form></div>",
  "<ul>",
  " <li>Choose the register for the actual Day or Night shift. Enter the encounter date and record the arrival time when it is available.</li>",
  " <li>Use the existing Patient ID for returning patients. Follow-up consultations require a Patient ID from an earlier visit.</li>",
  " <li>Record the complaint, examination and emergency management separately. Select the workbook’s emergency service category when applicable. Specify the service when choosing Others.</li>",
  " <li>Record BP and MUAC in their separate fields. The workbook requests weight for under-five patients and CVD risk for patients over 40.</li>",
  " <li>For incoming referrals record the source. For onward referrals record the destination and reason. A follow-up plan date must be on or after the encounter date.</li>",
  " <li>Choose the clinician and registrar where known. The system records the signed-in submitter and calculates the reporting age band.</li>",
  "</ul>",
  "<p class=\"muted\">Source: Emergency Register, Day and Night Shift, June 2026 onward. Use the approved clinical protocols for care decisions.</p>",
  "</dialog>",
  "<dialog class=\"panel records-dialog\" id=\"edits-dialog\" aria-labelledby=\"edit-title\">",
  "<div class=\"records-dialog-header\"><h2 id=\"edit-title\">Edit requests</h2><form method=\"dialog\"><button class=\"button\" autofocus>Close</button></form></div>",
  "<form id=\"edit-request-form\" class=\"edit-request-form\" hidden>",
  "<label class=\"field\">Name<input id=\"edit-editor-name\" required maxlength=\"120\" autocomplete=\"name\"></label>",
  "<label class=\"field\">Email<input id=\"edit-editor-email\" type=\"email\" required maxlength=\"254\" autocomplete=\"email\"></label>",
  "<label class=\"field\">Contact number<input id=\"edit-editor-phone\" type=\"tel\" required maxlength=\"31\" autocomplete=\"tel\"></label>",
  "<label class=\"field\">Register<select id=\"edit-register\" required></select></label>",
  "<label class=\"field\">Submission receipt<input id=\"edit-receipt\" required maxlength=\"36\" autocomplete=\"off\"></label>",
  "<label class=\"field\">Why does this record need editing?<textarea id=\"edit-reason\" required maxlength=\"500\"></textarea></label>",
  "<fieldset class=\"panel\"><legend>Fields you want to edit</legend><div class=\"edit-field-options\" id=\"edit-field-options\"></div></fieldset>",
  "<button class=\"button primary\" id=\"edit-request-submit\" type=\"submit\">Request approval</button>",
  "</form>",
  "<p id=\"edit-action-status\" role=\"status\"></p><p id=\"edit-list-status\" role=\"status\"></p>",
  "<div id=\"edit-requests-list\"></div>",
  "<div class=\"actions\"><button type=\"button\" class=\"button\" id=\"edit-refresh\">Refresh requests</button><button type=\"button\" class=\"button\" id=\"edit-more\" hidden>Older requests</button></div>",
  "</dialog>",
  "<section id=\"guide\" hidden><button type=\"button\" class=\"button\" id=\"guide-back\">← Back</button><h2 tabindex=\"-1\" id=\"guide-title\" style=\"margin-top:20px\">Register coding guide</h2><p>Reference lists from the workbook Guide. Community uses RC for Rohingya and HC for Host, matching the Guide dropdown codes.</p><div class=\"guide-data\" id=\"guide-data\"></div><div class=\"panel\"><h3>Age reporting bands</h3><p>0–11 months, 12–59 months, 5–9 years, 10–14 years, 15–17 years, 18–19 years, 20–59 years, and 60 years or older.</p></div></section>",
  "</main>",
  "<footer>Partners in Health and Development · Clinical information system</footer>",
  "</div>",
  "<script>",
  "const schema = {\"registers\":[{\"tab\":\"OPD\",\"title\":\"Outpatient department\",\"description\":\"Consultations, examinations and treatment\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Sub-block/ Village\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Assessment\",\"fields\":[{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c13\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Type of Disability\",\"type\":\"select\",\"options\":\"disability\"},{\"id\":\"c15\",\"label\":\"BP / MUAC (mm)\",\"type\":\"text\",\"displayLabel\":\"BP\",\"sheetLabel\":\"BP\"},{\"id\":\"muac\",\"label\":\"MUAC (mm)\",\"type\":\"number\",\"min\":0},{\"id\":\"c16\",\"label\":\"Respiratory Rate\",\"type\":\"number\",\"min\":0},{\"id\":\"c17\",\"label\":\"Pulse Rate\",\"type\":\"number\",\"min\":0},{\"id\":\"c18\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c19\",\"label\":\"Under-5 Weight(kg)\",\"type\":\"number\",\"min\":0},{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true}]},{\"title\":\"Diagnosis and care\",\"fields\":[{\"id\":\"c23\",\"label\":\"Primary Diagnosis\",\"type\":\"text\"},{\"id\":\"c24\",\"label\":\"Secondary Diagnosis\",\"type\":\"text\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"cvdChoice\",\"label\":\"CVD Risk Percentage (Non Lab Based)\",\"type\":\"select\",\"options\":\"cvdChoice\"},{\"id\":\"c29\",\"label\":\"CVD Risk Percentage (Non Lab Based)\",\"type\":\"number\",\"min\":0,\"max\":100,\"displayLabel\":\"CVD risk (%)\",\"when\":\"cvdChoice\"},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c31\",\"label\":\"Follow up outcome/Date\",\"type\":\"textarea\",\"when\":\"c8\",\"whenValue\":\"FC\"},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}],\"ageField\":\"c4\",\"clinicalLocation\":{\"community\":\"c9\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"c12\",\"union\":\"c11\",\"ward\":\"hostWard\",\"village\":\"c10\"},\"legacySubBlock\":\"c10\"},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"NCD\",\"title\":\"Noncommunicable diseases\",\"description\":\"Assessments, counselling and follow-up\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Sub-block/Village\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c12\",\"label\":\"Camp/ Upazila\",\"type\":\"text\",\"campLocation\":\"camp\",\"communityField\":\"c9\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Assessment\",\"fields\":[{\"id\":\"c13\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Type of Disability\",\"type\":\"select\",\"options\":\"disability\"},{\"id\":\"c15\",\"label\":\"BP\",\"type\":\"text\"},{\"id\":\"c16\",\"label\":\"RR\",\"type\":\"number\",\"min\":0},{\"id\":\"c17\",\"label\":\"PR\",\"type\":\"number\",\"min\":0},{\"id\":\"c18\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c19\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c20\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c21\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"}]},{\"title\":\"Diagnosis and risk\",\"fields\":[{\"id\":\"c22\",\"label\":\"Primary Diagnosis\",\"type\":\"text\"},{\"id\":\"c23\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"ncd\",\"searchable\":true},{\"id\":\"c24\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"ncd\",\"searchable\":true},{\"id\":\"c25\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"ncd\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"ncd\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"CVD Risk Percentage          (Lab Based)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"cvdChoice\",\"label\":\"CVD Risk Percentage (Non Lab Based)\",\"type\":\"select\",\"options\":\"cvdChoice\"},{\"id\":\"c28\",\"label\":\"CVD Risk Percentage          (Non Lab Based)\",\"type\":\"number\",\"min\":0,\"max\":100,\"displayLabel\":\"CVD risk (%)\",\"when\":\"cvdChoice\"}]},{\"title\":\"Follow-up and treatment\",\"fields\":[{\"id\":\"c29\",\"label\":\"Lifestyle counselling provided\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c30\",\"label\":\"Follow-up RBS (mmol/L)\",\"type\":\"number\",\"min\":0},{\"id\":\"c31\",\"label\":\"Stopped tobacco\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c32\",\"label\":\"Medication taken yesterday\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c33\",\"label\":\"Change in medication\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c34\",\"label\":\"Uninterrupted NCD treatment\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c35\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c36\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"when\":\"c8\",\"whenValue\":\"FC\"},{\"id\":\"c37\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c38\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c39\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c40\",\"label\":\"Remarks\",\"type\":\"textarea\"}]},{\"title\":\"Lifestyle and measurements\",\"fields\":[{\"id\":\"c41\",\"label\":\"Current use of Tobacco\",\"type\":\"select\",\"options\":\"tobacco\"},{\"id\":\"c42\",\"label\":\"Current Use of Added Salt\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c43\",\"label\":\"Weight (kg)\",\"type\":\"number\",\"min\":0},{\"id\":\"c44\",\"label\":\"Height (cm)\",\"type\":\"number\",\"min\":0},{\"id\":\"c45\",\"label\":\"BMI (kg/m²)\",\"type\":\"calculated\",\"min\":0},{\"id\":\"c46\",\"label\":\"Assessment RBS (mmol/L)\",\"type\":\"number\",\"min\":0},{\"id\":\"c47\",\"label\":\"Serum creatinine (mg/dL)\",\"type\":\"number\",\"min\":0}]}],\"ageField\":\"c4\",\"clinicalLocation\":{\"community\":\"c9\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"c10\",\"household\":\"c11\"},\"host\":{\"upazila\":\"c12\",\"union\":\"c11\",\"ward\":\"hostWard\",\"village\":\"c10\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"Referred In\",\"title\":\"Referred in\",\"description\":\"Incoming referrals and services received\",\"groups\":[{\"title\":\"Referral and identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Client ID / referral form number\",\"type\":\"text\"},{\"id\":\"c3\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c4\",\"label\":\"Time\",\"type\":\"time\"},{\"id\":\"c5\",\"label\":\"Name Of Patient\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c6\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c7\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c8\",\"label\":\"Contact (Number)\",\"type\":\"text\"},{\"id\":\"c9\",\"label\":\"Sub-block/ Village\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c10\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"addressCommunity\",\"label\":\"Community\",\"type\":\"select\",\"locationExtension\":true,\"options\":\"community\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"refugeeProgress\",\"label\":\"ProGres ID\",\"type\":\"text\",\"identityExtension\":true},{\"id\":\"refugeeFcn\",\"label\":\"FCN\",\"type\":\"text\",\"identityExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Receiving details\",\"fields\":[{\"id\":\"c12\",\"label\":\"Diagnosis at Initiating Facility\",\"type\":\"text\"},{\"id\":\"c13\",\"label\":\"Summary of Service Received at Initiating Facility\",\"type\":\"textarea\"},{\"id\":\"c14\",\"label\":\"Referred From\",\"type\":\"text\",\"required\":true}]}],\"ageField\":\"c6\",\"clinicalLocation\":{\"community\":\"addressCommunity\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c11\",\"block\":\"campBlock\",\"subblock\":\"c9\",\"household\":\"c10\"},\"host\":{\"upazila\":\"c11\",\"union\":\"c10\",\"ward\":\"hostWard\",\"village\":\"c9\"}},\"clinicalIdentity\":{\"progress\":\"refugeeProgress\",\"fcn\":\"refugeeFcn\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"Referred Out\",\"title\":\"Referred out\",\"description\":\"Outgoing referrals and follow-up outcomes\",\"groups\":[{\"title\":\"Referral and identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Number on Referral Form\",\"type\":\"text\"},{\"id\":\"c3\",\"label\":\"OPD Register Serial\",\"type\":\"text\"},{\"id\":\"c4\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c5\",\"label\":\"Time\",\"type\":\"time\"},{\"id\":\"c6\",\"label\":\"Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c7\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c8\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c9\",\"label\":\"Sub-block/ Village\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c10\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Camp/ Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"addressCommunity\",\"label\":\"Community\",\"type\":\"select\",\"locationExtension\":true,\"options\":\"community\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"refugeeProgress\",\"label\":\"ProGres ID\",\"type\":\"text\",\"identityExtension\":true},{\"id\":\"refugeeFcn\",\"label\":\"FCN\",\"type\":\"text\",\"identityExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Transfer and follow-up\",\"fields\":[{\"id\":\"c12\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"c13\",\"label\":\"Name of Attendents & Contact Number\",\"type\":\"text\"},{\"id\":\"c14\",\"label\":\"Reason Of Refer\",\"type\":\"select\",\"required\":true,\"options\":\"referral\"},{\"id\":\"c15\",\"label\":\"Refer Hospital\",\"type\":\"text\",\"required\":true},{\"id\":\"c16\",\"label\":\"F/U Outcome\",\"type\":\"textarea\"},{\"id\":\"c17\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}],\"ageField\":\"c7\",\"clinicalLocation\":{\"community\":\"addressCommunity\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c11\",\"block\":\"campBlock\",\"subblock\":\"c9\",\"household\":\"c10\"},\"host\":{\"upazila\":\"c11\",\"union\":\"c10\",\"ward\":\"hostWard\",\"village\":\"c9\"}},\"clinicalIdentity\":{\"progress\":\"refugeeProgress\",\"fcn\":\"refugeeFcn\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"PWD\",\"title\":\"Persons with disabilities\",\"description\":\"Disability register and consultations\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID/ NID\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Sub-block/ Village\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\",\"communityField\":\"c9\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Consultation details\",\"fields\":[{\"id\":\"c13\",\"label\":\"Chief Complains\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"c14\",\"label\":\"Types of Disability\",\"type\":\"select\",\"options\":\"disability\",\"required\":true},{\"id\":\"c15\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"c16\",\"label\":\"Clinician On Day\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true}]}],\"ageField\":\"c4\",\"clinicalLocation\":{\"community\":\"c9\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"c10\",\"household\":\"c11\"},\"host\":{\"upazila\":\"c12\",\"union\":\"c11\",\"ward\":\"hostWard\",\"village\":\"c10\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"Circumcision\",\"title\":\"Circumcision\",\"description\":\"Procedure register and follow-up\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"AGE\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"MOHA / Progress ID / NID\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Address\",\"type\":\"textarea\"},{\"id\":\"c9\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"addressCommunity\",\"label\":\"Community\",\"type\":\"select\",\"locationExtension\":true,\"options\":\"community\"},{\"id\":\"addressCamp\",\"label\":\"Camp\",\"type\":\"text\",\"locationExtension\":true,\"campLocation\":\"camp\"},{\"id\":\"addressBlock\",\"label\":\"Block\",\"type\":\"text\",\"locationExtension\":true,\"campLocation\":\"block\"},{\"id\":\"addressSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"locationExtension\":true,\"campLocation\":\"subblock\"},{\"id\":\"hostUpazila\",\"label\":\"Upazila\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostUnion\",\"label\":\"Union\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostVillage\",\"label\":\"Village\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Assessment and treatment\",\"fields\":[{\"id\":\"c10\",\"label\":\"RR\",\"type\":\"number\",\"min\":0},{\"id\":\"c11\",\"label\":\"PR\",\"type\":\"number\",\"min\":0},{\"id\":\"c12\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c13\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Past/Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c15\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c16\",\"label\":\"Diagnosis\",\"type\":\"text\"},{\"id\":\"c17\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true}]},{\"title\":\"Referral and follow-up\",\"fields\":[{\"id\":\"c18\",\"label\":\"Referral Reason\",\"type\":\"text\"},{\"id\":\"c19\",\"label\":\"Referred From\",\"type\":\"text\"},{\"id\":\"c20\",\"label\":\"Referred To\",\"type\":\"text\"},{\"id\":\"c21\",\"label\":\"Follow up outcome\",\"type\":\"textarea\"},{\"id\":\"c22\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"},{\"id\":\"c23\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c24\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true}]}],\"ageField\":\"c4\",\"clinicalLocation\":{\"community\":\"addressCommunity\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"addressCamp\",\"block\":\"addressBlock\",\"subblock\":\"addressSubBlock\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"},\"address\":\"c8\"},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"Hep-C\",\"title\":\"Hepatitis C\",\"description\":\"Treatment and follow-up milestones\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"1st Visit Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age (years)\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true,\"displayLabel\":\"Age\"},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"MOHA / Progress ID / NID\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Address\",\"type\":\"textarea\"},{\"id\":\"c11\",\"label\":\"Camp No\",\"type\":\"text\",\"campLocation\":\"camp\",\"communityField\":\"c9\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c12\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"hostUpazila\",\"label\":\"Upazila\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostUnion\",\"label\":\"Union\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostVillage\",\"label\":\"Village\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Assessment and treatment\",\"fields\":[{\"id\":\"c13\",\"label\":\"BP\",\"type\":\"text\"},{\"id\":\"c14\",\"label\":\"RR\",\"type\":\"number\",\"min\":0},{\"id\":\"c15\",\"label\":\"PR\",\"type\":\"number\",\"min\":0},{\"id\":\"c16\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c17\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c18\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c19\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c20\",\"label\":\"CVD Risk % (>40 Years old)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"c21\",\"label\":\"Primary Diagnosis\",\"type\":\"text\"},{\"id\":\"c22\",\"label\":\"Secondary Diagnosis\",\"type\":\"text\"},{\"id\":\"c23\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c24\",\"label\":\"Regimen Weeks\",\"type\":\"number\",\"min\":0}]},{\"title\":\"Follow-up visits\",\"fields\":[{\"id\":\"c25\",\"label\":\"1st Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c26\",\"label\":\"2nd Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c27\",\"label\":\"3rd Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c28\",\"label\":\"12 Weeks Completed Dose Receive Date\",\"type\":\"date\"},{\"id\":\"c29\",\"label\":\"4th Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c30\",\"label\":\"5th Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c31\",\"label\":\"6th Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c32\",\"label\":\"24 Weeks Completed Dose Receive Date\",\"type\":\"date\"},{\"id\":\"c33\",\"label\":\"Post-assessment sample collection\",\"type\":\"date\",\"displayLabel\":\"Post-Assessment Sample Collection Date\"},{\"id\":\"c34\",\"label\":\"Post-assessment report on EWARS\",\"type\":\"select\",\"displayLabel\":\"Post-Assessment Report on EWRS\",\"options\":\"ewars\"}]},{\"title\":\"Treatment outcome\",\"fields\":[{\"id\":\"c35\",\"label\":\"Treatment Status\",\"type\":\"select\",\"options\":\"treatment\"},{\"id\":\"c36\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"},{\"id\":\"c37\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c38\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}],\"ageField\":\"c4\",\"clinicalLocation\":{\"community\":\"c9\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c11\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"},\"address\":\"c10\"},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"IYCF - Pregnant Women\",\"title\":\"IYCF-E · Pregnant women\",\"description\":\"Pregnancy assessment, measurements and counselling.\",\"department\":\"iycf\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"address\":\"locationDetails\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and beneficiary\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"reportingMonth\",\"label\":\"Reporting month\",\"type\":\"month\"},{\"id\":\"iycfServiceType\",\"label\":\"Service type\",\"type\":\"select\",\"options\":\"iycfService\",\"searchable\":true,\"required\":true},{\"id\":\"beneficiaryType\",\"label\":\"Beneficiary type\",\"type\":\"text\",\"fixed\":\"Pregnant Women (PW)\"},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true,\"displayLabel\":\"Beneficiary name\"},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true,\"ageUnit\":\"years\"},{\"id\":\"beneficiaryAgeCategory\",\"label\":\"Age category\",\"type\":\"calculated\",\"calculation\":\"ageCategory\",\"derivedFrom\":[\"c4\"]},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"calculated\",\"calculation\":\"femaleAgeBand\",\"derivedFrom\":[\"c4\"],\"options\":\"sex\"},{\"id\":\"legacyRegistration\",\"label\":\"Previous register number (if available)\",\"type\":\"text\"}]},{\"title\":\"Location and identifiers\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\",\"required\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostUpazila\",\"label\":\"Host upazila\",\"type\":\"text\"},{\"id\":\"hostUnion\",\"label\":\"Host union / municipality\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Host ward\",\"type\":\"text\"},{\"id\":\"hostVillage\",\"label\":\"Host village / para\",\"type\":\"text\"},{\"id\":\"locationDetails\",\"label\":\"Location details (with consent)\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Pregnancy and nutrition\",\"fields\":[{\"id\":\"pregnancyWeeks\",\"label\":\"Gestational age (weeks)\",\"type\":\"number\",\"min\":0,\"max\":42,\"integer\":true},{\"id\":\"expectedDelivery\",\"label\":\"Expected date of delivery\",\"type\":\"date\"},{\"id\":\"iycfDisability\",\"label\":\"PWD identification\",\"type\":\"select\",\"options\":\"iycfDisability\",\"searchable\":true},{\"id\":\"assessmentType\",\"label\":\"Assessment type\",\"type\":\"select\",\"options\":\"iycfAssessment\",\"searchable\":true},{\"id\":\"ancCount\",\"label\":\"ANC check-up number\",\"type\":\"number\",\"min\":0,\"max\":100,\"integer\":true},{\"id\":\"maternalHeight\",\"label\":\"Mother’s height (cm)\",\"type\":\"number\",\"min\":0,\"max\":300},{\"id\":\"maternalWeight\",\"label\":\"Mother’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":350},{\"id\":\"maternalMuac\",\"label\":\"Mother’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"maternalNutrition\",\"label\":\"Nutritional status\",\"type\":\"select\",\"options\":\"iycfNutritionStatus\",\"searchable\":true},{\"id\":\"counsellingTopic\",\"label\":\"Counselling topic or code\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"iycfFollowUp\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"writingTopic\":\"notes\",\"when\":\"iycfServiceType\",\"whenValue\":\"Follow-up\"}]},{\"title\":\"Clinical details and staff\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"clinicalSite\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"}]}]},{\"tab\":\"IYCF - CIMAMI 0-6 Months\",\"title\":\"CIMAMI · 0–6 months\",\"description\":\"Infant and caregiver assessment and enrolment.\",\"department\":\"iycf\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"address\":\"locationDetails\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and beneficiary\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"reportingMonth\",\"label\":\"Reporting month\",\"type\":\"month\"},{\"id\":\"iycfServiceType\",\"label\":\"Service type\",\"type\":\"select\",\"options\":\"iycfService\",\"searchable\":true,\"required\":true},{\"id\":\"beneficiaryType\",\"label\":\"Beneficiary type\",\"type\":\"text\",\"fixed\":\"Child, 0–6 months\"},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true,\"displayLabel\":\"Beneficiary name\"},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":6,\"required\":true,\"ageUnit\":\"months\"},{\"id\":\"ageInMonthsAndDays\",\"label\":\"Exact age at service\",\"type\":\"calculated\",\"calculation\":\"ageInMonthsAndDays\",\"derivedFrom\":[\"dob\",\"c2\"]},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true,\"searchable\":false},{\"id\":\"legacyRegistration\",\"label\":\"Previous register number (if available)\",\"type\":\"text\"}]},{\"title\":\"Location and identifiers\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\",\"required\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostUpazila\",\"label\":\"Host upazila\",\"type\":\"text\"},{\"id\":\"hostUnion\",\"label\":\"Host union / municipality\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Host ward\",\"type\":\"text\"},{\"id\":\"hostVillage\",\"label\":\"Host village / para\",\"type\":\"text\"},{\"id\":\"locationDetails\",\"label\":\"Location details (with consent)\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Caregiver and enrolment\",\"fields\":[{\"id\":\"caregiver\",\"label\":\"Mother / nurse / caregiver name\",\"type\":\"text\"},{\"id\":\"caregiverAge\",\"label\":\"Caregiver age (years)\",\"type\":\"number\",\"min\":0,\"max\":125},{\"id\":\"caregiverAgeCategory\",\"label\":\"Caregiver age category\",\"type\":\"calculated\",\"calculation\":\"ageCategory\",\"derivedFrom\":[\"caregiverAge\"]},{\"id\":\"caregiverGender\",\"label\":\"Caregiver gender from workbook age rule\",\"type\":\"calculated\",\"calculation\":\"femaleAgeBand\",\"derivedFrom\":[\"caregiverAge\"]},{\"id\":\"fatherName\",\"label\":\"Father / husband name\",\"type\":\"text\"},{\"id\":\"iycfDisability\",\"label\":\"PWD identification\",\"type\":\"select\",\"options\":\"iycfDisability\",\"searchable\":true},{\"id\":\"infChild\",\"label\":\"Registered in INF (child)\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true},{\"id\":\"infMother\",\"label\":\"Registered in INF (mother)\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true},{\"id\":\"pncCount\",\"label\":\"Number of PNC check-ups\",\"type\":\"number\",\"min\":0,\"max\":10,\"integer\":true},{\"id\":\"cmamiEnrolment\",\"label\":\"CMAMI enrolment\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true}]},{\"title\":\"Infant and maternal measurements\",\"fields\":[{\"id\":\"childHeight\",\"label\":\"Child’s length / height (cm)\",\"type\":\"number\",\"min\":0,\"max\":250},{\"id\":\"childWeight\",\"label\":\"Child’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":150},{\"id\":\"childMuac\",\"label\":\"Child’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"oedema\",\"label\":\"Child’s oedema\",\"type\":\"select\",\"options\":\"iycfOedema\",\"searchable\":true},{\"id\":\"childWhz\",\"label\":\"Child’s nutritional status (WHZ)\",\"type\":\"select\",\"options\":\"iycfNutritionStatus\",\"searchable\":false},{\"id\":\"maternalHeight\",\"label\":\"Mother’s height (cm)\",\"type\":\"number\",\"min\":0,\"max\":300},{\"id\":\"maternalWeight\",\"label\":\"Mother’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":350},{\"id\":\"maternalMuac\",\"label\":\"Mother’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"maternalNutrition\",\"label\":\"Mother’s nutritional status from MUAC\",\"type\":\"calculated\",\"calculation\":\"maternalMuac\",\"derivedFrom\":[\"maternalMuac\"]},{\"id\":\"counsellingTopic\",\"label\":\"Counselling topic or code\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"iycfFollowUp\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"writingTopic\":\"notes\",\"when\":\"iycfServiceType\",\"whenValue\":\"Follow-up\"}]},{\"title\":\"Clinical details and staff\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"clinicalSite\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"}]}]},{\"tab\":\"IYCF - Growth Monitoring 24-59\",\"title\":\"Growth monitoring · 24–59 months\",\"description\":\"Growth measurements, nutrition status and counselling.\",\"department\":\"iycf\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"address\":\"locationDetails\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and beneficiary\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"reportingMonth\",\"label\":\"Reporting month\",\"type\":\"month\"},{\"id\":\"iycfServiceType\",\"label\":\"Service type\",\"type\":\"select\",\"options\":\"iycfService\",\"searchable\":true,\"required\":true},{\"id\":\"beneficiaryType\",\"label\":\"Beneficiary type\",\"type\":\"text\",\"fixed\":\"Child, 24–59 months\"},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true,\"displayLabel\":\"Beneficiary name\"},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":24,\"max\":59,\"required\":true,\"ageUnit\":\"months\"},{\"id\":\"ageInMonthsAndDays\",\"label\":\"Exact age at service\",\"type\":\"calculated\",\"calculation\":\"ageInMonthsAndDays\",\"derivedFrom\":[\"dob\",\"c2\"]},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true,\"searchable\":false},{\"id\":\"legacyRegistration\",\"label\":\"Previous register number (if available)\",\"type\":\"text\"}]},{\"title\":\"Location and identifiers\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\",\"required\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostUpazila\",\"label\":\"Host upazila\",\"type\":\"text\"},{\"id\":\"hostUnion\",\"label\":\"Host union / municipality\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Host ward\",\"type\":\"text\"},{\"id\":\"hostVillage\",\"label\":\"Host village / para\",\"type\":\"text\"},{\"id\":\"locationDetails\",\"label\":\"Location details (with consent)\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Growth monitoring\",\"fields\":[{\"id\":\"householdNumber\",\"label\":\"Household number (host, if applicable)\",\"type\":\"text\",\"when\":\"c9\",\"whenValue\":\"HC\"},{\"id\":\"caregiver\",\"label\":\"Mother / nurse / caregiver name\",\"type\":\"text\"},{\"id\":\"fatherName\",\"label\":\"Father / husband name\",\"type\":\"text\"},{\"id\":\"iycfDisability\",\"label\":\"PWD identification\",\"type\":\"select\",\"options\":\"iycfDisability\",\"searchable\":true},{\"id\":\"registeredInf\",\"label\":\"Registered in INF\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true},{\"id\":\"childHeight\",\"label\":\"Child’s length / height (cm)\",\"type\":\"number\",\"min\":0,\"max\":250},{\"id\":\"childWeight\",\"label\":\"Child’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":150},{\"id\":\"childMuac\",\"label\":\"Child’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"oedema\",\"label\":\"Child’s oedema\",\"type\":\"select\",\"options\":\"iycfOedema\",\"searchable\":true},{\"id\":\"childWhz\",\"label\":\"Child’s nutritional status (WHZ)\",\"type\":\"select\",\"options\":\"iycfNutritionStatus\",\"searchable\":false},{\"id\":\"childMuacStatus\",\"label\":\"Child’s nutritional status from MUAC\",\"type\":\"calculated\",\"calculation\":\"childMuac\",\"derivedFrom\":[\"childMuac\"]},{\"id\":\"counsellingTopic\",\"label\":\"Counselling topic or code\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"iycfFollowUp\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"writingTopic\":\"notes\",\"when\":\"iycfServiceType\",\"whenValue\":\"Follow-up\"}]},{\"title\":\"Clinical details and staff\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"clinicalSite\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"}]}]},{\"tab\":\"IYCF - Child 6-23 Months\",\"title\":\"IYCF-E · 6–23 months\",\"description\":\"Feeding assessment, growth measurements and counselling.\",\"department\":\"iycf\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"address\":\"locationDetails\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and beneficiary\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"reportingMonth\",\"label\":\"Reporting month\",\"type\":\"month\"},{\"id\":\"iycfServiceType\",\"label\":\"Service type\",\"type\":\"select\",\"options\":\"iycfService\",\"searchable\":true,\"required\":true},{\"id\":\"beneficiaryType\",\"label\":\"Beneficiary type\",\"type\":\"text\",\"fixed\":\"Child, 6–23 months\"},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true,\"displayLabel\":\"Beneficiary name\"},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":6,\"max\":23,\"required\":true,\"ageUnit\":\"months\"},{\"id\":\"ageInMonthsAndDays\",\"label\":\"Exact age at service\",\"type\":\"calculated\",\"calculation\":\"ageInMonthsAndDays\",\"derivedFrom\":[\"dob\",\"c2\"]},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true,\"searchable\":false},{\"id\":\"legacyRegistration\",\"label\":\"Previous register number (if available)\",\"type\":\"text\"}]},{\"title\":\"Location and identifiers\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\",\"required\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostUpazila\",\"label\":\"Host upazila\",\"type\":\"text\"},{\"id\":\"hostUnion\",\"label\":\"Host union / municipality\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Host ward\",\"type\":\"text\"},{\"id\":\"hostVillage\",\"label\":\"Host village / para\",\"type\":\"text\"},{\"id\":\"locationDetails\",\"label\":\"Location details (with consent)\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Caregiver and assessment\",\"fields\":[{\"id\":\"householdNumber\",\"label\":\"Household number (host, if applicable)\",\"type\":\"text\",\"when\":\"c9\",\"whenValue\":\"HC\"},{\"id\":\"caregiver\",\"label\":\"Mother / nurse / caregiver name\",\"type\":\"text\"},{\"id\":\"caregiverAge\",\"label\":\"Caregiver age (years)\",\"type\":\"number\",\"min\":0,\"max\":125},{\"id\":\"caregiverAgeCategory\",\"label\":\"Caregiver age category\",\"type\":\"calculated\",\"calculation\":\"ageCategory\",\"derivedFrom\":[\"caregiverAge\"]},{\"id\":\"caregiverGender\",\"label\":\"Caregiver gender from workbook age rule\",\"type\":\"calculated\",\"calculation\":\"femaleAgeBand\",\"derivedFrom\":[\"caregiverAge\"]},{\"id\":\"fatherName\",\"label\":\"Father / husband name\",\"type\":\"text\"},{\"id\":\"iycfDisability\",\"label\":\"PWD identification\",\"type\":\"select\",\"options\":\"iycfDisability\",\"searchable\":true},{\"id\":\"fullAssessment\",\"label\":\"Underwent full IYCF assessment\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true},{\"id\":\"registeredInf\",\"label\":\"Registered in INF\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true}]},{\"title\":\"Child and maternal measurements\",\"fields\":[{\"id\":\"childHeight\",\"label\":\"Child’s length / height (cm)\",\"type\":\"number\",\"min\":0,\"max\":250},{\"id\":\"childWeight\",\"label\":\"Child’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":150},{\"id\":\"childMuac\",\"label\":\"Child’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"oedema\",\"label\":\"Child’s oedema\",\"type\":\"select\",\"options\":\"iycfOedema\",\"searchable\":true},{\"id\":\"childWhz\",\"label\":\"Child’s nutritional status (WHZ)\",\"type\":\"select\",\"options\":\"iycfNutritionStatus\",\"searchable\":false},{\"id\":\"childMuacStatus\",\"label\":\"Child’s nutritional status from MUAC\",\"type\":\"calculated\",\"calculation\":\"childMuac\",\"derivedFrom\":[\"childMuac\"]},{\"id\":\"maternalHeight\",\"label\":\"Mother’s height (cm)\",\"type\":\"number\",\"min\":0,\"max\":300},{\"id\":\"maternalWeight\",\"label\":\"Mother’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":350},{\"id\":\"maternalMuac\",\"label\":\"Mother’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"maternalNutrition\",\"label\":\"Mother’s nutritional status from MUAC\",\"type\":\"calculated\",\"calculation\":\"maternalMuac\",\"derivedFrom\":[\"maternalMuac\"]},{\"id\":\"counsellingTopic\",\"label\":\"Counselling topic or code\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"iycfFollowUp\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"writingTopic\":\"notes\",\"when\":\"iycfServiceType\",\"whenValue\":\"Follow-up\"}]},{\"title\":\"Clinical details and staff\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"clinicalSite\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"}]}]},{\"tab\":\"IYCF - Referral Out\",\"title\":\"IYCF-E · Referral out\",\"description\":\"Outgoing referrals and follow-up outcomes.\",\"department\":\"iycf\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"address\":\"locationDetails\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and beneficiary\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"reportingMonth\",\"label\":\"Reporting month\",\"type\":\"month\"},{\"id\":\"iycfServiceType\",\"label\":\"Service type\",\"type\":\"select\",\"options\":\"iycfService\",\"searchable\":true,\"required\":true},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true,\"displayLabel\":\"Beneficiary name\"},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true,\"searchable\":false},{\"id\":\"legacyRegistration\",\"label\":\"Previous register number (if available)\",\"type\":\"text\"}]},{\"title\":\"Location and identifiers\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\",\"required\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostUpazila\",\"label\":\"Host upazila\",\"type\":\"text\"},{\"id\":\"hostUnion\",\"label\":\"Host union / municipality\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Host ward\",\"type\":\"text\"},{\"id\":\"hostVillage\",\"label\":\"Host village / para\",\"type\":\"text\"},{\"id\":\"locationDetails\",\"label\":\"Location details (with consent)\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Referral details\",\"fields\":[{\"id\":\"referralNumber\",\"label\":\"Number on referral form\",\"type\":\"text\"},{\"id\":\"referralTime\",\"label\":\"Time\",\"type\":\"time\"},{\"id\":\"attendant\",\"label\":\"Attendant name\",\"type\":\"text\"},{\"id\":\"attendantPhone\",\"label\":\"Attendant contact number\",\"type\":\"text\",\"inputMode\":\"tel\"},{\"id\":\"referralDiagnosis\",\"label\":\"Diagnosis\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"referralReason\",\"label\":\"Reason for referral\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"referralHospital\",\"label\":\"Referral hospital\",\"type\":\"text\"},{\"id\":\"referralName\",\"label\":\"Referral name\",\"type\":\"text\"},{\"id\":\"referralOutcome\",\"label\":\"Follow-up outcome\",\"type\":\"textarea\",\"writingTopic\":\"notes\"}]},{\"title\":\"Clinical details and staff\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"clinicalSite\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"}]}]},{\"tab\":\"Emergency Day Shift\",\"title\":\"Emergency Day Shift\",\"description\":\"Emergency encounters, management, referrals and follow-up.\",\"department\":\"emergency\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"c12\",\"union\":\"c11\",\"ward\":\"hostWard\",\"village\":\"c10\"},\"legacySubBlock\":\"c10\"},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and patient identification\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"emergencyShift\",\"label\":\"Shift\",\"type\":\"text\",\"fixed\":\"Day Shift\"},{\"id\":\"arrivalTime\",\"label\":\"Arrival time (if available)\",\"type\":\"time\"},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"emergencyAgeBand\",\"label\":\"Reporting age band\",\"type\":\"calculated\",\"calculation\":\"emergencyAgeBand\",\"derivedFrom\":[\"c4\"]},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\",\"required\":true}]},{\"title\":\"Community, address and disability\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"c10\",\"label\":\"Sub-block/ Village\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true},{\"id\":\"c13\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Type of Disability\",\"type\":\"select\",\"options\":\"disability\",\"when\":\"c13\"}]},{\"title\":\"Complaint, examination and measurements\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\",\"required\":true},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"physicalExam\",\"label\":\"Physical examination\",\"type\":\"textarea\",\"writingTopic\":\"findings\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c15\",\"label\":\"BP / MUAC (mm)\",\"type\":\"text\",\"displayLabel\":\"Blood pressure (mmHg)\",\"sheetLabel\":\"BP\"},{\"id\":\"muac\",\"label\":\"MUAC (mm)\",\"type\":\"number\",\"min\":0,\"displayLabel\":\"MUAC (mm)\"},{\"id\":\"c16\",\"label\":\"Respiratory Rate\",\"type\":\"number\",\"min\":0,\"displayLabel\":\"Respiratory rate (breaths/min)\"},{\"id\":\"c17\",\"label\":\"Pulse Rate\",\"type\":\"number\",\"min\":0,\"displayLabel\":\"Pulse rate (beats/min)\"},{\"id\":\"c18\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0,\"displayLabel\":\"Temperature (°C)\"},{\"id\":\"c19\",\"label\":\"Under-5 Weight(kg)\",\"type\":\"number\",\"min\":0,\"displayLabel\":\"Under-5 weight (kg)\"},{\"id\":\"emergencyCvdRisk\",\"label\":\"Recorded CVD risk (%)\",\"type\":\"number\",\"min\":0,\"max\":100,\"placeholder\":\"e.g. 12.5\",\"hint\":\"Enter the percentage already recorded in the clinical assessment. For example, enter 12.5 for 12.5%. Use a number from 0 to 100, or leave blank if it has not been assessed.\"}]},{\"title\":\"Diagnosis and emergency management\",\"fields\":[{\"id\":\"c23\",\"label\":\"Primary Diagnosis\",\"type\":\"text\",\"displayLabel\":\"Provisional diagnosis\",\"sheetLabel\":\"Provisional diagnosis\",\"writingTopic\":\"provisionalDiagnosis\"},{\"id\":\"c24\",\"label\":\"Secondary Diagnosis\",\"type\":\"text\",\"displayLabel\":\"Additional diagnosis\",\"sheetLabel\":\"Additional diagnosis\",\"writingTopic\":\"additionalDiagnosis\"},{\"id\":\"differentialDiagnosis\",\"label\":\"Differential diagnosis\",\"type\":\"textarea\",\"writingTopic\":\"differentialDiagnosis\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"emergencyService\",\"label\":\"Emergency service category\",\"type\":\"select\",\"options\":\"emergencyService\",\"searchable\":true},{\"id\":\"emergencyOtherService\",\"label\":\"Specify the other emergency service\",\"type\":\"textarea\",\"when\":\"emergencyService\",\"whenValue\":\"Others\",\"required\":true},{\"id\":\"emergencyManagement\",\"label\":\"Emergency management recorded\",\"type\":\"textarea\",\"writingTopic\":\"emergencyManagement\"},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true}]},{\"title\":\"Referral and follow-up\",\"fields\":[{\"id\":\"emergencyReferralIn\",\"label\":\"Received from a referral?\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"emergencyReferralSource\",\"label\":\"Referring facility, CHW or other service\",\"type\":\"textarea\",\"when\":\"emergencyReferralIn\"},{\"id\":\"emergencyReferralOut\",\"label\":\"Referred onward?\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"emergencyReferralDestination\",\"label\":\"Referral destination\",\"type\":\"textarea\",\"when\":\"emergencyReferralOut\"},{\"id\":\"emergencyReferralReason\",\"label\":\"Referral reason\",\"type\":\"textarea\",\"when\":\"emergencyReferralOut\"},{\"id\":\"emergencyFollowUpDate\",\"label\":\"Follow-up plan date\",\"type\":\"date\"},{\"id\":\"emergencyFollowUpOutcome\",\"label\":\"Follow-up outcome\",\"type\":\"textarea\",\"when\":\"c8\",\"whenValue\":\"FC\"}]},{\"title\":\"Staff and notes\",\"fields\":[{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}]},{\"tab\":\"Emergency Night Shift\",\"title\":\"Emergency Night Shift\",\"description\":\"Emergency encounters, management, referrals and follow-up.\",\"department\":\"emergency\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"c12\",\"union\":\"c11\",\"ward\":\"hostWard\",\"village\":\"c10\"},\"legacySubBlock\":\"c10\"},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and patient identification\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"emergencyShift\",\"label\":\"Shift\",\"type\":\"text\",\"fixed\":\"Night Shift\"},{\"id\":\"arrivalTime\",\"label\":\"Arrival time (if available)\",\"type\":\"time\"},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"emergencyAgeBand\",\"label\":\"Reporting age band\",\"type\":\"calculated\",\"calculation\":\"emergencyAgeBand\",\"derivedFrom\":[\"c4\"]},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\",\"required\":true}]},{\"title\":\"Community, address and disability\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"c10\",\"label\":\"Sub-block/ Village\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true},{\"id\":\"c13\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Type of Disability\",\"type\":\"select\",\"options\":\"disability\",\"when\":\"c13\"}]},{\"title\":\"Complaint, examination and measurements\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\",\"required\":true},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"physicalExam\",\"label\":\"Physical examination\",\"type\":\"textarea\",\"writingTopic\":\"findings\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c15\",\"label\":\"BP / MUAC (mm)\",\"type\":\"text\",\"displayLabel\":\"Blood pressure (mmHg)\",\"sheetLabel\":\"BP\"},{\"id\":\"muac\",\"label\":\"MUAC (mm)\",\"type\":\"number\",\"min\":0,\"displayLabel\":\"MUAC (mm)\"},{\"id\":\"c16\",\"label\":\"Respiratory Rate\",\"type\":\"number\",\"min\":0,\"displayLabel\":\"Respiratory rate (breaths/min)\"},{\"id\":\"c17\",\"label\":\"Pulse Rate\",\"type\":\"number\",\"min\":0,\"displayLabel\":\"Pulse rate (beats/min)\"},{\"id\":\"c18\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0,\"displayLabel\":\"Temperature (°C)\"},{\"id\":\"c19\",\"label\":\"Under-5 Weight(kg)\",\"type\":\"number\",\"min\":0,\"displayLabel\":\"Under-5 weight (kg)\"},{\"id\":\"emergencyCvdRisk\",\"label\":\"Recorded CVD risk (%)\",\"type\":\"number\",\"min\":0,\"max\":100,\"placeholder\":\"e.g. 12.5\",\"hint\":\"Enter the percentage already recorded in the clinical assessment. For example, enter 12.5 for 12.5%. Use a number from 0 to 100, or leave blank if it has not been assessed.\"}]},{\"title\":\"Diagnosis and emergency management\",\"fields\":[{\"id\":\"c23\",\"label\":\"Primary Diagnosis\",\"type\":\"text\",\"displayLabel\":\"Provisional diagnosis\",\"sheetLabel\":\"Provisional diagnosis\",\"writingTopic\":\"provisionalDiagnosis\"},{\"id\":\"c24\",\"label\":\"Secondary Diagnosis\",\"type\":\"text\",\"displayLabel\":\"Additional diagnosis\",\"sheetLabel\":\"Additional diagnosis\",\"writingTopic\":\"additionalDiagnosis\"},{\"id\":\"differentialDiagnosis\",\"label\":\"Differential diagnosis\",\"type\":\"textarea\",\"writingTopic\":\"differentialDiagnosis\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"emergencyService\",\"label\":\"Emergency service category\",\"type\":\"select\",\"options\":\"emergencyService\",\"searchable\":true},{\"id\":\"emergencyOtherService\",\"label\":\"Specify the other emergency service\",\"type\":\"textarea\",\"when\":\"emergencyService\",\"whenValue\":\"Others\",\"required\":true},{\"id\":\"emergencyManagement\",\"label\":\"Emergency management recorded\",\"type\":\"textarea\",\"writingTopic\":\"emergencyManagement\"},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true}]},{\"title\":\"Referral and follow-up\",\"fields\":[{\"id\":\"emergencyReferralIn\",\"label\":\"Received from a referral?\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"emergencyReferralSource\",\"label\":\"Referring facility, CHW or other service\",\"type\":\"textarea\",\"when\":\"emergencyReferralIn\"},{\"id\":\"emergencyReferralOut\",\"label\":\"Referred onward?\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"emergencyReferralDestination\",\"label\":\"Referral destination\",\"type\":\"textarea\",\"when\":\"emergencyReferralOut\"},{\"id\":\"emergencyReferralReason\",\"label\":\"Referral reason\",\"type\":\"textarea\",\"when\":\"emergencyReferralOut\"},{\"id\":\"emergencyFollowUpDate\",\"label\":\"Follow-up plan date\",\"type\":\"date\"},{\"id\":\"emergencyFollowUpOutcome\",\"label\":\"Follow-up outcome\",\"type\":\"textarea\",\"when\":\"c8\",\"whenValue\":\"FC\"}]},{\"title\":\"Staff and notes\",\"fields\":[{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}]}],\"options\":{\"sex\":[{\"value\":\"Boy\",\"label\":\"Boy\"},{\"value\":\"Girl\",\"label\":\"Girl\"},{\"value\":\"Male\",\"label\":\"Male\"},{\"value\":\"Female\",\"label\":\"Female\"},{\"value\":\"GDP\",\"label\":\"GDP\"}],\"disability\":[{\"value\":\"Vision\",\"label\":\"Vision\"},{\"value\":\"Hearing\",\"label\":\"Hearing\"},{\"value\":\"Mobility / Walking\",\"label\":\"Mobility / Walking\"},{\"value\":\"Cognition / Remembering\",\"label\":\"Cognition / Remembering\"},{\"value\":\"Self-care\",\"label\":\"Self-care\"},{\"value\":\"Communication\",\"label\":\"Communication\"},{\"value\":\"Not applicable\",\"label\":\"Not applicable\"}],\"disease\":[{\"value\":\"URTI\",\"label\":\"URTI\"},{\"value\":\"Pneumonia\",\"label\":\"Pneumonia\"},{\"value\":\"LRTI\",\"label\":\"LRTI\"},{\"value\":\"Skin diseases\",\"label\":\"Skin diseases\"},{\"value\":\"Acute watery diarrhoea\",\"label\":\"Acute watery diarrhoea\"},{\"value\":\"Gastroenteric problems/PUD\",\"label\":\"Gastroenteric problems/PUD\"},{\"value\":\"Musculoskeletal problem\",\"label\":\"Musculoskeletal problem\"},{\"value\":\"Generalised weakness\",\"label\":\"Generalised weakness\"},{\"value\":\"Urinary tract infection\",\"label\":\"Urinary tract infection\"},{\"value\":\"Others\",\"label\":\"Others\"},{\"value\":\"Measles / rubella\",\"label\":\"Measles / rubella\"},{\"value\":\"Hepatobiliary Diseases\",\"label\":\"Hepatobiliary Diseases\"},{\"value\":\"Eye infection\",\"label\":\"Eye infection\"},{\"value\":\"Eye problem- Acute Eye Injury\",\"label\":\"Eye problem- Acute Eye Injury\"},{\"value\":\"Eye problem Other\",\"label\":\"Eye problem Other\"},{\"value\":\"Ear infection\",\"label\":\"Ear infection\"},{\"value\":\"Intestinal parasitosis\",\"label\":\"Intestinal parasitosis\"},{\"value\":\"Gynaecological disease\",\"label\":\"Gynaecological disease\"},{\"value\":\"Physical assault (Non-GBV)\",\"label\":\"Physical assault (Non-GBV)\"},{\"value\":\"Chicken Pox\",\"label\":\"Chicken Pox\"},{\"value\":\"Dengue (Suspected)\",\"label\":\"Dengue (Suspected)\"},{\"value\":\"Dengue (Confirmed)\",\"label\":\"Dengue (Confirmed)\"},{\"value\":\"Acute bloody diarrhoea\",\"label\":\"Acute bloody diarrhoea\"},{\"value\":\"Mumps\",\"label\":\"Mumps\"},{\"value\":\"Abscess\",\"label\":\"Abscess\"},{\"value\":\"Arthritis\",\"label\":\"Arthritis\"},{\"value\":\"Acute Conditions\",\"label\":\"Acute Conditions\"},{\"value\":\"Dental related complaint\",\"label\":\"Dental related complaint\"},{\"value\":\"Diarrhoea: other\",\"label\":\"Diarrhoea: other\"},{\"value\":\"Acute flaccid paralysis\",\"label\":\"Acute flaccid paralysis\"},{\"value\":\"Meningitis\",\"label\":\"Meningitis\"},{\"value\":\"Acute jaundice syndrome\",\"label\":\"Acute jaundice syndrome\"},{\"value\":\"Hemorrhagic fever\",\"label\":\"Hemorrhagic fever\"},{\"value\":\"Neonatal tetanus\",\"label\":\"Neonatal tetanus\"},{\"value\":\"Tetanus (Adult)\",\"label\":\"Tetanus (Adult)\"},{\"value\":\"Malaria (Suspected)\",\"label\":\"Malaria (Suspected)\"},{\"value\":\"Malaria (Confirmed)\",\"label\":\"Malaria (Confirmed)\"},{\"value\":\"Unexplained fever>38.5oC (101oF)\",\"label\":\"Unexplained fever>38.5oC (101oF)\"},{\"value\":\"SAM with complications\",\"label\":\"SAM with complications\"},{\"value\":\"SAM without complications\",\"label\":\"SAM without complications\"},{\"value\":\"Injuries / Wounds\",\"label\":\"Injuries / Wounds\"},{\"value\":\"Accidents (Including Road accidents)\",\"label\":\"Accidents (Including Road accidents)\"},{\"value\":\"Acute encephalitis syndrome\",\"label\":\"Acute encephalitis syndrome\"},{\"value\":\"AIDS (suspected or confirmed)\",\"label\":\"AIDS (suspected or confirmed)\"},{\"value\":\"Allergic reaction\",\"label\":\"Allergic reaction\"},{\"value\":\"Anaemia\",\"label\":\"Anaemia\"},{\"value\":\"Bites (Dogs)\",\"label\":\"Bites (Dogs)\"},{\"value\":\"Bites (Snake)\",\"label\":\"Bites (Snake)\"},{\"value\":\"Bites (Others)\",\"label\":\"Bites (Others)\"},{\"value\":\"Burns\",\"label\":\"Burns\"},{\"value\":\"Cancer\",\"label\":\"Cancer\"},{\"value\":\"Cardiovascular Disease\",\"label\":\"Cardiovascular Disease\"},{\"value\":\"Cerebrovascular Diseases\",\"label\":\"Cerebrovascular Diseases\"},{\"value\":\"Epilepsy\",\"label\":\"Epilepsy\"},{\"value\":\"Headache/ unspecific Symptom\",\"label\":\"Headache/ unspecific Symptom\"},{\"value\":\"MAM with Complication\",\"label\":\"MAM with Complication\"},{\"value\":\"MAM without complications\",\"label\":\"MAM without complications\"},{\"value\":\"Pertussis\",\"label\":\"Pertussis\"},{\"value\":\"Renal Diseases\",\"label\":\"Renal Diseases\"},{\"value\":\"STI\",\"label\":\"STI\"},{\"value\":\"Suspected COVID-19\",\"label\":\"Suspected COVID-19\"},{\"value\":\"Thyroid Diseases\",\"label\":\"Thyroid Diseases\"},{\"value\":\"Tuberculosis (Known case)\",\"label\":\"Tuberculosis (Known case)\"},{\"value\":\"Tuberculosis (Suspected)\",\"label\":\"Tuberculosis (Suspected)\"},{\"value\":\"Typhoid fever (suspected)\",\"label\":\"Typhoid fever (suspected)\"},{\"value\":\"Wound Infection (Post Operative)\",\"label\":\"Wound Infection (Post Operative)\"},{\"value\":\"Cholera\",\"label\":\"Cholera\"},{\"value\":\"Chronic Condition\",\"label\":\"Chronic Condition\"},{\"value\":\"Congenital Diseases\",\"label\":\"Congenital Diseases\"},{\"value\":\"Diphtheria\",\"label\":\"Diphtheria\"},{\"value\":\"Alcohol or other substance use disorder\",\"label\":\"Alcohol or other substance use disorder\"},{\"value\":\"Dementia or delirium\",\"label\":\"Dementia or delirium\"},{\"value\":\"Epilepsy or seizure\",\"label\":\"Epilepsy or seizure\"},{\"value\":\"Developmental disorder or intellectual disability\",\"label\":\"Developmental disorder or intellectual disability\"},{\"value\":\"Medically unexplained somatic complaint\",\"label\":\"Medically unexplained somatic complaint\"},{\"value\":\"Moderate to severe emotional disorder\",\"label\":\"Moderate to severe emotional disorder\"},{\"value\":\"Psychosis (including bipolar disorder)\",\"label\":\"Psychosis (including bipolar disorder)\"},{\"value\":\"Self-harm or suicidal thoughts/Suicide\",\"label\":\"Self-harm or suicidal thoughts/Suicide\"},{\"value\":\"Other psychological complaint\",\"label\":\"Other psychological complaint\"},{\"value\":\"Not Applicable\",\"label\":\"Not Applicable\"}],\"ncd\":[{\"value\":\"COPD\",\"label\":\"COPD\"},{\"value\":\"Asthma\",\"label\":\"Asthma\"},{\"value\":\"Diabetes (DM)\",\"label\":\"Diabetes (DM)\"},{\"value\":\"Hypertension (HTN)\",\"label\":\"Hypertension (HTN)\"},{\"value\":\"Cardiovascular Disease\",\"label\":\"Cardiovascular Disease\"},{\"value\":\"Not Applicable\",\"label\":\"Not Applicable\"}],\"yesno\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"No\",\"label\":\"No\"}],\"binary\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"No\",\"label\":\"No\"},{\"value\":\"NM\",\"label\":\"NM\"}],\"tobacco\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"No\",\"label\":\"No\"}],\"referral\":[{\"value\":\"Diagnostic Testing\",\"label\":\"Diagnostic Testing\"},{\"value\":\"Surgical Service\",\"label\":\"Surgical Service\"},{\"value\":\"Medical Service\",\"label\":\"Medical Service\"},{\"value\":\"N/A\",\"label\":\"N/A\"}],\"status\":[{\"value\":\"Red\",\"label\":\"Red · High priority\"},{\"value\":\"Yellow\",\"label\":\"Yellow · Medium priority\"},{\"value\":\"Green\",\"label\":\"Green · Low priority\"}],\"consultation\":[{\"value\":\"NC\",\"label\":\"New consultation (NC)\"},{\"value\":\"FC\",\"label\":\"Follow-up consultation (FC)\"}],\"community\":[{\"value\":\"RC\",\"label\":\"Rohingya community (RC)\"},{\"value\":\"HC\",\"label\":\"Host community (HC)\"}],\"clinician\":[{\"value\":\"Dr. Sadia Afsana Tahin\",\"label\":\"Dr. Sadia Afsana Tahin\"},{\"value\":\"Dr. Mamunur Rashid\",\"label\":\"Dr. Mamunur Rashid\"},{\"value\":\"Dr. Rashedul Islam\",\"label\":\"Dr. Rashedul Islam\"},{\"value\":\"Dr. Sadman Sifat\",\"label\":\"Dr. Sadman Sifat\"},{\"value\":\"Dr. Rozi Nahar\",\"label\":\"Dr. Rozi Nahar\"},{\"value\":\"Dr. Sonalika Mahmud\",\"label\":\"Dr. Sonalika Mahmud\"},{\"value\":\"Dr. Mumtahina Mumu\",\"label\":\"Dr. Mumtahina Mumu\"},{\"value\":\"Dr. Sagar Sharma\",\"label\":\"Dr. Sagar Sharma\"},{\"value\":\"Dr. Mahbuba Akter\",\"label\":\"Dr. Mahbuba Akter\"},{\"value\":\"MA Fazlul Hoque\",\"label\":\"MA Fazlul Hoque\"},{\"value\":\"MA Noor Nobi\",\"label\":\"MA Noor Nobi\"},{\"value\":\"MA Riyanka Sarker\",\"label\":\"MA Riyanka Sarker\"},{\"value\":\"MA Salma Akter\",\"label\":\"MA Salma Akter\"},{\"value\":\"MA Shohel Rana\",\"label\":\"MA Shohel Rana\"},{\"value\":\"Nurse Jayson Baskey\",\"label\":\"Nurse Jayson Baskey\"},{\"value\":\"Dr. Russel Uddin\",\"label\":\"Dr. Russel Uddin\"},{\"value\":\"Nur. Tory Khatun\",\"label\":\"Nur. Tory Khatun\"},{\"value\":\"Nur. Tona Chakma\",\"label\":\"Nur. Tona Chakma\"},{\"value\":\"OT Inc. Md Akramuzzaman\",\"label\":\"OT Inc. Md Akramuzzaman\"},{\"value\":\"Nur. Noel Mandol\",\"label\":\"Nur. Noel Mandol\"},{\"value\":\"MA Abu Saleh\",\"label\":\"MA Abu Saleh\"},{\"value\":\"MA Nasir Uddin\",\"label\":\"MA Nasir Uddin\"},{\"value\":\"Nurse Tamil Hossain\",\"label\":\"Nurse Tamil Hossain\"},{\"value\":\"Dr. Bipasha Chambugong\",\"label\":\"Dr. Bipasha Chambugong\"},{\"value\":\"Dr. Md Rabiul Hasan Khandaker\",\"label\":\"Dr. Md Rabiul Hasan Khandaker\"},{\"value\":\"Dr. Laila Alam\",\"label\":\"Dr. Laila Alam\"},{\"value\":\"Dr. Rehena Sultana Keya\",\"label\":\"Dr. Rehena Sultana Keya\"},{\"value\":\"Dr. Namira Rahman\",\"label\":\"Dr. Namira Rahman\"},{\"value\":\"MA Naeem Ahmed\",\"label\":\"MA Naeem Ahmed\"},{\"value\":\"Dr. Fatema Binte Maksud\",\"label\":\"Dr. Fatema Binte Maksud\"},{\"value\":\"Dr. Fatema Rahman\",\"label\":\"Dr. Fatema Rahman\"},{\"value\":\"Dr. Tahmina Akter\",\"label\":\"Dr. Tahmina Akter\"},{\"value\":\"Dr. Sumaiya Zinnat Prova\",\"label\":\"Dr. Sumaiya Zinnat Prova\"},{\"value\":\"Dr. Mehedi Hasan\",\"label\":\"Dr. Mehedi Hasan\"},{\"value\":\"Dr. Nafiul Alam\",\"label\":\"Dr. Nafiul Alam\"},{\"value\":\"Dr. Shohag\",\"label\":\"Dr. Shohag\"},{\"value\":\"Dr. Abu Mahmud Rayhan\",\"label\":\"Dr. Abu Mahmud Rayhan\"},{\"value\":\"Dr. Ohidul Islam\",\"label\":\"Dr. Ohidul Islam\"},{\"value\":\"Dr. Raihan Zannat\",\"label\":\"Dr. Raihan Zannat\"},{\"value\":\"Dr. Priunka Dutta\",\"label\":\"Dr. Priunka Dutta\"},{\"value\":\"Dr. Debasree Das\",\"label\":\"Dr. Debasree Das\"},{\"value\":\"Dr. Md Tajwar Rahman Khan\",\"label\":\"Dr. Md Tajwar Rahman Khan\"},{\"value\":\"MA Joyonto Biswas\",\"label\":\"MA Joyonto Biswas\"}],\"registrar\":[{\"value\":\"Biswajit Chandra Paul\",\"label\":\"Biswajit Chandra Paul\"},{\"value\":\"Harun Rashid\",\"label\":\"Harun Rashid\"},{\"value\":\"Hridoy Karmakar\",\"label\":\"Hridoy Karmakar\"},{\"value\":\"Omme Sufina\",\"label\":\"Omme Sufina\"},{\"value\":\"Raihan Riaz\",\"label\":\"Raihan Riaz\"},{\"value\":\"Saiful Islam\",\"label\":\"Saiful Islam\"},{\"value\":\"Shah Imran Nayem\",\"label\":\"Shah Imran Nayem\"},{\"value\":\"Tonmoy Dey\",\"label\":\"Tonmoy Dey\"},{\"value\":\"Var Mawi Kim\",\"label\":\"Var Mawi Kim\"},{\"value\":\"Younus Arfat\",\"label\":\"Younus Arfat\"},{\"value\":\"Zamal Uddin Babul\",\"label\":\"Zamal Uddin Babul\"}],\"cvdChoice\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"Not Applicable\",\"label\":\"Not Applicable\"}],\"ewars\":[{\"value\":\"Reported\",\"label\":\"Reported\"},{\"value\":\"Not Reported Yet\",\"label\":\"Not Reported Yet\"}],\"treatment\":[{\"value\":\"Ongoing\",\"label\":\"Ongoing\"},{\"value\":\"Completed\",\"label\":\"Completed\"}],\"refugeeUpazilas\":[{\"label\":\"Teknaf\",\"value\":\"Teknaf\"},{\"label\":\"Ukhiya\",\"value\":\"Ukhiya\"}],\"hostIdentification\":[{\"value\":\"NID\",\"label\":\"National ID (NID)\"},{\"value\":\"Birth registration\",\"label\":\"Birth registration\"}],\"iycfService\":[{\"label\":\"New\",\"value\":\"New\"},{\"label\":\"Follow-up\",\"value\":\"Follow-up\"}],\"iycfDisability\":[{\"label\":\"Hearing\",\"value\":\"Hearing\"},{\"label\":\"Walking\",\"value\":\"Walking\"},{\"label\":\"Remembering\",\"value\":\"Remembering\"},{\"label\":\"Self-care\",\"value\":\"Self-care\"},{\"label\":\"Communication\",\"value\":\"Communication\"},{\"label\":\"Seeing\",\"value\":\"Seeing\"},{\"label\":\"No\",\"value\":\"No\"}],\"iycfOedema\":[{\"label\":\"No\",\"value\":\"No\"},{\"label\":\"+\",\"value\":\"+\"},{\"label\":\"++\",\"value\":\"++\"},{\"label\":\"+++\",\"value\":\"+++\"}],\"iycfAssessment\":[{\"label\":\"Only Rapid Assessment\",\"value\":\"Only Rapid Assessment\"},{\"label\":\"Full Assessment\",\"value\":\"Full Assessment\"}],\"iycfNutritionStatus\":[{\"label\":\"Severe Acute Malnutrition (SAM)\",\"value\":\"Severe Acute Malnutrition (SAM)\"},{\"label\":\"Moderate Acute Malnutrition (MAM)\",\"value\":\"Moderate Acute Malnutrition (MAM)\"},{\"label\":\"Normal Nutritional Status\",\"value\":\"Normal Nutritional Status\"},{\"label\":\"Overweight\",\"value\":\"Overweight\"}],\"emergencyService\":[{\"value\":\"Dressing\",\"label\":\"Dressing\"},{\"value\":\"Stitch/cut injury\",\"label\":\"Stitch/cut injury\"},{\"value\":\"Burn Case Management\",\"label\":\"Burn Case Management\"},{\"value\":\"Emergency Referral\",\"label\":\"Emergency Referral\"},{\"value\":\"Pass/Drainage\",\"label\":\"Pass/Drainage\"},{\"value\":\"Others\",\"label\":\"Others\"}]}};",
  "",
  "function editableRecordFields(register) {",
  "  return fieldsFor(register).filter(field => !field.fixed &&",
  "    !['calculated', 'serial', 'patientId'].includes(field.type));",
  "}",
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
  "  return typeof value === 'string' && /^PHD-(?:[A-Z0-9]{10}|[A-F0-9]{32})$/.test(value);",
  "}",
  "",
  "function patientSearchPrefix(value) {",
  "  const text = value.trim().toUpperCase();",
  "  if (text === 'PHD') return '';",
  "  const suffix = text.replace(/^PHD-/, '');",
  "  return /^[A-Z0-9]{3,32}$/.test(suffix) ? 'PHD-' + suffix : '';",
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
  "function workbookAgeCategory(years) {",
  "  if (years < 5) return '';",
  "  if (years < 10) return '5-9Y';",
  "  if (years < 15) return '10-14Y';",
  "  if (years < 18) return '15-17Y';",
  "  if (years < 20) return '18-19Y';",
  "  if (years < 51) return '20-50Y';",
  "  return years < 60 ? '51-59Y' : '60+Y';",
  "}",
  "",
  "function applyRegisterCalculations(register, values, errors, dobValid, serviceDate) {",
  "  for (const field of fieldsFor(register)) {",
  "    if (!field.calculation || field.derivedFrom.some(id => errors[id] || values[id] === '' || values[id] == null)) continue;",
  "    const input = values[field.derivedFrom[0]];",
  "    const number = parseFloat(input);",
  "    switch (field.calculation) {",
  "      case 'emergencyAgeBand': {",
  "        const months = number * (String(input).endsWith(' years') ? 12 : 1);",
  "        values[field.id] = months < 6 ? '0–5 months' : months < 12 ? '6–11 months' :",
  "          months < 60 ? '12–59 months' : months < 120 ? '5–9 years' :",
  "          months < 180 ? '10–14 years' : months < 216 ? '15–17 years' :",
  "          months < 240 ? '18–19 years' : months < 612 ? '20–50 years' :",
  "          months < 720 ? '51–59 years' : '60+ years';",
  "        break;",
  "      }",
  "      case 'ageCategory': values[field.id] = workbookAgeCategory(number); break;",
  "      case 'femaleAgeBand': values[field.id] = number < 18 ? 'Girl' : 'Female'; break;",
  "      case 'childMuac':",
  "      case 'maternalMuac': {",
  "        const child = field.calculation === 'childMuac';",
  "        if (number > 0) values[field.id] = number < (child ? 11.5 : 21) ? 'Severe Acute Malnutrition (SAM)' :",
  "          number < (child ? 12.5 : 23) ? 'Moderate Acute Malnutrition (MAM)' :",
  "          child ? 'Not Wasted' : 'Normal Nutritional Status';",
  "        break;",
  "      }",
  "      case 'ageInMonthsAndDays': {",
  "        if (!dobValid) break;",
  "        const months = Number(ageFromBirth(values.dob, serviceDate, 'months'));",
  "        const [year, month, day] = values.dob.split('-').map(Number);",
  "        const start = new Date(Date.UTC(year, month - 1 + months, 1));",
  "        const lastDay = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();",
  "        start.setUTCDate(Math.min(day, lastDay));",
  "        const days = (Date.parse(serviceDate + 'T00:00:00Z') - start.getTime()) / 86400000;",
  "        values[field.id] = months + ' months ' + days + ' days';",
  "        break;",
  "      }",
  "    }",
  "  }",
  "}",
  "",
  "function checkRecord(register, input, today) {",
  "  const values = {};",
  "  const errors = {};",
  "  const warnings = [];",
  "  if (!input || typeof input !== 'object' || Array.isArray(input)) {",
  "    return { values, errors: { record: 'Enter a valid record.' }, warnings };",
  "  }",
  "  const ageField = fieldsFor(register).find(field => field.id === register.ageField);",
  "  const unit = ageField.ageUnit || input[register.ageField + 'unit'];",
  "  const enteredServiceDate = register.serviceDateField && input[register.serviceDateField];",
  "  const serviceDate = validDate(enteredServiceDate) && enteredServiceDate <= today ? enteredServiceDate : today;",
  "  const suppliedDob = input.dobMode === 'age' ? '' : input.dob;",
  "  const validDob = validDate(suppliedDob) && suppliedDob <= serviceDate;",
  "  if (validDob && ['years', 'months'].includes(unit)) {",
  "    input = { ...input, [register.ageField]: ageFromBirth(suppliedDob, serviceDate, unit) };",
  "  } else if (input.dobMode === 'age') {",
  "    input = { ...input, dob: '' };",
  "  }",
  "  const location = register.clinicalLocation;",
  "  const community = location && input[location.community];",
  "  const inactiveLocations = community === 'RC' ? Object.values(location.host).filter(id => !Object.values(location.refugee).includes(id)) :",
  "    community === 'HC' ? Object.values(location.refugee).filter(id => !Object.values(location.host).includes(id)) : [];",
  "  const identity = register.clinicalIdentity;",
  "  const idType = identity && input[identity.hostType];",
  "  const activeHostId = idType === 'NID' ? identity.nid :",
  "    idType === 'Birth registration' ? identity.birthRegistration : '';",
  "  const inactiveIdentifiers = identity ? [",
  "    ...(community === 'HC' && Object.prototype.hasOwnProperty.call(input, identity.hostType) ? [identity.progress, identity.fcn] : []),",
  "    ...(community !== 'HC' ? [identity.holding] : []),",
  "    ...[identity.hostType, identity.nid, identity.birthRegistration].filter(id =>",
  "      community !== 'HC' || (id !== identity.hostType && id !== activeHostId))",
  "  ] : [];",
  "  if (community === 'HC' && activeHostId && !/^\\d{1,30}$/.test(String(input[activeHostId] || '').trim())) {",
  "    errors[activeHostId] = 'Enter the number using digits only.';",
  "  }",
  "  if (community === 'RC' && location.refugee.upazila && input[location.refugee.upazila] && typeof CAMP_UPAZILAS !== 'undefined') {",
  "    const key = String(input[location.refugee.camp] || '').toLowerCase().replace(/[\\s_-]+/g, '');",
  "    const known = Object.keys(CAMP_UPAZILAS).find(upazila => CAMP_UPAZILAS[upazila].some(camp =>",
  "      camp.toLowerCase().replace(/[\\s_-]+/g, '') === key));",
  "    if (known && known !== input[location.refugee.upazila]) errors[location.refugee.camp] = 'Choose a camp in the selected upazila.';",
  "  }",
  "  for (const field of fieldsFor(register)) {",
  "    if (['calculated', 'serial'].includes(field.type) || inactiveLocations.includes(field.id) || inactiveIdentifiers.includes(field.id)) continue;",
  "    if (field.when && input[field.when] !== conditionalValue(field)) continue;",
  "    if (['OPD', 'NCD'].includes(register.tab) && field.id === 'c14' && input.c13 !== 'Yes') {",
  "      if (input.c13 === 'No') values.c14 = 'Not applicable';",
  "      continue;",
  "    }",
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
  "      const maximumInMonths = field.ageUnit === 'months' ? field.max : 125 * 12;",
  "      const max = field.type === 'age' && unit === 'months' ? maximumInMonths : field.max;",
  "      if (!/^\\d+(\\.\\d+)?$/.test(value) || ((field.type === 'age' || field.integer) && !Number.isInteger(number)) || !Number.isFinite(number) || number < field.min || number > (max ?? 1000000)) {",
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
  "    } else if (field.type === 'month' && !/^\\d{4}-(?:0[1-9]|1[0-2])$/.test(value)) {",
  "      errors[field.id] = 'Enter a valid reporting month.';",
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
  "  if (register.serviceDateField && validDate(suppliedDob) && suppliedDob > serviceDate) {",
  "    errors.dob = 'Date of birth cannot be after the service date.';",
  "  }",
  "  if (!validDob && values[register.ageField] && !errors[register.ageField] && !errors.dob) {",
  "    values.dob = birthFromAge(age, serviceDate, unit);",
  "    values.dobSource = 'Estimated from age';",
  "  } else if (validDob) {",
  "    values.dobSource = 'Reported';",
  "  }",
  "  const consultation = fieldsFor(register).find(field => field.options === 'consultation');",
  "  const followUp = consultation && values[consultation.id] === 'FC' || register.department === 'iycf' && values.iycfServiceType === 'Follow-up';",
  "  if (followUp && !values.patientId) {",
  "    errors.patientId = 'Enter the Patient ID from an earlier visit for this follow-up.';",
  "  }",
  "  if (['OPD', 'NCD'].includes(register.tab)) {",
  "    if (values.c13 === 'Yes' && (!values.c14 || values.c14 === 'Not applicable')) {",
  "      errors.c14 = 'Choose the applicable disability type.';",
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
  "  if (register.department === 'emergency') {",
  "    if (values.c2 && values.emergencyFollowUpDate && values.emergencyFollowUpDate < values.c2) {",
  "      errors.emergencyFollowUpDate = 'Follow-up date cannot be before the date of service.';",
  "    }",
  "    if (values.emergencyService === 'Emergency Referral' && values.emergencyReferralOut !== 'Yes') {",
  "      errors.emergencyReferralOut = 'Confirm the onward referral for this service.';",
  "    }",
  "    if (values.c4 && !errors.c4) {",
  "      const months = Number(age) * (unit === 'years' ? 12 : 1);",
  "      if (months < 60 && !values.c19) warnings.push('Review the weight entry for this under-five patient.');",
  "      if (months <= 480 && values.emergencyCvdRisk !== '' && !errors.emergencyCvdRisk) {",
  "        errors.emergencyCvdRisk = 'The register records CVD risk only for patients over 40 years.';",
  "      }",
  "    }",
  "    const codes = ['c25','c26','c27','c28'].map(id=>values[id]).filter(code=>code&&code!=='Not Applicable');",
  "    if (new Set(codes).size < codes.length) warnings.push('One or more disease codes repeat.');",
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
  "  if (register.serviceDateField) {",
  "    if (!values.reportingMonth && !errors.reportingMonth && validDate(values[register.serviceDateField])) {",
  "      values.reportingMonth = values[register.serviceDateField].slice(0, 7);",
  "    }",
  "    applyRegisterCalculations(register, values, errors, validDob, serviceDate);",
  "  }",
  "  return { values, errors, warnings };",
  "}",
  "",
  "const deploymentUrl = \"\";",
  "const iycfDeploymentUrl = \"https://script.google.com/macros/s/AKfycbwYLHh_rkoLbScOxjN06RJdmHXQih8aPB6OAlulQsseCSVFKAeP1vpqgY_Ejq7yD7mEuw/exec\";",
  "// Rules operate on prose locally. Keep replacements narrow so that clinical facts,",
  "// names, units, abbreviations and quoted text are not rewritten by inference.",
  "const grammarRules = [",
  "  [/\\b(I) (is|are)\\b/gi, '$1 am', 'Use “am” with “I”.'],",
  "  [/^(he|she|it|(?:the|this) (?:patient|child|participant|clinician|photo)) (are|were|have|do)\\b/gi,",
  "    (_, subject, verb) => subject + ' ' + ({are:'is', were:'was', have:'has', do:'does'})[verb.toLowerCase()],",
  "    'Use a singular verb for this subject.'],",
  "  [/^(we|they|you|the (?:patients|children|participants|photos)) (is|was|has|does)\\b/gi,",
  "    (_, subject, verb) => subject + ' ' + ({is:'are', was:'were', has:'have', does:'do'})[verb.toLowerCase()],",
  "    'Use the verb form that agrees with this subject.'],",
  "  [/^(he|she|it|(?:the|this) (?:patient|child|participant|clinician|photo)) (report|show|need|receive|require)\\b/gi,",
  "    '$1 $2s', 'Add “s” to the present-tense verb for this singular subject.'],",
  "  [/\\b(I|we|they|you) (?:goes|reports|shows|needs|receives)\\b/gi,",
  "    match => match.slice(0, -1).replace(/goe$/i, 'go'), 'Use the base verb with this subject.'],",
  "  [/\\b(does|did) (has|goes|went)\\b/gi, (_, auxiliary, verb) =>",
  "    auxiliary + ' ' + (verb.toLowerCase() === 'has' ? 'have' : 'go'), 'Use the base verb after “does” or “did”.'],",
  "  [/\\b(this|that) (patients|children|participants|photos)\\b/gi, (_, word, noun) =>",
  "    (word.toLowerCase() === 'this' ? 'these' : 'those') + ' ' + noun, 'Use “these” or “those” before a plural noun.'],",
  "  [/\\b(a) (appointment|assessment|example|event|injury|interview|observation|operation|outreach)\\b/gi, '$1n $2',",
  "    'Use “an” before this vowel sound.'],",
  "  [/\\ban (child|clinic|facility|hospital|patient|photo|referral|service|visit)\\b/gi, 'a $1',",
  "    'Use “a” before this consonant sound.'],",
  "  [/\\b(could|might|must|should|would) of\\b/gi, '$1 have', 'Use “have” after this modal verb.'],",
  "  [/\\b(the|and|of|to|with) +\\1\\b/gi, '$1', 'Remove the repeated word.'],",
  "  [/ +([,!?;])/g, '$1', 'Remove the space before punctuation.'],",
  "  [/([,;!?])(?=[a-zA-Z])/g, '$1 ', 'Add a space after punctuation.'],",
  "  [/(?<=\\p{L}) {2,}(?=\\p{L})/gu, ' ', 'Use one space between words.']",
  "];",
  "",
  "function reviewWritingSentence(sentence) {",
  "  const reasons = [];",
  "  // Skip protected spans when applying language rules, while keeping the exact text.",
  "  const protectedSpan = /(\"(?:[^\"\\n])*\"|“[^”\\n]*”|\\b(?:https?:\\/\\/|www\\.)\\S+|\\S+@\\S+|\\b\\w*[\\d_]\\w*(?:[./:-]\\w+)*)/gu;",
  "  const parts = sentence.split(protectedSpan);",
  "  for (let index = 0; index < parts.length; index += 2) {",
  "    let text = parts[index];",
  "    for (const [pattern, replacement, reason] of grammarRules) {",
  "      const revised = text.replace(pattern, replacement);",
  "      if (revised !== text && !reasons.includes(reason)) reasons.push(reason);",
  "      text = revised;",
  "    }",
  "    parts[index] = text;",
  "  }",
  "",
  "  let corrected = parts.join('');",
  "  if (/^[a-z]{2,}\\s+[a-z]{2,}\\s+[a-z]{2,}/.test(corrected)) {",
  "    corrected = corrected[0].toUpperCase() + corrected.slice(1);",
  "    reasons.push('Start the sentence with a capital letter.');",
  "  }",
  "  return {corrected, reasons};",
  "}",
  "",
  "function reviewWritingGrammar(value) {",
  "  const suggestions = [];",
  "  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('en', {granularity:'sentence'}) : null;",
  "  for (const paragraph of value.matchAll(/[^\\r\\n]+/g)) {",
  "    const segments = segmenter ? segmenter.segment(paragraph[0]) : [{index:0, segment:paragraph[0]}];",
  "    const sentenceEdits = [];",
  "    for (const {index, segment} of segments) {",
  "      const original = segment.trim();",
  "      if (!original || !/[a-z]/i.test(original)) continue;",
  "      const {corrected, reasons} = reviewWritingSentence(original);",
  "      if (original === corrected) continue;",
  "      const start = paragraph.index + index + segment.indexOf(original);",
  "      sentenceEdits.push({label:'Use corrected sentence', original, text:corrected, reasons, start, end:start + original.length});",
  "    }",
  "    suggestions.push(...sentenceEdits);",
  "    if (sentenceEdits.length > 1) {",
  "      const start = paragraph.index;",
  "      let text = paragraph[0];",
  "      for (const edit of [...sentenceEdits].reverse()) {",
  "        text = text.slice(0, edit.start - start) + edit.text + text.slice(edit.end - start);",
  "      }",
  "      suggestions.push({label:'Use corrected paragraph', original:paragraph[0], text,",
  "        reasons:[...new Set(sentenceEdits.flatMap(edit => edit.reasons))], start, end:start + paragraph[0].length});",
  "    }",
  "  }",
  "  return suggestions;",
  "}",
  "",
  "const writingStarters = {",
  "  general: [],",
  "  complaint: ['Patient reports ', 'The symptoms began ', 'রোগী জানান যে '],",
  "  history: ['Relevant medical history includes ', 'Family history includes ', 'পূর্বের চিকিৎসার ইতিহাসে '],",
  "  followup: ['At follow-up, the patient reported ', 'The next review is scheduled for ', 'ফলো-আপে রোগী জানান যে '],",
  "  findings: ['On examination, ', 'Investigation results showed ', 'পরীক্ষায় দেখা গেছে যে '],",
  "  provisionalDiagnosis: ['Suspected ', 'Provisional diagnosis: '],",
  "  additionalDiagnosis: ['Additional diagnosis: ', 'Associated condition: '],",
  "  differentialDiagnosis: ['Consider ', 'Differential diagnoses include '],",
  "  emergencyManagement: ['Emergency care provided: ', 'Wound care included ', 'On reassessment, ', 'জরুরি বিভাগে দেওয়া সেবা: '],",
  "  referral: ['The patient was referred for ', 'Services provided included ', 'রোগীকে রেফার করা হয়েছে '],",
  "  notes: ['Additional observations include ', 'অতিরিক্ত পর্যবেক্ষণ '],",
  "  caption: ['The photo shows ', 'ছবিতে দেখা যাচ্ছে '],",
  "  story: ['The team conducted ', 'The photo was taken during ', 'এই ছবির পেছনের গল্প হলো ']",
  "};",
  "",
  "const diagnosisTopics = new Set(['provisionalDiagnosis','additionalDiagnosis','differentialDiagnosis']);",
  "const diagnosisTerms = [",
  "  'Acute abdominal pain','Acute bloody diarrhoea','Acute gastroenteritis','Acute watery diarrhoea',",
  "  'Allergic reaction','Anaemia','Asthma exacerbation','Burn injury','Cellulitis','Chest pain',",
  "  'Community-acquired pneumonia','Dehydration','Dengue fever','Epistaxis','Febrile illness',",
  "  'Fracture','Gastroenteritis','Head injury','Hypertension','Hypoglycaemia','Laceration',",
  "  'Lower respiratory tract infection','Musculoskeletal pain','Otitis media','Pneumonia',",
  "  'Skin abscess','Soft tissue injury','Upper respiratory tract infection','Urinary tract infection',",
  "  'Viral upper respiratory tract infection','Wound infection'",
  "];",
  "",
  "const emergencyManagementTerms = [",
  "  'Aseptic dressing','Burn wound dressing','Capillary blood glucose measurement','Direct pressure applied',",
  "  'Dressing change','Emergency referral arranged','Haemostasis achieved','Immobilisation',",
  "  'Incision and drainage','Local anaesthesia administered','Medication administered',",
  "  'Neurovascular status reassessed','Non-adherent dressing applied','Oxygen saturation monitored',",
  "  'Patient observed','Referral handover completed','Sterile dressing applied','Sutures placed',",
  "  'Vital signs reassessed','Wound cleaned','Wound dressing','Wound irrigation','Wound reassessed'",
  "];",
  "",
  "const writingWords = [...new Set([",
  "  ...[...diagnosisTerms,...emergencyManagementTerms].join(' ').toLowerCase().match(/[a-z]+/g),",
  "  ...Object.values(writingStarters).flat().join(' ').match(/[\\p{L}\\p{M}]+/gu).map(word => word.toLowerCase()),",
  "  ...('assessment examination consultation diagnosis diarrhoea diarrheal dizziness headache vomiting nausea fever cough abdominal follow-up symptoms medication prescribed treatment referral referred respiratory hypertension diabetes blood pressure outreach community participant consent photograph photography education vaccination immunization nutrition antenatal postnatal counselling clinic facility caregiver maternal neonatal pediatric paediatric hospital temperature breathing fatigue swelling bleeding improved appointment attendance received provided completed discharge monitoring screening pain history pregnancy service rehabilitation coordination distribution activity children families household awareness followup observation observations').split(' '),",
  "  ...('স্বাস্থ্য হাসপাতাল চিকিৎসা চিকিৎসক স্বাস্থ্যকর্মী রোগীর পরামর্শ উপসর্গ লক্ষণ পরীক্ষা পর্যবেক্ষণ ডায়রিয়া মাথাব্যথা কাশি জ্বর বমি পেটব্যথা রক্তচাপ ওষুধ টিকাদান পুষ্টি সেবা কার্যক্রম অংশগ্রহণকারী সম্মতি পরিবার শিশু গর্ভকালীন মাতৃস্বাস্থ্য কমিউনিটি কর্মী সচেতনতা যোগাযোগ পরবর্তী অবস্থান ছবিটি তোলা অনুষ্ঠিত হয়েছে').split(' ')",
  "])];",
  "",
  "const writingTypos = new Map(Object.entries({",
  "  pateint: 'patient', patinet: 'patient', symtoms: 'symptoms', symtom: 'symptom',",
  "  feaver: 'fever', diarhoea: 'diarrhoea', diarhea: 'diarrhea', nausia: 'nausea',",
  "  vomitting: 'vomiting', referal: 'referral', refered: 'referred', treatement: 'treatment',",
  "  assesment: 'assessment', examinaton: 'examination', recieved: 'received',",
  "  temparature: 'temperature', comunity: 'community', participent: 'participant',",
  "  vaccinatoin: 'vaccination', activty: 'activity', neccessary: 'necessary',",
  "  সাস্থ্য়: 'স্বাস্থ্য', স্বাস্থ: 'স্বাস্থ্য', পরিক্ষা: 'পরীক্ষা', চিকিত্সা: 'চিকিৎসা',",
  "  সন্মতি: 'সম্মতি', জ়্বর: 'জ্বর', পুস্টি: 'পুষ্টি', সচেতনা: 'সচেতনতা'",
  "}));",
  "",
  "let englishDictionary;",
  "let englishDictionaryRequest;",
  "",
  "function loadEnglishDictionary() {",
  "  if (!englishDictionaryRequest) {",
  "    // The request is identical for every field and never contains any typed text.",
  "    englishDictionaryRequest = fetch(typeof dataverseEnglishDictionaryUrl === 'string' ? dataverseEnglishDictionaryUrl : 'https://tech4phd.github.io/dataverse/media/english-words-v1.txt', {credentials: 'omit'})",
  "      .then(response => {",
  "        if (!response.ok) throw new Error('English dictionary unavailable');",
  "        return response.text();",
  "      })",
  "      .then(data => {",
  "        const [frequent, alphabetical] = data.trim().split(/\\r?\\n\\r?\\n/);",
  "        if (!alphabetical) throw new Error('English dictionary has an invalid format');",
  "        const byFirstLetter = new Map();",
  "        const rank = new Map();",
  "        for (const word of frequent.split(/\\r?\\n/)) {",
  "          rank.set(word, rank.size);",
  "          if (!byFirstLetter.has(word[0])) byFirstLetter.set(word[0], []);",
  "          byFirstLetter.get(word[0]).push(word);",
  "        }",
  "        englishDictionary = {rank, byFirstLetter, alphabetical: alphabetical.split(/\\r?\\n/)};",
  "        return true;",
  "      })",
  "      .catch(() => {",
  "        englishDictionaryRequest = null;",
  "        return false;",
  "      });",
  "  }",
  "  return englishDictionaryRequest;",
  "}",
  "",
  "function completeWritingWord(prefix, limit) {",
  "  const matches = new Set();",
  "  const collect = words => {",
  "    for (const word of words) {",
  "      if (matches.size >= limit) break;",
  "      if (word !== prefix && word.startsWith(prefix)) matches.add(word);",
  "    }",
  "  };",
  "  const frequent = englishDictionary?.byFirstLetter.get(prefix[0]) ?? [];",
  "  if (prefix.length === 1) collect(frequent);",
  "  collect(writingWords);",
  "  if (prefix.length > 1) collect(frequent);",
  "",
  "  const words = englishDictionary?.alphabetical;",
  "  if (words && matches.size < limit) {",
  "    let start = 0;",
  "    let end = words.length;",
  "    while (start < end) {",
  "      const middle = Math.floor((start + end) / 2);",
  "      if (words[middle] < prefix) start = middle + 1;",
  "      else end = middle;",
  "    }",
  "    for (let index = start; words[index]?.startsWith(prefix) && matches.size < limit; index++) {",
  "      if (words[index] !== prefix) matches.add(words[index]);",
  "    }",
  "  }",
  "  return matches;",
  "}",
  "",
  "function clinicalWritingTopic(field) {",
  "  if (field.type !== 'textarea' || field.medicationPicker) return '';",
  "  const label = field.displayLabel || field.label;",
  "  if (/complaint/i.test(label)) return 'complaint';",
  "  if (/history/i.test(label)) return 'history';",
  "  if (/follow[ -]?up|f\\/u outcome/i.test(label)) return 'followup';",
  "  if (/investigation|findings/i.test(label)) return 'findings';",
  "  if (/service received|referral/i.test(label)) return 'referral';",
  "  return /remarks/i.test(label) ? 'notes' : '';",
  "}",
  "",
  "function writingSuggestions(value, caret, topic) {",
  "  if (!value.trim()) {",
  "    return writingStarters[topic].map(text => ({label: text.trim() + '…', text, start: 0, end: value.length}));",
  "  }",
  "",
  "  const before = value.slice(0, caret);",
  "  const after = value.slice(caret);",
  "  const word = before.match(/[\\p{L}\\p{M}]+$/u)?.[0];",
  "  const previous = before.match(/([\\p{L}\\p{M}]+)([ \\t.,!?।]+)$/u);",
  "  const token = word || previous?.[1];",
  "  const items = [];",
  "  const add = (label, text, start, end) => items.push({label, text, start, end});",
  "  const typed = before.toLowerCase().normalize('NFC');",
  "  if (!after && typed.length >= 4) {",
  "    for (const starter of writingStarters[topic]) {",
  "      if (starter.toLowerCase().startsWith(typed) && starter.length > before.length) {",
  "        add(starter.trim() + '…', starter, 0, caret);",
  "      }",
  "    }",
  "  }",
  "  const clinicalTerms = topic === 'emergencyManagement' ? emergencyManagementTerms :",
  "    diagnosisTopics.has(topic) ? diagnosisTerms : null;",
  "  if (clinicalTerms && !after) {",
  "    const lastPhrase = before.match(/(?:^|[:;,\\n]|\\b(?:suspected|consider|include|included)\\s+)\\s*([a-z][a-z -]*)$/i)?.[1];",
  "    if (lastPhrase) {",
  "      const termPrefix = lastPhrase.toLowerCase().trimEnd();",
  "      for (const term of clinicalTerms.filter(term=>term.toLowerCase().startsWith(termPrefix)&&term.toLowerCase()!==termPrefix).slice(0,5)) {",
  "        add(term,term,caret-lastPhrase.length,caret);",
  "      }",
  "    }",
  "  }",
  "  const repeated = before.match(/(?:^|[^\\p{L}\\p{M}])(the|and|of|to|in|with|এবং|এর)( +)(\\1)( *[.,!?।]?)$/iu);",
  "  if (repeated && !/^[\\p{L}\\p{M}]/u.test(after)) {",
  "    const [, , spacing, duplicate, tail] = repeated;",
  "    const start = caret - spacing.length - duplicate.length - tail.length;",
  "    add('Remove repeated “' + duplicate + '”', '', start, caret - tail.length);",
  "  }",
  "  const punctuation = before.match(/ {2,}$| +[!?।]$/u);",
  "  if (punctuation) {",
  "    const text = /[!?।]/u.test(punctuation[0]) ? punctuation[0].trim() : ' ';",
  "    add('Fix spacing', text, punctuation.index, caret);",
  "  }",
  "  if (token && !/^[\\p{L}\\p{M}\\d@_-]/u.test(after)) {",
  "    const key = token.toLowerCase().normalize('NFC');",
  "    const end = word ? caret : caret - previous[2].length;",
  "    const start = end - token.length;",
  "    const preceding = value.slice(0, start);",
  "    if (/[\\p{L}\\p{M}\\d@_/'’.-]$/u.test(preceding)) return items;",
  "    const originalCase = text => /^[A-Z]/.test(token) ? text[0].toUpperCase() + text.slice(1) : text;",
  "    const correction = writingTypos.get(key);",
  "    if (correction) add('Spelling: ' + originalCase(correction), originalCase(correction), start, end);",
  "    if (!correction && word && (/^[a-z]+$/.test(key) || Array.from(key).length >= 2)) {",
  "      for (const match of completeWritingWord(key, 5 - items.length)) {",
  "        add(originalCase(match), originalCase(match), start, end);",
  "      }",
  "    }",
  "  }",
  "  return items;",
  "}",
  "",
  "function addWritingAssist(control, topic, anchor, position = 'beforeend') {",
  "  const panel = document.createElement('div');",
  "  panel.className = 'writing-assist';",
  "  panel.hidden = true;",
  "  panel.setAttribute('role', 'group');",
  "  panel.setAttribute('aria-label', 'Writing suggestions');",
  "  anchor.insertAdjacentElement(position, panel);",
  "",
  "  // Spellcheck runs through this local assistant, including on browsers with enhanced online spellcheck.",
  "  const markSpelling = makeSpellingOverlay(control);",
  "  control.spellcheck = false;",
  "  control.setAttribute('autocorrect', 'off');",
  "  let composing = false;",
  "  let dismissed = false;",
  "  let reviewedValue;",
  "  let grammarEdits = [];",
  "  let spellingTimer;",
  "",
  "  const hide = () => {",
  "    panel.hidden = true;",
  "    panel.replaceChildren();",
  "  };",
  "  const refresh = (includeActiveWord = false) => {",
  "    if (document.activeElement !== control) return;",
  "    hide();",
  "    if (composing || control.disabled || control.readOnly || control.selectionStart !== control.selectionEnd) return;",
  "    const value = control.value;",
  "    const suggestions = writingSuggestions(value, control.selectionStart, topic);",
  "    if (value !== reviewedValue) {",
  "      reviewedValue = value;",
  "      grammarEdits = reviewWritingGrammar(value);",
  "    }",
  "    const spellingIssues = reviewWritingSpelling(value, includeActiveWord ? -1 : control.selectionStart);",
  "    markSpelling(value, spellingIssues);",
  "    if (!suggestions.length && !grammarEdits.length && !spellingIssues.length) return;",
  "    const title = document.createElement('small');",
  "    title.textContent = value.trim() ? 'Writing suggestions' : 'Sentence starters';",
  "    if (suggestions.length) panel.append(title);",
  "    const grammar = document.createElement('div');",
  "    grammar.className = 'writing-grammar';",
  "    grammar.setAttribute('role', 'group');",
  "    grammar.setAttribute('aria-label', 'English grammar review');",
  "    const makeChoice = ({label, text, start, end}, keepOpen = false) => {",
  "      if (control.maxLength >= 0 && value.length - (end - start) + text.length > control.maxLength) return null;",
  "      const choice = document.createElement('button');",
  "      choice.type = 'button';",
  "      choice.textContent = label;",
  "      choice.addEventListener('pointerdown', event => event.preventDefault());",
  "      choice.addEventListener('click', () => {",
  "        if (control.disabled || control.readOnly || control.value !== value || !control.getClientRects().length) {",
  "          hide();",
  "          return;",
  "        }",
  "        control.setRangeText(text, start, end, 'end');",
  "        control.focus();",
  "        control.dispatchEvent(new Event('input', {bubbles: true}));",
  "        if (keepOpen) refresh(true);",
  "        else hide();",
  "      });",
  "      return choice;",
  "    };",
  "    const spelling = document.createElement('div');",
  "    if (spellingIssues.length) {",
  "      spelling.className = 'writing-grammar writing-spelling';",
  "      spelling.setAttribute('role', 'group');",
  "      spelling.setAttribute('aria-label', 'Spelling review');",
  "      const heading = document.createElement('strong');",
  "      heading.textContent = 'Spelling review';",
  "      spelling.append(heading);",
  "      for (const issue of spellingIssues) {",
  "        const row = document.createElement('div');",
  "        row.className = 'writing-spelling-row';",
  "        const original = document.createElement('span');",
  "        original.textContent = issue.original;",
  "        original.className = 'writing-spelling-word';",
  "        row.append(original);",
  "        for (const text of issue.corrections) {",
  "          const choice = makeChoice({...issue, text, label: text}, true);",
  "          if (!choice) continue;",
  "          choice.setAttribute('aria-label', 'Replace ' + issue.original + ' with ' + text);",
  "          row.append(choice);",
  "        }",
  "        if (row.childElementCount === 1) {",
  "          const note = document.createElement('small');",
  "          note.textContent = 'No close match';",
  "          row.append(note);",
  "        }",
  "        spelling.append(row);",
  "      }",
  "    }",
  "    for (const suggestion of [...suggestions, ...grammarEdits]) {",
  "      const choice = makeChoice(suggestion);",
  "      if (!choice) continue;",
  "      const {text} = suggestion;",
  "      if (!suggestion.reasons) {",
  "        panel.append(choice);",
  "        continue;",
  "      }",
  "      const review = document.createElement('div');",
  "      review.className = 'writing-grammar-item';",
  "      const reason = document.createElement('small');",
  "      reason.textContent = suggestion.reasons.join(' ');",
  "      const original = document.createElement('p');",
  "      original.textContent = 'Original: ' + suggestion.original;",
  "      const preview = document.createElement('p');",
  "      preview.textContent = 'Suggested: ' + text;",
  "      review.append(reason, original, preview, choice);",
  "      grammar.append(review);",
  "    }",
  "    if (grammar.childElementCount) {",
  "      const heading = document.createElement('strong');",
  "      heading.textContent = 'English grammar review';",
  "      grammar.prepend(heading);",
  "      panel.append(grammar);",
  "    }",
  "    if (spellingIssues.length) panel.append(spelling);",
  "    panel.hidden = !spellingIssues.length && !panel.querySelector('button');",
  "  };",
  "",
  "  control.addEventListener('focus', () => {",
  "    if (englishDictionary) return;",
  "    loadEnglishDictionary().then(loaded => {",
  "      if (loaded && !dismissed && document.activeElement === control) refresh();",
  "    });",
  "  });",
  "  for (const event of ['focus', 'input', 'click', 'select', 'keyup']) {",
  "    control.addEventListener(event, e => {",
  "      if (event !== 'keyup' || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {",
  "        dismissed = false;",
  "        refresh();",
  "        clearTimeout(spellingTimer);",
  "        spellingTimer = setTimeout(() => { if (!dismissed) refresh(true); }, 500);",
  "      }",
  "    });",
  "  }",
  "  control.addEventListener('compositionstart', () => { composing = true; hide(); markSpelling('', []); });",
  "  control.addEventListener('compositionend', () => { composing = false; refresh(true); });",
  "  control.addEventListener('blur', event => {",
  "    if (!panel.contains(event.relatedTarget)) {",
  "      hide();",
  "      markSpelling(control.value, reviewWritingSpelling(control.value));",
  "    }",
  "  });",
  "  panel.addEventListener('focusout', event => {",
  "    if (event.relatedTarget !== control && !panel.contains(event.relatedTarget)) hide();",
  "  });",
  "  const dismiss = event => {",
  "    if (event.key === 'Escape' && !panel.hidden) {",
  "      event.preventDefault();",
  "      control.focus();",
  "      dismissed = true;",
  "      hide();",
  "    }",
  "  };",
  "  control.addEventListener('keydown', dismiss);",
  "  panel.addEventListener('keydown', dismiss);",
  "  control.form?.addEventListener('reset', () => { hide(); markSpelling('', []); });",
  "}",
  "",
  "const spellingAlphabet = 'abcdefghijklmnopqrstuvwxyz';",
  "const spellingVocabulary = new Set(writingWords);",
  "const spellingCache = new Map();",
  "",
  "function spellingCandidates(word) {",
  "  const knownTypo = writingTypos.get(word);",
  "  if (knownTypo) return [knownTypo];",
  "  if (!englishDictionary || !/^[a-z]{3,30}$/.test(word) || spellingVocabulary.has(word)) return null;",
  "",
  "  const words = englishDictionary.alphabetical;",
  "  const contains = candidate => {",
  "    let low = 0;",
  "    let high = words.length;",
  "    while (low < high) {",
  "      const middle = (low + high) >>> 1;",
  "      if (words[middle] < candidate) low = middle + 1;",
  "      else high = middle;",
  "    }",
  "    return words[low] === candidate;",
  "  };",
  "  if (contains(word)) return null;",
  "  if (spellingCache.has(word)) return spellingCache.get(word);",
  "",
  "  const matches = new Set();",
  "  const add = candidate => {",
  "    if (candidate !== word && (spellingVocabulary.has(candidate) || contains(candidate))) matches.add(candidate);",
  "  };",
  "  for (let index = 0; index <= word.length; index++) {",
  "    const prefix = word.slice(0, index);",
  "    const suffix = word.slice(index);",
  "    if (suffix) add(prefix + suffix.slice(1));",
  "    if (suffix.length >= 2) add(prefix + suffix[1] + suffix[0] + suffix.slice(2));",
  "    for (const letter of spellingAlphabet) {",
  "      add(prefix + letter + suffix);",
  "      if (suffix) add(prefix + letter + suffix.slice(1));",
  "    }",
  "  }",
  "  const rank = candidate => englishDictionary.rank.get(candidate) ?? Number.MAX_SAFE_INTEGER;",
  "  const candidates = [...matches].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)).slice(0, 3);",
  "  if (spellingCache.size >= 400) spellingCache.clear();",
  "  spellingCache.set(word, candidates);",
  "  return candidates;",
  "}",
  "",
  "function reviewWritingSpelling(value, activePosition = -1) {",
  "  const issues = [];",
  "  const medicationWords = typeof medicationNames === 'undefined' ? null : clinicalSpellingWords();",
  "  const tokens = /https?:\\/\\/\\S+|www\\.\\S+|[\\p{L}\\p{M}\\p{N}_@]+(?:[.'’@/-][\\p{L}\\p{M}\\p{N}_@]+)*/gu;",
  "  for (const match of value.matchAll(tokens)) {",
  "    const original = match[0];",
  "    const start = match.index;",
  "    const end = start + original.length;",
  "    if (activePosition > start && activePosition <= end) continue;",
  "    const key = original.toLowerCase().normalize('NFC');",
  "    const knownTypo = writingTypos.has(key);",
  "    if (!knownTypo && (/[A-Z]/.test(original) || medicationWords?.has(key))) continue;",
  "    const corrections = spellingCandidates(key);",
  "    if (!corrections) continue;",
  "    issues.push({original, start, end, corrections: corrections.map(text =>",
  "      /^[A-Z]/.test(original) ? text[0].toUpperCase() + text.slice(1) : text)});",
  "  }",
  "  return issues;",
  "}",
  "",
  "let clinicalSpellingVocabulary;",
  "function clinicalSpellingWords() {",
  "  clinicalSpellingVocabulary ??= new Set(medicationNames.join(' ').toLowerCase().match(/[a-z]+/g));",
  "  return clinicalSpellingVocabulary;",
  "}",
  "",
  "function makeSpellingOverlay(control) {",
  "  const frame = document.createElement('div');",
  "  frame.className = 'writing-spelling-frame';",
  "  control.before(frame);",
  "  const overlay = document.createElement('div');",
  "  overlay.className = 'writing-spelling-overlay';",
  "  overlay.setAttribute('aria-hidden', 'true');",
  "  frame.append(control, overlay);",
  "  const sync = () => {",
  "    if (overlay.hidden || !control.isConnected) return;",
  "    const style = getComputedStyle(control);",
  "    for (const property of ['font', 'lineHeight', 'letterSpacing', 'wordSpacing', 'textAlign', 'direction',",
  "      'padding', 'tabSize', 'textIndent', 'textTransform', 'fontKerning', 'fontFeatureSettings']) {",
  "      overlay.style[property] = style[property];",
  "    }",
  "    overlay.style.insetInlineStart = control.clientLeft + 'px';",
  "    overlay.style.top = control.clientTop + 'px';",
  "    overlay.style.width = control.clientWidth + 'px';",
  "    overlay.style.height = control.clientHeight + 'px';",
  "    overlay.scrollTop = control.scrollTop;",
  "    overlay.scrollLeft = control.scrollLeft;",
  "  };",
  "  control.addEventListener('scroll', sync);",
  "  const observer = new ResizeObserver(sync);",
  "  control.addEventListener('focus', () => observer.observe(control));",
  "  control.addEventListener('blur', () => observer.unobserve(control));",
  "  overlay.hidden = true;",
  "  return (value, issues) => {",
  "    overlay.replaceChildren();",
  "    overlay.hidden = !issues.length;",
  "    if (overlay.hidden) return;",
  "    let offset = 0;",
  "    for (const issue of issues) {",
  "      const mark = document.createElement('mark');",
  "      mark.textContent = issue.original;",
  "      overlay.append(value.slice(offset, issue.start), mark);",
  "      offset = issue.end;",
  "    }",
  "    overlay.append(value.slice(offset) + '\\u200b');",
  "    sync();",
  "  };",
  "}",
  "",
  "const photoSessionKey = 'phd.photo-session-handoff';",
  "const photoArchiveUrl = 'https://tech4phd.github.io/dataverse/photo-archive/';",
  "const photoApiUrl = 'https://script.google.com/macros/s/AKfycbx1ss06ae2qBYjsum5ma-xviswhqj7uTXRBdaOivbzFD7oGwTdh9ploX5X7NbXw1sgOFg/exec';",
  "",
  "async function callPhotoApi(action, ...args) {",
  "  const response = await fetch(photoApiUrl, {",
  "    method: 'POST',",
  "    headers: { 'Content-Type': 'text/plain' },",
  "    credentials: 'omit',",
  "    cache: 'no-store',",
  "    referrerPolicy: 'no-referrer',",
  "    body: JSON.stringify({ action, args }),",
  "    signal: AbortSignal.timeout(action === 'status' ? 8000 : 90000)",
  "  });",
  "  if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {",
  "    throw new Error('Photo sign-in is unavailable. Try again in a moment.');",
  "  }",
  "  const result = await response.json();",
  "  if (result.ok !== true) throw new Error(result.error || 'The photo request failed.');",
  "  return result.data;",
  "}",
  "",
  "function consumePhotoSession() {",
  "  try {",
  "    const value = sessionStorage.getItem(photoSessionKey);",
  "    sessionStorage.removeItem(photoSessionKey);",
  "    const handoff = JSON.parse(value);",
  "    const received = handoff?.expires > Date.now();",
  "    const activeKey = 'phd.photo-active-session';",
  "    const active = received ? { session: handoff.session, expires: handoff.sessionExpires || Date.now() + 900000 } :",
  "      JSON.parse(sessionStorage.getItem(activeKey));",
  "    if (active?.expires > Date.now() && /^[\\w-]{43}$/.test(active.session?.token || '') &&",
  "        ['chw', 'admin'].includes(active.session.role)) {",
  "      if (received) sessionStorage.setItem(activeKey, JSON.stringify(active));",
  "      return active.session;",
  "    }",
  "  } catch {",
  "    // Browsers with storage disabled can still show the sign-in link.",
  "  }",
  "  return null;",
  "}",
  "",
  "const medicationNames = [\"Acyclovir 200mg Tablet\",\"Albendazole 400 mg,Tablet\",\"Aluminium Hydroxide 400mg & Magnesium hydroxide 400mg + Simethicone 30mg/Tablet\",\"Ambroxol Hydrochloride 15mg/5ml Syrup\",\"Amitryptyline 25mg Tablet\",\"Amitryptyline 10mg Tablet\",\"Amlodipine Besilate 5mg Tablet\",\"Amoxicillin (Paeditric)125mg/1.25ml, Suspension\",\"Amoxicillin 125mg/5ml -100ml,Suspension\",\"Amoxicillin 250mg Capsule\",\"Amoxicillin 500mg+Clavulanic Acid125mg Tablet\",\"Amoxycillin 500 mg Capsule\",\"Amoxycillin125mg+ Clavulanic Acid 31.25mg/5ml,Suspension\",\"Aspirin 75mg Tablet\",\"Azithromycin 200mg/5ml powder for suspension 15 ml,Suspension\",\"Azithromycin 250 mg Tablet\",\"Azithromycin 500mg Tablet\",\"Calcium + Vitamin D3 500mg/200IU Tablet\",\"Cefixime 100mg/5ml,Suspension ,30ml , bottle\",\"Cefixime Trihydrate 200mg Capsule\",\"Cefixime Trihydrate 400mg Capsule\",\"Cefuroxime 500mg Tablet\",\"Cephradine 500 mg Capsule\",\"Cetrizine Dihydrochloride 10 mg Tablet\",\"Ciprofloxacin 500 mg Tablet\",\"Desloratadine 2.5mg/5ml -50ml,Syrup\",\"Diazepam 5mg Tablet\",\"Diclofenac Sodium 50 mg Tablet\",\"Domperidone 10 mg Tablet\",\"Domperidone 5mg/5ml,Suspension\",\"Ferrous Sulphate 150 mg + Folic Acid 0.5mg Capsule\",\"Flucloxacillin 500 mg Capsule\",\"Flucloxacillin125mg/5ml,Suspension\",\"Fluconazole 150 mg Capsule\",\"Fluconazole 50 mg Capsule\",\"Fluoxetine 20 mg Capsule\",\"Furosemide 40 mg Tablet\",\"Gliclazide 80 mg Tablet\",\"Lactulose 100ml,Solution\",\"Levosalbutamol 2mg Tablet\",\"Losartan Pottasium 50mg Tablet\",\"Metformin 500mg Tablet\",\"Methyl Dopa 250 mg Tablet\",\"Metronidazole 200mg/5ml, 60ml Suspension\",\"Metronidazole 400 mg Tablet\",\"Misoprostol 200 mcg Tablet\",\"Multi Vitamin + Multi Minerals Tablet\",\"Multivitamin 100 ml,Syrup\",\"Nitroglycerin 400mcg/Spray\",\"Nifedipine 20mg Tablet\",\"Nystatin 100,000 IU/ml ,Suspension\",\"Olmesartan 20mg Tablet\",\"Omeprazole -20mg Capsule\",\"Ondansetron 8mg Tablet\",\"Ondasetron 4mg/5ml- 50ml,Syrup\",\"Oral Saline (ORS), Sachet\",\"Paracetamol 500 mg Tablet\",\"Paracetamol 60 ml,Syrup/suspension\",\"Phenobarbital 30mg Tablet\",\"Prednisolone 5mg Tablet\",\"Resperidone 2 mg Tablet\",\"Salbutamol Sulphate 2mg/5ml,100ml bottle,Syrup\",\"Sodium Valproate 200mg Tablet\",\"Tranexamic Acid 500mg Capsule\",\"Vitamin B Complex(Nicotinamide20mg+Pyridoxine Hydrochloride20mg)Tablet\",\"Vitamin C 250 mg(Ascorbic Acid ) Tablet\",\"Vitamin-A 50000 IU(Lifil) Capsule\",\"Zinc 10mg/5ml,Syrup\",\"Zinc 20 mg Tablet\",\"NEBULIZER SOLUTION & INHALER\",\"Salbutamol 100 micrograms/puff Inhaler\",\"Beclomethasone 100 micrograms/puff Inhaler\",\"Salbutamol respiratoy 5mg/ml Nebulizer Solution\",\"RECTAL AND VAGINAL MEDICATIONS\",\"Clotrimazole 200mg (Vaginal) Tablet\",\"Diclofenac 12.5mg Suppository\",\"Paracetamol 125mg Suppository\",\"Paracetamol 250mg Suppository\",\"Paracetamol 500mg Suppository\",\"Tramadol 100mg Suppository\",\"EXTERNAL MEDICATIONS\",\"Chlorhexidine Gluconate 7.1% (Hexicort) 10ml, Solution\",\"Solution Chlorhexidine Gluconate 0.5% (Hexisol) 250ml\",\"Clobetasol 0.05% -(20gm) Ointment\",\"Clotrimazole 1%-(10 gm) Cream\",\"Lidocaine 2% jelly\",\"Miconazole 2% Oral Gel-(15 gm) Gel\",\"Miconazole Nitrate 2% Topical cream\",\"Mupirocin 2% Topical\",\"Neomycin Sulphate 5mg+Bacitracin Zinc-(20gm) Ointment\",\"Neomycin Sulphate 5mg+Bacitracin Zinc-(10gm) Powder\",\"Permethrin 5%-(30gm) Cream\",\"Povidone Iodine 5% -(25gm) Ointment\",\"Povidone Iodine 10% -solution, 100ml bottle\",\"Silver sulfadiazine 1%-(25gm) Cream\",\"Zinc Oxide 40%-(25gm) Ointment\",\"Injectables\",\"Adrenaline 1mg Injection\",\"Atropine Sulphate 1mg/ml Injection\",\"Amoxicillin 1gm+Clavulanic Acid200mg Injection\",\"Bupivacaine hydrochloride 0.5% Injection\",\"Epinephrine (Adrenaline) 1 in 1000 (1 mg/ml) injection [1 ml amp]\",\"Ephedrine 25mg/5ml IV Injection\",\"Calcium gluconate 100mg base/ml injection in 10ml ampoule Injection\",\"Inj. Carbetocin 100mg/ml,IV\",\"Caffeine citrate IV\",\"Ceftazidime 500mg Inj. IV\",\"Ceftriaxone 250mg Injection\",\"Ceftriaxone 1g Injection\",\"Dexamethasone Sodium Phosphate 5mg Injection\",\"Diazepam 10mg/2ml Injection\",\"Enoxaparin Sodium 4000 Anti-Xa IU/0.4 ml Injection\",\"Inj. Fentanyl 100mcg/2ml, IV\",\"Furosemide 10mg/ml Injection\",\"Gentamycine 80mg Injection\",\"Human Anti -D 1500 IU Injection\",\"Human soluble insulin\",\"Hydrocortisone Acetate 100mg Injection\",\"Isoflurane(inhalalational anesthetic agent) 100ml bottle\",\"ketamine 50mg/ml Injection\",\"Labetalol Hydrochloride 5mg/ml Injection\",\"Lidocaine 1% Injection\",\"Lidocaine 2% Injection 50ml\",\"Methylergometrine maleate 0.2 mg/ml Injection [1 ml ampoule]\",\"Meropenum 500mg, Inj. IV\",\"Nalbuphine Hydrochloride 10mg/ml, IV Inj\",\"Neostigmine 0.5mg/ml Injectine\",\"Omeprazole 40mg Injection\",\"Ondansetron HCl 8mg/4ml Injection\",\"Oxytocin 10IU/ml,Injection\",\"Propofol 10/ml 20ml Injection\",\"Suxamethanium chloride\",\"Tiemonium Methyl sulfate 5mg/2ml, IV Injection\",\"Tramadol 100mg/2ml,Injection\",\"Tranexamic Acid, 500 mg/5 ml (100 mg/ml) Injection, 5 ml Amp, IV\",\"Vecuronium bromide 10mg powder for inj 10ml _NSI, IV\",\"Vitamin K 10mg/1ml, Injection\",\"Infusion\",\"Bupivacaine HCI 20mg+ Dextrose 320mg Infusion\",\"Dextrose 5% 500ml Infusion\",\"Dextrose 10% 500ml Infusion\",\"Dextrose 5% in Normal Saline 0.9%-1000ml Infusion\",\"Dextrose 5% in Normal Saline 0.9%-500ml Infusion\",\"Dextrose 5% 1000ml Infusion\",\"Hartmann solution 1000ml Infusion\",\"Hartmann solution 500ml Infusion\",\"Magnesium Sulphate Heptahydrate 4% Infusion\",\"Metronidazole 0.5% 100ml Infusion\",\"Pottasium Choloride0.1%+Sodium Acetate0.65% + sodiumChloride 0.5% 500ml Infusion\",\"Sodium Chloride 0.9% 1000ml Infusion , Bag\",\"Sodium Chloride 0.9% 500ml Infusion ,Bag\",\"Lab Consumables & Reagents\",\"Cedar Wood Oil , 25ml -solution, bottle\",\"ESR Fluid ,500ml -solution, bottle\",\"Filter paper, Whatman type I, round, 9cm , round\",\"Geimsa Stain, 100ml -solution, bottle\",\"Grams Stain, (Carbol Fucshin, crystal violet, Aceton Alcohol, Gram's Iodin),100ml, Bottle\",\"Leishman Stain, 100ml, Bottle\",\"RBC Fluid,500ml, bottle\",\"Reagent For Creatinine Test, kit\",\"Reagent For Glucose Test(Randox ),kit\",\"Reagent For HaemoglobinTest(Drabkin Solution), 500ml, bottle\",\"Reagent For Serum Billirubin Test, kit\",\"Reagent For Urea Test, kit\",\"Reagent Diluent (Diff 20Ltr Blotte With Lyes Diff Cleaner 1 Lit x 2Bottle), kit\",\"Blood Grouping Kit\",\"RDT For Blood Glucose -Strip\",\"RDT For Cholera-(Kit)\",\"RDT For Dengue-Device\",\"RDT For HBsAg-Device\",\"RDT For SD HCV--Device\",\"RDT For HIV-Strip/Device + Syphilis Combo\",\"RDT For Heamoglobin /HemoCue-Strip/Microcuvetts\",\"RDT For Malaria-Cassettes\",\"RDT For Pregnancy-Strip\",\"RDT For Syphilis-Strip\",\"RDT For Typhoid-Cassettes\",\"RDT For Urine (Uric 10CF Ragent Strips For Urinalysis)\",\"Blood Lancet, 100pcs/packet, pcs\",\"Clot Activator Tube,pcs\",\"EDTA Tube,pcs Purple Color\",\"Vacutainer Tube (Glucose),pcs\",\"Glass Centrifuge Tube,pcs\",\"Glass Test Tube S- 16x100,pcs\",\"Micro Test Tube 1.5ml,pcs\",\"Microscope Cover Slip,pcs\",\"Microscope Glass Slide, 72/pcs/box\",\"Printing Paper Roll(Chem-7),roll\",\"Pipette Tip 100-1000 ul (Blue)\",\"Pipette Tip 10-100 ul (Yellow), automatic\",\"Pipette Tip 10-100 ul , adjustable\",\"Tips(Blue),500pcs/packet,pcs\",\"Tips(Yellow)1000pcs/packet,pcs\",\"Sterile cotton swab / covid, roll\",\"Sterile Swab On Stick,pcs\",\"Swab on A sterile Stick / covid,pcs\",\"Urine Collection Container/Urine Sample Pot,pcs\",\"Beaker 250ml,pcs\",\"Beaker 500ml,pcs\",\"Conical Flask 250ml,pcs\",\"Conical Flask 500ml,pcs\",\"ESR Pippete(Tube) 300mm,pcs\",\"ESR Stand,pcs\",\"Measuring Cylinder 100ml,pcs\",\"Measuring Cylinder 500ml,pcs\",\"Tip Rack (Blue),pcs\",\"Medical Supplies & PPE\",\"Allergy Band,pcs\",\"Antibacterial Filter For Oxygen Concentrator,pcs\",\"Auto clave Steam Indicator Tape,pcs\",\"Band Aid/One Time Bandage,pcs\",\"Beard Net\",\"Butterfly Needle 25g\",\"Clinical Waste Bag,pcs\",\"Cord clamp,pcs\",\"Cotton ,roll\",\"Coverall Gown,pcs\",\"Delivery Pad\",\"Drain Tube(all silicone)\",\"Disposable 1ml Syringe (Soloshot)\",\"Disposable Drow Sheet(Inco Sheet)\",\"Disposable Medical Gown (Large)\",\"Disposable Needle 27G\",\"Disposable Syringe 1cc\",\"Disposable Syringe 2cc\",\"Disposable Syringe 3cc\",\"Disposable Syringe 5cc\",\"Disposable Syringe 10cc\",\"Disposable Syringe 20cc\",\"Disposable Syringe 50cc\",\"Disposable Syringe 60cc(Feeding Syringe)\",\"ECG Gel/Ultrasound Gel, ml\",\"ECG Heart Monitor Electrode\",\"Examination Gloves, Size-Large,pcs\",\"Examination Gloves, Size-Medium,pcs\",\"Examination Gloves, Size-Small,pcs\",\"Face Shield,pcs\",\"Feeding Tube-FG-14\",\"Folyes Cathater-10\",\"Folyes Cathater-14\",\"Folyes Cathater-16\",\"Gynecological Gloves 7.5\",\"Goggles,pcs\",\"Hand sanitizer-200ml/250ml, bottle\",\"Hand sanitizer-40ml,bottle\",\"Infusion Set\",\"Insulin Syringe 100U\",\"IV Cannula-18G\",\"IV Cannula-20G\",\"IV Cannula-22G\",\"IV Cannula-24G\",\"Makintosh\",\"Medicine Carry Bag-Tissue type\",\"Micro Burette Set\",\"MUAC Tape (Adult)\",\"MUAC Tape (Child)\",\"MVA Syring ( Mannual vaccum Absorption)\",\"Nebulizer Mask (Adult)\",\"Nebulizer Mask (Child)\",\"Non Sterile Gauze,pcs\",\"Non Woven Gown,Size-Large,pcs\",\"Non Woven Gown,Size-Medium\",\"Non Woven Gown,Size-Small\",\"Oxygen Mask-Adult\",\"Oxygen Mask-Peadiatric\",\"Oxygen Nasal Cannula-Adult\",\"Oxygen Nasal Cannula-Child\",\"OT gown reuseable\",\"Parafine Gauze\",\"Patient Identity Band (Adult)Blue\",\"Patient Identity Band(Child)Blue\",\"Patient Identity Band (Adult)Red\",\"Patient Identity Band(Child)Red\",\"Petrolium Jelly\",\"Plain Catheter(Urethral)\",\"Plastic Draw Sheet\",\"Plastic Zipper Medicine Bag\",\"Protective Cap/Head Cover\",\"Ribon\",\"Roll Bandage2''\",\"Roll Bandage4''\",\"Safety Box/Sharps Box\",\"Shoe Cover, pcs\",\"Spinal Needle 25G\",\"Solution Chlorhexidine Gluconate + Cetrimide(Savlon) 500ml\",\"Suction Tube 14 size for OT\",\"Chlorhexidine Gluconate 5% Solution\",\"Solution Chloroxylenol 4.8%(Dettol Liquid)\",\"Solution Glutaraldehyde 2.4% w/v (Cidex) 5Ltr\",\"Solution Povidone Iodine 10%-100ml\",\"Sterile Gauze\",\"Sterile Surgical Gloves-6.5''\",\"Sterile Surgical Gloves-7''\",\"Sterile Surgical Gloves-7.5''\",\"Sterile Surgical Gloves-8''\",\"Stop cock 3way\",\"Surgical Bp Blade-10\",\"Surgical Bp Blade-11\",\"Surgical Bp Blade-20\",\"Surgical Bp Blade-22\",\"Surgical Face Mask\",\"Surgical MOP\",\"Surgical Tape \\\"1\\\"(Micropore)\",\"Surgical Tape \\\"1\\\"(Transpore)\",\"Surgical Tape \\\"2\\\"(Micropore)\",\"Suture Absorbable (PGA)30 MM\",\"Suture Absorbable 2-0 75 MM\",\"Mersilk 1 Cutting body\",\"Catgut 1-0 R/B\",\"Suture Catgut/Mersutures 1-0 R-B\",\"Suture Catgut/Mersutures 3-0 R/B\",\"Suture Ethilone 2-0 C/B\",\"Suture Prolene 1 Reverse C/B\",\"Suture Prolene 2-0 C/B\",\"Suture Prolene 2-0 R-B\",\"Suture Prolene 3-0 C-B\",\"Suture Prolene 4-0 C-B\",\"Suture Proline 5-0 C-B\",\"Transfusion Set\",\"Than Gauze\",\"Vicryl 1-R/B 70cm,3/8 circle\",\"Vicryl 1 Round/Body, half circle\",\"Suture Vicryl 2-0 C-B\",\"Suture Vicryl 3-0 C-B\",\"Tongue Depressor(Wooden),pcs\",\"Tourniquet,pcs\",\"Tourniquet ( With corck ),pcs\",\"Triangular Bandage(Large),pcs\",\"Triangular Bandage(Small),pcs\",\"Universal Drape, pcs\",\"Urine Drainge Bag,pcs\",\"Utility Gloves M (Heavy Duty Gloves),pcs\",\"Water For Medicine, 500ml/bottle\",\"Wound Closure Strips,pcs\",\"Wrist Splint(Small),pcs\",\"Wrist Splint(Medium),pcs\",\"Wrist Splint(Large),pcs\",\"Medical Instrument & Equipment\",\"Allis Tissue Forcep 15cm\",\"Ambu Bag (Adult)\",\"Ambu Bag (Child)\",\"Ambu Bag (Infant)\",\"Basin Emesis 700ml\",\"Auvard Vaganal speculum, 8x3.8 cm\",\"Bandage Cutting Scissor\",\"Blood Glucose Meter\",\"Blood pressure Machine Digital/Aneroid sphygmomanemeter\",\"Blood Pressure Machine With Stethoscope-Adult Cuff\",\"Blood Pressure Machine With Stethoscope-Child Cuff\",\"Bp Handle Size -3\",\"Bp Handle Size -4\",\"Cats paw retractor\",\"Clipboard For Patient (Notes)\",\"Crile-Rankin Haem Forcep (Curve 16cm)\",\"Crile-Rankin Haem Forcep (Stright 16cm)\",\"Dennison Dilator\",\"Dilation And Curettage Set\",\"Doyen Retrator 27cm\",\"Deaver Retrator\",\"Diathermy Quiver for single use -PP grade\",\"Diathermy Cord\",\"Dressing Set\",\"Episiotomy Scissor\",\"Fetal Doppler System\",\"Fetoscope\",\"Galley Pot\",\"Graves vaginal Speculum, 9.5x3.5 cm\",\"Heamoglobin Meter\",\"Inhaler Dispenser (Adult)\",\"Inhaler Dispenser (Child)\",\"Instrument Box\",\"Instrument Tray/Dressing Tray\",\"Iris Scissor Short 90mm Long\",\"Kidney Tray\",\"Laryngoscope Set (all Size)\",\"Lifter Forcep With Barel (Jar)\",\"Magil Forceps\",\"Martin Uterine sound\",\"Manual Thermometer\",\"Mayor Scissor 15-Inch\",\"Mayor Scissor (Stright) Metzembaum Scissor 14.50cm\",\"Medical Gynocological Scissor (Curve)\",\"Medical Torch\",\"Mosquito Forceps 5'' straight (1*2)\",\"Nebulizer Machine\",\"Needle Holder (Curve) Medium\",\"Needle Holder (Large)\",\"Needle Holder (Stright 14 cm) Small\",\"Needle Holder (Stright 16 cm) Medium\",\"Obstetric Set\",\"Op-Scissor Sh/bl Str 16.50cm\",\"Op-Scissor Sh/bl Str 13cm\",\"Otoscope\",\"Oxygen Concentrator\",\"Oxygen Cylinder\",\"Oxygen Regulation Flow Meter\",\"Plain Forceps\",\"Pulse Oximeter Finger Type (Adult)\",\"Pulse Oximeter Finger Type (Neonetal)\",\"Reflex hammer\",\"Roch-Ochsner Forceps\",\"Silicon Tube 8mm\",\"Sponge holding forcep, 19cm\",\"Sponge holder forcep (S)\",\"Stainless Steel Bowl\",\"Stethoscope(Doublecup)\",\"Stethoscope(singlecup)\",\"Stich Cutting Scissor (Spencer)\",\"Stop Watch\",\"Suction Pump (Metel)\",\"Tablet Counter\",\"Tablet Cutter\",\"Temperature & Humidity Recorder (Hygrometer)\",\"Thermometer- Non-Contact Thermometer\",\"Tooth Forcep\",\"Urine Pot Male with lid 1 L\",\"Weighing Scale-Baby/Electronic Baby Scale\",\"Weighing Scale-Bathroom Scale/Body Weighing Machine\",\"Weighing Scale-Child (Hanging)\",\"Additional Item\",\"Atorvastatin 20mg, Tablet\",\"Ciprofloxacilin 0.3% Eye/Ear Drop\",\"Pottasium Choloride0.1%+Sodium Acetate0.393% + sodiumChloride 0.5% 1000ml Infusion\",\"Tramadol 50mg Capsule\",\"Solution Chlorhexidine Gluconate + Cetrimide(Savlon) 1000ml\",\"Sanitary Napkin\",\"Sterilization Sheet\",\"CPR Manikin (Half Body)\",\"IUD Training Simulator\",\"Manual Vaccum Aspiration\",\"Medical Tunic Fork,512 Caps\",\"Stretcher-Foldable\",\"Temperature Recorder(Log Tag)\",\"Uterine Dialator\",\"Vaccine Carrier/Cool Box\",\"Tablet Levonorgestrel 0.03mg, tablet, 1 strip for 1 cycle Cycle (POP)\",\"Tablet Ethinylestradiol, 0.03mg, plus levonorgestrel, 0.15mg, combined tablet(COC)\",\"Injection Medroxyprogesterone Acetate 150mg/ml, Depot Injection\",\"Levonorgestrel 2x75 mg Subdermal Implants\",\"Thermometer For Fridge\",\"Micropipette 1ml\",\"Micropipette Tips 10ul, White 1000pcs Packet\",\"Reagent-Wash Solution for Biochemistry Analyzer\",\"Serum- HDL Cholesterol\",\"Reagent-Serum Triglyceride\",\"Reagent -Serum Cholesterol\",\"Clean Delivery Kit\",\"Tablet Atazanavir (ATV) + ritonavir (r), tablets 300+100 mg\",\"Tablet Lamivudine 150mg + Zidovudine 300mg\",\"Tablet Levonorgestrel 1.5mg, tablet (treatment: single dose)Tablet\",\"Tablet Lopinavir (LPV) + Ritonavir (r), tablets200+50 mg\",\"Alcohol Pad\",\"Adult Diaper\",\"Distilled Water 5Liter\",\"Disposable Syringe With Fixed Neddle 1cc\",\"Hi Flow Oxygen Mask (XL)\",\"IPA Solution, 3Liter\",\"Panty\",\"Suction Catheter FH 10\",\"Medical Head Light\",\"Kit 6B\",\"ECG Report Printing Thermal Paper 4.3 inch width(UOM is Roll)\",\"Ice Pack For Vaccine Career 0.5 Liter\",\"Suture Marsilk 3-0 C-B\",\"Micropipette Holder\",\"Frist Aid Box\",\"Gynocological Tables\",\"Apron, Medical, Plastic , Disposable\",\"Drow Sheet , Plastic ,100x100cm (Draw sheet-plastic)\",\"Finger Stick Sample Collection Kit, 100 tests\",\"Swab,gauze, non sterile, 10x10 cm, Pack of 100\",\"Urine Bag with Outlet Valve for Adult\",\"Draw Sheet Plastic 100x100cm\",\"Tape, adhesive , zinc oxide plaster ,2.5cmx5m\",\"Giving set, scalp vein infusion,25g\",\"Forceps,Dressing,Straight, Spring-type 1x2 teeth 14.5cm\",\"Forceps, Artery Mosquito 12.5cm Curved\",\"Plastic Measuring Glass 250ml\",\"Ream A4 Paper\",\"Dehumidifier 30 liter\",\"Wooden Long Bench - Mehogoni Wood\",\"Adjustable OT Table\",\"Injection Hydralazine Hydrochloride 20mg\",\"Injection Magnesium sulphate 500mg/ml injection in 10ml ampoule\",\"Male Condom\",\"Injection Calcium gluconate 100mg base/ml injection in 10ml ampoule\",\"Electric Insect Pest Killer Light\",\"Wall Mounted Thermometer\",\"Utility Gloves L (Heavy Duty Gloves),pcs\",\"Utility Gloves XL (Heavy Duty Gloves),pcs\",\"Torniquet\",\"Rubber/Rexene Sheet\",\"Serum Uric Acid 30ml\",\"Serum Alkaline Phosphate 10ml\",\"SGOT 10ml\",\"SGPT 10ml\",\"Electrolyte Reagent Pack\",\"CRP Test Card\",\"Flowcell Cleaner Solution/Bottle\",\"HbA1c-Test Card\",\"OBT Test Card\",\"TSH Test Card\",\"T3 Test Card\",\"T4 Test Card\",\"Hygrometer\",\"Sterialising Drum, Stainless Steel\",\"Tissue /Toothed Forcep 14cm\",\"Sphygmomanometer, Cuff (Adult)\",\"Mama Kit\",\"Freeze Tag\",\"Medical Apron, Plastic , Disposable\",\"Medical Apron-Disposable Plastic Apron\",\"Pallet, Plastic, Single\",\"IUD\",\"Hepatitis B Vaccine (rDNA) BP\",\"Paddle Bin-20L Red Color With Save the Children Logo\",\"Paddle Bin-20L Yellow Color With Save the Children Logo\",\"Surgical Instrument Basket for keeping surgical instruments\",\"Pipette, Sterile, Adjustable,10-100 uL(1 pipette)\",\"Nebuliser Year Pack\",\"Trolley, Cargo\",\"Analog Room Thermometer\",\"First Aid Box\",\"Scissor, bandage, blunt,straight, 14.5 cm\",\"Patient Identity Band - Adult (white)\",\"Giving set, scalp vein infusion,21g\",\"Bed Pan\",\"Vacutainer Needle, 1.5 inch, 21G, Pcs\",\"Scissor, Delicate, Deaver, Sharp, Curved, 14cm\",\"Artery Forcep (Small)\",\"Rough Scissor (Small)\",\"Fine Scissior (Small)\",\"Apron, Plastic, reusable\",\"Chlorphenramine Maleate Syrup (100ml)\",\"Nebulizer Machine (Omron)\",\"Patient Monitor\",\"Hypclean CC for Elite-3, 75ml/bottle\",\"Test Tube 3''-glass\",\"Cleaning Solution for Biolyte 2000, 100ml/bottle\",\"Conditioning Na(sodium) Solution for Biolyte 2000,100ml/bottle\",\"Micropipette Tips 100-1000ul, (Blue Color)\",\"Lab-Rotator\",\"Roller Mixers\",\"Sofosbuvir 400mg/ Daclatasvir 60mg, tablet\",\"Leishman Stain, 500ml, Bottle\",\"Dengue Duo Test\",\"Lubricant Clinical Gel (equivalent to KY Jellty Tube)\",\"Lyse, Hemacell Rinse, 500ml_NSI, kit for Ebra-3\",\"Cleaner- CELL DYN, kit for Erba-3\",\"Plastic test tube Rack\",\"RDT For Dengue-Device Ig-G & IgM (Whole Blood)\",\"Test Tube 4''-glass\",\"Vacutainer Needle, 23G, Pcs\",\"Capillary Tube- NS1\",\"Water Bottle Humidifier with Tube with Cup for Oxygen Concentrator\",\"Blood Bag Single CPDA-1, 450ml ,s.u, w/16G needle\",\"Manual For Water Bath DSB-500D & DSB -1000\",\"Nebulizer Mask (Neonetal)\",\"Life warp, non pneumatic ant-shock garment, for postpartum hemorrhage, size s, purple\",\"poly(0-2 hydroxyethyl) Starch 60mg+Sodium Chloride\",\"Sodium Chloride 0.9% 100ml Infusion , Bag\",\"Reagent Lugol's iodine solution 100ml (1 bottle)\",\"Oxygen nasal Cannula Neonatal\",\"Cryo Vial 1.8 ml\"];",
  "const CAMP_UPAZILAS = {\"Ukhiya\": [\"Camp 10\", \"Camp 11\", \"Camp 12\", \"Camp 13\", \"Camp 14\", \"Camp 15\", \"Camp 16\", \"Camp 17\", \"Camp 18\", \"Camp 19\", \"Camp 1E\", \"Camp 1W\", \"Camp 20\", \"Camp 20 Extension\", \"Camp 2E\", \"Camp 2W\", \"Camp 3\", \"Camp 4\", \"Camp 4 Extension\", \"Camp 5\", \"Camp 6\", \"Camp 7\", \"Camp 8E\", \"Camp 8W\", \"Camp 9\", \"Kutupalong RC\"], \"Teknaf\": [\"Camp 21\", \"Camp 22\", \"Camp 24\", \"Camp 25\", \"Camp 26\", \"Camp 27\", \"Nayapara RC\"]};",
  "const campLocations = [[\"Camp 10\",[[\"C10_A\",[\"C10_A01\",\"C10_A02\",\"C10_A03\",\"C10_A04\",\"C10_A05\",\"C10_A06\"]],[\"C10_B\",[\"C10_B01\",\"C10_B02\",\"C10_B03\",\"C10_B04\",\"C10_B05\",\"C10_B06\"]],[\"C10_C\",[\"C10_C01\",\"C10_C02\",\"C10_C03\",\"C10_C04\",\"C10_C05\"]],[\"C10_D\",[\"C10_D01\",\"C10_D02\",\"C10_D03\",\"C10_D04\"]],[\"C10_E\",[\"C10_E01\",\"C10_E02\",\"C10_E03\",\"C10_E04\",\"C10_E05\",\"C10_E06\"]],[\"C10_F\",[\"C10_F01\",\"C10_F02\",\"C10_F03\",\"C10_F04\"]]]],[\"Camp 11\",[[\"C11_A\",[\"C11_A01\",\"C11_A02\",\"C11_A03\",\"C11_A04\",\"C11_A05\"]],[\"C11_B\",[\"C11_B01\",\"C11_B02\",\"C11_B03\",\"C11_B04\"]],[\"C11_C\",[\"C11_C01\",\"C11_C02\",\"C11_C03\",\"C11_C04\",\"C11_C05\",\"C11_C06\"]],[\"C11_D\",[\"C11_D01\",\"C11_D02\",\"C11_D03\",\"C11_D04\",\"C11_D05\",\"C11_D06\"]],[\"C11_E\",[\"C11_E01\",\"C11_E02\",\"C11_E03\",\"C11_E04\",\"C11_E05\"]],[\"C11_F\",[\"C11_F01\",\"C11_F02\",\"C11_F03\",\"C11_F04\",\"C11_F05\",\"C11_F06\"]]]],[\"Camp 12\",[[\"C12_A\",[\"C12_A01\",\"C12_A02\",\"C12_A03\",\"C12_A04\",\"C12_A05\",\"C12_A06\",\"C12_A07\"]],[\"C12_B\",[\"C12_B01\",\"C12_B02\",\"C12_B03\",\"C12_B04\",\"C12_B05\",\"C12_B06\",\"C12_B07\"]],[\"C12_C\",[\"C12_C01\",\"C12_C02\",\"C12_C03\",\"C12_C04\",\"C12_C05\",\"C12_C06\"]],[\"C12_D\",[\"C12_D01\",\"C12_D02\",\"C12_D03\",\"C12_D04\",\"C12_D05\"]]]],[\"Camp 13\",[[\"C13_A\",[\"C13_A01\",\"C13_A02\",\"C13_A03\",\"C13_A04\",\"C13_A05\",\"C13_A06\"]],[\"C13_B\",[\"C13_B01\",\"C13_B02\",\"C13_B03\",\"C13_B04\",\"C13_B05\",\"C13_B06\"]],[\"C13_C\",[\"C13_C01\",\"C13_C02\",\"C13_C03\",\"C13_C04\",\"C13_C05\"]],[\"C13_D\",[\"C13_D01\",\"C13_D02\",\"C13_D03\",\"C13_D04\",\"C13_D05\"]],[\"C13_E\",[\"C13_E01\",\"C13_E02\",\"C13_E03\",\"C13_E04\",\"C13_E05\"]],[\"C13_F\",[\"C13_F01\",\"C13_F02\",\"C13_F03\",\"C13_F04\",\"C13_F05\"]],[\"C13_G\",[\"C13_G01\",\"C13_G02\",\"C13_G03\",\"C13_G04\",\"C13_G05\"]]]],[\"Camp 14\",[[\"C14_A\",[\"C14_A01\",\"C14_A02\",\"C14_A03\",\"C14_A04\",\"C14_A05\",\"C14_A06\"]],[\"C14_B\",[\"C14_B01\",\"C14_B02\",\"C14_B03\",\"C14_B04\",\"C14_B05\",\"C14_B06\"]],[\"C14_C\",[\"C14_C01\",\"C14_C02\",\"C14_C03\",\"C14_C04\",\"C14_C05\",\"C14_C06\"]],[\"C14_D\",[\"C14_D01\",\"C14_D02\",\"C14_D03\",\"C14_D04\",\"C14_D05\",\"C14_D06\"]],[\"C14_E\",[\"C14_E01\",\"C14_E02\",\"C14_E03\",\"C14_E04\",\"C14_E05\",\"C14_E06\"]]]],[\"Camp 15\",[[\"C15_A\",[\"C15_A01\",\"C15_A02\",\"C15_A03\",\"C15_A04\",\"C15_A05\",\"C15_A06\"]],[\"C15_B\",[\"C15_B01\",\"C15_B02\",\"C15_B03\",\"C15_B04\",\"C15_B05\",\"C15_B06\",\"C15_B07\"]],[\"C15_C\",[\"C15_C01\",\"C15_C02\",\"C15_C03\",\"C15_C04\",\"C15_C05\",\"C15_C06\"]],[\"C15_D\",[\"C15_D01\",\"C15_D02\",\"C15_D03\",\"C15_D04\",\"C15_D05\",\"C15_D06\",\"C15_D07\"]],[\"C15_E\",[\"C15_E01\",\"C15_E02\",\"C15_E03\",\"C15_E04\",\"C15_E05\",\"C15_E06\"]],[\"C15_F\",[\"C15_F01\",\"C15_F02\",\"C15_F03\",\"C15_F04\",\"C15_F05\",\"C15_F06\",\"C15_F07\",\"C15_F08\"]],[\"C15_G\",[\"C15_G01\",\"C15_G02\",\"C15_G03\",\"C15_G04\",\"C15_G05\",\"C15_G06\",\"C15_G07\",\"C15_G08\"]],[\"C15_H\",[\"C15_H01\",\"C15_H02\",\"C15_H03\",\"C15_H04\",\"C15_H05\",\"C15_H06\",\"C15_H07\",\"C15_H08\",\"C15_H09\"]]]],[\"Camp 16\",[[\"C16_A\",[\"C16_A01\",\"C16_A02\",\"C16_A03\",\"C16_A04\",\"C16_A05\",\"C16_A06\",\"C16_A07\",\"C16_A08\"]],[\"C16_B\",[\"C16_B01\",\"C16_B02\",\"C16_B03\",\"C16_B04\",\"C16_B05\",\"C16_B06\"]],[\"C16_C\",[\"C16_C01\",\"C16_C02\",\"C16_C03\",\"C16_C04\",\"C16_C05\",\"C16_C06\"]],[\"C16_D\",[\"C16_D01\",\"C16_D02\",\"C16_D03\",\"C16_D04\",\"C16_D05\",\"C16_D06\",\"C16_D07\",\"C16_D08\"]]]],[\"Camp 17\",[[\"C17_A\",[\"C17_A01\",\"C17_A02\",\"C17_A03\",\"C17_A04\",\"C17_A05\",\"C17_A06\",\"C17_A07\"]],[\"C17_B\",[\"C17_B01\",\"C17_B03\",\"C17_B04\",\"C17_B05\",\"C17_B06\",\"C17_B07\"]],[\"C17_C\",[\"C17_C01\",\"C17_C02\",\"C17_C03\",\"C17_C04\",\"C17_C05\",\"C17_C06\",\"C17_C07\"]]]],[\"Camp 18\",[[\"C18_A\",[\"C18_A01\",\"C18_A02\",\"C18_A03\",\"C18_A04\",\"C18_A05\",\"C18_A06\"]],[\"C18_B\",[\"C18_B01\",\"C18_B02\",\"C18_B03\",\"C18_B04\",\"C18_B05\",\"C18_B06\"]],[\"C18_C\",[\"C18_C01\",\"C18_C02\",\"C18_C03\",\"C18_C04\",\"C18_C05\",\"C18_C06\"]],[\"C18_D\",[\"C18_D01\",\"C18_D02\",\"C18_D03\",\"C18_D04\",\"C18_D05\",\"C18_D06\"]],[\"C18_E\",[\"C18_E01\",\"C18_E02\",\"C18_E03\",\"C18_E04\",\"C18_E05\",\"C18_E06\"]]]],[\"Camp 19\",[[\"C19_A\",[\"C19_A01\",\"C19_A02\",\"C19_A03\",\"C19_A04\",\"C19_A05\"]],[\"C19_B\",[\"C19_B01\",\"C19_B02\",\"C19_B03\",\"C19_B04\",\"C19_B05\"]],[\"C19_C\",[\"C19_C01\",\"C19_C02\",\"C19_C03\",\"C19_C04\",\"C19_C05\"]],[\"C19_D\",[\"C19_D01\",\"C19_D02\",\"C19_D03\",\"C19_D04\",\"C19_D05\"]]]],[\"Camp 1E\",[[\"C01E_A\",[\"C01E_A01\",\"C01E_A02\",\"C01E_A03\",\"C01E_A04\",\"C01E_A05\",\"C01E_A06\",\"C01E_A07\"]],[\"C01E_B\",[\"C01E_B01\",\"C01E_B02\",\"C01E_B03\",\"C01E_B04\",\"C01E_B05\",\"C01E_B06\",\"C01E_B07\",\"C01E_B08\"]],[\"C01E_C\",[\"C01E_C01\",\"C01E_C02\",\"C01E_C03\",\"C01E_C04\",\"C01E_C05\",\"C01E_C06\"]],[\"C01E_D\",[\"C01E_D01\",\"C01E_D02\",\"C01E_D03\",\"C01E_D04\",\"C01E_D05\",\"C01E_D06\"]],[\"C01E_E\",[\"C01E_E01\",\"C01E_E02\",\"C01E_E03\",\"C01E_E04\",\"C01E_E05\",\"C01E_E06\",\"C01E_E07\"]],[\"C01E_F\",[\"C01E_F01\",\"C01E_F02\",\"C01E_F03\",\"C01E_F04\",\"C01E_F05\",\"C01E_F06\",\"C01E_F07\"]],[\"C01E_G\",[\"C01E_G01\",\"C01E_G02\",\"C01E_G03\",\"C01E_G04\",\"C01E_G05\"]]]],[\"Camp 1W\",[[\"C01W_A\",[\"C01W_A01\",\"C01W_A02\",\"C01W_A03\",\"C01W_A04\",\"C01W_A05\",\"C01W_A06\",\"C01W_A07\",\"C01W_A08\"]],[\"C01W_B\",[\"C01W_B01\",\"C01W_B02\",\"C01W_B03\",\"C01W_B04\",\"C01W_B05\",\"C01W_B06\",\"C01W_B07\",\"C01W_B08\"]],[\"C01W_C\",[\"C01W_C01\",\"C01W_C02\",\"C01W_C03\",\"C01W_C04\",\"C01W_C05\",\"C01W_C06\",\"C01W_C07\"]],[\"C01W_D\",[\"C01W_D01\",\"C01W_D02\",\"C01W_D03\",\"C01W_D04\",\"C01W_D05\"]],[\"C01W_E\",[\"C01W_E01\",\"C01W_E02\",\"C01W_E03\",\"C01W_E04\",\"C01W_E05\"]],[\"C01W_F\",[\"C01W_F01\",\"C01W_F02\",\"C01W_F03\",\"C01W_F04\",\"C01W_F05\",\"C01W_F06\",\"C01W_F07\"]],[\"C01W_G\",[\"C01W_G01\",\"C01W_G02\",\"C01W_G03\",\"C01W_G04\",\"C01W_G05\",\"C01W_G06\",\"C01W_G07\"]]]],[\"Camp 20\",[[\"C20_A\",[\"C20_A01\",\"C20_A02\",\"C20_A03\",\"C20_A04\",\"C20_A05\"]],[\"C20_B\",[\"C20_B01\",\"C20_B02\",\"C20_B03\",\"C20_B04\",\"C20_B05\"]]]],[\"Camp 20 Extension\",[[\"C20X_A\",[\"C20X-A01\",\"C20X-A02\",\"C20X-A03\"]],[\"C20X_B\",[\"C20X-B01\",\"C20X-B02\"]],[\"C20X_C\",[\"C20X-C01\",\"C20X-C02\"]],[\"C20X_D\",[]]]],[\"Camp 21\",[[\"C21_A\",[\"C21_A01\",\"C21_A02\",\"C21_A03\",\"C21_A04\",\"C21_A05\",\"C21_A06\",\"C21_A07\"]],[\"C21_B\",[\"C21_B01\",\"C21_B02\",\"C21_B03\",\"C21_B04\",\"C21_B05\",\"C21_B06\",\"C21_B07\"]],[\"C21_C\",[\"C21_C01\",\"C21_C02\",\"C21_C03\",\"C21_C04\"]],[\"C21_D\",[\"C21_D01\",\"C21_D02\"]],[\"C21_E\",[\"C21_E01\",\"C21_E02\"]]]],[\"Camp 22\",[[\"C22_A\",[\"C22_A01\",\"C22_A02\",\"C22_A03\",\"C22_A04\",\"C22_A05\"]],[\"C22_B\",[\"C22_B01\",\"C22_B02\",\"C22_B03\",\"C22_B04\",\"C22_B05\",\"C22_B06\",\"C22_B07\"]],[\"C22_C\",[\"C22_C01\",\"C22_C02\",\"C22_C03\",\"C22_C04\",\"C22_C05\"]],[\"C22_D\",[\"C22_D01\",\"C22_D02\",\"C22_D03\",\"C22_D04\"]]]],[\"Camp 24\",[[\"C24_A\",[\"C24_A01\",\"C24_A02\",\"C24_A03\",\"C24_A04\",\"C24_A05\"]],[\"C24_B\",[\"C24_B01\",\"C24_B02\",\"C24_B03\",\"C24_B04\"]],[\"C24_C\",[\"C24_C01\",\"C24_C02\",\"C24_C03\",\"C24_C04\"]],[\"C24_D\",[\"C24_D01\",\"C24_D02\",\"C24_D03\",\"C24_D04\"]],[\"C24_E\",[\"C24_E01\",\"C24_E02\",\"C24_E03\",\"C24_E04\",\"C24_E05\",\"C24_E06\"]],[\"C24_F\",[\"C24_F01\",\"C24_F02\",\"C24_F03\",\"C24_F04\",\"C24_F05\",\"C24_F06\"]],[\"C24_G\",[\"C24_G01\",\"C24_G02\",\"C24_G03\",\"C24_G04\",\"C24_G05\"]]]],[\"Camp 25\",[[\"C25_A\",[\"C25_A01\",\"C25_A02\",\"C25_A03\",\"C25_A04\",\"C25_A05\",\"C25_A06\"]],[\"C25_B\",[\"C25_B01\",\"C25_B02\",\"C25_B03\",\"C25_B04\",\"C25_B05\",\"C25_B06\",\"C25_B07\"]]]],[\"Camp 26\",[[\"C26_A\",[\"C26_A01\",\"C26_A02\",\"C26_A03\"]],[\"C26_B\",[\"C26_B01\",\"C26_B02\",\"C26_B03\"]],[\"C26_C\",[\"C26_C01\"]],[\"C26_D\",[\"C26_D01\",\"C26_D02\",\"C26_D03\",\"C26_D04\",\"C26_D05\",\"C26_D06\",\"C26_D07\"]],[\"C26_E\",[\"C26_E01\",\"C26_E02\",\"C26_E03\",\"C26_E04\",\"C26_E05\",\"C26_E06\",\"C26_E07\"]],[\"C26_F\",[\"C26_F01\",\"C26_F02\",\"C26_F03\",\"C26_F04\",\"C26_F05\",\"C26_F06\",\"C26_F07\"]],[\"C26_G\",[\"C26_G01\",\"C26_G02\",\"C26_G03\",\"C26_G04\",\"C26_G05\",\"C26_G06\",\"C26_G07\"]],[\"C26_H\",[\"C26_H01\",\"C26_H02\",\"C26_H03\",\"C26_H04\",\"C26_H05\",\"C26_H06\",\"C26_H07\"]],[\"C26_I\",[\"C26_I01\",\"C26_I02\",\"C26_I03\",\"C26_I04\",\"C26_I05\",\"C26_I06\",\"C26_I07\",\"C26_I08\"]]]],[\"Camp 27\",[[\"C27_A\",[\"C27_A01\",\"C27_A02\",\"C27_A03\",\"C27_A04\",\"C27_A05\"]],[\"C27_B\",[\"C27_B01\",\"C27_B02\",\"C27_B03\",\"C27_B04\",\"C27_B05\",\"C27_B06\",\"C27_B07\",\"C27_B08\"]],[\"C27_C\",[\"C27_C01\",\"C27_C02\",\"C27_C03\",\"C27_C04\"]]]],[\"Camp 2E\",[[\"C02E_A\",[\"C02E_A01\",\"C02E_A02\",\"C02E_A03\",\"C02E_A04\",\"C02E_A05\",\"C02E_A06\",\"C02E_A07\"]],[\"C02E_B\",[\"C02E_B01\",\"C02E_B02\",\"C02E_B03\",\"C02E_B04\",\"C02E_B05\"]],[\"C02E_C\",[\"C02E_C01\",\"C02E_C02\",\"C02E_C03\",\"C02E_C04\",\"C02E_C05\",\"C02E_C06\",\"C02E_C07\",\"C02E_C08\"]],[\"C02E_D\",[\"C02E_D01\",\"C02E_D02\",\"C02E_D03\",\"C02E_D04\",\"C02E_D05\",\"C02E_D06\",\"C02E_D07\"]],[\"C02E_E\",[\"C02E_E01\",\"C02E_E02\",\"C02E_E03\",\"C02E_E04\",\"C02E_E05\",\"C02E_E06\",\"C02E_E07\",\"C02E_E08\"]]]],[\"Camp 2W\",[[\"C02W_A\",[\"C02W_A01\",\"C02W_A02\",\"C02W_A03\",\"C02W_A04\",\"C02W_A05\",\"C02W_A06\",\"C02W_A07\"]],[\"C02W_B\",[\"C02W_B01\",\"C02W_B02\",\"C02W_B03\",\"C02W_B04\",\"C02W_B05\",\"C02W_B06\",\"C02W_B07\",\"C02W_B08\"]],[\"C02W_C\",[\"C02W_C01\",\"C02W_C02\",\"C02W_C03\",\"C02W_C04\",\"C02W_C05\",\"C02W_C06\",\"C02W_C07\",\"C02W_C08\"]],[\"C02W_D\",[\"C02W_D01\",\"C02W_D02\",\"C02W_D03\",\"C02W_D04\",\"C02W_D05\",\"C02W_D06\",\"C02W_D07\",\"C02W_D08\"]]]],[\"Camp 3\",[[\"C03_A\",[\"C03_A01\",\"C03_A02\",\"C03_A03\",\"C03_A04\",\"C03_A05\",\"C03_A06\",\"C03_A07\",\"C03_A08\"]],[\"C03_B\",[\"C03_B01\",\"C03_B02\",\"C03_B03\",\"C03_B04\",\"C03_B05\",\"C03_B06\",\"C03_B07\"]],[\"C03_C\",[\"C03_C01\",\"C03_C02\",\"C03_C03\",\"C03_C04\",\"C03_C05\"]],[\"C03_D\",[\"C03_D01\",\"C03_D02\",\"C03_D03\",\"C03_D04\",\"C03_D05\",\"C03_D06\",\"C03_D07\"]],[\"C03_E\",[\"C03_E01\",\"C03_E02\",\"C03_E03\",\"C03_E04\",\"C03_E05\",\"C03_E06\",\"C03_E07\"]],[\"C03_F\",[\"C03_F01\",\"C03_F02\",\"C03_F03\",\"C03_F04\",\"C03_F05\",\"C03_F06\"]],[\"C03_G\",[\"C03_G01\",\"C03_G02\",\"C03_G03\",\"C03_G04\",\"C03_G05\",\"C03_G06\",\"C03_G07\"]]]],[\"Camp 4\",[[\"C04_A\",[\"C04_A01\",\"C04_A02\",\"C04_A03\",\"C04_A04\",\"C04_A05\",\"C04_A06\"]],[\"C04_B\",[\"C04_B01\",\"C04_B02\",\"C04_B03\",\"C04_B04\",\"C04_B05\",\"C04_B06\"]],[\"C04_C\",[\"C04_C01\",\"C04_C02\",\"C04_C03\",\"C04_C04\",\"C04_C05\",\"C04_C06\",\"C04_C07\"]],[\"C04_D\",[\"C04_D01\",\"C04_D02\",\"C04_D03\",\"C04_D04\",\"C04_D05\",\"C04_D06\"]],[\"C04_E\",[\"C04_E01\",\"C04_E02\",\"C04_E03\",\"C04_E04\",\"C04_E05\",\"C04_E06\"]],[\"C04_F\",[\"C04_F01\",\"C04_F02\",\"C04_F03\",\"C04_F04\"]],[\"C04_G\",[\"C04_G01\",\"C04_G02\",\"C04_G03\",\"C04_G04\"]]]],[\"Camp 4 Extension\",[[\"C04X_A\",[\"C04X_A01\"]],[\"C04X_B\",[\"C04X_B01\",\"C04X_B02\"]],[\"C04X_C\",[\"C04X_C01\",\"C04X_C02\",\"C04X_C03\"]],[\"C04X_D\",[\"C04X_D01\"]],[\"C04X_E\",[\"C04X_E01\"]],[\"C04X_F\",[\"C04X_F01\"]],[\"C04X_H\",[\"C04X_H01\"]],[\"C04X_I\",[\"C04X_I01\"]]]],[\"Camp 5\",[[\"C05_A\",[\"C05_A01\",\"C05_A02\",\"C05_A03\",\"C05_A04\",\"C05_A05\",\"C05_A06\",\"C05_A07\",\"C05_A08\"]],[\"C05_B\",[\"C05_B01\",\"C05_B02\",\"C05_B03\",\"C05_B04\",\"C05_B05\"]],[\"C05_C\",[\"C05_C01\",\"C05_C02\",\"C05_C03\",\"C05_C04\",\"C05_C05\"]],[\"C05_D\",[\"C05_D01\",\"C05_D02\",\"C05_D03\",\"C05_D04\",\"C05_D05\",\"C05_D06\",\"C05_D07\"]],[\"C05_E\",[\"C05_E01\",\"C05_E02\",\"C05_E03\",\"C05_E04\",\"C05_E05\",\"C05_E06\"]]]],[\"Camp 6\",[[\"C06_A\",[\"C06_A01\",\"C06_A02\",\"C06_A03\",\"C06_A04\",\"C06_A05\",\"C06_A06\",\"C06_A07\"]],[\"C06_B\",[\"C06_B01\",\"C06_B02\",\"C06_B03\",\"C06_B04\",\"C06_B05\",\"C06_B06\",\"C06_B07\"]],[\"C06_C\",[\"C06_C01\",\"C06_C02\",\"C06_C03\",\"C06_C04\",\"C06_C05\",\"C06_C06\",\"C06_C07\",\"C06_C08\",\"C06_C09\"]],[\"C06_D\",[\"C06_D01\",\"C06_D02\",\"C06_D03\",\"C06_D04\",\"C06_D05\",\"C06_D06\",\"C06_D07\"]]]],[\"Camp 7\",[[\"C07_A\",[\"C07_A01\",\"C07_A02\",\"C07_A03\",\"C07_A04\",\"C07_A05\",\"C07_A06\",\"C07_A07\"]],[\"C07_B\",[\"C07_B01\",\"C07_B02\",\"C07_B03\",\"C07_B04\",\"C07_B05\",\"C07_B06\",\"C07_B07\",\"C07_B08\"]],[\"C07_C\",[\"C07_C01\",\"C07_C02\",\"C07_C03\",\"C07_C04\",\"C07_C05\",\"C07_C06\",\"C07_C07\"]],[\"C07_D\",[\"C07_D01\",\"C07_D02\",\"C07_D03\",\"C07_D04\",\"C07_D05\",\"C07_D06\",\"C07_D07\"]],[\"C07_E\",[\"C07_E01\",\"C07_E02\",\"C07_E03\",\"C07_E04\",\"C07_E05\",\"C07_E06\"]],[\"C07_F\",[\"C07_F01\",\"C07_F02\",\"C07_F03\",\"C07_F04\",\"C07_F05\",\"C07_F06\",\"C07_F07\"]],[\"C07_G\",[\"C07_G01\",\"C07_G02\",\"C07_G03\",\"C07_G04\",\"C07_G05\",\"C07_G06\",\"C07_G07\"]]]],[\"Camp 8E\",[[\"C08E_A\",[\"C08E_A01\",\"C08E_A02\",\"C08E_A03\",\"C08E_A04\",\"C08E_A05\",\"C08E_A06\",\"C08E_A07\"]],[\"C08E_B\",[\"C08E_B01\",\"C08E_B02\",\"C08E_B03\",\"C08E_B04\",\"C08E_B05\",\"C08E_B06\"]],[\"C08E_C\",[\"C08E_C01\",\"C08E_C02\",\"C08E_C03\",\"C08E_C04\",\"C08E_C05\",\"C08E_C06\",\"C08E_C07\"]],[\"C08E_D\",[\"C08E_D01\",\"C08E_D02\",\"C08E_D03\",\"C08E_D04\",\"C08E_D05\"]],[\"C08E_E\",[\"C08E_E01\",\"C08E_E02\",\"C08E_E03\",\"C08E_E04\",\"C08E_E05\",\"C08E_E06\"]],[\"C08E_F\",[\"C08E_F01\",\"C08E_F02\",\"C08E_F03\",\"C08E_F04\",\"C08E_F05\",\"C08E_F06\",\"C08E_F07\",\"C08E_F08\"]]]],[\"Camp 8W\",[[\"C08W_A\",[\"C08W_A01\",\"C08W_A02\",\"C08W_A03\",\"C08W_A04\",\"C08W_A05\",\"C08W_A06\"]],[\"C08W_B\",[\"C08W_B01\",\"C08W_B02\",\"C08W_B03\",\"C08W_B04\",\"C08W_B05\",\"C08W_B06\"]],[\"C08W_C\",[\"C08W_C01\",\"C08W_C02\",\"C08W_C03\",\"C08W_C04\",\"C08W_C05\",\"C08W_C06\",\"C08W_C07\"]],[\"C08W_D\",[\"C08W_D01\",\"C08W_D02\",\"C08W_D03\",\"C08W_D04\",\"C08W_D05\",\"C08W_D06\"]],[\"C08W_E\",[\"C08W_E01\",\"C08W_E02\",\"C08W_E03\",\"C08W_E04\",\"C08W_E05\",\"C08W_E06\"]],[\"C08W_F\",[\"C08W_F01\",\"C08W_F02\",\"C08W_F03\",\"C08W_F04\",\"C08W_F05\",\"C08W_F06\"]]]],[\"Camp 9\",[[\"C09_A\",[\"C09_A01\",\"C09_A02\",\"C09_A03\",\"C09_A04\",\"C09_A05\",\"C09_A06\"]],[\"C09_B\",[\"C09_B01\",\"C09_B02\",\"C09_B03\",\"C09_B04\",\"C09_B05\"]],[\"C09_C\",[\"C09_C01\",\"C09_C02\",\"C09_C03\",\"C09_C04\",\"C09_C05\"]],[\"C09_D\",[\"C09_D01\",\"C09_D02\",\"C09_D03\",\"C09_D04\",\"C09_D05\",\"C09_D06\"]],[\"C09_E\",[\"C09_E01\",\"C09_E02\",\"C09_E03\",\"C09_E04\",\"C09_E05\"]],[\"C09_F\",[\"C09_F01\",\"C09_F02\",\"C09_F03\",\"C09_F04\",\"C09_F05\"]],[\"C09_G\",[\"C09_G01\",\"C09_G02\",\"C09_G03\",\"C09_G04\",\"C09_G05\"]]]],[\"Kutupalong RC\",[[\"KRC_A\",[]],[\"KRC_B\",[]],[\"KRC_C\",[]],[\"KRC_D\",[]],[\"KRC_E\",[]],[\"KRC_F\",[]],[\"KRC_G\",[]]]],[\"Nayapara RC\",[[\"NRC_B\",[]],[\"NRC_C\",[]],[\"NRC_D\",[]],[\"NRC_E\",[]],[\"NRC_H\",[]],[\"NRC_I\",[]],[\"NRC_P\",[]]]]];",
  "const hostLocations = {\"Teknaf\":[[\"Baharchhara\",[\"বাহারছড়া\",\"Baharchara\"],[[\"Ward 1\",[[\"Achar Bonia Para\",\"আচার বনিয়া পাড়া\"],[\"Bajar Para\",\"বাজার পাড়া\"],[\"Hatkhula Para\",\"হাটখোলা পাড়া\"],[\"Horachi Para\",\"হরাচি পাড়া\"],[\"Kãta chhorar Mukh\",\"কাঁটা ছড়ার মুখ\"],[\"Mora Para\",\"মোরা পাড়া\"],[\"Poshchim Nayapara\",\"পশ্চিম নয়া পাড়া\"],[\"Purbo Noyapara\",\"পূর্ব নয়া পাড়া\"],[\"Shamlapur Poshchim Para\",\"শামলাপুর পশ্চিম পাড়া\"],[\"ghona Para\",\"ঘোনা পাড়া\"]]],[\"Ward 2\",[[\"Poshchim Jum Para\",\"পশ্চিম জুম পাড়া\"],[\"Purbo Jum Para\",\"পূর্ব জুম পাড়া\"],[\"Uttor Puran Para\",\"উত্তর পুরান পাড়া\"]]],[\"Ward 3\",[[\"Deil Para\",\"ডেইল পাড়া\"],[\"Dokkhin Bajar Para\",\"দক্ষিণ বাজার পাড়া\"],[\"Majher Para\",\"মাঝের পাড়া\"],[\"Poshchim Bajar Para\",\"পশ্চিম বাজার পাড়া\"],[\"Purbo Bajar Para\",\"পূর্ব বাজার পাড়া\"],[\"Uttor Poshchim Para\",\"উত্তর-পশ্চিম পাড়া\"],[\"Uttor-Purbo Para\",\"উত্তর-পূর্ব পাড়া\"]]],[\"Ward 4\",[[\"Chakma Para\",\"চাকমা পাড়া\"],[\"Chokidar Para\",\"চকিদার পাড়া\"],[\"Jum Para\",\"জুম পারা\"],[\"Notun Para\",\"নতুন পাড়া\"],[\"Poshchim Para\",\"পশ্চিম পাড়া\"],[\"Sordarpara / Deilpara\",\"সর্দারপাড়া/ ডেইলপাড়া\"]]],[\"Ward 5\",[[\"Bainna Para / Kader Para\",\"বাইন্না পারা/ কাদের পাড়া\"],[\"Chakma Para\",\"চাকমা পাড়া\"],[\"Holobonia\",\"হলবনিয়া\"],[\"Mat Para\",\"মাঠ পাড়া\"],[\"Miyar Para\",\"মিয়ার পাড়া\"]]],[\"Ward 6\",[[\"Guchchho Gram\",\"গুচ্ছ গ্রাম\"],[\"Jahaj Purbo Para / Deilor Mukh Para\",\"জাহাজ পূর্ব পাড়া/ ডেইলের মুখ পাড়া\"],[\"Jahajpura Mat Para\",\"জাহাজপুরা মাঠ পাড়া\"],[\"Jahajpura Poshchim Para\",\"জাহাজপুরা পশ্চিম পাড়া\"],[\"Jum Para\",\"জুম  পাড়া\"],[\"Mistri Para\",\"মিস্ত্রি পাড়া\"],[\"Puran Bajar Para\",\"পুরান বাজার পাড়া\"],[\"Uttor Del Para\",\"উত্তর ডেইল পাড়া\"]]],[\"Ward 7\",[[\"Deil Para\",\"ডেইল পাড়া\"],[\"Dokkhin Hajom Para\",\"দক্ষিণ হাজম পাড়া\"],[\"Dokkhin Marishbonia\",\"দক্ষিণ মারিশবনিয়া\"],[\"Dokkhin Mathabhanga\",\"দক্ষিণ মাথাভাঙ্গা\"],[\"Uttor Hajom Para\",\"উত্তর হাজম পাড়া\"],[\"Uttor Marishbonia\",\"উত্তর মারিশবনিয়া\"],[\"Uttor Mathabhanga\",\"উত্তর মাথাভাঙ্গা\"]]],[\"Ward 8\",[[\"Dokkhin Boro Del\",\"দক্ষিণ  বড়ডেইল\"],[\"Dokkhin Kochchhopia\",\"দক্ষিণ কচ্ছপিয়া\"],[\"Uttor Boro Del\",\"উত্তর বড়ডেইল\"],[\"Uttor Koch'cchopia\",\"উত্তর কচ্ছপিয়া\"]]],[\"Ward 9\",[[\"Baag ghona\",\"বাগ ঘোনা\"],[\"Farom Para\",\"ফারম পাড়া\"],[\"Ghonar Para\",\"ঘোনার পাড়া\"],[\"Jumma Para\",\"জুম্মা পাড়া\"],[\"Khobora Para\",\"খোবরা পাড়া\"]]]]],[\"Nhila\",[\"হ্নীলা\",\"Nhilla\"],[[\"Ward 1\",[[\"Ali Akbar Para\",\"আলী আকবর পাড়া\"],[\"Bazar ghona\",\"রোজার ঘোনা\"],[\"Morichchha ghona\",\"মরচ্ছিা ঘোনা\"]]],[\"Ward 2\",[[\"Naikkaung Khali\",\"নাইক্ষং খালী\"]]],[\"Ward 3\",[[\"Fuler Deil\",\"ফুলের ডেইল\"],[\"Gudam Para\",\"গুদাম পাড়া\"],[\"Mog Para\",\"মগ পাড়া\"],[\"Purbo Sikdar Para\",\"পূর্ব সিকদার পাড়া\"],[\"Teli Para\",\"তেলি পাড়া\"],[\"Wabrang\",\"ওয়াবরাং\"]]],[\"Ward 4\",[[\"Poshchim Pankhali\",\"পশ্চিম পানখালী\"],[\"Purbo Pankhali\",\"পূর্ব পানখালী\"]]],[\"Ward 5\",[[\"Dakshin Natmura Para\",\"দক্ষিণ নাটমুরা পাড়া\"],[\"Dorga Para\",\"দরগা পাড়া\"],[\"Jalia Para\",\"জালিয়া পাড়া\"],[\"Natmura Para\",\"নাটমুরা পাড়া\"],[\"Poshchim Sikdar Para\",\"পশ্চিম সিকদার পাড়া\"]]],[\"Ward 6\",[[\"Boro Lechowa Prang\",\"বড় লেচোয়া প্রাং\"],[\"Chhoto Lechowa Prang\",\"ছোট লেচোয়া প্রাং\"],[\"Ulochhamari\",\"উলোছামরি\"],[\"Ulochhamari Ashroyon Kendro\",\"উলোছামরি আশ্রয়ন কেন্দ্র\"],[\"Ulochhamari Konar Para\",\"উলোছামরি কোনার পাড়া\"]]],[\"Ward 7\",[[\"Chowdhury Para\",\"চৌধুরী পাড়া\"],[\"Eskul Para\",\"স্কুল পাড়া\"],[\"Gazi Para\",\"গাজি পাড়া\"],[\"Jhumma Para\",\"ঝুম্মা পাড়া\"],[\"Madrasha Para\",\"মাদ্রাসা পাড়া\"],[\"Poshchim Rongi Khali\",\"পশ্চিম রংগি খালী\"],[\"Purbo Rongi Khali\",\"পূর্ব রংগি খালী\"],[\"Uttor Alikhali\",\"উত্তর আলীখালী\"]]],[\"Ward 8\",[[\"Dokkhin Alikhali\",\"দক্ষিণ আলীখালী\"],[\"Dokkhin Leda\",\"দক্ষিণ লেদা\"],[\"Poshchim Leda\",\"পশ্চিম লেদা\"],[\"Purbo Leda\",\"পূর্ব লেদা\"]]],[\"Ward 9\",[[\"Domdomia\",\"দমদমিয়া\"],[\"Jadimura\",\"যাদিমুরা\"],[\"Moucholi Para\",\"মৌচলী পাড়া\"],[\"Noyapara\",\"নয়াপাড়া\"]]]]],[\"Sabrang\",[\"সাবরাং\"],[[\"Ward 1\",[[\"Bahar chhora\",\"বাহার ছড়া\"],[\"Beinga Para\",\"বেইঙ্গা পাড়া\"],[\"Chandoli Pari\",\"চান্দলী পাড়া\"],[\"Fote Ali Para\",\"ফতে আলী পাড়া\"],[\"Kurabuijja Para\",\"কুরাবুইজ্যা পাড়া\"],[\"Mundar Deil\",\"মুন্ডার ডেইল\"],[\"Uttor Noyapara\",\"উত্তর নয়া পাড়া\"]]],[\"Ward 2\",[[\"Alir Del\",\"আলীর ডেইল\"],[\"Ashroyon\",\"আশ্রয়ন\"],[\"Guchchho Gram\",\"গুচ্ছ গ্রাম\"],[\"Hadur chhora\",\"হাদুর ছড়া\"],[\"Khurer Mukh\",\"খুরের মুখ\"],[\"Korachi Para\",\"করাচি পাড়া\"],[\"Koyangchhari\",\"কোয়াংছড়ি\"],[\"Kuwangchhori\",\"কোয়াংছড়ি\"]]],[\"Ward 3\",[[\"Haria Khali\",\"হারিয়া খালী\"],[\"Kata Bonia\",\"কাটা বনিয়া\"],[\"Kochu Bonia\",\"কচু বনিয়া\"]]],[\"Ward 4\",[[\"Bajar Para\",\"বাজার পাড়া\"],[\"Khoirati Para\",\"খয়রাতি পাড়া\"],[\"Mog Para\",\"মগ পাড়া\"],[\"Mondol Para\",\"মন্ডল পাড়া\"],[\"Panchhori Para\",\"পানছড়ি পাড়া\"],[\"Shikdar Para\",\"সিকদার পাড়া\"]]],[\"Ward 5\",[[\"Achhar Bonia\",\"আছার বনিয়া\"],[\"Degillar Bil\",\"ডেগিল্যার বিল\"],[\"Lejir Para\",\"লেজির পাড়া\"],[\"Pendal Para\",\"পেন্ডাল পাড়া\"]]],[\"Ward 6\",[[\"Jhina Para\",\"ঝিনা পাড়া\"],[\"Lafar ghona\",\"লাফার ঘোনা\"],[\"Noya Para\",\"নোয়া পাড়া\"],[\"Puran Para\",\"পুরান পাড়া\"]]],[\"Ward 7\",[[\"Dokkhin\",\"দক্ষিণ\"],[\"Ghola Para\",\"ঘোলা পাড়া\"],[\"Haji Para\",\"হাজী পাড়া\"],[\"Majher\",\"মাঝের\"],[\"Poshchim Para\",\"পশ্চিম পাড়া\"]]],[\"Ward 8\",[[\"Deil Para\",\"ডেইল পাড়া\"],[\"Konar Para\",\"কোনার পাড়া\"],[\"Uttor Para\",\"উত্তর পাড়া\"]]],[\"Ward 9\",[[\"Bajar Para\",\"বাজার পাড়া\"],[\"Jalia Para\",\"জালিয়া পাড়া\"],[\"Kemp Para\",\"ক্যাম্প পাড়া\"],[\"Mistri Para\",\"মিস্ত্রী পাড়া\"]]]]],[\"Saint Martin\",[\"সেন্ট মার্টিন\"],[]],[\"Teknaf\",[\"টেকনাফ\"],[[\"Ward 1\",[[\"Dorgar chhora\",\"দরগার ছড়া\"],[\"Habir chhora\",\"হাবিব ছড়া\"],[\"Mita Panir chhora\",\"মিঠা পানির ছড়া\"],[\"Rajarchhora\",\"রাজার ছড়া\"]]],[\"Ward 2\",[[\"Hatiyar ghona\",\"হাতিয়ার ঘোনা\"],[\"Jahalia Para\",\"জাহালিয়া পাড়া\"],[\"Uttor Lengur Bil\",\"উত্তর লেঙ্গুর বিল\"],[\"Uttor Lombori Para\",\"উত্তর লম্বরী পাড়া\"]]],[\"Ward 3\",[[\"Dokkhin Lengur Bil\",\"দক্ষিণ লেঙ্গুর বিল\"],[\"Matpara\",\"মাঠ পাড়া\"]]],[\"Ward 4\",[[\"Notun Pollongpara\",\"নতুন পল্লান পাড়া\"]]],[\"Ward 5\",[[\"Khondokar Para\",\"খন্দকার পাড়া\"],[\"Moheshkhalipara\",\"মহেষখালিয়াপাড়া\"]]],[\"Ward 6\",[[\"Deilpara\",\"ডেইলপাড়া\"],[\"Godarbil\",\"গোদারবিল\"]]],[\"Ward 7\",[[\"Chhoto Habir Para\",\"ছোট হাবির পাড়া\"],[\"Hajompara\",\"হাজমপাড়া\"],[\"Kochubonia\",\"কচুবনিয়া\"]]],[\"Ward 8\",[[\"Borohabir Para\",\"বড়হাবির পাড়া\"],[\"Moulovi Para\",\"মৌলভী পাড়া\"],[\"Najir Para\",\"নাজির পাড়া\"],[\"Shilbonia Para\",\"শীলবনিয়া পাড়া\"]]],[\"Ward 9\",[[\"Boroitoli\",\"বড়ইতলি\"],[\"Keromtoli\",\"কেরমতলি\"]]]]],[\"Teknaf Pourasabha\",[\"টেকনাফ পৌরসভা\",\"Teknaf Municipality\"],[[\"Ward No. 01\",[]],[\"Ward No. 02\",[]],[\"Ward No. 03\",[]],[\"Ward No. 04\",[]],[\"Ward No. 05\",[]],[\"Ward No. 06\",[]],[\"Ward No. 07\",[]],[\"Ward No. 08\",[]],[\"Ward No. 09\",[]]]],[\"Whykyong\",[\"হোয়াইক্যং\",\"Whykong\"],[[\"Ward 1\",[[\"Ghilatoli\",\"ঘিলাতলী\"],[\"Katakhali\",\"কাটাখালী\"],[\"Keruntoli\",\"কেরুনতলী\"],[\"Monirghona\",\"মনিরঘোনা\"],[\"Ulubonia\",\"উলুবনিয়া\"]]],[\"Ward 2\",[[\"Amtoli\",\"আমতলী\"],[\"Balukhali\",\"বালুখালী\"],[\"Huwaikaung\",\"হোয়াইক্যং\"]]],[\"Ward 3\",[[\"Kanjor Para\",\"কানজর পাড়া\"],[\"Lombabil\",\"লম্বাবিল\"],[\"Zimaungkhali\",\"ঝিমংখালী\"]]],[\"Ward 4\",[[\"Doingakata\",\"দৈংগ্যাকাটা\"],[\"Horikhola\",\"হরিখোলা\"],[\"Laturilkhola\",\"লাতুরীখোলা\"],[\"Lombaghona\",\"লম্বাঘোনা\"]]],[\"Ward 5\",[[\"Kombonia Para\",\"কম্বনিয়া পাড়া\"],[\"Kutubdia Para\",\"কুতুবদিয়া পাড়া\"],[\"Noyapara\",\"নয়াপাড়া\"]]],[\"Ward 6\",[[\"Roikkaung\",\"রইক্ষ্যং\"]]],[\"Ward 7\",[[\"Purbo Shatghoria Para\",\"পূর্ব সাতঘরিয়া পাড়া\"]]],[\"Ward 8\",[[\"Kharangkhali\",\"খারাংখালী\"],[\"Nachhor Para\",\"নাছর পাড়া\"],[\"Poshchim Moheshkhalia Para\",\"পঃ মহেশখালীয়া পাড়া\"],[\"Purbo Moheshkhalia Para\",\"পূর্ব মহেশখালীয়া পাড়া\"]]],[\"Ward 9\",[[\"Poshchim Shatghoria Para\",\"পঃ সাতঘরিয়া পাড়া\"],[\"Rujarghona\",\"রোজারঘোনা\"],[\"Uncchiprang\",\"উনছিপ্রাং\"]]]]]],\"Ukhiya\":[[\"Haldia Palang\",[\"হলদিয়াপালং\",\"Haldia Palong\"],[[\"Ward 1\",[[\"Dakshin Mariccha\",\"দক্ষিণ মরিচ্যা\"],[\"Goraiyadwip\",\"গোরাইয়াদ্বীপ\"],[\"Mariccha Modhughona\",\"মরিচ্যা মধুঘোনা\"],[\"Mariccha Palong\",\"মরিচ্যা পালং\"],[\"Paschim Mariccha\",\"পশ্চিম মরিচ্যা\"],[\"Purba Mariccha\",\"পূর্ব মরিচ্যা\"]]],[\"Ward 2\",[[\"Baindojja Ghona\",\"বান্দজ্যা ঘোনা\"],[\"Chayakhola\",\"ছায়াখোলা\"],[\"Halukia\",\"হালুকিয়া\"],[\"Paglir Bil\",\"পাগলির বিল\"],[\"Paschim Paglir Bil\",\"পশ্চিম পাগরির বিল\"]]],[\"Ward 3\",[[\"Boktatoli\",\"বক্তাতলী\"],[\"Chayakhola\",\"ছায়াখোলা\"],[\"Lengur Bil\",\"লেঙ্গুর বিল\"],[\"Uttor Borobil\",\"উত্তর বড়বিল\"]]],[\"Ward 4\",[[\"Adorshogram\",\"আদর্শগ্রাম\"],[\"Angshik Nalbania\",\"আংশিক নলবনিয়া\"],[\"Khewachari\",\"খেওয়াছড়ি\"],[\"Lomba Bill\",\"লম্বাবিল\"],[\"Pata Bari\",\"পাতাবাড়ী\"],[\"Purba Haldiya\",\"পূর্ব হলদিয়া\"]]],[\"Ward 5\",[[\"Ghatir Para\",\"ঘাটির পাড়া\"],[\"Holudbonia\",\"হলুদবনিয়া\"],[\"Jolar Para\",\"জোলার পাড়া\"],[\"Madhyam Haldia\",\"মধ্যম হলদিয়া\"],[\"Nalbania\",\"নলবনিয়া\"],[\"Nasir Para\",\"নাসির পাড়া\"],[\"Sikdar Para\",\"সিকদার পাড়া\"]]],[\"Ward 6\",[[\"Dakua Para\",\"ডাকুয়া পাড়া\"],[\"Jambagan\",\"জামবাগান\"],[\"Moulavi Para\",\"মৌলভী পাড়া\"],[\"Paschim Haldia\",\"পশ্চিম হলদিয়া\"],[\"Pollan Para\",\"পল্লান পাড়া\"]]],[\"Ward 7\",[[\"Achot Ali Para\",\"আছত আলী পাড়া\"],[\"Class para\",\"ক্লাস পাড়া\"],[\"Dakshin Class Para\",\"দক্ষিণ ক্লাস পাড়া\"],[\"Hatir Ghona\",\"হাতির ঘোনা\"],[\"Moulavi Para\",\"মৌলভী পাড়া\"],[\"Paschim Borobill\",\"পশ্চিম বড়বিল\"],[\"Rumkha Borobill\",\"রুমখা বড়বিল\"]]],[\"Ward 8\",[[\"Hajir Para\",\"হাজীর পাড়া\"],[\"Jonab Ali Para\",\"জনাব আলী পাড়া\"],[\"Mohajon Para\",\"মহাজন পাড়া\"],[\"Notun Para\",\"নতুন পাড়া\"],[\"Rumkha Barua para\",\"রুমখা বড়ুয়া পাড়া\"],[\"Rumkha Napit Para\",\"রুমখা নাপিত পাড়া\"],[\"Rumkha Shil Para\",\"রুমখা শীল পাড়া\"]]],[\"Ward 9\",[[\"Hajir Para\",\"হাজীর পাড়া\"],[\"Paschim Barua Para\",\"পশ্চিম বড়ুয়া পাড়া\"],[\"Rumkha Bazar\",\"রুমখা বাজার\"],[\"Rumkha Chowdhury Para\",\"রুমখা চৌধুরী পাড়া\"],[\"Rumkha Kolal Para\",\"রুমখা কোলাল পাড়া\"],[\"Rumkha Matobbor Para\",\"রুমখা মাতব্বর পাড়া\"],[\"Rumkha Palong\",\"রুমখা পালং\"]]]]],[\"Jalia Palang\",[\"জালিয়াপালং\",\"Jalia Palong\"],[[\"Ward 1\",[[\"Anair Para\",\"আনাইরপাড়া\"],[\"Chak Kata\",\"চাক কাটা\"],[\"Char Para\",\"চরপাড়া\"],[\"Dakshin Painyashia\",\"দঃ পাইন্যাশিয়া\"],[\"Fokira Baper para\",\"ফকিরা বাপেরপাড়া\"],[\"Jumma para\",\"জুম্মাপাড়া\"],[\"Miyaji Para\",\"মিয়াজীপড়া\"],[\"Paschim Painyashia\",\"পঃ পাইন্যাশিয়া\"],[\"Purba Painyashia (Barua Para)\",\"পূর্ব পাইন্যাশিয়া (বড়ুয়া পাড়া)\"]]],[\"Ward 2\",[[\"Bit Office Para\",\"বিট অফিসপাড়া\"],[\"Dakshin Paschim Sonaichori\",\"দঃ পঃ সোনাইছড়ি\"],[\"Dakshin Sonaichori\",\"দঃ সোনাইছড়ি\"],[\"Dopar Dail\",\"দোপার ডেইল\"],[\"Goraiar dip\",\"গোরাইয়ারদ্বীপ\"],[\"Lambori Para\",\"লম্বরীপাড়া\"],[\"Paschim Sonaichori\",\"পঃ সোনাইছড়ি\"],[\"Somitir Ghona\",\"সমিতির ঘোনা\"],[\"Sowdagar para\",\"সওদাগরপাড়া\"],[\"Uttar Sonaichori\",\"উত্তর সোনাইছড়ি\"]]],[\"Ward 3\",[[\"Dakshin Sonar Para\",\"দঃ সোনারপাড়া\"],[\"Ghatghor Para\",\"ঘাটঘরপাড়া\"],[\"Ghonar Mor\",\"ঘোনার মোড়\"],[\"Paschim Sonarpara\",\"পঃ সোনারপাড়া\"],[\"Purba Sonarpara\",\"পূর্ব সোনারপাড়া\"],[\"Union Parishad Para\",\"ইউনিয়ন পরিষদ পাড়া\"],[\"Uttar Sonar para\",\"উত্তর সোনারপাড়া\"]]],[\"Ward 4\",[[\"Dail Para\",\"ডেইল পাড়া\"],[\"Toin Para (Ashrayan Kendro)\",\"টইন পাড়া (আশ্রয়ণ কেন্দ্র)\"],[\"Uttar Nidaniya\",\"উত্তর নিদানিয়া\"]]],[\"Ward 5\",[[\"Dakshin Nidaniya\",\"দঃ নিদানিয়া\"],[\"Madhyam Nidaniya\",\"মধ্যম নিদানিয়া\"],[\"Nidaniya\",\"নিদানিয়া\"],[\"Purba Nurar Dail\",\"পূর্ব নুরার ডেইল\"]]],[\"Ward 6\",[[\"Boro Inani\",\"বড় ইনানী\"],[\"Choto Inani\",\"ছোট ইনানী\"]]],[\"Ward 7\",[[\"Bailla Khali\",\"বাইল্যাখালী\"],[\"Chengchori\",\"চেংছড়ি\"],[\"Imamer Dail\",\"ইমামের ডেইল\"],[\"Mohammad Shofir Bill\",\"মোঃ শফির বিল\"],[\"Patuartek\",\"পাটুয়ারটেক\"],[\"Rupopoti\",\"রূপপতি\"]]],[\"Ward 8\",[[\"Chepot khali\",\"ছেপটখালী\"],[\"Chowang Khali\",\"চোয়াংখালী\"],[\"Guccgho Grame\",\"গুচ্ছ গ্রাম\"],[\"Madar Boniya\",\"মাদার বনিয়া\"],[\"Madar Boniya (Chakmapara)\",\"মাদার বনিয়া (চাকমাপাড়া)\"]]],[\"Ward 9\",[[\"Chepot khali\",\"ছেপটখালী\"],[\"Konar Para\",\"কোনারপাড়া\"],[\"Mon khali\",\"মনখালী\"],[\"Mon khali(Chakmapara)\",\"মনখালী (চাকমা পাড়া)\"]]]]],[\"Palangkhali\",[\"পালংখালী\",\"Palong Khali\"],[[\"Ward 1\",[[\"Hindupara Balukhali\",\"হিন্দুপাড়া বালুখালী\"],[\"Jumerchara Balukhali\",\"জুমেরছড়া বালুখালী\"],[\"Paschim Balukhali\",\"পশ্চিম বালুখালী\"],[\"Purba Para Balukhali\",\"পূর্বপাড়া বালুখালী\"],[\"Ukhiarghat Balukhali\",\"উখিয়ারঘাট বালুখালী\"]]],[\"Ward 2\",[[\"Balukhali Pan Bazar\",\"বালুখালী পান বাজার\"],[\"Balukhalir chara\",\"বালুখালীর ছড়া\"],[\"Banurkhil\",\"বানুর খিল\"],[\"Dakshin Balukhali\",\"দক্ষিণ বালখালী\"],[\"Dhamankhali\",\"ধামনখালী\"],[\"Shialiapara\",\"শিয়ালিয়া পাড়া\"]]],[\"Ward 3\",[[\"North Rahmater Bill\",\"উত্তর রহমতেরবিল\"],[\"Rahmater Bill\",\"রহমতেরবিল\"],[\"South Rahmater Bill\",\"দক্ষিণ রহমতেরবিল\"]]],[\"Ward 4\",[[\"Churakhola\",\"চুরাখোলা\"],[\"Ghonarpara\",\"ঘোনারপাড়া\"],[\"Goujoghona\",\"গৌজঘোনা\"],[\"Paschim Thaingkhali\",\"পশ্চিম থাইংখালী\"],[\"Tenjimarkhola\",\"তাজনিমারখোলা\"],[\"Thaingkhali\",\"থাইংখালী\"]]],[\"Ward 5\",[[\"Asharpara\",\"আশার পাড়া\"],[\"Hakimpara\",\"হাকিমপাড়া\"],[\"Jamtali\",\"জামতলী\"],[\"Panditpara\",\"পন্ডিতপাড়া\"],[\"Putibania\",\"পুটিবনিয়া\"]]],[\"Ward 6\",[[\"Bottoli\",\"বটতলী\"],[\"Mocharkhola\",\"মোছারখোলা\"],[\"Telkhola\",\"তেলখোলা\"]]],[\"Ward 7\",[[\"Gayalmara\",\"গয়ালমারা\"],[\"Palong Khali\",\"পালংখালী\"],[\"Paschim Palong Khali\",\"পশ্চিম পালংখালী\"],[\"Purba Palong Khali\",\"পূর্ব পালংখালী\"]]],[\"Ward 8\",[[\"Madhyam Farir bil\",\"মধ্যম ফারিরবিল\"],[\"Nalbania\",\"নলবনিয়া\"],[\"Paschim Farir bil\",\"পশ্চিম ফারিরবিল\"],[\"Vaditali\",\"ভাদিতলী\"]]],[\"Ward 9\",[[\"Anjuman Para\",\"আনজুমানপাড়া\"],[\"Purba Farir Bil\",\"পূর্ব ফারিরবিল\"]]]]],[\"Rajapalang\",[\"রাজাপালং\",\"Raja Palong\"],[[\"Ward 1\",[[\"Pinjir Kul\",\"পিনজিরকুল\"],[\"Rajarkul\",\"রাজারকুল\"],[\"Tutur Bill\",\"তুতুর বিল\"]]],[\"Ward 2\",[[\"Dakshin Pukuria\",\"দক্ষিণ পুকুরিয়া\"],[\"Kamariar Bill\",\"কামারিয়ারবিল\"],[\"Kashiyar Bill\",\"কাশিয়ারবিল\"],[\"Raja Palong\",\"রাজা পালং\"],[\"Uttar Pukuria\",\"উত্তর পুকুরিয়া\"]]],[\"Ward 3\",[[\"Bagan Pahar\",\"বাগান পাহাড়\"],[\"Chengkhola\",\"চেংখোলা\"],[\"Dochori\",\"দোছড়ী\"],[\"Harashiya\",\"হারাশিয়া\"],[\"Horin Mara\",\"হরিণ মারা\"],[\"Khoyrati Para\",\"খয়রাতি পাড়া\"]]],[\"Ward 4\",[[\"Chakboita\",\"চাকবৈটা\"],[\"Paschaim Digliya Palong\",\"পশ্চিম ডিগলিয়া পালং\"],[\"Purba Digliya Palong\",\"পূর্ব ডিগলিয়া পাল\"]]],[\"Ward 5\",[[\"Gilatoli\",\"গিলাতলী\"],[\"Malvita\",\"মালভিটা\"],[\"Patabari\",\"পাতাবাড়ি\"],[\"Sikdar Bill\",\"সিকদার বিল\"]]],[\"Ward 6\",[[\"Ali vita\",\"আলীভিটা\"],[\"Falia para\",\"ফালিয়াপাড়া\"],[\"Ghila toil\",\"ঘিলাতলী\"],[\"Ghonar para\",\"ঘোনারপাড়া\"],[\"Hajir para\",\"হাজীরপাড়া\"],[\"Kajir para\",\"কাজীরপাড়া\"],[\"Konar para\",\"কোনারপাড়া\"],[\"Machkaria\",\"মাছকারিয়া\"],[\"Modhur chora\",\"মধুর ছড়া\"],[\"Moulavi Para\",\"মৌলভী পাড়া\"],[\"Muhuri para\",\"মুহুরিপাড়া\"],[\"Oala palong\",\"ওয়ালাপালং\"],[\"Paschim Dargah bill\",\"পঃ দরগাবিল\"],[\"Shiler chora\",\"শিলের ছড়া\"]]],[\"Ward 7\",[[\"Dail para\",\"ডেইলপাড়া\"],[\"Koroiboniya\",\"করইবনিয়া\"],[\"Purba taipalong\",\"পূর্ব টাইপালং\"],[\"Taipalong\",\"টাইপালং\"],[\"Tulatoli\",\"তুলাতলি\"]]],[\"Ward 8\",[[\"Lomba Ghona\",\"লম্বাঘোনা\"],[\"Paschim Dargar Bill\",\"পশ্চিম দরগারবিল\"],[\"Purba Dargar Bill\",\"পূর্ব দরগারবিল\"],[\"TNT Para\",\"টি এন্ড টি পাড়া\"]]],[\"Ward 9\",[[\"Dhollaghona\",\"ধল্যাঘোনা\"],[\"Hajom Para\",\"হাজমপাড়া\"],[\"Hangor Ghona\",\"হাঙ্গর ঘোনা\"],[\"Kutu Palong PF Para\",\"কুতুপালং পি এফ পাড়া\"],[\"Kutu Palong Paschim Para\",\"কুতুপালং পশ্চিম পাড়া\"],[\"Patabari\",\"পাতাবাড়ি\"],[\"Soiler Dheba\",\"শৈলেরঢেবা\"]]]]],[\"Ratnapalang\",[\"রত্নাপালং\",\"Ratna Palong\"],[[\"Ward 1\",[[\"Amirjan Baperpara\",\"আমিরজান বাপেরপাড়া\"],[\"Hakim Ali Matborpara\",\"হাকিমআলী মাতবরপাড়া\"],[\"Khondokarpara\",\"খোন্দকারপাড়া\"],[\"Kot Bazar\",\"কোটবাজার\"],[\"Moddho Ratnapalong\",\"মধ্যরত্নাপালং\"],[\"Purboratna Sardarpara\",\"পূর্বরত্না সর্দারপাড়া\"],[\"Valukia Matborpara\",\"ভালুকিয়া মাতবরপাড়া\"]]],[\"Ward 2\",[[\"Abchharbaperpara\",\"আবছারবাপেরপাড়া\"],[\"Sardarpara Telipara\",\"সর্দারপাড়া তেলীপাড়া\"],[\"Thimchhari\",\"থিমছড়ি\"],[\"Valukia Majherpara\",\"ভালূকিয়া মাঝেরপাড়া\"],[\"Valukia Matborpara\",\"ভালুকিয়া মাতবরপাড়া\"]]],[\"Ward 3\",[[\"Kholur Baperpara\",\"খলুর বাপেরপাড়া\"],[\"Moddho Valukia Majherpara\",\"মধ্য ভালুকিয়া মাঝেরপাড়া\"],[\"Purbokul\",\"পূর্বকুল\"],[\"Thimchhari\",\"থিমছড়ি\"],[\"Tulatali\",\"তুলাতলী\"]]],[\"Ward 4\",[[\"Aamtali\",\"আমতলী\"],[\"Foizabaperpara\",\"ফৈজাবাপেরপাড়া\"],[\"Harufakirpara\",\"হারুফকিরপাড়া\"]]],[\"Ward 5\",[[\"Chakboitha\",\"চাকবৈঠা\"],[\"Koroibonia\",\"করইবনিয়া\"],[\"Lombaghona\",\"লম্বাঘোনা\"],[\"Sikoler Deba\",\"সিকলের ডেবা\"]]],[\"Ward 6\",[[\"Goyalmara\",\"গয়ালমারা\"],[\"Jafor Pollanpara\",\"জাফর পল্লানপাড়া\"]]],[\"Ward 7\",[[\"Ruhullardeba\",\"রুহুল্লারডেবা\"],[\"Telipara\",\"তেলীপাড়া\"]]],[\"Ward 8\",[[\"Ratnapalong Tekpara\",\"রত্নাপালং টেকপাড়া\"],[\"Ruhullardeba\",\"রুহুল্লারডেবা\"]]],[\"Ward 9\",[[\"Paschimratna\",\"পশ্চিমরত্না\"],[\"Sadrikata\",\"সাদৃকাটা\"]]]]]]};",
  "// Source labels are preserved. The data contains only sub-blocks with verified parent IDs.",
  "const campLevels = ['camp', 'block', 'subblock'];",
  "const campLabels = {camp:'Camp', block:'Block', subblock:'Sub-block'};",
  "const campFormats = {",
  "  camp:'Format: Camp 21 or Camp 4 Extension. Use the official name.',",
  "  block:'Format: C21_A (camp code, underscore, block label).',",
  "  subblock:'Format: C21_A01 (camp code, underscore, block label and sub-block number). Preserve official punctuation, for example C20X-D01.'",
  "};",
  "const campKey = value => value.trim().toLowerCase().replace(/[\\s_-]+/g, '');",
  "const campUpazilaFor = value => Object.keys(CAMP_UPAZILAS).find(area =>",
  "  CAMP_UPAZILAS[area].some(camp => campKey(camp) === campKey(value))) || '';",
  "",
  "function mountCampPicker(fields, enabled, notify, shared = false) {",
  "  function choices(level) {",
  "    const upazila = fields.upazila?.value;",
  "    if (level === 'camp') return fields.upazila ? (CAMP_UPAZILAS[upazila] || []) : campLocations.map(([name]) => name);",
  "    if (fields.upazila) {",
  "      const known = campUpazilaFor(fields.camp.value);",
  "      if (!upazila || (known && known !== upazila)) return [];",
  "    }",
  "    const blocks = campLocations.find(([name]) => campKey(name) === campKey(fields.camp.value))?.[1] || [];",
  "    return level === 'block' ? blocks.map(([name]) => name) :",
  "      blocks.find(([name]) => campKey(name) === campKey(fields.block.value))?.[1] || [];",
  "  }",
  "  return mountLocationPicker(fields, enabled, notify, {",
  "    levels: campLevels, labels: campLabels, formats: campFormats, choices, shared,",
  "    inferUpazila: () => campUpazilaFor(fields.camp.value)",
  "  });",
  "}",
  "",
  "const hostLevels = ['union', 'ward', 'village'];",
  "const hostLabels = {union:'Union / Municipality', ward:'Ward', village:'Village / Para'};",
  "const hostFormats = {",
  "  union:'Enter the official union or municipality name, e.g. Palangkhali or Teknaf Pourasabha.',",
  "  ward:'Enter the official ward label, e.g. Ward 1 or Ward No. 01.',",
  "  village:'Enter the exact village or para name as recorded by the local authority.'",
  "};",
  "",
  "function hostWardAliases(name) {",
  "  const number = Number(name.match(/\\d+$/)?.[0]);",
  "  const padded = String(number).padStart(2, '0');",
  "  return ['Ward ' + number, 'Ward ' + padded, 'Ward No. ' + padded];",
  "}",
  "",
  "function mountHostLocationPicker(fields, enabled, notify, shared = false) {",
  "  function entries(level) {",
  "    const area = campKey(fields.upazila.value);",
  "    const unions = hostLocations[area === 'ukhia' || area === 'ukhiya' ? 'Ukhiya' : area === 'teknaf' ? 'Teknaf' : ''] || [];",
  "    if (level === 'union') return unions;",
  "    const union = unions.find(([name, aliases]) => [name, ...aliases].some(label => campKey(label) === campKey(fields.union.value)));",
  "    const wards = union?.[2] || [];",
  "    if (level === 'ward') return wards.map(([name]) => [name, hostWardAliases(name)]);",
  "    return (wards.find(([name]) => [name, ...hostWardAliases(name)]",
  "      .some(label => campKey(label) === campKey(fields.ward.value)))?.[1] || [])",
  "      .map(([name, bangla]) => [name, [bangla]]);",
  "  }",
  "  return mountLocationPicker(fields, enabled, notify, {",
  "    levels: hostLevels, labels: hostLabels, formats: hostFormats, shared,",
  "    choices: level => entries(level).map(([name]) => name),",
  "    matchLabels: level => new Map(entries(level).map(([name, aliases]) => [name, [name, ...aliases]]))",
  "  });",
  "}",
  "",
  "function mountLocationPicker(fields, enabled, notify, {levels, labels, formats, choices, matchLabels, inferUpazila, shared}) {",
  "  const controls = {};",
  "  const upazila = fields.upazila;",
  "  const inputs = Object.fromEntries(levels.map(level => [level, fields[level]]));",
  "  if (levels.some(level => !inputs[level])) return () => {};",
  "  const create = tag => document.createElement(tag);",
  "  const other = '__other__';",
  "  let snapshot = '';",
  "",
  "  function fill(level, selection) {",
  "    const {select, search, matches, status} = controls[level];",
  "    const terms = search.value.normalize('NFKC').toLowerCase().match(/[\\p{L}\\p{M}\\p{N}]+/gu) || [];",
  "    const values = choices(level);",
  "    const aliases = matchLabels?.(level);",
  "    const filtered = values.filter(item => {",
  "      const text = (aliases?.get(item) || [item]).map(label => campKey(label.normalize('NFKC')));",
  "      return terms.every(term => text.some(label => label.includes(term)));",
  "    });",
  "    const options = values.filter(item => item === selection || filtered.includes(item));",
  "    select.replaceChildren(new Option('Select ' + labels[level].toLowerCase(), ''),",
  "      ...options.map(item => new Option(item, item)), new Option('Other', other));",
  "    select.value = selection;",
  "    matches.replaceChildren();",
  "    matches.hidden = !terms.length;",
  "    status.textContent = terms.length ? (filtered.length",
  "      ? filtered.length + (filtered.length === 1 ? ' match' : ' matches')",
  "      : 'No matches. Choose Other to enter the exact name.') : '';",
  "    if (!terms.length) return;",
  "    for (const item of filtered.length ? filtered : [other]) {",
  "      const row = create('li');",
  "      const choice = create('button');",
  "      choice.type = 'button';",
  "      choice.textContent = item === other ? 'Other' : item;",
  "      choice.addEventListener('click', () => {",
  "        select.value = item;",
  "        select.dispatchEvent(new Event('change'));",
  "        if (item !== other) search.focus();",
  "      });",
  "      row.append(choice);",
  "      matches.append(row);",
  "    }",
  "  }",
  "",
  "  function sync(force = false) {",
  "    const active = enabled();",
  "    if (active && upazila && !upazila.value && inferUpazila) upazila.value = inferUpazila();",
  "    const state = JSON.stringify([active, upazila?.value, ...levels.map(level => inputs[level].value)]);",
  "    if (!force && snapshot === state) return;",
  "    snapshot = state;",
  "    for (const [index, level] of levels.entries()) {",
  "      const input = inputs[level], ui = controls[level];",
  "      ui.group.hidden = !active;",
  "      if (!active) { ui.manual = false; ui.search.value = ''; }",
  "      const ready = (!upazila || Boolean(upazila.value)) &&",
  "        (index === 0 || Boolean(inputs[levels[index - 1]].value.trim()));",
  "      const aliases = matchLabels?.(level);",
  "      const known = choices(level).find(item => (aliases?.get(item) || [item])",
  "        .some(label => campKey(label) === campKey(input.value)));",
  "      const selection = ui.manual ? other : known || (input.value ? other : '');",
  "      fill(level, selection);",
  "      ui.select.disabled = !active || !ready;",
  "      ui.search.disabled = !active || !ready;",
  "      if (active || !shared) {",
  "        input.hidden = active && (selection !== other || !ready);",
  "        input.required = ui.required && (!active || (ready && selection === other));",
  "      }",
  "      ui.select.required = ui.required && active && ready;",
  "      ui.hint.hidden = !active || !ready || selection !== other;",
  "    }",
  "  }",
  "",
  "  for (const [index, level] of levels.entries()) {",
  "    const input = inputs[level];",
  "    const group = create('div'), search = create('input'), select = create('select'), hint = create('small');",
  "    const matches = create('ul'), status = create('small');",
  "    group.className = 'camp-picker';",
  "    matches.className = 'camp-matches';",
  "    matches.id = 'camp-matches-' + level;",
  "    matches.setAttribute('aria-label', 'Matching ' + labels[level].toLowerCase() + ' choices');",
  "    status.className = 'option-search-status';",
  "    status.setAttribute('role', 'status');",
  "    search.setAttribute('aria-controls', matches.id);",
  "    search.type = 'search';",
  "    input.setAttribute('aria-label', input.getAttribute('aria-label') || 'Exact ' + labels[level].toLowerCase());",
  "    search.autocomplete = 'off';",
  "    search.placeholder = 'Search ' + labels[level].toLowerCase();",
  "    search.setAttribute('aria-label', search.placeholder);",
  "    select.setAttribute('aria-label', labels[level] + ' options');",
  "    hint.textContent = formats[level];",
  "    hint.className = 'option-search-status';",
  "    hint.id = 'camp-format-' + level;",
  "    input.setAttribute('aria-describedby', [input.getAttribute('aria-describedby'),hint.id].filter(Boolean).join(' '));",
  "    group.append(search, status, matches, select, hint);",
  "    input.before(group);",
  "    controls[level] = {group,search,select,hint,matches,status,required:input.required,manual:false};",
  "    search.addEventListener('input', () => fill(level, select.value));",
  "    group.addEventListener('keydown', event => {",
  "      if (event.isComposing) return;",
  "      if (event.key === 'Escape' && !matches.hidden) {",
  "        event.preventDefault();",
  "        event.stopPropagation();",
  "        search.value = '';",
  "        fill(level, select.value);",
  "        search.focus();",
  "      } else if (event.target === search && ['Enter', 'ArrowDown'].includes(event.key)) {",
  "        event.preventDefault();",
  "        const first = matches.querySelector('button');",
  "        if (first) first.focus();",
  "        else select.focus();",
  "      }",
  "    });",
  "    select.addEventListener('change', () => {",
  "      controls[level].manual = select.value === other;",
  "      input.value = controls[level].manual ? '' : select.value;",
  "      search.value = '';",
  "      for (const child of levels.slice(index + 1)) {",
  "        inputs[child].value = '';",
  "        controls[child].search.value = '';",
  "        controls[child].manual = false;",
  "      }",
  "      sync(true);",
  "      notify(input);",
  "      if (controls[level].manual) input.focus();",
  "    });",
  "    input.addEventListener('input', () => {",
  "      if (enabled()) {",
  "        for (const child of levels.slice(index + 1)) {",
  "          inputs[child].value = '';",
  "          controls[child].manual = false;",
  "          controls[child].search.value = '';",
  "        }",
  "      }",
  "      sync(true);",
  "    });",
  "  }",
  "  if (upazila) upazila.addEventListener('input', () => {",
  "    for (const level of levels) {",
  "      inputs[level].value = '';",
  "      controls[level].search.value = '';",
  "      controls[level].manual = false;",
  "    }",
  "    sync(true);",
  "  });",
  "  sync();",
  "  return sync;",
  "}",
  "",
  "const whoWhzReference = {",
  "  \"wfl-boys\": {\"start\":450,\"l\":-0.3521,\"ms\":[[2.441,0.09182],[2.4577,0.09176],[2.4744,0.0917],[2.4911,0.09164],[2.5078,0.09159],[2.5244,0.09153],[2.5411,0.09147],[2.5578,0.09141],[2.5744,0.09135],[2.5911,0.09129],[2.6077,0.09124],[2.6244,0.09118],[2.6411,0.09112],[2.6578,0.09106],[2.6745,0.091],[2.6913,0.09094],[2.7081,0.09088],[2.7249,0.09083],[2.7417,0.09077],[2.7586,0.09071],[2.7755,0.09065],[2.7925,0.09059],[2.8095,0.09053],[2.8266,0.09047],[2.8437,0.09042],[2.8609,0.09036],[2.8782,0.0903],[2.8955,0.09024],[2.9129,0.09018],[2.9304,0.09012],[2.948,0.09007],[2.9657,0.09001],[2.9835,0.08995],[3.0014,0.08989],[3.0195,0.08983],[3.0377,0.08977],[3.056,0.08972],[3.0745,0.08966],[3.0931,0.0896],[3.1119,0.08954],[3.1308,0.08948],[3.1499,0.08943],[3.1691,0.08937],[3.1884,0.08931],[3.2079,0.08925],[3.2276,0.08919],[3.2473,0.08913],[3.2672,0.08908],[3.2873,0.08902],[3.3075,0.08896],[3.3278,0.0889],[3.3482,0.08884],[3.3688,0.08878],[3.3894,0.08872],[3.4102,0.08867],[3.4311,0.08861],[3.4522,0.08855],[3.4733,0.08849],[3.4946,0.08843],[3.5161,0.08837],[3.5376,0.08831],[3.5593,0.08825],[3.5812,0.08819],[3.6032,0.08813],[3.6254,0.08807],[3.6477,0.08801],[3.6702,0.08795],[3.6929,0.08789],[3.7157,0.08783],[3.7388,0.08777],[3.762,0.08771],[3.7855,0.08765],[3.8092,0.08759],[3.833,0.08753],[3.8571,0.08747],[3.8814,0.08741],[3.9059,0.08735],[3.9306,0.08729],[3.9555,0.08723],[3.9806,0.08717],[4.006,0.08711],[4.0315,0.08705],[4.0572,0.08699],[4.0831,0.08693],[4.1092,0.08687],[4.1354,0.08681],[4.1619,0.08675],[4.1885,0.08669],[4.2153,0.08663],[4.2422,0.08657],[4.2693,0.08651],[4.2965,0.08645],[4.3239,0.08639],[4.3513,0.08633],[4.3789,0.08627],[4.4066,0.08621],[4.4344,0.08615],[4.4623,0.0861],[4.4903,0.08604],[4.5185,0.08598],[4.5467,0.08592],[4.575,0.08586],[4.6034,0.0858],[4.6319,0.08575],[4.6605,0.08569],[4.6892,0.08563],[4.718,0.08558],[4.7469,0.08552],[4.7758,0.08546],[4.8048,0.08541],[4.8338,0.08535],[4.8629,0.08529],[4.892,0.08524],[4.9212,0.08518],[4.9504,0.08513],[4.9796,0.08507],[5.0088,0.08502],[5.0381,0.08497],[5.0673,0.08491],[5.0966,0.08486],[5.1259,0.08481],[5.1551,0.08475],[5.1844,0.0847],[5.2137,0.08465],[5.2429,0.0846],[5.2721,0.08455],[5.3014,0.08449],[5.3306,0.08444],[5.3598,0.08439],[5.3889,0.08434],[5.418,0.0843],[5.4471,0.08425],[5.4762,0.0842],[5.5053,0.08415],[5.5343,0.0841],[5.5632,0.08406],[5.5922,0.08401],[5.621,0.08397],[5.6499,0.08392],[5.6787,0.08388],[5.7074,0.08383],[5.7361,0.08379],[5.7647,0.08375],[5.7933,0.0837],[5.8217,0.08366],[5.8501,0.08362],[5.8784,0.08358],[5.9067,0.08354],[5.9348,0.0835],[5.9628,0.08346],[5.9907,0.08342],[6.0185,0.08339],[6.0461,0.08335],[6.0737,0.08331],[6.1011,0.08328],[6.1284,0.08324],[6.1556,0.08321],[6.1827,0.08317],[6.2096,0.08314],[6.2365,0.08311],[6.2632,0.08308],[6.2899,0.08304],[6.3164,0.08301],[6.3428,0.08298],[6.3692,0.08295],[6.3954,0.08292],[6.4215,0.0829],[6.4475,0.08287],[6.4735,0.08284],[6.4993,0.08281],[6.5251,0.08279],[6.5508,0.08276],[6.5764,0.08273],[6.6019,0.08271],[6.6273,0.08268],[6.6527,0.08266],[6.678,0.08264],[6.7033,0.08261],[6.7284,0.08259],[6.7535,0.08257],[6.7786,0.08255],[6.8035,0.08253],[6.8285,0.08251],[6.8533,0.08249],[6.8781,0.08247],[6.9028,0.08245],[6.9275,0.08243],[6.9521,0.08241],[6.9766,0.0824],[7.0011,0.08238],[7.0255,0.08236],[7.0499,0.08235],[7.0742,0.08233],[7.0984,0.08232],[7.1226,0.0823],[7.1467,0.08229],[7.1708,0.08228],[7.1948,0.08227],[7.2188,0.08225],[7.2427,0.08224],[7.2666,0.08223],[7.2905,0.08222],[7.3143,0.08221],[7.338,0.0822],[7.3617,0.08219],[7.3854,0.08218],[7.4091,0.08218],[7.4327,0.08217],[7.4563,0.08216],[7.4799,0.08216],[7.5034,0.08215],[7.5269,0.08214],[7.5504,0.08214],[7.5738,0.08214],[7.5973,0.08213],[7.6206,0.08213],[7.644,0.08213],[7.6673,0.08212],[7.6906,0.08212],[7.7138,0.08212],[7.737,0.08212],[7.7602,0.08212],[7.7834,0.08212],[7.8065,0.08212],[7.8296,0.08212],[7.8526,0.08212],[7.8757,0.08212],[7.8986,0.08213],[7.9216,0.08213],[7.9445,0.08213],[7.9674,0.08214],[7.9903,0.08214],[8.0132,0.08214],[8.036,0.08215],[8.0588,0.08215],[8.0816,0.08216],[8.1044,0.08217],[8.1272,0.08217],[8.15,0.08218],[8.1727,0.08219],[8.1955,0.08219],[8.2183,0.0822],[8.241,0.08221],[8.2638,0.08222],[8.2865,0.08223],[8.3092,0.08224],[8.332,0.08225],[8.3547,0.08226],[8.3774,0.08227],[8.4001,0.08228],[8.4227,0.08229],[8.4454,0.0823],[8.468,0.08231],[8.4906,0.08232],[8.5132,0.08233],[8.5358,0.08235],[8.5583,0.08236],[8.5808,0.08237],[8.6032,0.08238],[8.6257,0.0824],[8.648,0.08241],[8.6704,0.08242],[8.6927,0.08243],[8.715,0.08245],[8.7372,0.08246],[8.7594,0.08248],[8.7815,0.08249],[8.8036,0.0825],[8.8257,0.08252],[8.8477,0.08253],[8.8697,0.08254],[8.8916,0.08256],[8.9135,0.08257],[8.9353,0.08259],[8.9571,0.0826],[8.9788,0.08262],[9.0005,0.08263],[9.0221,0.08264],[9.0436,0.08266],[9.0651,0.08267],[9.0865,0.08269],[9.1079,0.0827],[9.1292,0.08272],[9.1504,0.08273],[9.1716,0.08274],[9.1927,0.08276],[9.2137,0.08277],[9.2347,0.08278],[9.2557,0.0828],[9.2766,0.08281],[9.2974,0.08283],[9.3182,0.08284],[9.339,0.08285],[9.3597,0.08287],[9.3803,0.08288],[9.401,0.08289],[9.4215,0.0829],[9.442,0.08292],[9.4625,0.08293],[9.4829,0.08294],[9.5032,0.08295],[9.5235,0.08297],[9.5438,0.08298],[9.5639,0.08299],[9.5841,0.083],[9.6041,0.08301],[9.6241,0.08302],[9.644,0.08303],[9.6639,0.08305],[9.6836,0.08306],[9.7033,0.08307],[9.723,0.08307],[9.7425,0.08308],[9.762,0.08309],[9.7814,0.0831],[9.8007,0.08311],[9.82,0.08312],[9.8392,0.08312],[9.8583,0.08313],[9.8773,0.08314],[9.8963,0.08314],[9.9152,0.08315],[9.9341,0.08315],[9.9528,0.08316],[9.9716,0.08316],[9.9902,0.08317],[10.0088,0.08317],[10.0274,0.08317],[10.0459,0.08318],[10.0643,0.08318],[10.0827,0.08318],[10.1011,0.08318],[10.1194,0.08318],[10.1377,0.08318],[10.1559,0.08318],[10.1741,0.08318],[10.1923,0.08317],[10.2105,0.08317],[10.2286,0.08317],[10.2468,0.08316],[10.2649,0.08316],[10.2831,0.08315],[10.3012,0.08315],[10.3194,0.08314],[10.3376,0.08313],[10.3558,0.08313],[10.3741,0.08312],[10.3923,0.08311],[10.4107,0.0831],[10.4291,0.08309],[10.4475,0.08308],[10.466,0.08307],[10.4845,0.08305],[10.5031,0.08304],[10.5217,0.08303],[10.5405,0.08301],[10.5592,0.083],[10.5781,0.08298],[10.597,0.08297],[10.6161,0.08295],[10.6352,0.08293],[10.6544,0.08291],[10.6737,0.0829],[10.6931,0.08288],[10.7126,0.08286],[10.7322,0.08284],[10.752,0.08282],[10.7718,0.08279],[10.7918,0.08277],[10.8119,0.08275],[10.8321,0.08273],[10.8524,0.0827],[10.8728,0.08268],[10.8934,0.08265],[10.9142,0.08263],[10.935,0.0826],[10.956,0.08258],[10.9772,0.08255],[10.9985,0.08252],[11.0199,0.08249],[11.0415,0.08246],[11.0632,0.08244],[11.0851,0.08241],[11.1071,0.08238],[11.1293,0.08235],[11.1516,0.08231],[11.174,0.08228],[11.1966,0.08225],[11.2193,0.08222],[11.2422,0.08219],[11.2651,0.08215],[11.2882,0.08212],[11.3114,0.08209],[11.3347,0.08205],[11.3581,0.08202],[11.3817,0.08198],[11.4053,0.08195],[11.429,0.08191],[11.4529,0.08188],[11.4768,0.08184],[11.5007,0.08181],[11.5248,0.08177],[11.549,0.08174],[11.5732,0.0817],[11.5975,0.08166],[11.6218,0.08163],[11.6462,0.08159],[11.6707,0.08156],[11.6952,0.08152],[11.7198,0.08148],[11.7444,0.08145],[11.769,0.08141],[11.7937,0.08138],[11.8184,0.08134],[11.8431,0.08131],[11.8678,0.08128],[11.8926,0.08124],[11.9173,0.08121],[11.9421,0.08118],[11.9668,0.08114],[11.9916,0.08111],[12.0163,0.08108],[12.0411,0.08105],[12.0658,0.08102],[12.0905,0.08099],[12.1152,0.08096],[12.1398,0.08093],[12.1645,0.0809],[12.1891,0.08087],[12.2136,0.08084],[12.2382,0.08082],[12.2627,0.08079],[12.2871,0.08076],[12.3116,0.08074],[12.336,0.08071],[12.3603,0.08069],[12.3846,0.08067],[12.4089,0.08064],[12.4332,0.08062],[12.4574,0.0806],[12.4815,0.08058],[12.5057,0.08056],[12.5298,0.08054],[12.5538,0.08052],[12.5778,0.0805],[12.6017,0.08048],[12.6257,0.08047],[12.6495,0.08045],[12.6734,0.08044],[12.6972,0.08042],[12.7209,0.08041],[12.7446,0.08039],[12.7683,0.08038],[12.792,0.08037],[12.8156,0.08035],[12.8392,0.08034],[12.8628,0.08033],[12.8864,0.08032],[12.9099,0.08031],[12.9334,0.0803],[12.9569,0.0803],[12.9804,0.08029],[13.0038,0.08028],[13.0273,0.08027],[13.0507,0.08027],[13.0742,0.08026],[13.0976,0.08026],[13.1209,0.08025],[13.1443,0.08025],[13.1677,0.08025],[13.191,0.08025],[13.2143,0.08025],[13.2376,0.08024],[13.2609,0.08024],[13.2842,0.08024],[13.3075,0.08025],[13.3308,0.08025],[13.3541,0.08025],[13.3773,0.08025],[13.4006,0.08026],[13.4239,0.08026],[13.4472,0.08027],[13.4705,0.08027],[13.4937,0.08028],[13.5171,0.08028],[13.5404,0.08029],[13.5637,0.0803],[13.587,0.08031],[13.6104,0.08032],[13.6338,0.08033],[13.6572,0.08034],[13.6806,0.08035],[13.7041,0.08036],[13.7275,0.08037],[13.751,0.08038],[13.7746,0.0804],[13.7981,0.08041],[13.8217,0.08043],[13.8454,0.08044],[13.8691,0.08046],[13.8928,0.08047],[13.9165,0.08049],[13.9403,0.08051],[13.9642,0.08052],[13.9881,0.08054],[14.012,0.08056],[14.036,0.08058],[14.06,0.0806],[14.0841,0.08062],[14.1083,0.08064],[14.1325,0.08067],[14.1567,0.08069],[14.1811,0.08071],[14.2055,0.08073],[14.2299,0.08076],[14.2544,0.08078],[14.279,0.08081],[14.3037,0.08083],[14.3284,0.08086],[14.3533,0.08089],[14.3782,0.08092],[14.4031,0.08094],[14.4282,0.08097],[14.4533,0.081],[14.4785,0.08103],[14.5038,0.08106],[14.5292,0.08109],[14.5547,0.08112],[14.5802,0.08116],[14.6058,0.08119],[14.6316,0.08122],[14.6574,0.08125],[14.6832,0.08129],[14.7092,0.08132],[14.7353,0.08136],[14.7614,0.08139],[14.7877,0.08143],[14.814,0.08146],[14.8404,0.0815],[14.8669,0.08154],[14.8934,0.08157],[14.9201,0.08161],[14.9468,0.08165],[14.9736,0.08169],[15.0005,0.08173],[15.0275,0.08177],[15.0546,0.08181],[15.0818,0.08185],[15.109,0.08189],[15.1363,0.08194],[15.1637,0.08198],[15.1912,0.08202],[15.2187,0.08206],[15.2463,0.08211],[15.274,0.08215],[15.3018,0.0822],[15.3297,0.08224],[15.3576,0.08229],[15.3856,0.08233],[15.4137,0.08238],[15.4419,0.08243],[15.4701,0.08247],[15.4985,0.08252],[15.5268,0.08257],[15.5553,0.08262],[15.5838,0.08267],[15.6125,0.08272],[15.6412,0.08277],[15.6699,0.08281],[15.6987,0.08287],[15.7276,0.08292],[15.7566,0.08297],[15.7857,0.08302],[15.8148,0.08307],[15.844,0.08312],[15.8732,0.08317],[15.9026,0.08322],[15.932,0.08328],[15.9615,0.08333],[15.991,0.08338],[16.0206,0.08343],[16.0503,0.08349],[16.0801,0.08354],[16.1099,0.08359],[16.1398,0.08365],[16.1697,0.0837],[16.1997,0.08376],[16.2298,0.08381],[16.26,0.08386],[16.2902,0.08392],[16.3204,0.08397],[16.3508,0.08403],[16.3812,0.08408],[16.4117,0.08414],[16.4422,0.08419],[16.4728,0.08425],[16.5035,0.08431],[16.5342,0.08436],[16.565,0.08442],[16.5959,0.08447],[16.6268,0.08453],[16.6579,0.08458],[16.6889,0.08464],[16.7201,0.0847],[16.7513,0.08475],[16.7826,0.08481],[16.8139,0.08487],[16.8454,0.08493],[16.8769,0.08498],[16.9084,0.08504],[16.9401,0.0851],[16.9718,0.08516],[17.0036,0.08521],[17.0355,0.08527],[17.0674,0.08533],[17.0995,0.08539],[17.1316,0.08545],[17.1637,0.08551],[17.196,0.08557],[17.2283,0.08562],[17.2607,0.08568],[17.2931,0.08574],[17.3256,0.0858],[17.3582,0.08586],[17.3909,0.08592],[17.4237,0.08599],[17.4565,0.08605],[17.4894,0.08611],[17.5224,0.08617],[17.5554,0.08623],[17.5885,0.08629],[17.6217,0.08635],[17.655,0.08641],[17.6884,0.08648],[17.7218,0.08654],[17.7553,0.0866],[17.7889,0.08666],[17.8226,0.08673],[17.8564,0.08679],[17.8903,0.08685],[17.9242,0.08691],[17.9583,0.08698],[17.9924,0.08704],[18.0267,0.0871],[18.061,0.08717],[18.0954,0.08723],[18.1299,0.0873],[18.1645,0.08736],[18.1992,0.08742],[18.234,0.08749],[18.2689,0.08755]]},",
  "  \"wfl-girls\": {\"start\":450,\"l\":-0.3833,\"ms\":[[2.4607,0.09029],[2.4777,0.0903],[2.4947,0.0903],[2.5117,0.09031],[2.5287,0.09032],[2.5457,0.09033],[2.5627,0.09033],[2.5797,0.09034],[2.5967,0.09035],[2.6137,0.09036],[2.6306,0.09037],[2.6476,0.09037],[2.6646,0.09038],[2.6816,0.09039],[2.6986,0.0904],[2.7155,0.0904],[2.7326,0.09041],[2.7496,0.09042],[2.7666,0.09043],[2.7837,0.09044],[2.8007,0.09044],[2.8179,0.09045],[2.835,0.09046],[2.8522,0.09047],[2.8694,0.09047],[2.8867,0.09048],[2.9041,0.09049],[2.9215,0.0905],[2.939,0.0905],[2.9565,0.09051],[2.9741,0.09052],[2.9918,0.09053],[3.0096,0.09054],[3.0275,0.09054],[3.0455,0.09055],[3.0636,0.09056],[3.0818,0.09057],[3.1001,0.09057],[3.1186,0.09058],[3.1372,0.09059],[3.156,0.0906],[3.1749,0.09061],[3.1939,0.09061],[3.2131,0.09062],[3.2325,0.09063],[3.252,0.09064],[3.2717,0.09065],[3.2915,0.09065],[3.3114,0.09066],[3.3316,0.09067],[3.3518,0.09068],[3.3723,0.09069],[3.3929,0.09069],[3.4136,0.0907],[3.4346,0.09071],[3.4557,0.09072],[3.4769,0.09073],[3.4983,0.09074],[3.5199,0.09074],[3.5417,0.09075],[3.5636,0.09076],[3.5856,0.09077],[3.6078,0.09078],[3.6302,0.09079],[3.6527,0.0908],[3.6754,0.0908],[3.6982,0.09081],[3.7212,0.09082],[3.7444,0.09083],[3.7677,0.09084],[3.7911,0.09085],[3.8147,0.09086],[3.8385,0.09086],[3.8623,0.09087],[3.8863,0.09088],[3.9105,0.09089],[3.9348,0.0909],[3.9592,0.09091],[3.9837,0.09092],[4.0084,0.09093],[4.0332,0.09093],[4.0581,0.09094],[4.0832,0.09095],[4.1084,0.09096],[4.1337,0.09097],[4.1591,0.09098],[4.1846,0.09099],[4.2102,0.09099],[4.2359,0.091],[4.2617,0.09101],[4.2875,0.09102],[4.3135,0.09103],[4.3395,0.09104],[4.3655,0.09105],[4.3917,0.09105],[4.4179,0.09106],[4.4442,0.09107],[4.4705,0.09108],[4.4969,0.09109],[4.5233,0.09109],[4.5498,0.0911],[4.5763,0.09111],[4.6029,0.09112],[4.6295,0.09113],[4.6561,0.09113],[4.6827,0.09114],[4.7094,0.09115],[4.7361,0.09116],[4.7628,0.09116],[4.7895,0.09117],[4.8162,0.09118],[4.843,0.09119],[4.8697,0.09119],[4.8964,0.0912],[4.9232,0.09121],[4.95,0.09121],[4.9767,0.09122],[5.0034,0.09123],[5.0302,0.09123],[5.0569,0.09124],[5.0837,0.09125],[5.1104,0.09125],[5.1371,0.09126],[5.1639,0.09126],[5.1906,0.09127],[5.2173,0.09128],[5.244,0.09128],[5.2707,0.09129],[5.2974,0.09129],[5.324,0.0913],[5.3507,0.0913],[5.3773,0.09131],[5.4039,0.09131],[5.4304,0.09131],[5.4569,0.09132],[5.4834,0.09132],[5.5098,0.09133],[5.5362,0.09133],[5.5625,0.09133],[5.5888,0.09134],[5.6151,0.09134],[5.6413,0.09134],[5.6674,0.09135],[5.6935,0.09135],[5.7195,0.09135],[5.7454,0.09135],[5.7713,0.09136],[5.7971,0.09136],[5.8229,0.09136],[5.8485,0.09136],[5.8742,0.09136],[5.8997,0.09136],[5.9252,0.09137],[5.9507,0.09137],[5.9761,0.09137],[6.0014,0.09137],[6.0266,0.09137],[6.0518,0.09137],[6.0769,0.09137],[6.102,0.09137],[6.127,0.09137],[6.1519,0.09137],[6.1768,0.09136],[6.2017,0.09136],[6.2264,0.09136],[6.2511,0.09136],[6.2758,0.09136],[6.3004,0.09136],[6.3249,0.09135],[6.3494,0.09135],[6.3738,0.09135],[6.3981,0.09135],[6.4224,0.09134],[6.4466,0.09134],[6.4708,0.09134],[6.4948,0.09133],[6.5189,0.09133],[6.5429,0.09133],[6.5668,0.09132],[6.5906,0.09132],[6.6144,0.09131],[6.6382,0.09131],[6.6619,0.0913],[6.6856,0.0913],[6.7092,0.09129],[6.7328,0.09129],[6.7563,0.09128],[6.7798,0.09128],[6.8033,0.09127],[6.8267,0.09127],[6.8501,0.09126],[6.8734,0.09125],[6.8967,0.09125],[6.9199,0.09124],[6.9431,0.09123],[6.9662,0.09123],[6.9893,0.09122],[7.0124,0.09121],[7.0354,0.0912],[7.0583,0.0912],[7.0812,0.09119],[7.1041,0.09118],[7.1269,0.09117],[7.1497,0.09116],[7.1724,0.09116],[7.195,0.09115],[7.2177,0.09114],[7.2402,0.09113],[7.2627,0.09112],[7.2852,0.09111],[7.3076,0.0911],[7.33,0.09109],[7.3523,0.09109],[7.3745,0.09108],[7.3967,0.09107],[7.4189,0.09106],[7.441,0.09105],[7.463,0.09104],[7.485,0.09103],[7.5069,0.09102],[7.5288,0.09101],[7.5507,0.091],[7.5724,0.09099],[7.5942,0.09098],[7.6158,0.09097],[7.6375,0.09096],[7.659,0.09095],[7.6806,0.09094],[7.702,0.09093],[7.7234,0.09091],[7.7448,0.0909],[7.7661,0.09089],[7.7874,0.09088],[7.8086,0.09087],[7.8298,0.09086],[7.8509,0.09085],[7.872,0.09084],[7.893,0.09083],[7.914,0.09082],[7.935,0.0908],[7.9559,0.09079],[7.9768,0.09078],[7.9976,0.09077],[8.0184,0.09076],[8.0392,0.09075],[8.0599,0.09074],[8.0806,0.09072],[8.1012,0.09071],[8.1218,0.0907],[8.1424,0.09069],[8.163,0.09068],[8.1835,0.09067],[8.2039,0.09065],[8.2244,0.09064],[8.2448,0.09063],[8.2651,0.09062],[8.2855,0.09061],[8.3058,0.09059],[8.3261,0.09058],[8.3464,0.09057],[8.3666,0.09056],[8.3869,0.09055],[8.4071,0.09053],[8.4273,0.09052],[8.4474,0.09051],[8.4676,0.0905],[8.4877,0.09048],[8.5078,0.09047],[8.5278,0.09046],[8.5479,0.09045],[8.5679,0.09043],[8.5879,0.09042],[8.6078,0.09041],[8.6277,0.0904],[8.6476,0.09039],[8.6674,0.09037],[8.6872,0.09036],[8.707,0.09035],[8.7267,0.09034],[8.7464,0.09032],[8.7661,0.09031],[8.7857,0.0903],[8.8053,0.09028],[8.8248,0.09027],[8.8443,0.09026],[8.8638,0.09025],[8.8831,0.09023],[8.9025,0.09022],[8.9217,0.09021],[8.941,0.0902],[8.9601,0.09018],[8.9792,0.09017],[8.9983,0.09016],[9.0173,0.09014],[9.0363,0.09013],[9.0552,0.09012],[9.074,0.09011],[9.0928,0.09009],[9.1116,0.09008],[9.1303,0.09007],[9.149,0.09005],[9.1676,0.09004],[9.1862,0.09003],[9.2048,0.09001],[9.2233,0.09],[9.2418,0.08999],[9.2602,0.08997],[9.2786,0.08996],[9.297,0.08995],[9.3154,0.08993],[9.3337,0.08992],[9.352,0.08991],[9.3703,0.08989],[9.3886,0.08988],[9.4069,0.08987],[9.4252,0.08985],[9.4435,0.08984],[9.4617,0.08983],[9.48,0.08981],[9.4983,0.0898],[9.5166,0.08979],[9.535,0.08977],[9.5533,0.08976],[9.5717,0.08975],[9.5901,0.08973],[9.6086,0.08972],[9.6271,0.08971],[9.6456,0.08969],[9.6642,0.08968],[9.6828,0.08966],[9.7015,0.08965],[9.7202,0.08964],[9.739,0.08963],[9.7578,0.08961],[9.7767,0.0896],[9.7957,0.08959],[9.8147,0.08957],[9.8338,0.08956],[9.853,0.08955],[9.8722,0.08953],[9.8915,0.08952],[9.9109,0.08951],[9.9303,0.0895],[9.9499,0.08948],[9.9695,0.08947],[9.9892,0.08946],[10.009,0.08945],[10.0289,0.08943],[10.0489,0.08942],[10.069,0.08941],[10.0891,0.0894],[10.1094,0.08939],[10.1298,0.08937],[10.1503,0.08936],[10.1709,0.08935],[10.1916,0.08934],[10.2123,0.08933],[10.2332,0.08932],[10.2542,0.0893],[10.2753,0.08929],[10.2965,0.08928],[10.3178,0.08927],[10.3393,0.08926],[10.3608,0.08925],[10.3824,0.08924],[10.4041,0.08923],[10.4258,0.08922],[10.4477,0.08921],[10.4697,0.0892],[10.4918,0.08919],[10.514,0.08918],[10.5363,0.08917],[10.5586,0.08916],[10.5811,0.08915],[10.6037,0.08915],[10.6263,0.08914],[10.6491,0.08913],[10.6719,0.08912],[10.6948,0.08911],[10.7178,0.0891],[10.741,0.0891],[10.7641,0.08909],[10.7874,0.08908],[10.8108,0.08907],[10.8343,0.08907],[10.8578,0.08906],[10.8814,0.08905],[10.9051,0.08905],[10.9289,0.08904],[10.9527,0.08903],[10.9767,0.08903],[11.0007,0.08902],[11.0248,0.08902],[11.0489,0.08901],[11.0731,0.08901],[11.0974,0.089],[11.1218,0.089],[11.1462,0.08899],[11.1707,0.08899],[11.1952,0.08899],[11.2198,0.08898],[11.2444,0.08898],[11.2691,0.08897],[11.2939,0.08897],[11.3187,0.08897],[11.3435,0.08897],[11.3684,0.08896],[11.3934,0.08896],[11.4183,0.08896],[11.4434,0.08896],[11.4684,0.08895],[11.4935,0.08895],[11.5186,0.08895],[11.5437,0.08895],[11.5689,0.08895],[11.594,0.08895],[11.6192,0.08895],[11.6444,0.08895],[11.6696,0.08895],[11.6948,0.08895],[11.7201,0.08895],[11.7453,0.08895],[11.7705,0.08895],[11.7957,0.08895],[11.8209,0.08895],[11.8461,0.08895],[11.8713,0.08896],[11.8965,0.08896],[11.9217,0.08896],[11.9468,0.08896],[11.972,0.08896],[11.9971,0.08897],[12.0223,0.08897],[12.0474,0.08897],[12.0725,0.08898],[12.0976,0.08898],[12.1227,0.08898],[12.1478,0.08899],[12.1728,0.08899],[12.1978,0.089],[12.2229,0.089],[12.2479,0.08901],[12.2729,0.08901],[12.2978,0.08902],[12.3228,0.08902],[12.3477,0.08903],[12.3727,0.08903],[12.3976,0.08904],[12.4225,0.08904],[12.4474,0.08905],[12.4723,0.08906],[12.4971,0.08906],[12.522,0.08907],[12.5468,0.08908],[12.5717,0.08909],[12.5965,0.08909],[12.6213,0.0891],[12.6461,0.08911],[12.6709,0.08912],[12.6957,0.08912],[12.7205,0.08913],[12.7453,0.08914],[12.77,0.08915],[12.7948,0.08916],[12.8196,0.08917],[12.8443,0.08918],[12.8691,0.08919],[12.8939,0.0892],[12.9186,0.08921],[12.9434,0.08922],[12.9681,0.08923],[12.9929,0.08924],[13.0177,0.08925],[13.0424,0.08926],[13.0672,0.08927],[13.092,0.08928],[13.1167,0.0893],[13.1415,0.08931],[13.1663,0.08932],[13.1911,0.08933],[13.2158,0.08934],[13.2406,0.08936],[13.2654,0.08937],[13.2902,0.08938],[13.3151,0.0894],[13.3399,0.08941],[13.3647,0.08942],[13.3896,0.08944],[13.4145,0.08945],[13.4394,0.08947],[13.4643,0.08948],[13.4892,0.08949],[13.5142,0.08951],[13.5391,0.08952],[13.5641,0.08954],[13.5892,0.08955],[13.6142,0.08957],[13.6393,0.08959],[13.6644,0.0896],[13.6895,0.08962],[13.7146,0.08963],[13.7398,0.08965],[13.765,0.08967],[13.7902,0.08968],[13.8155,0.0897],[13.8408,0.08972],[13.8661,0.08974],[13.8914,0.08975],[13.9168,0.08977],[13.9422,0.08979],[13.9676,0.08981],[13.9931,0.08983],[14.0186,0.08984],[14.0441,0.08986],[14.0697,0.08988],[14.0953,0.0899],[14.1209,0.08992],[14.1466,0.08994],[14.1724,0.08996],[14.1981,0.08998],[14.2239,0.09],[14.2498,0.09002],[14.2757,0.09004],[14.3016,0.09006],[14.3276,0.09008],[14.3537,0.0901],[14.3798,0.09012],[14.4059,0.09015],[14.4321,0.09017],[14.4584,0.09019],[14.4848,0.09021],[14.5112,0.09023],[14.5376,0.09026],[14.5642,0.09028],[14.5908,0.0903],[14.6174,0.09033],[14.6442,0.09035],[14.671,0.09037],[14.6979,0.0904],[14.7248,0.09042],[14.7519,0.09044],[14.779,0.09047],[14.8062,0.09049],[14.8334,0.09052],[14.8608,0.09054],[14.8882,0.09057],[14.9157,0.09059],[14.9434,0.09062],[14.9711,0.09064],[14.9989,0.09067],[15.0267,0.09069],[15.0547,0.09072],[15.0828,0.09075],[15.1109,0.09077],[15.1392,0.0908],[15.1676,0.09083],[15.196,0.09085],[15.2246,0.09088],[15.2532,0.09091],[15.2819,0.09093],[15.3108,0.09096],[15.3397,0.09099],[15.3687,0.09102],[15.3979,0.09105],[15.4271,0.09107],[15.4564,0.0911],[15.4858,0.09113],[15.5154,0.09116],[15.545,0.09119],[15.5747,0.09122],[15.6046,0.09125],[15.6345,0.09128],[15.6646,0.09131],[15.6947,0.09133],[15.725,0.09136],[15.7553,0.09139],[15.7858,0.09142],[15.8164,0.09146],[15.847,0.09149],[15.8778,0.09152],[15.9087,0.09155],[15.9396,0.09158],[15.9707,0.09161],[16.0019,0.09164],[16.0332,0.09167],[16.0645,0.0917],[16.096,0.09173],[16.1276,0.09177],[16.1593,0.0918],[16.191,0.09183],[16.2229,0.09186],[16.2549,0.0919],[16.287,0.09193],[16.3191,0.09196],[16.3514,0.09199],[16.3837,0.09203],[16.4162,0.09206],[16.4488,0.09209],[16.4814,0.09213],[16.5142,0.09216],[16.547,0.09219],[16.58,0.09223],[16.6131,0.09226],[16.6462,0.09229],[16.6795,0.09233],[16.7129,0.09236],[16.7464,0.0924],[16.78,0.09243],[16.8137,0.09247],[16.8475,0.0925],[16.8814,0.09254],[16.9154,0.09257],[16.9496,0.09261],[16.9838,0.09264],[17.0182,0.09268],[17.0527,0.09271],[17.0873,0.09275],[17.122,0.09278],[17.1569,0.09282],[17.1918,0.09286],[17.2269,0.09289],[17.262,0.09293],[17.2973,0.09296],[17.3327,0.093],[17.3683,0.09304],[17.4039,0.09307],[17.4397,0.09311],[17.4755,0.09315],[17.5115,0.09318],[17.5476,0.09322],[17.5839,0.09326],[17.6202,0.09329],[17.6567,0.09333],[17.6932,0.09337],[17.7299,0.09341],[17.7668,0.09344],[17.8037,0.09348],[17.8407,0.09352],[17.8779,0.09356],[17.9152,0.09359],[17.9526,0.09363],[17.9901,0.09367],[18.0277,0.09371],[18.0654,0.09375],[18.1033,0.09378],[18.1412,0.09382],[18.1792,0.09386],[18.2174,0.0939],[18.2556,0.09394],[18.294,0.09397],[18.3324,0.09401]]},",
  "  \"wfh-boys\": {\"start\":650,\"l\":-0.3521,\"ms\":[[7.4327,0.08217],[7.4563,0.08216],[7.4799,0.08216],[7.5034,0.08215],[7.5269,0.08214],[7.5504,0.08214],[7.5738,0.08214],[7.5973,0.08213],[7.6206,0.08213],[7.644,0.08213],[7.6673,0.08212],[7.6906,0.08212],[7.7138,0.08212],[7.737,0.08212],[7.7602,0.08212],[7.7834,0.08212],[7.8065,0.08212],[7.8296,0.08212],[7.8526,0.08212],[7.8757,0.08212],[7.8986,0.08213],[7.9216,0.08213],[7.9445,0.08213],[7.9674,0.08214],[7.9903,0.08214],[8.0132,0.08214],[8.036,0.08215],[8.0588,0.08215],[8.0816,0.08216],[8.1044,0.08217],[8.1272,0.08217],[8.15,0.08218],[8.1727,0.08219],[8.1955,0.08219],[8.2183,0.0822],[8.241,0.08221],[8.2638,0.08222],[8.2865,0.08223],[8.3092,0.08224],[8.332,0.08225],[8.3547,0.08226],[8.3774,0.08227],[8.4001,0.08228],[8.4227,0.08229],[8.4454,0.0823],[8.468,0.08231],[8.4906,0.08232],[8.5132,0.08233],[8.5358,0.08235],[8.5583,0.08236],[8.5808,0.08237],[8.6032,0.08238],[8.6257,0.0824],[8.648,0.08241],[8.6704,0.08242],[8.6927,0.08243],[8.715,0.08245],[8.7372,0.08246],[8.7594,0.08248],[8.7815,0.08249],[8.8036,0.0825],[8.8257,0.08252],[8.8477,0.08253],[8.8697,0.08254],[8.8916,0.08256],[8.9135,0.08257],[8.9353,0.08259],[8.9571,0.0826],[8.9788,0.08262],[9.0005,0.08263],[9.0221,0.08264],[9.0436,0.08266],[9.0651,0.08267],[9.0865,0.08269],[9.1079,0.0827],[9.1292,0.08272],[9.1504,0.08273],[9.1716,0.08274],[9.1927,0.08276],[9.2137,0.08277],[9.2347,0.08278],[9.2557,0.0828],[9.2766,0.08281],[9.2974,0.08283],[9.3182,0.08284],[9.339,0.08285],[9.3597,0.08287],[9.3803,0.08288],[9.401,0.08289],[9.4215,0.0829],[9.442,0.08292],[9.4625,0.08293],[9.4829,0.08294],[9.5032,0.08295],[9.5235,0.08297],[9.5438,0.08298],[9.5639,0.08299],[9.5841,0.083],[9.6041,0.08301],[9.6241,0.08302],[9.644,0.08303],[9.6639,0.08305],[9.6836,0.08306],[9.7033,0.08307],[9.723,0.08307],[9.7425,0.08308],[9.762,0.08309],[9.7814,0.0831],[9.8007,0.08311],[9.82,0.08312],[9.8392,0.08312],[9.8583,0.08313],[9.8773,0.08314],[9.8963,0.08314],[9.9152,0.08315],[9.9341,0.08315],[9.9528,0.08316],[9.9716,0.08316],[9.9902,0.08317],[10.0088,0.08317],[10.0274,0.08317],[10.0459,0.08318],[10.0643,0.08318],[10.0827,0.08318],[10.1011,0.08318],[10.1194,0.08318],[10.1377,0.08318],[10.1559,0.08318],[10.1741,0.08318],[10.1923,0.08317],[10.2105,0.08317],[10.2286,0.08317],[10.2468,0.08316],[10.2649,0.08316],[10.2831,0.08315],[10.3012,0.08315],[10.3194,0.08314],[10.3376,0.08313],[10.3558,0.08313],[10.3741,0.08312],[10.3923,0.08311],[10.4107,0.0831],[10.4291,0.08309],[10.4475,0.08308],[10.466,0.08307],[10.4845,0.08305],[10.5031,0.08304],[10.5217,0.08303],[10.5405,0.08301],[10.5592,0.083],[10.5781,0.08298],[10.597,0.08297],[10.6161,0.08295],[10.6352,0.08293],[10.6544,0.08291],[10.6737,0.0829],[10.6931,0.08288],[10.7126,0.08286],[10.7322,0.08284],[10.752,0.08282],[10.7718,0.08279],[10.7918,0.08277],[10.8119,0.08275],[10.8321,0.08273],[10.8524,0.0827],[10.8728,0.08268],[10.8934,0.08265],[10.9142,0.08263],[10.935,0.0826],[10.956,0.08258],[10.9772,0.08255],[10.9985,0.08252],[11.0199,0.08249],[11.0415,0.08246],[11.0632,0.08244],[11.0851,0.08241],[11.1071,0.08238],[11.1293,0.08235],[11.1516,0.08231],[11.174,0.08228],[11.1966,0.08225],[11.2193,0.08222],[11.2422,0.08219],[11.2651,0.08215],[11.2882,0.08212],[11.3114,0.08209],[11.3347,0.08205],[11.3581,0.08202],[11.3817,0.08198],[11.4053,0.08195],[11.429,0.08191],[11.4529,0.08188],[11.4768,0.08184],[11.5007,0.08181],[11.5248,0.08177],[11.549,0.08174],[11.5732,0.0817],[11.5975,0.08166],[11.6218,0.08163],[11.6462,0.08159],[11.6707,0.08156],[11.6952,0.08152],[11.7198,0.08148],[11.7444,0.08145],[11.769,0.08141],[11.7937,0.08138],[11.8184,0.08134],[11.8431,0.08131],[11.8678,0.08128],[11.8926,0.08124],[11.9173,0.08121],[11.9421,0.08118],[11.9668,0.08114],[11.9916,0.08111],[12.0163,0.08108],[12.0411,0.08105],[12.0658,0.08102],[12.0905,0.08099],[12.1152,0.08096],[12.1398,0.08093],[12.1645,0.0809],[12.1891,0.08087],[12.2136,0.08084],[12.2382,0.08082],[12.2627,0.08079],[12.2871,0.08076],[12.3116,0.08074],[12.336,0.08071],[12.3603,0.08069],[12.3846,0.08067],[12.4089,0.08064],[12.4332,0.08062],[12.4574,0.0806],[12.4815,0.08058],[12.5057,0.08056],[12.5298,0.08054],[12.5538,0.08052],[12.5778,0.0805],[12.6017,0.08048],[12.6257,0.08047],[12.6495,0.08045],[12.6734,0.08044],[12.6972,0.08042],[12.7209,0.08041],[12.7446,0.08039],[12.7683,0.08038],[12.792,0.08037],[12.8156,0.08035],[12.8392,0.08034],[12.8628,0.08033],[12.8864,0.08032],[12.9099,0.08031],[12.9334,0.0803],[12.9569,0.0803],[12.9804,0.08029],[13.0038,0.08028],[13.0273,0.08027],[13.0507,0.08027],[13.0742,0.08026],[13.0976,0.08026],[13.1209,0.08025],[13.1443,0.08025],[13.1677,0.08025],[13.191,0.08025],[13.2143,0.08025],[13.2376,0.08024],[13.2609,0.08024],[13.2842,0.08024],[13.3075,0.08025],[13.3308,0.08025],[13.3541,0.08025],[13.3773,0.08025],[13.4006,0.08026],[13.4239,0.08026],[13.4472,0.08027],[13.4705,0.08027],[13.4937,0.08028],[13.5171,0.08028],[13.5404,0.08029],[13.5637,0.0803],[13.587,0.08031],[13.6104,0.08032],[13.6338,0.08033],[13.6572,0.08034],[13.6806,0.08035],[13.7041,0.08036],[13.7275,0.08037],[13.751,0.08038],[13.7746,0.0804],[13.7981,0.08041],[13.8217,0.08043],[13.8454,0.08044],[13.8691,0.08046],[13.8928,0.08047],[13.9165,0.08049],[13.9403,0.08051],[13.9642,0.08052],[13.9881,0.08054],[14.012,0.08056],[14.036,0.08058],[14.06,0.0806],[14.0841,0.08062],[14.1083,0.08064],[14.1325,0.08067],[14.1567,0.08069],[14.1811,0.08071],[14.2055,0.08073],[14.2299,0.08076],[14.2544,0.08078],[14.279,0.08081],[14.3037,0.08083],[14.3284,0.08086],[14.3533,0.08089],[14.3782,0.08092],[14.4031,0.08094],[14.4282,0.08097],[14.4533,0.081],[14.4785,0.08103],[14.5038,0.08106],[14.5292,0.08109],[14.5547,0.08112],[14.5802,0.08116],[14.6058,0.08119],[14.6316,0.08122],[14.6574,0.08125],[14.6832,0.08129],[14.7092,0.08132],[14.7353,0.08136],[14.7614,0.08139],[14.7877,0.08143],[14.814,0.08146],[14.8404,0.0815],[14.8669,0.08154],[14.8934,0.08157],[14.9201,0.08161],[14.9468,0.08165],[14.9736,0.08169],[15.0005,0.08173],[15.0275,0.08177],[15.0546,0.08181],[15.0818,0.08185],[15.109,0.08189],[15.1363,0.08194],[15.1637,0.08198],[15.1912,0.08202],[15.2187,0.08206],[15.2463,0.08211],[15.274,0.08215],[15.3018,0.0822],[15.3297,0.08224],[15.3576,0.08229],[15.3856,0.08233],[15.4137,0.08238],[15.4419,0.08243],[15.4701,0.08247],[15.4985,0.08252],[15.5268,0.08257],[15.5553,0.08262],[15.5838,0.08267],[15.6125,0.08272],[15.6412,0.08277],[15.6699,0.08281],[15.6987,0.08287],[15.7276,0.08292],[15.7566,0.08297],[15.7857,0.08302],[15.8148,0.08307],[15.844,0.08312],[15.8732,0.08317],[15.9026,0.08322],[15.932,0.08328],[15.9615,0.08333],[15.991,0.08338],[16.0206,0.08343],[16.0503,0.08349],[16.0801,0.08354],[16.1099,0.08359],[16.1398,0.08365],[16.1697,0.0837],[16.1997,0.08376],[16.2298,0.08381],[16.26,0.08386],[16.2902,0.08392],[16.3204,0.08397],[16.3508,0.08403],[16.3812,0.08408],[16.4117,0.08414],[16.4422,0.08419],[16.4728,0.08425],[16.5035,0.08431],[16.5342,0.08436],[16.565,0.08442],[16.5959,0.08447],[16.6268,0.08453],[16.6579,0.08458],[16.6889,0.08464],[16.7201,0.0847],[16.7513,0.08475],[16.7826,0.08481],[16.8139,0.08487],[16.8454,0.08493],[16.8769,0.08498],[16.9084,0.08504],[16.9401,0.0851],[16.9718,0.08516],[17.0036,0.08521],[17.0355,0.08527],[17.0674,0.08533],[17.0995,0.08539],[17.1316,0.08545],[17.1637,0.08551],[17.196,0.08557],[17.2283,0.08562],[17.2607,0.08568],[17.2931,0.08574],[17.3256,0.0858],[17.3582,0.08586],[17.3909,0.08592],[17.4237,0.08599],[17.4565,0.08605],[17.4894,0.08611],[17.5224,0.08617],[17.5554,0.08623],[17.5885,0.08629],[17.6217,0.08635],[17.655,0.08641],[17.6884,0.08648],[17.7218,0.08654],[17.7553,0.0866],[17.7889,0.08666],[17.8226,0.08673],[17.8564,0.08679],[17.8903,0.08685],[17.9242,0.08691],[17.9583,0.08698],[17.9924,0.08704],[18.0267,0.0871],[18.061,0.08717],[18.0954,0.08723],[18.1299,0.0873],[18.1645,0.08736],[18.1992,0.08742],[18.234,0.08749],[18.2689,0.08755],[18.3039,0.08762],[18.339,0.08768],[18.3742,0.08774],[18.4094,0.08781],[18.4448,0.08787],[18.4802,0.08794],[18.5158,0.088],[18.5514,0.08806],[18.5871,0.08813],[18.6229,0.08819],[18.6588,0.08826],[18.6948,0.08832],[18.7308,0.08838],[18.767,0.08845],[18.8032,0.08851],[18.8395,0.08858],[18.8759,0.08864],[18.9123,0.08871],[18.9489,0.08877],[18.9855,0.08883],[19.0222,0.0889],[19.059,0.08896],[19.0958,0.08903],[19.1327,0.08909],[19.1697,0.08915],[19.2067,0.08922],[19.2439,0.08928],[19.281,0.08934],[19.3183,0.08941],[19.3556,0.08947],[19.393,0.08953],[19.4304,0.0896],[19.4679,0.08966],[19.5055,0.08972],[19.5431,0.08979],[19.5807,0.08985],[19.6185,0.08991],[19.6563,0.08997],[19.6941,0.09004],[19.7321,0.0901],[19.77,0.09016],[19.8081,0.09022],[19.8461,0.09029],[19.8843,0.09035],[19.9225,0.09041],[19.9607,0.09047],[19.999,0.09054],[20.0373,0.0906],[20.0757,0.09066],[20.1142,0.09072],[20.1527,0.09079],[20.1912,0.09085],[20.2298,0.09091],[20.2684,0.09097],[20.3071,0.09103],[20.3458,0.0911],[20.3846,0.09116],[20.4233,0.09122],[20.4622,0.09128],[20.501,0.09134],[20.54,0.0914],[20.5789,0.09147],[20.6179,0.09153],[20.6569,0.09159],[20.6959,0.09165],[20.735,0.09171],[20.7741,0.09177],[20.8132,0.09183],[20.8524,0.0919],[20.8916,0.09196],[20.9308,0.09202],[20.97,0.09208],[21.0093,0.09214],[21.0486,0.0922],[21.0879,0.09227],[21.1272,0.09233],[21.1666,0.09239],[21.2059,0.09245],[21.2453,0.09251],[21.2847,0.09257],[21.3242,0.09263],[21.3636,0.0927],[21.4031,0.09276],[21.4426,0.09282],[21.482,0.09288],[21.5215,0.09294],[21.5611,0.093],[21.6006,0.09307],[21.6401,0.09313],[21.6797,0.09319],[21.7193,0.09325],[21.7588,0.09331],[21.7984,0.09338],[21.838,0.09344],[21.8776,0.0935],[21.9172,0.09356],[21.9568,0.09362],[21.9964,0.09368],[22.036,0.09375],[22.0757,0.09381],[22.1153,0.09387],[22.1549,0.09393],[22.1945,0.09399],[22.2341,0.09406],[22.2738,0.09412],[22.3134,0.09418],[22.353,0.09424]]},",
  "  \"wfh-girls\": {\"start\":650,\"l\":-0.3833,\"ms\":[[7.2402,0.09113],[7.2627,0.09112],[7.2852,0.09111],[7.3076,0.0911],[7.33,0.09109],[7.3523,0.09109],[7.3745,0.09108],[7.3967,0.09107],[7.4189,0.09106],[7.441,0.09105],[7.463,0.09104],[7.485,0.09103],[7.5069,0.09102],[7.5288,0.09101],[7.5507,0.091],[7.5724,0.09099],[7.5942,0.09098],[7.6158,0.09097],[7.6375,0.09096],[7.659,0.09095],[7.6806,0.09094],[7.702,0.09093],[7.7234,0.09091],[7.7448,0.0909],[7.7661,0.09089],[7.7874,0.09088],[7.8086,0.09087],[7.8298,0.09086],[7.8509,0.09085],[7.872,0.09084],[7.893,0.09083],[7.914,0.09082],[7.935,0.0908],[7.9559,0.09079],[7.9768,0.09078],[7.9976,0.09077],[8.0184,0.09076],[8.0392,0.09075],[8.0599,0.09074],[8.0806,0.09072],[8.1012,0.09071],[8.1218,0.0907],[8.1424,0.09069],[8.163,0.09068],[8.1835,0.09067],[8.2039,0.09065],[8.2244,0.09064],[8.2448,0.09063],[8.2651,0.09062],[8.2855,0.09061],[8.3058,0.09059],[8.3261,0.09058],[8.3464,0.09057],[8.3666,0.09056],[8.3869,0.09055],[8.4071,0.09053],[8.4273,0.09052],[8.4474,0.09051],[8.4676,0.0905],[8.4877,0.09048],[8.5078,0.09047],[8.5278,0.09046],[8.5479,0.09045],[8.5679,0.09043],[8.5879,0.09042],[8.6078,0.09041],[8.6277,0.0904],[8.6476,0.09039],[8.6674,0.09037],[8.6872,0.09036],[8.707,0.09035],[8.7267,0.09034],[8.7464,0.09032],[8.7661,0.09031],[8.7857,0.0903],[8.8053,0.09028],[8.8248,0.09027],[8.8443,0.09026],[8.8638,0.09025],[8.8831,0.09023],[8.9025,0.09022],[8.9217,0.09021],[8.941,0.0902],[8.9601,0.09018],[8.9792,0.09017],[8.9983,0.09016],[9.0173,0.09014],[9.0363,0.09013],[9.0552,0.09012],[9.074,0.09011],[9.0928,0.09009],[9.1116,0.09008],[9.1303,0.09007],[9.149,0.09005],[9.1676,0.09004],[9.1862,0.09003],[9.2048,0.09001],[9.2233,0.09],[9.2418,0.08999],[9.2602,0.08997],[9.2786,0.08996],[9.297,0.08995],[9.3154,0.08993],[9.3337,0.08992],[9.352,0.08991],[9.3703,0.08989],[9.3886,0.08988],[9.4069,0.08987],[9.4252,0.08985],[9.4435,0.08984],[9.4617,0.08983],[9.48,0.08981],[9.4983,0.0898],[9.5166,0.08979],[9.535,0.08977],[9.5533,0.08976],[9.5717,0.08975],[9.5901,0.08973],[9.6086,0.08972],[9.6271,0.08971],[9.6456,0.08969],[9.6642,0.08968],[9.6828,0.08966],[9.7015,0.08965],[9.7202,0.08964],[9.739,0.08963],[9.7578,0.08961],[9.7767,0.0896],[9.7957,0.08959],[9.8147,0.08957],[9.8338,0.08956],[9.853,0.08955],[9.8722,0.08953],[9.8915,0.08952],[9.9109,0.08951],[9.9303,0.0895],[9.9499,0.08948],[9.9695,0.08947],[9.9892,0.08946],[10.009,0.08945],[10.0289,0.08943],[10.0489,0.08942],[10.069,0.08941],[10.0891,0.0894],[10.1094,0.08939],[10.1298,0.08937],[10.1503,0.08936],[10.1709,0.08935],[10.1916,0.08934],[10.2123,0.08933],[10.2332,0.08932],[10.2542,0.0893],[10.2753,0.08929],[10.2965,0.08928],[10.3178,0.08927],[10.3393,0.08926],[10.3608,0.08925],[10.3824,0.08924],[10.4041,0.08923],[10.4258,0.08922],[10.4477,0.08921],[10.4697,0.0892],[10.4918,0.08919],[10.514,0.08918],[10.5363,0.08917],[10.5586,0.08916],[10.5811,0.08915],[10.6037,0.08915],[10.6263,0.08914],[10.6491,0.08913],[10.6719,0.08912],[10.6948,0.08911],[10.7178,0.0891],[10.741,0.0891],[10.7641,0.08909],[10.7874,0.08908],[10.8108,0.08907],[10.8343,0.08907],[10.8578,0.08906],[10.8814,0.08905],[10.9051,0.08905],[10.9289,0.08904],[10.9527,0.08903],[10.9767,0.08903],[11.0007,0.08902],[11.0248,0.08902],[11.0489,0.08901],[11.0731,0.08901],[11.0974,0.089],[11.1218,0.089],[11.1462,0.08899],[11.1707,0.08899],[11.1952,0.08899],[11.2198,0.08898],[11.2444,0.08898],[11.2691,0.08897],[11.2939,0.08897],[11.3187,0.08897],[11.3435,0.08897],[11.3684,0.08896],[11.3934,0.08896],[11.4183,0.08896],[11.4434,0.08896],[11.4684,0.08895],[11.4935,0.08895],[11.5186,0.08895],[11.5437,0.08895],[11.5689,0.08895],[11.594,0.08895],[11.6192,0.08895],[11.6444,0.08895],[11.6696,0.08895],[11.6948,0.08895],[11.7201,0.08895],[11.7453,0.08895],[11.7705,0.08895],[11.7957,0.08895],[11.8209,0.08895],[11.8461,0.08895],[11.8713,0.08896],[11.8965,0.08896],[11.9217,0.08896],[11.9468,0.08896],[11.972,0.08896],[11.9971,0.08897],[12.0223,0.08897],[12.0474,0.08897],[12.0725,0.08898],[12.0976,0.08898],[12.1227,0.08898],[12.1478,0.08899],[12.1728,0.08899],[12.1978,0.089],[12.2229,0.089],[12.2479,0.08901],[12.2729,0.08901],[12.2978,0.08902],[12.3228,0.08902],[12.3477,0.08903],[12.3727,0.08903],[12.3976,0.08904],[12.4225,0.08904],[12.4474,0.08905],[12.4723,0.08906],[12.4971,0.08906],[12.522,0.08907],[12.5468,0.08908],[12.5717,0.08909],[12.5965,0.08909],[12.6213,0.0891],[12.6461,0.08911],[12.6709,0.08912],[12.6957,0.08912],[12.7205,0.08913],[12.7453,0.08914],[12.77,0.08915],[12.7948,0.08916],[12.8196,0.08917],[12.8443,0.08918],[12.8691,0.08919],[12.8939,0.0892],[12.9186,0.08921],[12.9434,0.08922],[12.9681,0.08923],[12.9929,0.08924],[13.0177,0.08925],[13.0424,0.08926],[13.0672,0.08927],[13.092,0.08928],[13.1167,0.0893],[13.1415,0.08931],[13.1663,0.08932],[13.1911,0.08933],[13.2158,0.08934],[13.2406,0.08936],[13.2654,0.08937],[13.2902,0.08938],[13.3151,0.0894],[13.3399,0.08941],[13.3647,0.08942],[13.3896,0.08944],[13.4145,0.08945],[13.4394,0.08947],[13.4643,0.08948],[13.4892,0.08949],[13.5142,0.08951],[13.5391,0.08952],[13.5641,0.08954],[13.5892,0.08955],[13.6142,0.08957],[13.6393,0.08959],[13.6644,0.0896],[13.6895,0.08962],[13.7146,0.08963],[13.7398,0.08965],[13.765,0.08967],[13.7902,0.08968],[13.8155,0.0897],[13.8408,0.08972],[13.8661,0.08974],[13.8914,0.08975],[13.9168,0.08977],[13.9422,0.08979],[13.9676,0.08981],[13.9931,0.08983],[14.0186,0.08984],[14.0441,0.08986],[14.0697,0.08988],[14.0953,0.0899],[14.1209,0.08992],[14.1466,0.08994],[14.1724,0.08996],[14.1981,0.08998],[14.2239,0.09],[14.2498,0.09002],[14.2757,0.09004],[14.3016,0.09006],[14.3276,0.09008],[14.3537,0.0901],[14.3798,0.09012],[14.4059,0.09015],[14.4321,0.09017],[14.4584,0.09019],[14.4848,0.09021],[14.5112,0.09023],[14.5376,0.09026],[14.5642,0.09028],[14.5908,0.0903],[14.6174,0.09033],[14.6442,0.09035],[14.671,0.09037],[14.6979,0.0904],[14.7248,0.09042],[14.7519,0.09044],[14.779,0.09047],[14.8062,0.09049],[14.8334,0.09052],[14.8608,0.09054],[14.8882,0.09057],[14.9157,0.09059],[14.9434,0.09062],[14.9711,0.09064],[14.9989,0.09067],[15.0267,0.09069],[15.0547,0.09072],[15.0828,0.09075],[15.1109,0.09077],[15.1392,0.0908],[15.1676,0.09083],[15.196,0.09085],[15.2246,0.09088],[15.2532,0.09091],[15.2819,0.09093],[15.3108,0.09096],[15.3397,0.09099],[15.3687,0.09102],[15.3979,0.09105],[15.4271,0.09107],[15.4564,0.0911],[15.4858,0.09113],[15.5154,0.09116],[15.545,0.09119],[15.5747,0.09122],[15.6046,0.09125],[15.6345,0.09128],[15.6646,0.09131],[15.6947,0.09133],[15.725,0.09136],[15.7553,0.09139],[15.7858,0.09142],[15.8164,0.09146],[15.847,0.09149],[15.8778,0.09152],[15.9087,0.09155],[15.9396,0.09158],[15.9707,0.09161],[16.0019,0.09164],[16.0332,0.09167],[16.0645,0.0917],[16.096,0.09173],[16.1276,0.09177],[16.1593,0.0918],[16.191,0.09183],[16.2229,0.09186],[16.2549,0.0919],[16.287,0.09193],[16.3191,0.09196],[16.3514,0.09199],[16.3837,0.09203],[16.4162,0.09206],[16.4488,0.09209],[16.4814,0.09213],[16.5142,0.09216],[16.547,0.09219],[16.58,0.09223],[16.6131,0.09226],[16.6462,0.09229],[16.6795,0.09233],[16.7129,0.09236],[16.7464,0.0924],[16.78,0.09243],[16.8137,0.09247],[16.8475,0.0925],[16.8814,0.09254],[16.9154,0.09257],[16.9496,0.09261],[16.9838,0.09264],[17.0182,0.09268],[17.0527,0.09271],[17.0873,0.09275],[17.122,0.09278],[17.1569,0.09282],[17.1918,0.09286],[17.2269,0.09289],[17.262,0.09293],[17.2973,0.09296],[17.3327,0.093],[17.3683,0.09304],[17.4039,0.09307],[17.4397,0.09311],[17.4755,0.09315],[17.5115,0.09318],[17.5476,0.09322],[17.5839,0.09326],[17.6202,0.09329],[17.6567,0.09333],[17.6932,0.09337],[17.7299,0.09341],[17.7668,0.09344],[17.8037,0.09348],[17.8407,0.09352],[17.8779,0.09356],[17.9152,0.09359],[17.9526,0.09363],[17.9901,0.09367],[18.0277,0.09371],[18.0654,0.09375],[18.1033,0.09378],[18.1412,0.09382],[18.1792,0.09386],[18.2174,0.0939],[18.2556,0.09394],[18.294,0.09397],[18.3324,0.09401],[18.371,0.09405],[18.4096,0.09409],[18.4484,0.09413],[18.4872,0.09417],[18.5262,0.09421],[18.5652,0.09424],[18.6043,0.09428],[18.6436,0.09432],[18.6829,0.09436],[18.7223,0.0944],[18.7618,0.09444],[18.8015,0.09448],[18.8412,0.09452],[18.8809,0.09456],[18.9208,0.0946],[18.9608,0.09464],[19.0009,0.09467],[19.041,0.09471],[19.0812,0.09475],[19.1215,0.09479],[19.1619,0.09483],[19.2024,0.09487],[19.243,0.09491],[19.2836,0.09495],[19.3243,0.09499],[19.3651,0.09503],[19.406,0.09507],[19.447,0.09511],[19.488,0.09515],[19.5291,0.09519],[19.5703,0.09523],[19.6116,0.09527],[19.6529,0.09531],[19.6943,0.09534],[19.7358,0.09538],[19.7774,0.09542],[19.819,0.09546],[19.8607,0.0955],[19.9024,0.09554],[19.9442,0.09558],[19.9861,0.09562],[20.028,0.09566],[20.07,0.0957],[20.112,0.09574],[20.1541,0.09578],[20.1963,0.09582],[20.2385,0.09586],[20.2807,0.0959],[20.323,0.09594],[20.3653,0.09598],[20.4077,0.09602],[20.4502,0.09606],[20.4926,0.0961],[20.5351,0.09614],[20.5777,0.09618],[20.6203,0.09622],[20.6629,0.09626],[20.7056,0.0963],[20.7483,0.09634],[20.791,0.09638],[20.8338,0.09642],[20.8766,0.09646],[20.9194,0.0965],[20.9622,0.09654],[21.0051,0.09658],[21.048,0.09662],[21.0909,0.09666],[21.1339,0.0967],[21.1769,0.09674],[21.2199,0.09678],[21.2629,0.09682],[21.3059,0.09686],[21.3489,0.09691],[21.392,0.09695],[21.4351,0.09699],[21.4782,0.09703],[21.5213,0.09707],[21.5644,0.09711],[21.6075,0.09715],[21.6507,0.09719],[21.6938,0.09723],[21.737,0.09727],[21.7802,0.09731],[21.8233,0.09735],[21.8665,0.09739],[21.9097,0.09743],[21.9529,0.09747],[21.9961,0.09751],[22.0393,0.09755],[22.0825,0.09759],[22.1258,0.09763],[22.169,0.09767],[22.2122,0.09771],[22.2554,0.09775],[22.2986,0.0978],[22.3419,0.09784],[22.3851,0.09788],[22.4283,0.09792],[22.4715,0.09796],[22.5148,0.098],[22.558,0.09804],[22.6012,0.09808],[22.6444,0.09812],[22.6877,0.09816],[22.7309,0.0982],[22.7741,0.09824],[22.8173,0.09828]]}",
  "};",
  "// WHO Child Growth Standards, expanded weight-for-length and weight-for-height LMS tables.",
  "// https://www.who.int/tools/child-growth-standards/standards/weight-for-length-height",
  "function childWhz(weight, measuredCm, sex, ageMonths, position) {",
  "  const sexKey = { Boy: 'boys', Girl: 'girls' }[sex];",
  "  if (!sexKey || !(weight > 0) || !(measuredCm > 0) || !Number.isInteger(ageMonths) ||",
  "      ageMonths < 0 || ageMonths >= 60 || !['length', 'height'].includes(position)) return null;",
  "  const useLength = ageMonths < 24;",
  "  // WHO converts standing height to length (+0.7 cm) under 24 months, and the reverse thereafter.",
  "  const adjustment = useLength && position === 'height' ? 0.7 :",
  "    !useLength && position === 'length' ? -0.7 : 0;",
  "  const table = whoWhzReference[(useLength ? 'wfl-' : 'wfh-') + sexKey];",
  "  const index = Math.round((measuredCm + adjustment) * 10) - table.start;",
  "  const row = table.ms[index];",
  "  if (!row) return null;",
  "  const [median, spread] = row;",
  "  const l = table.l;",
  "  let score = Math.expm1(l * Math.log(weight / median)) / (l * spread);",
  "  // WHO extends the LMS curve linearly beyond ±3 SD using the distance between SD 2 and SD 3.",
  "  if (Math.abs(score) > 3) {",
  "    const sign = Math.sign(score);",
  "    const kgAt = z => median * (1 + l * spread * z) ** (1 / l);",
  "    const at3 = kgAt(3 * sign);",
  "    score = 3 * sign + (weight - at3) / Math.abs(at3 - kgAt(2 * sign));",
  "  }",
  "  return Number.isFinite(score) ? score : null;",
  "}",
  "",
  "function childWhzStatus(score) {",
  "  if (score < -3) return 'Severe Acute Malnutrition (SAM)';",
  "  if (score < -2) return 'Moderate Acute Malnutrition (MAM)';",
  "  if (score > 2) return 'Overweight';",
  "  return 'Normal Nutritional Status';",
  "}",
  "",
  "const byId = id => document.getElementById(id);",
  "const appsScriptFrame = Boolean(window.google?.script?.run);",
  "const iycfTabs = new Set(schema.registers.filter(register => register.department === 'iycf').map(register => register.tab));",
  "if (!appsScriptFrame && new URLSearchParams(window.location.search).get('workspace') === 'iycf') {",
  "  const url = new URL(window.location.href);",
  "  url.searchParams.delete('workspace');",
  "  history.replaceState(null, '', url);",
  "}",
  "let signInReady = appsScriptFrame;",
  "let campHierarchyReady = appsScriptFrame;",
  "let separatedLocationsReady = appsScriptFrame;",
  "let refugeeUpazilaReady = appsScriptFrame;",
  "let communityIdentifiersReady = appsScriptFrame;",
  "let holdingNumberReady = appsScriptFrame;",
  "let syncClinicalIdentity = () => {};",
  "let syncClinicalCamp = () => {};",
  "let backendVersion = appsScriptFrame ? 3 : 0;",
  "let backendUrl = deploymentUrl;",
  "let iycfUrl = iycfDeploymentUrl;",
  "let iycfSession = null;",
  "let pendingIycfSession = null;",
  "",
  "async function loadBackendUrl() {",
  "  try {",
  "    const response = await fetch('deployment.json', { cache: 'no-store', signal: AbortSignal.timeout(5000) });",
  "    if (!response.ok) return;",
  "    const config = await response.json();",
  "    const { appsScriptUrl, iycfAppsScriptUrl, trainingAppsScriptUrl } = config;",
  "    if (typeof trainingAppsScriptUrl === 'string' &&",
  "        /^https:\\/\\/script\\.google\\.com\\/macros\\/s\\/[\\w-]+\\/exec$/.test(trainingAppsScriptUrl)) {",
  "      byId('training-preview-label').hidden = true;",
  "    }",
  "    if (typeof iycfAppsScriptUrl === 'string' &&",
  "        /^https:\\/\\/script\\.google\\.com\\/(?:a\\/[^/]+\\/)?(?:macros\\/)?s\\/[\\w-]+\\/exec$/.test(iycfAppsScriptUrl)) {",
  "      iycfUrl = iycfAppsScriptUrl;",
  "    }",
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
  "  return callDeployment(backendUrl, action, ...args);",
  "}",
  "",
  "async function callDeployment(url, action, ...args) {",
  "  // A simple cross-origin request lets Apps Script redirect the response to ContentService.",
  "  const response = await fetch(url, {",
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
  "async function getIycfSession(session) {",
  "  if (session !== operator) throw new Error('Sign in again.');",
  "  if (iycfSession?.expires > Date.now() + 5000) return iycfSession;",
  "  if (pendingIycfSession) return pendingIycfSession;",
  "  const opening = (async () => {",
  "    const ticket = await callBackend('iycfAccessTicket', session.token);",
  "    if (operator !== session) throw new Error('Sign in again.');",
  "    const access = await callDeployment(iycfUrl, 'exchangeIycfTicket', ticket);",
  "    if (!access?.token || access.expires <= Date.now()) throw new Error('IYCF-E access is unavailable.');",
  "    if (operator !== session) {",
  "      callDeployment(iycfUrl, 'logout', access.token).catch(() => {});",
  "      throw new Error('Sign in again.');",
  "    }",
  "    iycfSession = access;",
  "    return access;",
  "  })();",
  "  pendingIycfSession = opening;",
  "  try {",
  "    return await opening;",
  "  } finally {",
  "    if (pendingIycfSession === opening) pendingIycfSession = null;",
  "  }",
  "}",
  "",
  "async function callRegisterBackend(tab, action, session, ...args) {",
  "  if (!iycfTabs.has(tab)) return callBackend(action, session.token, ...args);",
  "  const access = await getIycfSession(session);",
  "  if (session !== operator) throw new Error('Sign in again.');",
  "  try {",
  "    return await callDeployment(iycfUrl, action, access.token, ...args);",
  "  } catch (error) {",
  "    if (error.message !== 'Sign in again.' || operator !== session) throw error;",
  "    if (iycfSession === access) iycfSession = null;",
  "    const renewed = await getIycfSession(session);",
  "    if (session !== operator) throw new Error('Sign in again.');",
  "    return callDeployment(iycfUrl, action, renewed.token, ...args);",
  "  }",
  "}",
  "",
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
  "let searchTimer;",
  "let patientPrefixEnabled = appsScriptFrame;",
  "let patientWorkflowReady = appsScriptFrame;",
  "let adminWorkflowReady = appsScriptFrame;",
  "let scopedEditsReady = appsScriptFrame;",
  "let editHistoryReady = appsScriptFrame;",
  "let activeEdit = null;",
  "let lastSubmission = null;",
  "let linkedPatient = false;",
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
  "const heroVideo = byId('hero-video');",
  "const motionControl = byId('background-motion');",
  "const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');",
  "const mobileBackground = matchMedia('(max-width: 600px)');",
  "let backgroundPaused = false;",
  "",
  "function syncBackground() {",
  "  if (motionPreference.matches) {",
  "    heroVideo.pause();",
  "    motionControl.hidden = true;",
  "    return;",
  "  }",
  "  if (currentSection !== 'landing' || backgroundPaused) {",
  "    heroVideo.pause();",
  "    return;",
  "  }",
  "  if (!heroVideo.children.length) {",
  "    const base = mobileBackground.matches ? heroVideo.dataset.portrait : heroVideo.dataset.wide;",
  "    for (const format of ['webm', 'mp4']) {",
  "      const source = node('source');",
  "      source.type = 'video/' + format;",
  "      source.src = base + '.' + format + '?motion=90s';",
  "      heroVideo.append(source);",
  "    }",
  "  }",
  "  heroVideo.play().catch(() => {",
  "    if (!heroVideo.error && !motionPreference.matches && currentSection === 'landing' && !backgroundPaused) {",
  "      motionControl.hidden = false;",
  "      motionControl.textContent = 'Play background';",
  "    }",
  "  });",
  "}",
  "",
  "heroVideo.addEventListener('playing', () => {",
  "  heroVideo.setAttribute('data-playing', '');",
  "  motionControl.hidden = false;",
  "  motionControl.textContent = 'Pause background';",
  "});",
  "heroVideo.addEventListener('error', () => {",
  "  heroVideo.removeAttribute('data-playing');",
  "  motionControl.hidden = true;",
  "});",
  "motionControl.addEventListener('click', () => {",
  "  backgroundPaused = !heroVideo.paused;",
  "  motionControl.textContent = backgroundPaused ? 'Play background' : 'Pause background';",
  "  syncBackground();",
  "});",
  "motionPreference.addEventListener('change', syncBackground);",
  "mobileBackground.addEventListener('change', () => {",
  "  heroVideo.removeAttribute('data-playing');",
  "  heroVideo.replaceChildren();",
  "  heroVideo.load();",
  "  syncBackground();",
  "});",
  "syncBackground();",
  "",
  "const staffSessionKey = 'phd.dataverse.staff-session';",
  "const navigationKey = 'phd.dataverse.navigation';",
  "let furthestPage = 0;",
  "let applyingHistory = false;",
  "",
  "function updateNavigation() {",
  "  const position = history.state?.dataverse?.position ?? 0;",
  "  byId('workspace-navigation').hidden = !operator;",
  "  byId('history-back').disabled = position === 0;",
  "  byId('history-forward').disabled = position >= furthestPage && !history.state?.dataverse?.externalForward;",
  "}",
  "",
  "function rememberPage(page, tab, start) {",
  "  if (!operator || applyingHistory) return;",
  "  const previous = history.state?.dataverse;",
  "  if (previous?.page === page && previous.tab === tab) return;",
  "  const position = previous ? previous.position + 1 : 0;",
  "  const entry = { dataverse: { page, tab, position, start } };",
  "  if (previous) history.pushState(entry, '');",
  "  else history.replaceState(entry, '');",
  "  furthestPage = position;",
  "  try { sessionStorage.setItem(navigationKey, String(position)); } catch {}",
  "  updateNavigation();",
  "}",
  "",
  "byId('history-back').addEventListener('click', () => { if (!saving) history.back(); });",
  "byId('history-forward').addEventListener('click', () => { if (!saving) history.forward(); });",
  "byId('staff-database').addEventListener('click', event => {",
  "  if (!event.target.closest('.staff-database-links a') || event.defaultPrevented ||",
  "      event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;",
  "  const entry = history.state?.dataverse;",
  "  if (!operator || !entry) return;",
  "  history.replaceState({ dataverse: { ...entry, externalForward: true } }, '');",
  "  updateNavigation();",
  "});",
  "",
  "",
  "function show(section) {",
  "  if (saving) return;",
  "  currentSection = section;",
  "  rememberPage(section, section === 'workspace' ? active?.tab : undefined);",
  "  for (const id of ['landing', 'workspace', 'guide']) byId(id).hidden = id !== section;",
  "  syncBackground();",
  "  if (section === 'workspace') byId('form-title').focus();",
  "  if (section === 'guide') byId('guide-title').focus();",
  "}",
  "",
  "const registerSections = [",
  "  { title: 'OPD', description: 'Outpatient consultations, screening and follow-up care.', sections: [",
  "    { title: 'General OPD', myEditRequests: true, description: 'General consultations, referrals and existing specialty registers.',",
  "      registers: ['OPD', 'NCD', 'Referred In', 'Referred Out', 'PWD', 'Circumcision', 'Hep-C'] },",
  "    { title: 'SRH-OPD', description: 'Sexual and reproductive health consultations and referrals.' },",
  "    { title: 'EPI', description: 'Routine immunization and vaccination follow-up.' },",
  "    { title: 'IYCF-E', department: 'iycf', description: 'Infant and Young Child Feeding in Emergencies, including feeding counselling and support.' },",
  "    { title: 'Rehabilitation', description: 'Functional assessment, therapy and rehabilitation follow-up.' }",
  "  ] },",
  "  { title: 'IPD', description: 'Inpatient admissions, ward care and discharge.' },",
  "  { title: 'Emergency Unit', department: 'emergency', myEditRequests: true, description: 'Triage, urgent treatment and emergency referrals.' },",
  "  { title: 'SCANU', description: 'Special Care Newborn Unit for newborn monitoring and care.' },",
  "  { title: 'OT', description: 'Operation theatre procedures and perioperative care.' },",
  "  { title: 'Maternity Department', description: 'Antenatal care, labour, delivery and postnatal care.' },",
  "  { title: 'MHPSS', description: 'Mental health and psychosocial support, including counselling and referrals.' },",
  "  { title: 'CHW', description: 'Community health worker outreach, household visits and referrals.' },",
  "  { title: 'Lab', description: 'Laboratory test requests, specimen collection and results.' }",
  "];",
  "",
  "const desktopRegisterTree = matchMedia('(min-width: 900px)');",
  "",
  "function connectRegisterTree(collection) {",
  "  const svgNamespace = 'http://www.w3.org/2000/svg';",
  "  const edges = document.createElementNS(svgNamespace, 'svg');",
  "  edges.classList.add('register-tree-edges');",
  "  edges.setAttribute('aria-hidden', 'true');",
  "  collection.append(edges);",
  "",
  "  const paths = new Map();",
  "  let frame;",
  "  function draw() {",
  "    const origin = collection.getBoundingClientRect();",
  "    const desktop = desktopRegisterTree.matches;",
  "    const visible = new Set();",
  "    function setPath(key, commands, order) {",
  "      let path = paths.get(key);",
  "      if (!path) {",
  "        path = document.createElementNS(svgNamespace, 'path');",
  "        path.setAttribute('pathLength', '1');",
  "        path.style.setProperty('--branch-order', order);",
  "        edges.append(path);",
  "        paths.set(key, path);",
  "      }",
  "      path.setAttribute('d', commands);",
  "      visible.add(key);",
  "    }",
  "",
  "    for (const section of [collection, ...collection.querySelectorAll('details[open]')]) {",
  "      const summary = section.querySelector(':scope > summary');",
  "      const children = section.querySelector(':scope > :is(.register-sections, .register-subsections, .cards)');",
  "      if (!section.open || section.parentElement.closest('details:not([open])') || !children?.getClientRects().length) continue;",
  "      const source = summary.getBoundingClientRect();",
  "      const x1 = (desktop ? source.right : source.left + 8) - origin.left;",
  "      const y1 = (desktop ? source.top + source.height / 2 : source.bottom) - origin.top;",
  "      const targets = Array.from(children.children, child => {",
  "        const target = child.matches('details') ? child.querySelector(':scope > summary') : child;",
  "        const rect = target.getBoundingClientRect();",
  "        return { child, x: rect.left - origin.left, y: rect.top + rect.height / 2 - origin.top };",
  "      });",
  "      if (!targets.length) continue;",
  "",
  "      // Each level has an empty connector lane. Draw its shared line once.",
  "      const lane = desktop ? (x1 + Math.min(...targets.map(target => target.x))) / 2 : x1;",
  "      for (const target of targets) {",
  "        const radius = Math.min(9, target.x - lane, Math.abs(target.y - y1));",
  "        target.start = target.y - Math.sign(target.y - y1) * radius;",
  "        target.radius = radius;",
  "      }",
  "      const top = Math.min(y1, ...targets.map(target => target.start));",
  "      const bottom = Math.max(y1, ...targets.map(target => target.start));",
  "      setPath(summary, `M ${x1} ${y1} H ${lane} V ${top} M ${lane} ${y1} V ${bottom}`, 0);",
  "      targets.forEach(({ child, x, y, start, radius }, order) => {",
  "        setPath(child, `M ${lane} ${start} Q ${lane} ${y} ${lane + radius} ${y} H ${x}`, order + 1);",
  "      });",
  "    }",
  "    for (const [child, path] of paths) {",
  "      if (visible.has(child)) continue;",
  "      path.remove();",
  "      paths.delete(child);",
  "    }",
  "  }",
  "",
  "  function scheduleDraw() {",
  "    cancelAnimationFrame(frame);",
  "    frame = requestAnimationFrame(draw);",
  "  }",
  "  new ResizeObserver(scheduleDraw).observe(collection);",
  "  collection.addEventListener('toggle', scheduleDraw, true);",
  "  desktopRegisterTree.addEventListener('change', scheduleDraw);",
  "}",
  "",
  "connectRegisterTree(byId('register-collection'));",
  "",
  "function renderRegisterSections(session) {",
  "  const registers = new Map(schema.registers.map(register => [register.tab, register]));",
  "  function renderSection(section, order) {",
  "    const details = node('details', '', 'register-section');",
  "    details.style.setProperty('--branch-order', order);",
  "    const summary = node('summary');",
  "    summary.append(node('strong', section.title));",
  "    if (section.description) summary.append(node('span', section.description, 'register-section-description'));",
  "    details.append(summary);",
  "    if (section.sections) {",
  "      const children = node('div', '', 'register-subsections');",
  "      children.append(...section.sections.map(renderSection).filter(Boolean));",
  "      if ((session.managedRole || session.role.startsWith('custom-')) && !children.childElementCount) return null;",
  "      details.append(children);",
  "      return details;",
  "    }",
  "",
  "    const cards = node('div', '', 'cards');",
  "    const accessStatus = node('p', '', 'register-section-empty');",
  "    accessStatus.setAttribute('role', 'status');",
  "    accessStatus.hidden = true;",
  "    const tabs = section.department ? schema.registers.filter(register => register.department === section.department)",
  "      .map(register => register.tab) : section.registers || [];",
  "    for (const tab of tabs) {",
  "      const register = registers.get(tab);",
  "      const permission = session.permissions[tab];",
  "      if (!register || !permission || (!permission.write && permission.read === 'none')) continue;",
  "      const card = node('button', '', 'card');",
  "      card.type = 'button';",
  "      const access = [permission.write && 'Entry', permission.read !== 'none' && 'Read'].filter(Boolean).join(' · ');",
  "      card.append(node('span', tab + ' · ' + access, 'code'), node('strong', register.title),",
  "        node('span', register.description, 'muted'));",
  "      card.addEventListener('click', async () => {",
  "        if (session !== operator) return;",
  "        if (iycfTabs.has(tab)) {",
  "          card.disabled = true;",
  "          accessStatus.hidden = false;",
  "          accessStatus.textContent = 'Opening IYCF-E…';",
  "          try {",
  "            await getIycfSession(session);",
  "            accessStatus.hidden = true;",
  "          } catch (error) {",
  "            if (session === operator && !handleExpired(error)) accessStatus.textContent =",
  "              [",
  "                'IYCF-E access is not configured.',",
  "                'IYCF-E could not verify the Dataverse ticket. Ask the administrator to check the bridge configuration.',",
  "                'The IYCF-E access ticket expired. Open the register again.',",
  "                'IYCF-E could not start a session. Ask the administrator to check Apps Script Executions.'",
  "              ].includes(error.message) ? error.message : 'IYCF-E could not connect. Try again.';",
  "            return;",
  "          } finally {",
  "            card.disabled = false;",
  "          }",
  "          if (session !== operator) return;",
  "        }",
  "        if (active !== register || activeEdit) renderRegister(register);",
  "        else {",
  "          show('workspace');",
  "          if (!permission.write) openRecords();",
  "        }",
  "      });",
  "      card.style.setProperty('--branch-order', cards.childElementCount);",
  "      cards.append(card);",
  "    }",
  "    if ((session.managedRole || session.role.startsWith('custom-')) && !cards.childElementCount) return null;",
  "    if (section.myEditRequests && patientWorkflowReady && !(adminWorkflowReady && session.canManageRecords === true) &&",
  "        tabs.some(tab => session.permissions[tab]?.write)) {",
  "      const actions = node('div', '', 'actions register-section-empty');",
  "      const button = node('button', 'My edit requests', 'button');",
  "      button.type = 'button';",
  "      button.addEventListener('click', () => {",
  "        if (session === operator) showEditRequests(false, false, tabs);",
  "      });",
  "      actions.append(button);",
  "      details.append(actions);",
  "    }",
  "    if (section.department === 'iycf' && cards.childElementCount) {",
  "      const actions = node('div', '', 'actions register-section-empty');",
  "      for (const [visible, review, label] of [",
  "        [session.canReviewEdits === true && !(session.managedRole || session.role.startsWith('custom-')), true, 'Review IYCF-E edit requests'],",
  "        [session.canManageRecords !== true && tabs.some(tab => session.permissions[tab]?.write), false, 'My IYCF-E edit requests']",
  "      ]) {",
  "        if (!visible) continue;",
  "        const button = node('button', label, 'button');",
  "        button.type = 'button';",
  "        button.addEventListener('click', () => showEditRequests(review, true));",
  "        actions.append(button);",
  "      }",
  "      if (actions.childElementCount) details.append(actions);",
  "    }",
  "    if (section.department === 'emergency' && cards.childElementCount) {",
  "      const guide = node('button', '', 'card');",
  "      guide.type = 'button';",
  "      guide.append(node('strong', 'Emergency Unit Guideline'), node('span', 'Data entry and referral coding', 'muted'));",
  "      guide.style.setProperty('--branch-order', cards.childElementCount);",
  "      guide.onclick = () => byId('emergency-guide').showModal();",
  "      cards.append(guide);",
  "    }",
  "    if (section.department === 'iycf') details.append(accessStatus);",
  "    if (cards.childElementCount) details.append(cards);",
  "    else summary.append(node('span', tabs.length ? 'No forms available to your account' : 'No forms yet', 'register-empty-label'));",
  "    return details;",
  "  }",
  "  byId('cards').replaceChildren(...registerSections.map(renderSection).filter(Boolean));",
  "  byId('register-collection').open = false;",
  "}",
  "",
  "function optionList(select, options, blank = true) {",
  "  if (blank) select.add(new Option('Select…', ''));",
  "  options.forEach(option => select.add(new Option(option.label, option.value)));",
  "}",
  "",
  "function searchOptions(field, select, options, addOption, isAvailable = () => true) {",
  "  const section = node('div', '', 'option-search');",
  "  const search = node('input');",
  "  search.type = 'search';",
  "  const searchLabels = { clinician: 'Search clinicians', registrar: 'Search registrars', medications: 'Search medications' };",
  "  search.placeholder = searchLabels[field.options] || 'Search diseases';",
  "  search.setAttribute('aria-label', searchLabels[field.options] || 'Search ' + field.label);",
  "  search.autocomplete = 'off';",
  "  const results = node('ul', '', 'option-results');",
  "  results.id = field.id + '-matches';",
  "  results.hidden = true;",
  "  search.setAttribute('aria-controls', results.id);",
  "  const status = node('small', '', 'option-search-status');",
  "  status.setAttribute('role', 'status');",
  "",
  "  function update() {",
  "    const terms = search.value.trim().toLowerCase().split(/\\s+/).filter(Boolean);",
  "    const matches = terms.length ? options.filter(option =>",
  "      isAvailable(option.value) && terms.every(term => option.label.toLowerCase().includes(term))) : [];",
  "    results.replaceChildren();",
  "    results.hidden = !terms.length || !matches.length;",
  "    status.textContent = terms.length ? (matches.length ? matches.length + ' matches' : 'No matches.') : '';",
  "    if (results.hidden) return;",
  "    for (const option of matches) {",
  "      const item = node('li');",
  "      const button = node('button', option.label);",
  "      button.type = 'button';",
  "      button.addEventListener('click', () => {",
  "        if (addOption) {",
  "          addOption(option.value);",
  "          search.value = '';",
  "          update();",
  "          search.focus();",
  "        } else {",
  "          select.value = option.value;",
  "          search.value = '';",
  "          update();",
  "          select.dispatchEvent(new Event('input', { bubbles: true }));",
  "          select.focus();",
  "        }",
  "      });",
  "      item.append(button);",
  "      results.append(item);",
  "    }",
  "  }",
  "  search.addEventListener('input', update);",
  "  search.addEventListener('keydown', event => {",
  "    if (event.isComposing || results.hidden) return;",
  "    if (event.key === 'Escape') {",
  "      event.stopPropagation();",
  "      results.hidden = true;",
  "      status.textContent = '';",
  "    } else if (event.key === 'ArrowDown' || event.key === 'Enter') {",
  "      event.preventDefault();",
  "      results.querySelector('button')?.focus();",
  "    }",
  "  });",
  "  section.append(search, status, results);",
  "  return section;",
  "}",
  "",
  "const medicationOptions = medicationNames.map(name => ({ label: name, value: name }));",
  "",
  "function renderMedicationPicker(field, value, label) {",
  "  const picker = node('div', '', 'medication-picker');",
  "  const select = node('select');",
  "  select.id = field.id + '-choices';",
  "  const description = field.id + '-medication-hint error-' + field.id;",
  "  select.setAttribute('aria-describedby', description);",
  "  label.htmlFor = select.id;",
  "  const selected = node('ul', '', 'medication-selected');",
  "  selected.setAttribute('aria-label', 'Selected medications');",
  "  const hint = node('small', 'Select only the items listed on the prescription. Leave blank if none were prescribed.', 'option-search-status');",
  "  hint.id = field.id + '-medication-hint';",
  "  const status = node('small');",
  "  status.setAttribute('role', 'status');",
  "  const selections = () => value.value.split(';').map(item => item.trim()).filter(Boolean);",
  "  const available = item => !selections().some(selectedItem => selectedItem.toLowerCase() === item.toLowerCase());",
  "",
  "  function setValue(next) {",
  "    value.value = next;",
  "    status.textContent = '';",
  "    value.dispatchEvent(new Event('input', { bubbles: true }));",
  "  }",
  "",
  "  function addMedication(item) {",
  "    if (!item || !available(item)) return;",
  "    const next = [value.value.trim().replace(/(?:;\\s*)+$/, ''), item].filter(Boolean).join('; ');",
  "    if (next.length <= value.maxLength) setValue(next);",
  "    else status.textContent = 'This medication list is too long. Remove an item before adding another.';",
  "  }",
  "",
  "  const searchArea = searchOptions({ ...field, options: 'medications' }, select, medicationOptions, addMedication, available);",
  "  const search = searchArea.querySelector('input');",
  "  search.setAttribute('aria-describedby', description);",
  "  select.add(new Option('Add a medication…', ''));",
  "  optionList(select, medicationOptions, false);",
  "  select.addEventListener('change', () => {",
  "    addMedication(select.value);",
  "    select.value = '';",
  "    search.dispatchEvent(new Event('input'));",
  "  });",
  "",
  "  picker.append(hint, searchArea, select, selected, status, value);",
  "  value.hidden = true;",
  "  let renderedValue;",
  "  value.updateMedicationPicker = error => {",
  "    for (const control of [select, search]) control.setAttribute('aria-invalid', Boolean(error));",
  "    if (renderedValue === value.value) return;",
  "    renderedValue = value.value;",
  "    const items = selections();",
  "    selected.replaceChildren(...items.map((item, index) => {",
  "      const row = node('li', '', 'medication-item');",
  "      const remove = node('button', '×');",
  "      remove.type = 'button';",
  "      remove.setAttribute('aria-label', 'Remove ' + item);",
  "      remove.addEventListener('click', () => {",
  "        setValue(items.filter((_, itemIndex) => itemIndex !== index).join('; '));",
  "        search.dispatchEvent(new Event('input'));",
  "        search.focus();",
  "      });",
  "      row.append(node('span', item), remove);",
  "      return row;",
  "    }));",
  "  };",
  "  return picker;",
  "}",
  "",
  "function renderField(field, number) {",
  "  const wrapper = node('div', '', 'field' + (field.type === 'textarea' ? ' wide' : ''));",
  "  const label = node('label');",
  "  label.append(node('span', String(number).padStart(2, '0') + '.', 'field-number'),",
  "    ' ' + (field.displayLabel || field.label) + (field.required ? ' *' : ''));",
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
  "    if (field.searchable) wrapper.append(searchOptions(field, control, options));",
  "  }",
  "  if (control.tagName === 'INPUT') {",
  "    control.type = ['date', 'time', 'month'].includes(field.type) ? field.type : 'text';",
  "    if (['age', 'number'].includes(field.type)) control.inputMode = 'decimal';",
  "    control.maxLength = field.inputMode === 'numeric' ? 30 : 250;",
  "    if (field.inputMode) control.inputMode = field.inputMode;",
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
  "      control.placeholder = {",
  "        ageInMonthsAndDays: 'Enter date of birth and date of service',",
  "        ageCategory: 'Calculated from age',",
  "        femaleAgeBand: 'Calculated from age',",
  "        childMuac: 'Calculated from child MUAC',",
  "        maternalMuac: 'Calculated from maternal MUAC'",
  "      }[field.calculation] || (field.id === 'c45' && active.tab === 'NCD' ?",
  "        'Calculated from weight and height' : 'Calculated automatically');",
  "    }",
  "  }",
  "  if (control.tagName === 'TEXTAREA') control.maxLength = 2000;",
  "  if (field.placeholder) control.placeholder = field.placeholder;",
  "  if (field.type === 'age') {",
  "    const pair = node('div', '', 'age');",
  "    const unit = node('select');",
  "    unit.name = field.id + 'unit';",
  "    unit.setAttribute('aria-label', 'Age unit');",
  "    const units = [{value:'years',label:'Years'},{value:'months',label:'Months'}];",
  "    optionList(unit, field.ageUnit ? units.filter(option => option.value === field.ageUnit) : units, false);",
  "    pair.append(control, unit);",
  "    wrapper.append(pair);",
  "  } else {",
  "    wrapper.append(field.medicationPicker ? renderMedicationPicker(field, control, label) : control);",
  "  }",
  "  if (field.id === 'childWhz') {",
  "    const row = node('div', '', 'whz-result');",
  "    const score = node('output', '—', 'whz-score');",
  "    score.id = 'child-whz-score';",
  "    score.setAttribute('aria-label', 'WHZ score');",
  "    const measurement = node('select');",
  "    measurement.id = 'child-whz-measurement';",
  "    measurement.setAttribute('aria-label', 'How the child was measured');",
  "    measurement.add(new Option('Select measurement position…', ''));",
  "    measurement.add(new Option('Lying down (length)', 'length'));",
  "    measurement.add(new Option('Standing (height)', 'height'));",
  "    measurement.addEventListener('change', () => {",
  "      if (saving || submitted || restoringDraft) return;",
  "      refresh();",
  "      persistDraft(readForm());",
  "    });",
  "    const hint = node('small');",
  "    hint.id = 'child-whz-note';",
  "    hint.setAttribute('aria-live', 'polite');",
  "    control.setAttribute('aria-describedby', 'child-whz-note error-childWhz');",
  "    row.append(control, score);",
  "    wrapper.append(row, measurement, hint);",
  "  }",
  "  const writingTopic = field.writingTopic || clinicalWritingTopic(field);",
  "  if (writingTopic) addWritingAssist(control, writingTopic, wrapper);",
  "  const error = node('small');",
  "  error.id = 'error-' + field.id;",
  "  if (field.id === 'dob') {",
  "    const hint = node('small');",
  "    hint.id = 'dob-hint';",
  "    wrapper.append(hint);",
  "  }",
  "  if (field.calculation === 'ageInMonthsAndDays') {",
  "    const hint = node('small', 'Completed months and remaining days from the actual date of birth to the date of service.');",
  "    hint.id = 'exact-age-hint';",
  "    control.setAttribute('aria-describedby', hint.id);",
  "    wrapper.append(hint);",
  "  }",
  "  if (field.hint) {",
  "    const hint = node('small', field.hint, 'muted');",
  "    hint.id = 'hint-' + field.id;",
  "    control.setAttribute('aria-describedby', [hint.id,control.getAttribute('aria-describedby')].filter(Boolean).join(' '));",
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
  "  return draftPrefix + operator.userId + ':' + active.tab + (activeEdit ? ':edit:' + activeEdit.id : '');",
  "}",
  "",
  "function persistDraft(data) {",
  "  if (!draftKey || !operator || submitted || restoringDraft) return;",
  "  const key = draftKey;",
  "  const location = draftLocation();",
  "  const payload = JSON.stringify({ data, requestId, dobMode, linkedPatient, editRevision: activeEdit?.revision ?? '',",
  "    whzMeasurement: byId('child-whz-measurement')?.value });",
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
  "    if (activeEdit && (draft.editRevision ?? '') !== (activeEdit.revision ?? '')) {",
  "      byId('draft-status').textContent = 'The record changed since this draft. The latest values are shown.';",
  "      return;",
  "    }",
  "    for (const [name, value] of Object.entries(draft.data)) {",
  "      const control = form.elements.namedItem(name);",
  "      if (!control || control.readOnly || typeof value !== 'string') continue;",
  "      const field = fieldsFor(active).find(item => item.id === name);",
  "      const legacyResponse = { '1 Yes': 'Yes', '0 No': 'No', Smoking: 'Yes', Smokeless: 'Yes' };",
  "      control.value = ['binary', 'tobacco'].includes(field?.options) &&",
  "        Object.hasOwn(legacyResponse, value) ? legacyResponse[value] : value;",
  "    }",
  "    const measurement = byId('child-whz-measurement');",
  "    if (measurement && ['length', 'height'].includes(draft.whzMeasurement)) measurement.value = draft.whzMeasurement;",
  "    requestId = draft.requestId;",
  "    linkedPatient = draft.linkedPatient === true && patientIdValid(byId('patientId').value);",
  "    if (linkedPatient) byId('patientId').readOnly = true;",
  "    dobMode = draft.dobMode === 'reported' ? 'reported' : 'age';",
  "    byId('draft-status').textContent = 'Draft restored from this browser.';",
  "  } catch {",
  "    if (session === operator && marker === requestId) byId('draft-status').textContent = 'This browser draft could not be restored.';",
  "  } finally {",
  "    restoringDraft = false;",
  "  }",
  "}",
  "",
  "async function renderRegister(register, restore = true, edit = null) {",
  "  const permission = operator?.permissions[register.tab];",
  "  if (saving || restoringDraft || !permission || (!permission.write && permission.read === 'none')) return;",
  "  active = register;",
  "  activeEdit = edit;",
  "  linkedPatient = false;",
  "  requestId = crypto.randomUUID();",
  "  submitted = false;",
  "  dobMode = 'age';",
  "  byId('save').disabled = backendVersion < 3;",
  "  byId('draft-status').textContent = draftKey ? 'Drafts are saved in this browser.' : 'Browser draft storage is unavailable.';",
  "  touched.clear();",
  "  byId('form-title').textContent = register.title;",
  "  byId('form-description').textContent = register.description;",
  "  byId('mode').textContent = (edit?.direct ? 'Administrator edit · ' : edit ? 'Approved edit · ' : 'Staff workspace · ') + operator.userId;",
  "  byId('save').textContent = edit?.direct ? 'Save changes' : edit ? 'Submit approved edit' : 'Submit to Server';",
  "  byId('clear').textContent = edit ? 'Cancel edit' : 'Clear Form';",
  "  byId('patient-lookup').hidden = !patientWorkflowReady || !permission.write || Boolean(edit);",
  "  byId('patient-lookup-form').reset();",
  "  byId('lookup-results').replaceChildren();",
  "  byId('lookup-status').textContent = '';",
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
  "  let fieldNumber = 0;",
  "  byId('form-fields').replaceChildren(...register.groups.map(group => {",
  "    const panel = node('fieldset', '', 'panel');",
  "    panel.append(node('legend', group.title));",
  "    const grid = node('div', '', 'fields');",
  "    grid.append(...group.fields.map(field => renderField(field, ++fieldNumber)));",
  "    panel.append(grid);",
  "    return panel;",
  "  }));",
  "  const locationFields = fieldsFor(register).filter(field => field.campLocation);",
  "  syncClinicalCamp = () => {};",
  "  for (const field of fieldsFor(register).filter(field => field.locationExtension)) {",
  "    const available = separatedLocationsReady && (field.id !== 'refugeeUpazila' || refugeeUpazilaReady);",
  "    byId(field.id).disabled = !available;",
  "    byId(field.id).closest('.field').hidden = !available;",
  "  }",
  "  if (register.clinicalLocation && separatedLocationsReady) {",
  "    syncClinicalCamp = mountClinicalLocation(register.clinicalLocation);",
  "  } else if (locationFields.length && locationFields.every(field => !field.locationExtension)) {",
  "    const locations = Object.fromEntries(locationFields.map(field => [field.campLocation, byId(field.id)]));",
  "    const communityId = locationFields.find(field => field.campLocation === 'camp').communityField;",
  "    const useCamp = () => campHierarchyReady && (communityId ? byId(communityId).value === 'RC' : mode.value === 'camp');",
  "    const mode = node('select');",
  "    if (!communityId && campHierarchyReady) {",
  "      mode.setAttribute('aria-label', 'Address type');",
  "      mode.add(new Option('Camp address', 'camp'));",
  "      mode.add(new Option('Village or other address', 'other'));",
  "      locations.camp.closest('.field').prepend(mode);",
  "      mode.addEventListener('change', () => {",
  "        for (const input of Object.values(locations)) input.value = '';",
  "        syncClinicalCamp();",
  "        locations.camp.dispatchEvent(new Event('input', {bubbles:true}));",
  "      });",
  "    }",
  "    const sync = mountCampPicker(locations, useCamp,",
  "      input => input.dispatchEvent(new Event('input', {bubbles:true})));",
  "    syncClinicalCamp = () => {",
  "      sync();",
  "      for (const input of [locations.block, byId('campSubBlock')].filter(Boolean)) {",
  "        input.closest('.field').hidden = !useCamp();",
  "        input.disabled = !useCamp();",
  "      }",
  "    };",
  "    if (communityId) byId(communityId).addEventListener('change', () => {",
  "      for (const input of Object.values(locations)) input.value = '';",
  "      syncClinicalCamp();",
  "      locations.camp.dispatchEvent(new Event('input', {bubbles:true}));",
  "    });",
  "  }",
  "  syncClinicalIdentity = () => {};",
  "  for (const field of fieldsFor(register).filter(field => field.identityExtension)) {",
  "    const available = communityIdentifiersReady && (field.id !== register.clinicalIdentity.holding || holdingNumberReady);",
  "    byId(field.id).disabled = !available;",
  "    byId(field.id).closest('.field').hidden = !available;",
  "  }",
  "  if (communityIdentifiersReady && register.clinicalIdentity) {",
  "    syncClinicalIdentity = mountClinicalIdentity(register.clinicalIdentity, byId(register.clinicalLocation.community));",
  "  }",
  "  const methods = byId('lookup-method');",
  "  methods.replaceChildren(new Option('Unique Patient ID', 'patientId'));",
  "  methods.add(new Option(communityIdentifiersReady ? 'ProGres ID' : 'Progress ID / NID / Birth Registration Number',",
  "    communityIdentifiersReady ? 'refugeeProgress' : 'progress'));",
  "  methods.add(new Option('FCN', 'fcn'));",
  "  if (communityIdentifiersReady) {",
  "    methods.add(new Option('NID number', 'nid'));",
  "    methods.add(new Option('Birth registration number', 'birthRegistration'));",
  "  }",
  "  const session = operator;",
  "  if (edit) {",
  "    for (const field of fieldsFor(register)) {",
  "      const control = byId(field.id);",
  "      const value = edit.values[field.id];",
  "      if (!value || field.fixed || field.type === 'calculated') continue;",
  "      if (field.type === 'age') {",
  "        const match = String(value).match(/^(\\d+) (years|months)$/);",
  "        if (match) {",
  "          control.value = match[1];",
  "          form.elements.namedItem(field.id + 'unit').value = match[2];",
  "        }",
  "      } else control.value = value;",
  "    }",
  "    byId('patientId').readOnly = true;",
  "    if (edit.values.dobSource === 'Reported' && edit.values.dob) dobMode = 'reported';",
  "  }",
  "  if (edit && !edit.direct) {",
  "    const approved = new Set(edit.approvedFields || []);",
  "    for (const field of fieldsFor(register)) {",
  "      const control = byId(field.id);",
  "      const wrapper = control.closest('.field');",
  "      wrapper.inert = !approved.has(field.id);",
  "      wrapper.classList.toggle('edit-locked', wrapper.inert);",
  "      if (wrapper.inert) {",
  "        control.required = false;",
  "        wrapper.querySelector('label')?.append(' (Locked)');",
  "      }",
  "    }",
  "  }",
  "  if (restore || edit) await restoreDraft();",
  "  if (session !== operator) return;",
  "  refresh();",
  "  show('workspace');",
  "}",
  "",
  "function mountClinicalIdentity(identity, community) {",
  "  const inputs = Object.fromEntries(Object.entries(identity).filter(([key]) => key !== 'holding' || holdingNumberReady)",
  "    .map(([key, id]) => [key, byId(id)]));",
  "  const {progress, fcn, holding, hostType, nid, birthRegistration} = inputs;",
  "  const section = node('section', '', 'clinical-location wide');",
  "  const heading = node('h3', 'Patient identification', 'clinical-location-heading');",
  "  const fields = node('div', '', 'fields');",
  "  const previous = node('p', '', 'muted');",
  "  section.append(heading, fields, previous);",
  "  const communityField = community.closest('.field');",
  "  const context = communityField.closest('.clinical-context');",
  "  if (context) context.append(section);",
  "  else communityField.after(section);",
  "  for (const input of Object.values(inputs)) fields.append(input.closest('.field'));",
  "  for (const [control, name] of [[progress, 'ProGres ID'], [fcn, 'FCN']]) {",
  "    control.closest('.field').querySelector('label').lastChild.textContent = ' ' + name;",
  "  }",
  "",
  "  let lastCommunity = community.value;",
  "  hostType.addEventListener('input', () => {",
  "    nid.value = '';",
  "    birthRegistration.value = '';",
  "  });",
  "  community.addEventListener('input', () => {",
  "    if (community.value === lastCommunity) return;",
  "    for (const input of Object.values(inputs)) input.value = '';",
  "    previous.textContent = '';",
  "  });",
  "  return () => {",
  "    lastCommunity = community.value;",
  "    const refugee = lastCommunity === 'RC', host = lastCommunity === 'HC';",
  "    const hostNumber = hostType.value === 'NID' ? nid : hostType.value === 'Birth registration' ? birthRegistration : null;",
  "    const visible = refugee ? [progress, fcn] : host ? [hostType, hostNumber, holding].filter(Boolean) : [];",
  "    for (const input of Object.values(inputs)) {",
  "      input.disabled = !visible.includes(input);",
  "      input.closest('.field').hidden = input.disabled;",
  "    }",
  "    const legacy = !refugee && [progress.value, fcn.value].filter(Boolean).join(' · ');",
  "    previous.textContent = legacy ? 'Previous record identifier (type unconfirmed) · ' + legacy : '';",
  "    previous.hidden = !legacy;",
  "    section.hidden = !visible.length && !legacy;",
  "  };",
  "}",
  "",
  "function mountClinicalLocation(location) {",
  "  const community = byId(location.community);",
  "  for (const option of community.options) {",
  "    if (option.value === 'RC') option.text = 'Refugee (Rohingya) community';",
  "    if (option.value === 'HC') option.text = 'Host community';",
  "  }",
  "  const refugee = {...location.refugee}, host = location.host;",
  "  if (!refugeeUpazilaReady) delete refugee.upazila;",
  "  const addressIds = [...new Set([...Object.values(refugee), ...Object.values(host)])];",
  "  const addressControls = addressIds.map(byId);",
  "  const wrappers = Object.fromEntries(addressIds.map(id => [id, byId(id).closest('.field')]));",
  "  const originalLabels = Object.fromEntries(addressIds.map(id => [id, wrappers[id].querySelector('label').lastChild.textContent]));",
  "  const group = node('section', '', 'clinical-location wide');",
  "  const heading = node('h3', '', 'clinical-location-heading');",
  "  const grid = node('div', '', 'fields');",
  "  const inactive = node('div');",
  "  inactive.hidden = true;",
  "  group.append(heading, grid, inactive);",
  "  const communityField = community.closest('.field');",
  "  const context = node('div', '', 'clinical-context');",
  "  communityField.before(context);",
  "  context.append(communityField, group);",
  "  const rcLabels = {upazila:'Upazila',camp:'Camp',block:'Block',subblock:'Sub-block',household:'Household number'};",
  "  const hcLabels = {upazila:'Upazila',union:'Union / Municipality',ward:'Ward',village:'Village / Para'};",
  "  const notify = input => input.dispatchEvent(new Event('input', {bubbles:true}));",
  "  const syncCamp = mountCampPicker(Object.fromEntries(",
  "    ['upazila','camp','block','subblock'].filter(level => refugee[level]).map(level => [level, byId(refugee[level])])",
  "  ), () => community.value === 'RC', notify, true);",
  "",
  "  const upazila = byId(host.upazila);",
  "  const hostMenu = node('div', '', 'camp-picker');",
  "  const hostSelect = node('select');",
  "  hostSelect.setAttribute('aria-label', 'Upazila options');",
  "  hostSelect.add(new Option('Select upazila', ''));",
  "  const options = ['Ukhiya','Teknaf','Other'].map(value => ({label:value,value}));",
  "  optionList(hostSelect, options, false);",
  "  const otherHint = node('small', 'Format: enter the official upazila name, for example Ukhiya.', 'option-search-status');",
  "  hostMenu.append(searchOptions({id:'host-upazila',label:'upazila',options:'upazila'}, hostSelect, options, value => {",
  "    hostSelect.value = value;",
  "    hostSelect.dispatchEvent(new Event('change'));",
  "  }), hostSelect, otherHint);",
  "  hostMenu.querySelector('input').placeholder = 'Search upazila';",
  "  upazila.before(hostMenu);",
  "  const syncHost = mountHostLocationPicker(Object.fromEntries(Object.entries(host).map(([key,id]) => [key, byId(id)])),",
  "    () => community.value === 'HC', notify, true);",
  "  let otherUpazila = false;",
  "  let currentCommunity;",
  "",
  "  hostSelect.addEventListener('change', () => {",
  "    otherUpazila = hostSelect.value === 'Other';",
  "    upazila.value = otherUpazila ? '' : hostSelect.value;",
  "    notify(upazila);",
  "    if (otherUpazila) upazila.focus();",
  "  });",
  "",
  "  community.addEventListener('input', () => {",
  "    if (currentCommunity === community.value) return;",
  "    for (const control of addressControls) control.value = '';",
  "    if (location.address) byId(location.address).value = '';",
  "    otherUpazila = false;",
  "  });",
  "",
  "  return () => {",
  "    if (!community.value) {",
  "      const legacy = byId(refugee.camp).value;",
  "      if (campLocations.some(([name]) => campKey(name) === campKey(legacy))) community.value = 'RC';",
  "      else if (['ukhiya','ukhia','teknaf'].includes(campKey(upazila.value))) community.value = 'HC';",
  "    }",
  "    const mode = community.value;",
  "    const legacyCamp = byId(refugee.camp).value;",
  "    if (mode === 'HC' && !upazila.value && ['ukhia','ukhiya','teknaf'].includes(campKey(legacyCamp))) {",
  "      upazila.value = legacyCamp;",
  "    }",
  "    if (mode === 'RC' && location.legacySubBlock && !byId(refugee.subblock).value) {",
  "      byId(refugee.subblock).value = byId(location.legacySubBlock).value;",
  "    }",
  "    if (currentCommunity !== mode) {",
  "      currentCommunity = mode;",
  "      const mapping = mode === 'RC' ? refugee : mode === 'HC' ? host : null;",
  "      const labels = mode === 'RC' ? rcLabels : hcLabels;",
  "      const ordered = mapping ? Object.values(mapping) : addressIds.filter(id => Boolean(byId(id).value));",
  "      const active = new Set(ordered);",
  "      heading.textContent = mode === 'RC' ? 'Refugee camp location' : mode === 'HC' ? 'Host community location' : 'Previous location';",
  "      group.hidden = !ordered.length;",
  "      const fieldLabels = Object.fromEntries(Object.entries(mapping || {}).map(([key,id]) => [id, labels[key]]));",
  "      for (const id of addressIds) {",
  "        byId(id).disabled = !active.has(id);",
  "        byId(id).hidden = false;",
  "        wrappers[id].hidden = !active.has(id);",
  "        wrappers[id].querySelector('label').lastChild.textContent = fieldLabels[id] ? ' ' + fieldLabels[id] : originalLabels[id];",
  "      }",
  "      grid.append(...ordered.map(id => wrappers[id]));",
  "      inactive.append(...addressIds.filter(id => !active.has(id)).map(id => wrappers[id]));",
  "    } else if (!mode) {",
  "      const previous = addressIds.filter(id => Boolean(byId(id).value));",
  "      group.hidden = !previous.length;",
  "      for (const id of previous) { byId(id).disabled = false; wrappers[id].hidden = false; }",
  "      if (previous.some(id => wrappers[id].parentElement !== grid)) grid.append(...previous.map(id => wrappers[id]));",
  "    }",
  "    if (location.address) {",
  "      const address = byId(location.address);",
  "      address.closest('.field').hidden = !address.value;",
  "      if (address.value) address.closest('.field').querySelector('label').lastChild.textContent = ' Previous address';",
  "    }",
  "    syncCamp();",
  "    syncHost();",
  "    const isHost = mode === 'HC';",
  "    hostMenu.hidden = !isHost;",
  "    hostSelect.disabled = !isHost;",
  "    const key = campKey(upazila.value);",
  "    const known = key === 'ukhia' || key === 'ukhiya' ? 'Ukhiya' : key === 'teknaf' ? 'Teknaf' : '';",
  "    hostSelect.value = otherUpazila || (upazila.value && !known) ? 'Other' : known;",
  "    const manual = isHost && hostSelect.value === 'Other';",
  "    otherHint.hidden = !manual;",
  "    if (isHost) upazila.hidden = !manual;",
  "  };",
  "}",
  "",
  "function readForm() {",
  "  const data = Object.fromEntries(new FormData(form));",
  "  delete data.c1;",
  "  const whz = byId('childWhz');",
  "  if (whz?.dataset.whzAuto === 'true') data.childWhz = whz.value;",
  "  for (const field of fieldsFor(active)) if (field.fixed) delete data[field.id];",
  "  if (dobMode === 'age') delete data.dob;",
  "  return { ...data, dobMode };",
  "}",
  "",
  "function displayErrors(errors, all) {",
  "  for (const field of fieldsFor(active)) {",
  "    const error = all || touched.has(field.id) ? errors[field.id] : '';",
  "    byId('error-' + field.id).textContent = error || '';",
  "    const control = byId(field.id);",
  "    control.setAttribute('aria-invalid', Boolean(error));",
  "    control.updateMedicationPicker?.(error);",
  "  }",
  "}",
  "",
  "function updateChildWhz(result, data) {",
  "  const control = byId('childWhz');",
  "  if (!control) return false;",
  "  const measurement = byId('child-whz-measurement');",
  "  const scoreOutput = byId('child-whz-score');",
  "  const note = byId('child-whz-note');",
  "  const { values, errors } = result;",
  "  const canEdit = !activeEdit || activeEdit.direct || activeEdit.approvedFields.includes('childWhz');",
  "  let score = null;",
  "  let message = 'Enter age, sex, weight and length or height, then select measurement position and oedema status.';",
  "  if (!canEdit) {",
  "    message = 'WHZ status is locked for this edit.';",
  "  } else if (['+', '++', '+++'].includes(values.oedema)) {",
  "    message = 'Automatic WHZ is unavailable when oedema is recorded.';",
  "  } else if (measurement.value && values.oedema === 'No' &&",
  "      !['c4', 'c5', 'c2', 'dob', 'childWeight', 'childHeight'].some(id => errors[id])) {",
  "    const age = Number(String(values.c4 || '').split(' ')[0] || NaN);",
  "    score = childWhz(values.childWeight, values.childHeight, values.c5, age, measurement.value);",
  "    message = score === null ? 'Check that age, sex and measurements are within the WHO reference range.' :",
  "      Math.abs(score) > 5 ? 'WHO plausibility flag. Check the measurements before selecting a status.' :",
  "      score > 3 ? 'Obesity range. The register records this under Overweight.' : 'Status selected from the WHO Z-score.';",
  "  }",
  "  const auto = score !== null && Math.abs(score) <= 5;",
  "  if (auto) control.value = childWhzStatus(score);",
  "  else if (control.dataset.whzAuto === 'true') control.value = '';",
  "  control.dataset.whzAuto = String(auto);",
  "  control.disabled = auto;",
  "  scoreOutput.value = score === null ? '—' : 'Z ' + score.toFixed(2);",
  "  if (note.textContent !== message) note.textContent = message;",
  "  if (data.childWhz === control.value) return false;",
  "  data.childWhz = control.value;",
  "  return true;",
  "}",
  "",
  "function refresh(all = false) {",
  "  syncClinicalCamp();",
  "  syncClinicalIdentity();",
  "  const today = new Intl.DateTimeFormat('sv-SE', { timeZone:'Asia/Dhaka' }).format(new Date());",
  "  for (const field of fieldsFor(active)) {",
  "    if (!field.when) continue;",
  "    const control = byId(field.id);",
  "    control.disabled = byId(field.when).value !== conditionalValue(field);",
  "    control.closest('.field').hidden = control.disabled;",
  "  }",
  "  if (['OPD', 'NCD'].includes(active.tab)) {",
  "    const disability = byId('c14');",
  "    disability.disabled = byId('c13').value !== 'Yes';",
  "    disability.closest('.field').hidden = disability.disabled;",
  "  }",
  "  const data = readForm();",
  "  let result = checkRecord(active, data, today);",
  "  const sexField = fieldsFor(active).find(field => field.options === 'sex');",
  "  const sex = byId(sexField.id);",
  "  const ageValue = result.errors[active.ageField] || result.errors.dob",
  "    ? '' : String(result.values[active.ageField] || '').split(' ')[0];",
  "  const options = sexOptions(ageValue, data[active.ageField + 'unit']);",
  "  if (sex.tagName === 'SELECT') {",
  "    const available = Array.from(sex.options).slice(1).map(option => option.value).join();",
  "    if (available !== options.map(option => option.value).join()) {",
  "      const selected = sex.value;",
  "      sex.replaceChildren();",
  "      optionList(sex, options);",
  "      if (options.some(option => option.value === selected)) sex.value = selected;",
  "      else if (selected) {",
  "        data[sexField.id] = '';",
  "        result = checkRecord(active, data, today);",
  "        touched.add(sexField.id);",
  "      }",
  "    }",
  "    sex.disabled = !options.length;",
  "  }",
  "  if (updateChildWhz(result, data)) result = checkRecord(active, data, today);",
  "  for (const field of fieldsFor(active).filter(field => field.calculation)) {",
  "    const control = byId(field.id);",
  "    control.value = result.values[field.id] ?? '';",
  "    if (field.calculation === 'ageInMonthsAndDays') {",
  "      const serviceDate = data[active.serviceDateField];",
  "      control.placeholder = !validDate(serviceDate) || result.errors[active.serviceDateField] ?",
  "        'Enter a valid date of service' :",
  "        result.errors.dob ? 'Check the date of birth' :",
  "        'Enter the actual date of birth to calculate exact age';",
  "    }",
  "  }",
  "  if (activeEdit && !activeEdit.direct) {",
  "    const approved = new Set(activeEdit.approvedFields);",
  "    for (const field of Object.keys(result.errors)) {",
  "      if (!approved.has(field)) delete result.errors[field];",
  "    }",
  "  }",
  "  if (activeEdit?.direct && !activeEdit.values.patientId) delete result.errors.patientId;",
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
  "  if (!name) return;",
  "  if (name === 'dob') dobMode = event.target.value ? 'reported' : 'age';",
  "  touched.add(name.replace(/unit$/, ''));",
  "  byId('save-status').textContent = backendVersion < 3 ? 'Draft entry is available. The updated server is required to submit.' : '';",
  "  refresh();",
  "  persistDraft(readForm());",
  "});",
  "",
  "byId('clear').addEventListener('click', async () => {",
  "  if (saving || restoringDraft || !operator || !active) return;",
  "  if (activeEdit) {",
  "    const location = draftLocation();",
  "    if (!submitted && !window.confirm('Discard changes and close this edit?')) return;",
  "    await removeDraft(location);",
  "    if (operator) {",
  "      active = null;",
  "      activeEdit = null;",
  "      goToRegisters();",
  "    }",
  "    return;",
  "  }",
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
  "    (byId(firstError + '-choices') ?? byId(firstError))?.focus();",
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
  "  const editing = activeEdit;",
  "  const scope = new Set(editing?.approvedFields || []);",
  "  if (scope.has(active.ageField)) scope.add(active.ageField + 'unit');",
  "  if (scope.has('dob')) {",
  "    scope.add('dobMode');",
  "    if (!Object.hasOwn(data, 'dob')) data.dob = '';",
  "  }",
  "  const patch = editing && !editing.direct ? Object.fromEntries(Object.entries(data).filter(([key]) => scope.has(key))) : data;",
  "  const save = editing ? callRegisterBackend(active.tab, 'saveApprovedEdit', session, editing.id, patch, editing.revision ?? '') :",
  "    callRegisterBackend(active.tab, 'saveRecord', session, active.tab, data, requestId);",
  "  save.then(response => {",
  "    if (operator !== session) return;",
  "    complete();",
  "    if (response.errors) {",
  "      displayErrors(response.errors, true);",
  "      byId(Object.keys(response.errors)[0])?.focus();",
  "      byId('save-status').textContent = Object.values(response.errors).join(' ');",
  "      return;",
  "    }",
  "    if (response.error) {",
  "      byId('save-status').textContent = response.error;",
  "      return;",
  "    }",
  "    if (response.ok !== true || (!editing && !response.patientId) || !response.serial) throw new Error('Unconfirmed submission.');",
  "    submitted = true;",
  "    removeDraft(location);",
  "    byId('c1').value = response.serial;",
  "    byId('patientId').value = response.patientId;",
  "    form.querySelectorAll('fieldset').forEach(fieldset => fieldset.disabled = true);",
  "    byId('save').disabled = true;",
  "    lastSubmission = { tab: active.tab, receipt: response.id };",
  "    byId('save-status').textContent = editing ? 'Changes saved.' : 'Submitted successfully. Select Clear Form to start a new record.';",
  "    if (editing) byId('clear').textContent = 'Close edit';",
  "    byId('submission-title').textContent = editing ? 'Changes saved' : 'Submitted successfully';",
  "    byId('submission-next').textContent = editing ? 'Close the edit to return to the registers.' : 'Select Clear Form when you’re ready to enter another record.';",
  "    byId('submission-id').textContent = response.patientId || 'Unassigned';",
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
  "  if (saving || operator?.role === 'hr') return;",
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
  "byId('guide-link').addEventListener('click', openGuide);",
  "byId('guide-section-link').addEventListener('click', openGuide);",
  "function backToPrevious(fallback) {",
  "  if (saving) return;",
  "  if (operator && history.state?.dataverse?.position > 0) history.back();",
  "  else fallback();",
  "}",
  "byId('guide-back').addEventListener('click', () => backToPrevious(() => show(beforeGuide)));",
  "byId('back').addEventListener('click', () => backToPrevious(goToRegisters));",
  "",
  "function handleExpired(error) {",
  "  if (!String(error?.message).includes('Sign in again.')) return false;",
  "  endSession('Your session ended. Sign in again.');",
  "  return true;",
  "}",
  "",
  "const trainingDialog = byId('training-dialog');",
  "let trainingFrame = byId('training-frame');",
  "const trainingLink = byId('training-database-link');",
  "const trainingOrigin = new URL(trainingLink.href).origin;",
  "",
  "let trainingActions = [];",
  "",
  "const trainingScreens = ['home', 'dashboard', 'invitations', 'setup'];",
  "",
  "function sendTrainingNavigation() {",
  "  const entry = history.state?.dataverse;",
  "  if (!trainingDialog.open || entry?.page !== 'training') return;",
  "  if (entry.tab !== 'dashboard') delete trainingDialog.dataset.dashboardToolbar;",
  "  trainingFrame.contentWindow.postMessage({",
  "    channel: 'phd-training-navigation',",
  "    screen: entry.tab || 'home',",
  "    compactToolbar: true,",
  "    canBack: entry.position > 0,",
  "    canForward: entry.position < furthestPage",
  "  }, trainingOrigin);",
  "}",
  "",
  "function staffToolAvailable(session, tool) {",
  "  if (Array.isArray(session?.tools)) return session.tools.includes(tool);",
  "  return Boolean(session && (session.canManageRecords || tool==='staff' ||",
  "    (session.role==='hr' && ['staffEdit','forms'].includes(tool))));",
  "}",
  "",
  "function canOpenStaffWorkspace(formCreator) {",
  "  return staffToolAvailable(operator, formCreator?'forms':'training');",
  "}",
  "",
  "function openTrainingWorkspace(formCreator) {",
  "  if (!canOpenStaffWorkspace(formCreator)) return;",
  "  const url = formCreator",
  "    ? new URL('https://tech4phd.github.io/dataverse/forms/?workspace=admin')",
  "    : new URL(trainingLink.href);",
  "  if (!formCreator) {",
  "    url.searchParams.set('gateway', '1');",
  "    url.searchParams.set('navigation', '2');",
  "    url.searchParams.set('toolbar', '1');",
  "  }",
  "  if (formCreator && !operator.canManageRecords) url.searchParams.set('legacyImport', '0');",
  "  trainingActions = formCreator",
  "    ? ['listCustomForms', 'publishCustomForm', 'renewCustomForm', 'getCustomFormEditor', 'updateCustomForm', 'customFormDashboard', 'importCustomForms']",
  "    : ['workspace', 'createInvitation', 'createTraining', 'review'];",
  "  if (formCreator && !operator.canManageRecords) trainingActions = trainingActions.filter(action => action !== 'importCustomForms');",
  "  delete trainingDialog.dataset.dashboardToolbar;",
  "  const title = formCreator ? 'Form Creator' : 'PHD Training Database';",
  "  byId('training-dialog-title').textContent = title;",
  "  trainingFrame.title = title;",
  "  if (trainingFrame.getAttribute('src') !== url.href) {",
  "    const nextFrame = trainingFrame.cloneNode(false);",
  "    nextFrame.src = url.href;",
  "    trainingFrame.replaceWith(nextFrame);",
  "    trainingFrame = nextFrame;",
  "  }",
  "  if (!trainingDialog.open) trainingDialog.showModal();",
  "  rememberPage(formCreator ? 'forms' : 'training', formCreator ? undefined : 'home',",
  "    (history.state?.dataverse?.position ?? 0) + 1);",
  "  sendTrainingNavigation();",
  "}",
  "",
  "trainingLink.addEventListener('click', event => {",
  "  if (!canOpenStaffWorkspace(false)) return;",
  "  event.preventDefault();",
  "  openTrainingWorkspace(false);",
  "});",
  "byId('open-form-creator').addEventListener('click', () => openTrainingWorkspace(true));",
  "",
  "trainingDialog.addEventListener('close', () => {",
  "  if (!operator || trainingDialog.open) return;",
  "  const entry = history.state?.dataverse;",
  "  if (entry?.page === 'training' || entry?.page === 'forms') {",
  "    if (entry.position > 0) history.go((entry.start ?? entry.position) - entry.position - 1);",
  "    else goToRegisters();",
  "  }",
  "});",
  "",
  "async function restorePage(entry) {",
  "  if (!operator || !entry || saving) return;",
  "  applyingHistory = true;",
  "  try {",
  "    if (entry.page === 'training' || entry.page === 'forms') {",
  "      if (!canOpenStaffWorkspace(entry.page === 'forms')) { goToRegisters(); return; }",
  "      openTrainingWorkspace(entry.page === 'forms');",
  "      return;",
  "    }",
  "    trainingDialog.close();",
  "    if (entry.page === 'workspace') {",
  "      const register = registers.get(entry.tab);",
  "      const permission = operator.permissions[entry.tab];",
  "      if (!register || !permission || (!permission.write && permission.read === 'none')) {",
  "        goToRegisters();",
  "        return;",
  "      }",
  "      if (iycfTabs.has(register.tab)) await getIycfSession(operator);",
  "      if (active !== register) await renderRegister(register);",
  "      else show('workspace');",
  "    } else if (entry.page === 'guide' && operator.role !== 'hr') show('guide');",
  "    else goToRegisters();",
  "  } catch (error) {",
  "    if (!handleExpired(error)) goToRegisters();",
  "  } finally {",
  "    applyingHistory = false;",
  "    updateNavigation();",
  "  }",
  "}",
  "",
  "window.addEventListener('popstate', event => {",
  "  if (!operator) return;",
  "  for (const id of ['record-dialog', 'submission-dialog', 'emergency-guide', 'edits-dialog', 'account-creator', 'role-creator', 'my-profile', 'sheet-connector']) byId(id).close();",
  "  restorePage(event.state?.dataverse ?? { page: 'landing' });",
  "});",
  "window.addEventListener('message', async event => {",
  "  const request = event.data;",
  "  const forms = history.state?.dataverse?.page === 'forms';",
  "  if (event.origin !== trainingOrigin || event.source !== trainingFrame.contentWindow || !trainingDialog.open ||",
  "      !canOpenStaffWorkspace(forms)) return;",
  "  if (request?.channel === 'phd-training-navigation') {",
  "    const entry = history.state?.dataverse;",
  "    if (entry?.page !== 'training') return;",
  "    if (entry.tab === 'dashboard' && request.close === true) {",
  "      trainingDialog.close();",
  "      return;",
  "    }",
  "    if (entry.tab === 'dashboard' && request.toolbarReady === true) {",
  "      trainingDialog.dataset.dashboardToolbar = 'ready';",
  "      return;",
  "    }",
  "    if (trainingScreens.includes(request.screen)) rememberPage('training', request.screen, entry.start);",
  "    else if (request.direction === -1 && entry.position > 0) history.back();",
  "    else if (request.direction === 1 && entry.position < furthestPage) history.forward();",
  "    sendTrainingNavigation();",
  "    return;",
  "  }",
  "  const channel = forms ? 'phd-forms' : 'phd-training';",
  "  if (request?.channel !== channel+'-request' || typeof request.id !== 'string' ||",
  "      !trainingActions.includes(request.action) || !Array.isArray(request.args)) return;",
  "  const session = operator;",
  "  let result;",
  "  try {",
  "    const data = await callBackend(forms?'formsAdmin':'trainingGateway',session.token,request.action,request.args);",
  "    result = forms ? {ok:true,data} : data;",
  "  } catch (error) {",
  "    if (session === operator && handleExpired(error)) return;",
  "    result = {ok:false,retryable:!forms||error.message==='Dataverse is unavailable.'||error.name==='TimeoutError',",
  "      error:forms?error.message:'Dataverse could not confirm the workspace response. Try again.'};",
  "  }",
  "  if (session === operator && trainingDialog.open && event.source === trainingFrame.contentWindow) {",
  "    event.source.postMessage({ channel: channel+'-response', id: request.id, result }, trainingOrigin);",
  "  }",
  "});",
  "",
  "function endSession(message) {",
  "  const token = operator?.token;",
  "  const iycfToken = iycfSession?.token;",
  "  operator = null;",
  "  try {",
  "    sessionStorage.removeItem(staffSessionKey);",
  "    sessionStorage.removeItem(navigationKey);",
  "    sessionStorage.removeItem('phd.dataverse.staff-navigation');",
  "    sessionStorage.removeItem(photoSessionKey);",
  "    sessionStorage.removeItem('phd.photo-active-session');",
  "  } catch {}",
  "  history.replaceState(null, '');",
  "  furthestPage = 0;",
  "  updateNavigation();",
  "  iycfSession = null;",
  "  pendingIycfSession = null;",
  "  if (iycfToken) callDeployment(iycfUrl, 'logout', iycfToken).catch(() => {});",
  "  draftKey = null;",
  "  active = null;",
  "  activeEdit = null;",
  "  lastSubmission = null;",
  "  byId('edits-dialog').close();",
  "  byId('edit-requests-list').replaceChildren();",
  "  byId('edit-request-form').reset();",
  "  byId('patient-lookup-form').reset();",
  "  byId('lookup-results').replaceChildren();",
  "  byId('lookup-status').textContent = '';",
  "  byId('register-collection').open = false;",
  "  byId('review-edits').hidden = true;",
  "  byId('photo-admin').hidden = true;",
  "  trainingDialog.close();",
  "  const blankFrame = trainingFrame.cloneNode(false);",
  "  blankFrame.removeAttribute('src');",
  "  trainingFrame.replaceWith(blankFrame);",
  "  trainingFrame = blankFrame;",
  "  trainingActions = [];",
  "  byId('open-sheet-connector').hidden = true;",
  "  byId('open-account-creator').hidden = true;",
  "  byId('account-creator').close();",
  "  byId('role-creator').close();",
  "  byId('open-role-creator').hidden=true;",
  "  clearMyProfile();",
  "  byId('sheet-connector').close();",
  "  byId('staff-database').hidden = true;",
  "  byId('register-collection').hidden = false;",
  "  byId('guide-link').hidden = false;",
  "  byId('guide-section-link').hidden = false;",
  "  byId('staff-enrol-link').hidden = true;",
  "  trainingLink.hidden = true;",
  "  byId('form-creator-launcher').hidden = true;",
  "  byId('staff-database').open = false;",
  "  byId('photo-admin-status').hidden = true;",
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
  "  show('landing');",
  "  byId('user-id').focus();",
  "  if (token) callBackend('logout', token).catch(() => {});",
  "}",
  "",
  "byId('logout').addEventListener('click', () => endSession('You are signed out.'));",
  "if (signInReady) queueMicrotask(restoreStaffSession);",
  "else {",
  "  byId('login-status').textContent = 'Connecting to staff sign-in…';",
  "  loadBackendUrl().then(() => {",
  "    if (!backendUrl) throw new Error('Backend URL required.');",
  "    return callBackend('status');",
  "  }).then(status => {",
  "    if (![2, 3].includes(status?.version)) throw new Error('Backend update required.');",
  "    backendVersion = status.version;",
  "    campHierarchyReady = status.campHierarchy === true;",
  "    separatedLocationsReady = status.separatedClinicalLocations === true;",
  "    refugeeUpazilaReady = status.refugeeUpazila === true;",
  "    communityIdentifiersReady = status.communityIdentifiers === true;",
  "    holdingNumberReady = status.hostHoldingNumber === true;",
  "    patientPrefixEnabled = status.patientPrefixSearch === true;",
  "    patientWorkflowReady = status.patientWorkflow === true;",
  "    adminWorkflowReady = status.adminWorkflow === true;",
  "    scopedEditsReady = status.scopedRecordEdits === true;",
  "    editHistoryReady = status.recordEditHistory === true;",
  "    signInReady = true;",
  "    byId('login-form').hidden = false;",
  "    byId('login-status').textContent = '';",
  "    restoreStaffSession();",
  "  }).catch(() => {",
  "    byId('login-status').textContent = backendUrl",
  "      ? 'Clinical sign-in is unavailable. You can open the clinical staff portal.'",
  "      : 'Clinical sign-in will open after the PHD administrator connects Apps Script.';",
  "    byId('login-redirect').hidden = !backendUrl;",
  "  });",
  "}",
  "byId('login-redirect').addEventListener('click', () => window.location.assign(backendUrl));",
  "",
  "function enterPhotoWorkspace(session, sessionExpires = Date.now() + 1800000) {",
  "  if (!session?.token) throw new Error('Photo access was not confirmed.');",
  "  sessionStorage.setItem(photoSessionKey, JSON.stringify({ session, expires: Date.now() + 60000, sessionExpires }));",
  "  const entry = history.state?.dataverse;",
  "  if (operator && entry) {",
  "    history.replaceState({ dataverse: { ...entry, externalForward: true } }, '');",
  "  }",
  "  window.location.assign(photoArchiveUrl);",
  "}",
  "",
  "byId('photo-admin').addEventListener('click', async () => {",
  "  if (!staffToolAvailable(operator,'photo')) return;",
  "  const active = operator, button = byId('photo-admin'), status = byId('photo-admin-status');",
  "  status.hidden = false;",
  "  status.textContent = 'Opening photo administration…';",
  "  if (appsScriptFrame) {",
  "    status.textContent = 'Open the Dataverse website to use photo administration.';",
  "    const link = node('a', 'Open Dataverse');",
  "    link.href = new URL('../', photoArchiveUrl).href;",
  "    link.target = '_top';",
  "    status.append(' ', link);",
  "    return;",
  "  }",
  "  button.disabled = true;",
  "  try {",
  "    const ticket = await callBackend('photoAdminTicket', active.token);",
  "    const photoSession = await callPhotoApi('exchangeAdminTicket', ticket);",
  "    if (operator !== active) {",
  "      await callPhotoApi('signOut', photoSession?.token).catch(() => {});",
  "      return;",
  "    }",
  "    if (photoSession?.role !== 'admin') throw new Error('Photo admin access was not confirmed.');",
  "    enterPhotoWorkspace(photoSession, Math.min(active.expires, Date.now() + 900000));",
  "  } catch {",
  "    if (operator === active) status.textContent = 'Photo administration is unavailable. Check the Photo Archive deployment and admin connection.';",
  "  } finally {",
  "    button.disabled = false;",
  "  }",
  "});",
  "",
  "async function openPhotoWorkspace(userId, password) {",
  "  byId('login').disabled = true;",
  "  byId('login-status').textContent = 'Signing in…';",
  "  try {",
  "    const status = await callPhotoApi('status');",
  "    if (status?.service !== 'phd-photo-archive' || status.version !== 1) throw new Error('Photo service update required.');",
  "  } catch {",
  "    // Existing deployments keep accepting the original form POST until updated.",
  "    staffLoginForm.method = 'post';",
  "    staffLoginForm.action = photoApiUrl;",
  "    staffLoginForm.target = '_top';",
  "    HTMLFormElement.prototype.submit.call(staffLoginForm);",
  "    return;",
  "  }",
  "  byId('password').value = '';",
  "  try {",
  "    if (appsScriptFrame) {",
  "      byId('login-status').textContent = 'Open the Dataverse website to sign in to Photo Archive.';",
  "      const link = node('a', 'Open Dataverse');",
  "      link.href = new URL('../', photoArchiveUrl).href;",
  "      link.target = '_top';",
  "      byId('login-status').append(' ', link);",
  "      return;",
  "    }",
  "    const session = await callPhotoApi('signIn', userId, password);",
  "    if (!session?.token) {",
  "      byId('login-status').textContent = 'Sign-in failed. Check your User ID and password or try again later.';",
  "      byId('password').focus();",
  "      return;",
  "    }",
  "    enterPhotoWorkspace(session);",
  "  } catch {",
  "    byId('login-status').textContent = 'Photo sign-in is unavailable. Try again in a moment.';",
  "    byId('password').focus();",
  "  } finally {",
  "    byId('login').disabled = false;",
  "  }",
  "}",
  "",
  "function activateStaffSession(session) {",
  "  operator = session;",
  "  expiresTimer = setTimeout(() => endSession('Your session ended. Sign in again.'), Math.max(0, session.expires - Date.now()));",
  "  byId('login-form').hidden = true;",
  "  byId('login-status').textContent = 'Signed in as ' + session.userId + ' · ' + session.role;",
  "  byId('logout').hidden = false;",
  "  byId('registers').hidden = false;",
  "  byId('register-link').hidden = false;",
  "  const hr = session.role === 'hr';",
  "  const admin = adminWorkflowReady && session.canManageRecords === true;",
  "  byId('photo-admin').hidden = !adminWorkflowReady || !staffToolAvailable(session,'photo');",
  "  byId('staff-database').hidden = !staffToolAvailable(session,'staff');",
  "  byId('staff-enrol-link').hidden = !staffToolAvailable(session,'staffEdit');",
  "  trainingLink.hidden = !staffToolAvailable(session,'training');",
  "  byId('form-creator-launcher').hidden = !canOpenStaffWorkspace(true);",
  "  const custom=(session.managedRole || session.role.startsWith('custom-'));",
  "  byId('register-collection').hidden = hr || (custom && !Object.values(session.permissions).some(rule=>rule.write||rule.read!=='none'));",
  "  byId('guide-link').hidden = hr;",
  "  byId('guide-section-link').hidden = hr;",
  "  byId('open-sheet-connector').hidden = session.canManageRecords !== true;",
  "  byId('open-account-creator').hidden = session.canManageRecords !== true;",
  "  byId('open-role-creator').hidden = session.canManageRecords !== true;",
  "  loadMyProfile(session);",
  "  byId('register-heading').textContent = hr ? 'HR workspace' : admin ? 'Administration' : 'Clinical registers';",
  "  byId('register-description').textContent = hr ? 'Staff Database and Form Creator' : admin ? 'Enter, view, or edit records in these registers.' :",
  "    'Select a register to open its form.';",
  "  byId('review-edits').hidden = hr || !patientWorkflowReady || session.canReviewEdits !== true;",
  "  renderRegisterSections(session);",
  "  updateNavigation();",
  "}",
  "",
  "function restoreStaffSession() {",
  "  if (operator) return;",
  "  let session;",
  "  try {",
  "    session = JSON.parse(sessionStorage.getItem(staffSessionKey));",
  "    furthestPage = Number(sessionStorage.getItem(navigationKey)) || 0;",
  "  } catch { return; }",
  "  if (!session?.token || !session.permissions || !(session.expires > Date.now())) return;",
  "  activateStaffSession(session);",
  "  const entry = history.state?.dataverse;",
  "  if (entry) restorePage(entry);",
  "  else {",
  "    rememberPage('landing');",
  "    goToRegisters();",
  "  }",
  "}",
  "",
  "const staffLoginForm = byId('login-form');",
  "window.addEventListener('pageshow', event => {",
  "  if (!event.persisted) return;",
  "  if (operator) {",
  "    let ended = operator.expires <= Date.now();",
  "    try { ended ||= JSON.parse(sessionStorage.getItem(staffSessionKey))?.token !== operator.token; } catch {}",
  "    if (ended) endSession('Your session ended. Sign in again.');",
  "    else updateNavigation();",
  "    return;",
  "  }",
  "  if (signInReady) restoreStaffSession();",
  "  if (operator) return;",
  "  byId('login').disabled = false;",
  "  byId('password').value = '';",
  "  if (signInReady) byId('login-status').textContent = '';",
  "});",
  "staffLoginForm.addEventListener('submit', event => {",
  "  event.preventDefault();",
  "  if (operator || byId('login').disabled) return;",
  "  const userId = byId('user-id').value.trim();",
  "  const password = byId('password').value;",
  "  // Photo credentials are verified only by the photo deployment.",
  "  if (/^(?:chw-|photo-admin-)/i.test(userId)) {",
  "    openPhotoWorkspace(userId, password);",
  "    return;",
  "  }",
  "  if (!signInReady) return;",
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
  "    try {",
  "      sessionStorage.setItem(staffSessionKey, JSON.stringify(session));",
  "      sessionStorage.removeItem(navigationKey);",
  "    } catch {}",
  "    history.replaceState(null, '');",
  "    activateStaffSession(session);",
  "    rememberPage('landing');",
  "    goToRegisters();",
  "    byId(session.role === 'hr' ? 'staff-database' : 'register-collection').querySelector('summary').focus({ preventScroll: true });",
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
  "  clearTimeout(searchTimer);",
  "  recordsRequest = null;",
  "  recordsCursor = null;",
  "  byId('records-list').replaceChildren();",
  "  byId('records-status').textContent = '';",
  "  byId('load-records').disabled = false;",
  "  byId('load-records').textContent = 'Load records';",
  "});",
  "",
  "function updatePatientSearch(immediate = false) {",
  "  clearTimeout(searchTimer);",
  "  recordsRequest = null;",
  "  recordsCursor = null;",
  "  byId('records-list').replaceChildren();",
  "  const button = byId('load-records');",
  "  button.disabled = true;",
  "  const text = byId('patient-search').value.trim().toUpperCase();",
  "  const prefix = patientSearchPrefix(text);",
  "  const query = patientPrefixEnabled ? prefix : patientIdValid(prefix) ? prefix : '';",
  "  if (text && !query) {",
  "    byId('records-status').textContent = patientPrefixEnabled",
  "      ? 'Enter at least three letters or digits of the Patient ID.'",
  "      : 'Enter a complete Patient ID.';",
  "    return;",
  "  }",
  "",
  "  patientSearch = query;",
  "  const load = () => {",
  "    if (!byId('record-dialog').open) return;",
  "    button.disabled = false;",
  "    button.click();",
  "  };",
  "  if (immediate || !text) load();",
  "  else {",
  "    byId('records-status').textContent = 'Searching…';",
  "    searchTimer = setTimeout(load, 250);",
  "  }",
  "}",
  "",
  "byId('patient-search').addEventListener('input', () => updatePatientSearch());",
  "byId('patient-search-form').addEventListener('submit', event => {",
  "  event.preventDefault();",
  "  updatePatientSearch(true);",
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
  "    ? callRegisterBackend(register.tab, 'findPatientRecords', session, patientSearch, recordsCursor)",
  "    : callRegisterBackend(register.tab, 'listRecords', session, register.tab, recordsCursor);",
  "  query.then(page => {",
  "    if (operator !== session || request !== recordsRequest) return;",
  "    for (const record of page.records) {",
  "      const source = schema.registers.find(item => item.tab === record.tab) || register;",
  "      if (iycfTabs.has(source.tab) !== iycfTabs.has(register.tab)) continue;",
  "      const fields = fieldsFor(source);",
  "      const details = node('details');",
  "      const patient = patientSearch && record.values.patientId ? record.values.patientId + ' · ' : '';",
  "      details.append(node('summary', patient + source.tab + ' · Register serial ' + record.values.c1 + ' · ' + record.submitted));",
  "      const list = node('dl');",
  "      list.append(node('dt', 'Submitted by'), node('dd', record.operator));",
  "      if (record.flags) list.append(node('dt', 'DQA flags'), node('dd', record.flags));",
  "      fields.forEach(field => {",
  "        if (record.values[field.id]) list.append(node('dt', field.displayLabel || field.label), node('dd', record.values[field.id]));",
  "      });",
  "      if (record.values.dobSource) list.append(node('dt', 'Date of birth source'), node('dd', record.values.dobSource));",
  "      details.append(list);",
  "      if (adminWorkflowReady && session.canManageRecords === true && record.receipt) {",
  "        const edit = node('button', 'Edit record', 'button');",
  "        edit.type = 'button';",
  "        edit.addEventListener('click', () => startAdminEdit(edit, record));",
  "        details.append(edit);",
  "        if (editHistoryReady) details.append(recordEditHistoryPanel(record));",
  "      }",
  "      byId('records-list').append(details);",
  "    }",
  "    recordsCursor = page.next;",
  "    button.disabled = page.next === null;",
  "    button.textContent = page.next === null ? 'No more records' : 'Load older records';",
  "    byId('records-status').textContent = page.records.length ? '' : page.next === null ? 'No matching records.' : 'No matching records on this page.';",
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
  "byId('patient-lookup-form').addEventListener('submit', async event => {",
  "  event.preventDefault();",
  "  if (!patientWorkflowReady || !operator || !active || saving || submitted || activeEdit) return;",
  "  const session = operator;",
  "  const register = active;",
  "  const method = byId('lookup-method').value;",
  "  const query = byId('lookup-value').value.trim();",
  "  const button = byId('lookup-submit');",
  "  const status = byId('lookup-status');",
  "  const results = byId('lookup-results');",
  "  results.replaceChildren();",
  "  button.disabled = true;",
  "  status.textContent = 'Searching…';",
  "  try {",
  "    const result = await callRegisterBackend(register.tab, 'lookupPatient', session, register.tab, method, query);",
  "    if (session !== operator || register !== active || saving || submitted || activeEdit ||",
  "        query !== byId('lookup-value').value.trim() || method !== byId('lookup-method').value) return;",
  "    if (result.error) {",
  "      status.textContent = result.error;",
  "      return;",
  "    }",
  "    if (!result.matches.length) {",
  "      status.textContent = result.unlinked",
  "        ? 'An older record matches but has no Patient ID. Ask your administrator to link it.'",
  "        : 'No patient found. Check the identifier, or leave Patient ID blank for a new patient.';",
  "      return;",
  "    }",
  "    status.textContent = 'Select the patient to fill common fields.';",
  "    for (const match of result.matches) {",
  "      const row = node('li');",
  "      const use = node('button', [match.name, match.id, match.dob && 'DOB ' + match.dob].filter(Boolean).join(' · '), 'button');",
  "      use.type = 'button';",
  "      use.addEventListener('click', () => {",
  "        if (session !== operator || register !== active || saving || submitted || activeEdit) return;",
  "        const existing = byId('patientId').value.trim().toUpperCase();",
  "        if (existing && existing !== match.id) {",
  "          status.textContent = 'Clear Form before switching to a different patient.';",
  "          return;",
  "        }",
  "        const location = register.clinicalLocation;",
  "        const linkedCommunity = location && match.data[location.community];",
  "        if (linkedCommunity && linkedCommunity !== form.elements.namedItem(location.community)?.value) {",
  "          const addressIds = [...new Set([...Object.values(location.refugee), ...Object.values(location.host), location.address, ...Object.values(register.clinicalIdentity || {})])];",
  "          for (const id of addressIds) {",
  "            const control = id && form.elements.namedItem(id);",
  "            if (control) control.value = '';",
  "          }",
  "        }",
  "        for (const [id, value] of Object.entries(match.data)) {",
  "          const field = form.elements.namedItem(id);",
  "          if (field && !field.readOnly) field.value = value;",
  "        }",
  "        linkedPatient = true;",
  "        byId('patientId').readOnly = true;",
  "        if (match.data.dob) dobMode = 'reported';",
  "        refresh();",
  "        persistDraft(readForm());",
  "        results.replaceChildren();",
  "        status.textContent = 'Patient linked. Review the details and enter information for this visit.';",
  "      });",
  "      row.append(use);",
  "      results.append(row);",
  "    }",
  "  } catch (error) {",
  "    if (session === operator && register === active && !handleExpired(error)) status.textContent = 'Patient lookup could not be completed.';",
  "  } finally {",
  "    button.disabled = false;",
  "  }",
  "});",
  "",
  "byId('patient-lookup-form').addEventListener('input', () => {",
  "  byId('lookup-results').replaceChildren();",
  "  byId('lookup-status').textContent = '';",
  "});",
  "",
  "const editsDialog = byId('edits-dialog');",
  "let reviewMode = false;",
  "let iycfEdits = false;",
  "let editRequestTabs = null;",
  "let editsCursor = null;",
  "let editListGeneration = 0;",
  "",
  "function addFieldChoices(container, tab, ids = null) {",
  "  const register = schema.registers.find(item => item.tab === tab);",
  "  if (!register) return;",
  "  const eligible = new Set(editableRecordFields(register).map(field => field.id));",
  "  fieldsFor(register).forEach((field, index) => {",
  "    if (!eligible.has(field.id) || (ids && !ids.includes(field.id))) return;",
  "    const label = node('label');",
  "    const check = node('input');",
  "    check.type = 'checkbox';",
  "    check.value = field.id;",
  "    check.checked = Boolean(ids);",
  "    check.setAttribute('aria-label', field.displayLabel || field.label);",
  "    label.append(check, (index + 1) + '. ' + (field.displayLabel || field.label));",
  "    container.append(label);",
  "  });",
  "}",
  "",
  "function refreshRequestFields() {",
  "  const options = byId('edit-field-options');",
  "  options.replaceChildren();",
  "  addFieldChoices(options, byId('edit-register').value);",
  "}",
  "",
  "function checkedEditFields(container) {",
  "  return [...container.querySelectorAll('input[type=checkbox]:checked')].map(control => control.value);",
  "}",
  "",
  "function editInfo(card, title, pairs) {",
  "  const section = node('section');",
  "  section.append(node('h3', title));",
  "  for (const [label, value] of pairs) if (value) section.append(node('p', label + ' · ' + value));",
  "  card.append(section);",
  "}",
  "",
  "function editFieldNames(request, ids) {",
  "  const register = schema.registers.find(item => item.tab === request.tab);",
  "  return ids?.map(id => {",
  "    const field = register && fieldsFor(register).find(field => field.id === id);",
  "    return field?.displayLabel || field?.label || id;",
  "  }).join(', ');",
  "}",
  "",
  "function addReviewControls(card, request) {",
  "  if (!scopedEditsReady) return;",
  "  const controls = node('div', '', 'edit-request-form');",
  "  const name = node('input');",
  "  name.maxLength = 120;",
  "  const email = node('input');",
  "  email.type = 'email';",
  "  email.maxLength = 254;",
  "  for (const [label, input] of [['Reviewer name', name], ['Reviewer email', email]]) {",
  "    const field = node('label', label, 'field');",
  "    field.append(input);",
  "    controls.append(field);",
  "  }",
  "  const choices = node('fieldset', '', 'panel');",
  "  const options = node('div', '', 'edit-field-options');",
  "  choices.append(node('legend', 'Fields to approve'), options);",
  "  addFieldChoices(options, request.tab, request.requestedFields || []);",
  "  if (options.childElementCount) controls.append(choices);",
  "  const actions = node('div', '', 'actions');",
  "  for (const decision of ['Approved', 'Rejected']) {",
  "    if (decision === 'Approved' && !options.childElementCount) continue;",
  "    const button = node('button', decision === 'Approved' ? 'Approve selected fields' : 'Reject', 'button');",
  "    button.type = 'button';",
  "    button.addEventListener('click', () => changeEditRequest(button, request, decision,",
  "      { name: name.value, email: email.value, fields: checkedEditFields(options) }));",
  "    actions.append(button);",
  "  }",
  "  controls.append(actions);",
  "  card.append(controls);",
  "}",
  "",
  "function inEditRequestScope(tab) {",
  "  return iycfTabs.has(tab) === iycfEdits && (!editRequestTabs || editRequestTabs.includes(tab));",
  "}",
  "",
  "function showEditRequests(review, iycf = false, tabs = null) {",
  "  if (!operator || saving) return;",
  "  reviewMode = review;",
  "  iycfEdits = iycf;",
  "  editRequestTabs = tabs;",
  "  const requestForm = byId('edit-request-form');",
  "  requestForm.hidden = review || !scopedEditsReady;",
  "  requestForm.reset();",
  "  const select = byId('edit-register');",
  "  select.replaceChildren();",
  "  optionList(select, schema.registers.filter(register => inEditRequestScope(register.tab) && operator.permissions[register.tab]?.write)",
  "    .map(register => ({ value: register.tab, label: register.title })), false);",
  "  if (active && inEditRequestScope(active.tab) && operator.permissions[active.tab]?.write) select.value = active.tab;",
  "  if (!review && lastSubmission && inEditRequestScope(lastSubmission.tab) && operator.permissions[lastSubmission.tab]?.write) {",
  "    select.value = lastSubmission.tab;",
  "    byId('edit-receipt').value = lastSubmission.receipt;",
  "  }",
  "  byId('edit-title').textContent = (iycfEdits ? 'IYCF-E · ' : '') + (review ? 'Review edit requests' : 'My edit requests');",
  "  refreshRequestFields();",
  "  byId('edit-action-status').textContent = scopedEditsReady ? '' : 'Field-specific approvals require the updated Dataverse server.';",
  "  editsDialog.showModal();",
  "  refreshEditRequests();",
  "}",
  "",
  "function refreshEditRequests() {",
  "  editsCursor = null;",
  "  byId('edit-requests-list').replaceChildren();",
  "  loadEditRequests();",
  "}",
  "",
  "async function loadEditRequests() {",
  "  if (!operator || !editsDialog.open) return;",
  "  const session = operator;",
  "  const generation = ++editListGeneration;",
  "  const status = byId('edit-list-status');",
  "  const more = byId('edit-more');",
  "  more.disabled = true;",
  "  status.textContent = 'Loading…';",
  "  try {",
  "    const tab = iycfEdits ? iycfTabs.values().next().value : null;",
  "    const page = await callRegisterBackend(tab, 'listEditRequests', session, reviewMode, editsCursor);",
  "    if (session !== operator || !editsDialog.open || generation !== editListGeneration) return;",
  "    const requests = page.requests.filter(request => inEditRequestScope(request.tab));",
  "    for (const request of requests) {",
  "      const card = node('article', '', 'panel edit-request');",
  "      card.append(node('strong', request.tab + ' · ' + request.status),",
  "        node('p', 'Receipt ' + request.receipt),",
  "        node('p', (reviewMode ? request.user + ' · ' : '') + request.reason));",
  "      editInfo(card, 'Editor', [['Name', request.editorName], ['Email', request.editorEmail],",
  "        ['Contact number', request.editorPhone], ['Requested at', request.requestedAt], ['Edited at', request.appliedAt],",
  "        ['Requested fields', editFieldNames(request, request.requestedFields)]]);",
  "      editInfo(card, 'Admin review', [['Name', request.reviewerName || request.reviewedBy], ['Email', request.reviewerEmail],",
  "        ['Approval status', request.status === 'Applied' ? 'Approved' : request.status], ['Reviewed at', request.reviewedAt],",
  "        ['Approved fields', editFieldNames(request, request.approvedFields)]]);",
  "      if (reviewMode && request.status === 'Pending' && request.user !== operator.userId) addReviewControls(card, request);",
  "      if (!reviewMode && request.status === 'Approved' && request.kind !== 'Admin' && !request.approvedFields?.length) {",
  "        card.append(node('p', 'This legacy approval has no field list. Submit a new request to edit specific fields.'));",
  "      }",
  "      if (!reviewMode && request.status === 'Approved' && (request.kind === 'Admin' || request.approvedFields?.length)) {",
  "        const button = node('button', request.kind === 'Admin' ? 'Resume admin edit' : 'Edit approved record', 'button primary');",
  "        button.type = 'button';",
  "        button.addEventListener('click', () => changeEditRequest(button, request));",
  "        card.append(button);",
  "      }",
  "      byId('edit-requests-list').append(card);",
  "    }",
  "    editsCursor = page.next;",
  "    status.textContent = requests.length ? '' : 'No requests on this page.';",
  "    more.hidden = page.next === null;",
  "  } catch (error) {",
  "    if (session === operator && generation === editListGeneration && !handleExpired(error)) status.textContent = 'Edit requests could not be loaded.';",
  "  } finally {",
  "    if (generation === editListGeneration) more.disabled = false;",
  "  }",
  "}",
  "",
  "async function changeEditRequest(button, request, decision, details) {",
  "  const session = operator;",
  "  button.disabled = true;",
  "  try {",
  "    if (decision) {",
  "      const result = await callRegisterBackend(request.tab, 'reviewRecordEdit', session, request.id, decision, details);",
  "      if (session !== operator || !editsDialog.open) return;",
  "      if (result.error) {",
  "        byId('edit-action-status').textContent = result.error;",
  "        return;",
  "      }",
  "      byId('edit-action-status').textContent = 'Request ' + result.status.toLowerCase() + '.';",
  "      refreshEditRequests();",
  "      return;",
  "    }",
  "",
  "    const record = await callRegisterBackend(request.tab, 'openApprovedEdit', session, request.id);",
  "    const register = schema.registers.find(item => item.tab === record.tab);",
  "    if (session !== operator || !editsDialog.open || !register || saving || restoringDraft) return;",
  "    editsDialog.close();",
  "    await renderRegister(register, false, { id: request.id, ...record });",
  "  } catch (error) {",
  "    if (session === operator && !handleExpired(error)) byId('edit-action-status').textContent = 'The request could not be updated.';",
  "  } finally {",
  "    button.disabled = false;",
  "  }",
  "}",
  "",
  "byId('review-edits').addEventListener('click', () => showEditRequests(true));",
  "byId('edit-more').addEventListener('click', loadEditRequests);",
  "byId('edit-refresh').addEventListener('click', refreshEditRequests);",
  "editsDialog.addEventListener('close', () => {",
  "  editListGeneration++;",
  "  byId('edit-requests-list').replaceChildren();",
  "  byId('edit-request-form').reset();",
  "});",
  "byId('edit-register').addEventListener('change', refreshRequestFields);",
  "byId('edit-request-form').addEventListener('submit', async event => {",
  "  event.preventDefault();",
  "  if (!operator || !scopedEditsReady) return;",
  "  const session = operator;",
  "  const button = byId('edit-request-submit');",
  "  const status = byId('edit-action-status');",
  "  button.disabled = true;",
  "  try {",
  "    const tab = byId('edit-register').value;",
  "    const result = await callRegisterBackend(tab, 'requestRecordEdit', session, tab,",
  "      byId('edit-receipt').value.trim(), byId('edit-reason').value.trim(), {",
  "        name: byId('edit-editor-name').value,",
  "        email: byId('edit-editor-email').value,",
  "        phone: byId('edit-editor-phone').value,",
  "        fields: checkedEditFields(byId('edit-field-options'))",
  "      });",
  "    if (session !== operator || !editsDialog.open) return;",
  "    status.textContent = result.error || 'Request is ' + result.status.toLowerCase() + '.';",
  "    if (!result.error) {",
  "      byId('edit-reason').value = '';",
  "      refreshRequestFields();",
  "      refreshEditRequests();",
  "    }",
  "  } catch (error) {",
  "    if (session === operator && !handleExpired(error)) status.textContent = 'Could not request an edit. Check that the receipt belongs to one of your submissions.';",
  "  } finally {",
  "    button.disabled = false;",
  "  }",
  "});",
  "",
  "async function startAdminEdit(button, record) {",
  "  const session = operator;",
  "  if (!session?.canManageRecords || saving || restoringDraft) return;",
  "  button.disabled = true;",
  "  try {",
  "    const response = await callRegisterBackend(record.tab, 'openAdminEdit', session, record.tab, record.receipt);",
  "    const register = schema.registers.find(item => item.tab === response.tab);",
  "    if (session !== operator || !register || !byId('record-dialog').open || saving || restoringDraft) return;",
  "    byId('record-dialog').close();",
  "    await renderRegister(register, false, response);",
  "  } catch (error) {",
  "    if (session === operator && !handleExpired(error)) byId('records-status').textContent = 'Could not open this record for editing.';",
  "  } finally {",
  "    button.disabled = false;",
  "  }",
  "}",
  "",
  "",
  "function recordEditHistoryPanel(record) {",
  "  const panel = node('details', '', 'record-edit-history');",
  "  const content = node('div');",
  "  const status = node('p');",
  "  status.setAttribute('role', 'status');",
  "  panel.append(node('summary', 'Edit history'), status, content);",
  "  let loading = false;",
  "  let loaded = false;",
  "  panel.addEventListener('toggle', async () => {",
  "    if (!panel.open || loading || loaded || !operator?.canManageRecords) return;",
  "    const session = operator;",
  "    loading = true;",
  "    status.textContent = 'Loading edit history…';",
  "    try {",
  "      const history = await callRegisterBackend(record.tab, 'editRecordHistory', session, record.tab, record.receipt);",
  "      if (session !== operator || !panel.isConnected) return;",
  "      loaded = true;",
  "      status.textContent = history.fields.length ? '' : 'No field changes have been recorded for this record.';",
  "      if (history.legacy) content.append(node('p', 'Some earlier edits predate before-and-after tracking.'));",
  "      for (const field of history.fields) {",
  "        const section = node('details');",
  "        section.append(node('summary', field.label + ' · ' + field.count + (field.count === 1 ? ' change' : ' changes')));",
  "        for (const change of field.changes) {",
  "          const time = new Intl.DateTimeFormat('en-GB', {dateStyle:'medium', timeStyle:'medium', timeZone:'Asia/Dhaka'})",
  "            .format(new Date(change.at));",
  "          const entry = node('div', '', 'record-edit-history-entry');",
  "          entry.append(node('p', time + ' (Dhaka) · ' + change.editor));",
  "          const values = node('dl');",
  "          values.append(node('dt', 'Before'), node('dd', change.before === '' ? '(blank)' : change.before),",
  "            node('dt', 'After'), node('dd', change.after === '' ? '(blank)' : change.after));",
  "          entry.append(values);",
  "          section.append(entry);",
  "        }",
  "        content.append(section);",
  "      }",
  "    } catch (error) {",
  "      if (session === operator && panel.isConnected && !handleExpired(error)) {",
  "        status.textContent = 'Edit history could not be loaded. Close and reopen this section to try again.';",
  "      }",
  "    } finally {",
  "      loading = false;",
  "    }",
  "  });",
  "  return panel;",
  "}",
  "",
  "const sheetConnectorDialog=byId('sheet-connector');",
  "const sheetConnectorForm=byId('sheet-connector-form');",
  "const sheetConnectorSelect=byId('sheet-connector-form-name');",
  "const sheetConnectorUrl=byId('sheet-connector-url');",
  "const sheetConnectorStatus=byId('sheet-connector-status');",
  "let sheetConnectorRevision=0;",
  "",
  "async function runSheetConnector(value) {",
  "  const session=operator;",
  "  const selected=sheetConnectorSelect.value;",
  "  if(!session?.canManageRecords||!selected)return;",
  "  const revision=++sheetConnectorRevision;",
  "  const button=sheetConnectorForm.querySelector('button[type=submit]');",
  "  button.disabled=true;",
  "  sheetConnectorStatus.textContent=value===undefined?'Checking the current connection…':'Copying the response tab and saving the connection…';",
  "  try {",
  "    let result;",
  "    if(selected==='staff')result=await callBackend('staffSheetConnector',session.token,value??null);",
  "    else if(selected==='training')result=await callBackend('trainingGateway',session.token,'trainingSheetConnector',value===undefined?[]:[value]);",
  "    else result=await callRegisterBackend(selected.slice(9),'clinicalConnector',session,selected.slice(9),value??null);",
  "    if(revision!==sheetConnectorRevision||session!==operator||!sheetConnectorDialog.open)return;",
  "    if(result?.ok===false)throw new Error(result.error||'The connection could not be saved.');",
  "    const id=(result?.data||result)?.spreadsheetId;",
  "    if(!id)throw new Error('The current deployment did not return a spreadsheet.');",
  "    const link=document.createElement('a');",
  "    link.href='https://docs.google.com/spreadsheets/d/'+encodeURIComponent(id)+'/edit';",
  "    link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open connected Google Sheet';",
  "    sheetConnectorStatus.replaceChildren(document.createTextNode(value===undefined?'Current destination. ':'Connection saved. '),link);",
  "    if(value!==undefined)sheetConnectorUrl.value='';",
  "  } catch(error) {",
  "    if(revision===sheetConnectorRevision&&session===operator&&sheetConnectorDialog.open)sheetConnectorStatus.textContent=error.message;",
  "  } finally {",
  "    if(revision===sheetConnectorRevision)button.disabled=false;",
  "  }",
  "}",
  "",
  "byId('open-sheet-connector').addEventListener('click',()=>{",
  "  if(!operator?.canManageRecords)return;",
  "  const clinical=document.createElement('optgroup');",
  "  clinical.label='Clinical Registers';",
  "  for(const register of schema.registers)clinical.append(new Option(register.title||register.tab,'register:'+register.tab));",
  "  sheetConnectorSelect.replaceChildren(new Option('Choose a form',''),clinical,",
  "    new Option('Staff Contact','staff'),new Option('Training Attendance','training'));",
  "  sheetConnectorForm.reset();",
  "  sheetConnectorStatus.textContent='';",
  "  sheetConnectorDialog.showModal();",
  "});",
  "sheetConnectorSelect.addEventListener('change',()=>{",
  "  sheetConnectorUrl.value='';",
  "  if(sheetConnectorSelect.value)runSheetConnector();",
  "  else {",
  "    ++sheetConnectorRevision;",
  "    sheetConnectorForm.querySelector('button[type=submit]').disabled=false;",
  "    sheetConnectorStatus.textContent='';",
  "  }",
  "});",
  "sheetConnectorForm.addEventListener('submit',event=>{",
  "  event.preventDefault();",
  "  runSheetConnector(sheetConnectorUrl.value.trim());",
  "});",
  "sheetConnectorDialog.addEventListener('close',()=>{",
  "  ++sheetConnectorRevision;",
  "  sheetConnectorForm.querySelector('button[type=submit]').disabled=false;",
  "});",
  "",
  "const accountDialog=byId('account-creator');",
  "const accountForm=byId('account-creator-form');",
  "const accountRole=byId('account-role');",
  "const accountUserId=byId('account-user-id');",
  "const accountPassword=byId('account-password');",
  "const accountStatus=byId('account-creator-status');",
  "const createAccountButton=accountForm.querySelector('button[type=submit]');",
  "let accountDialogVersion=0;",
  "",
  "byId('open-account-creator').addEventListener('click',async()=>{",
  "  const session=operator;",
  "  if(!session?.canManageRecords)return;",
  "  const version=++accountDialogVersion;",
  "  accountForm.reset();",
  "  accountRole.replaceChildren(new Option('Select a role',''));",
  "  accountStatus.textContent='Loading roles…';",
  "  createAccountButton.disabled=true;",
  "  accountDialog.showModal();",
  "  try {",
  "    const result=await callBackend('accountCreatorRoles',session.token,true);",
  "    if(result.profiles!==true)throw new Error('Deploy the updated Apps Script to save account profiles.');",
  "    const roles=result.roles;",
  "    if(session!==operator||version!==accountDialogVersion)return;",
  "    accountRole.append(...roles.map(role=>new Option(role.label,role.value)));",
  "    accountStatus.textContent='';",
  "    createAccountButton.disabled=false;",
  "  } catch(error) {",
  "    if(session===operator&&version===accountDialogVersion)accountStatus.textContent=error.message;",
  "  }",
  "});",
  "",
  "accountRole.addEventListener('change',()=>{",
  "  if(accountRole.value==='project-coordinator'&&!accountUserId.value.trim())accountUserId.value='project-coordinator';",
  "});",
  "",
  "accountDialog.addEventListener('close',()=>{",
  "  ++accountDialogVersion;",
  "  accountForm.reset();",
  "});",
  "",
  "accountForm.addEventListener('submit',async event=>{",
  "  event.preventDefault();",
  "  const session=operator,version=accountDialogVersion;",
  "  if(!session?.canManageRecords||createAccountButton.disabled)return;",
  "  createAccountButton.disabled=true;",
  "  accountStatus.textContent='Creating account…';",
  "  try {",
  "    const result=await callBackend('createDataverseAccount',session.token,{",
  "      userId:accountUserId.value,role:accountRole.value,password:accountPassword.value,",
  "      profile:readProfileFields(accountForm)",
  "    });",
  "    if(session!==operator||version!==accountDialogVersion)return;",
  "    accountForm.reset();",
  "    accountStatus.textContent='Account created for '+result.userId+'.';",
  "  } catch(error) {",
  "    if(session===operator&&version===accountDialogVersion)accountStatus.textContent=error.message;",
  "  } finally {",
  "    if(session===operator&&version===accountDialogVersion){",
  "      accountPassword.value='';",
  "      createAccountButton.disabled=false;",
  "    }",
  "  }",
  "});",
  "",
  "const roleDialog=byId('role-creator');",
  "const roleForm=byId('role-creator-form');",
  "const roleStatus=byId('role-creator-status');",
  "const roleSelect=byId('role-existing');",
  "const roleSave=roleForm.querySelector('[type=submit]');",
  "let roleCatalog,roleRequest=0;",
  "",
  "function roleCheck(label,value,checked) {",
  "  const container=node('label',null,'role-check');",
  "  const input=document.createElement('input');",
  "  input.type='checkbox';",
  "  input.value=value;",
  "  input.checked=checked;",
  "  container.append(input,document.createTextNode(label));",
  "  return container;",
  "}",
  "",
  "const roleOptionValue=role=>role.key||role.id;",
  "",
  "function renderRoleForm() {",
  "  const selected=roleCatalog.roles.find(role=>roleOptionValue(role)===roleSelect.value);",
  "  roleForm.elements.id.value=selected?.id||'';",
  "  roleForm.elements.id.readOnly=Boolean(selected);",
  "  roleSave.textContent=selected?'Update permissions':'Create role';",
  "  roleForm.elements.label.value=selected?.label||'';",
  "  byId('role-tools').replaceChildren(...Object.entries(roleCatalog.tools).map(([key,label])=>",
  "    roleCheck(label,key,selected?.tools?.includes(key))));",
  "  byId('role-registers').replaceChildren(...roleCatalog.registers.map(({tab,title})=>{",
  "    const row=node('div');",
  "    row.dataset.tab=tab;",
  "    const read=selected?.registers?.[tab]?.read;",
  "    const view=roleCheck(read==='own'?'View own':'View','read',read==='all'||read==='own');",
  "    view.firstElementChild.dataset.scope=read==='own'?'own':'all';",
  "    const enter=roleCheck('Enter','write',selected?.registers?.[tab]?.write===true);",
  "    view.firstElementChild.setAttribute('aria-label','View '+tab);",
  "    enter.firstElementChild.setAttribute('aria-label','Enter '+tab);",
  "    row.append(node('span',title),view,enter);",
  "    return row;",
  "  }));",
  "}",
  "",
  "function renderRoleOptions(id='') {",
  "  roleSelect.replaceChildren(new Option('New role',''),...roleCatalog.roles.map(role=>new Option(role.label+' ('+roleOptionValue(role)+')',roleOptionValue(role))));",
  "  roleSelect.value=id;",
  "  renderRoleForm();",
  "}",
  "",
  "byId('open-role-creator').onclick=async()=>{",
  "  const session=operator;",
  "  if(!session?.canManageRecords)return;",
  "  const request=++roleRequest;",
  "  roleForm.reset();",
  "  roleSave.disabled=true;",
  "  roleStatus.textContent='Loading permissions…';",
  "  roleDialog.showModal();",
  "  try {",
  "    const catalog=await callBackend('roleCreator',session.token);",
  "    if(request!==roleRequest||session!==operator)return;",
  "    roleCatalog=catalog;",
  "    renderRoleOptions();",
  "    roleSave.disabled=false;",
  "    roleStatus.textContent=catalog.includesStandardRoles||catalog.roles.length?'':'Update the Dataverse Apps Script deployment to list existing standard roles.';",
  "  } catch(error) {",
  "    if(request===roleRequest&&session===operator)roleStatus.textContent=error.message;",
  "  }",
  "};",
  "roleDialog.addEventListener('close',()=>{++roleRequest;});",
  "roleSelect.onchange=()=>{if(roleCatalog)renderRoleForm();};",
  "",
  "roleForm.onsubmit=async event=>{",
  "  event.preventDefault();",
  "  const session=operator,request=roleRequest;",
  "  if(!session?.canManageRecords||roleSave.disabled)return;",
  "  roleSave.disabled=true;",
  "  roleStatus.textContent='Saving role…';",
  "  try {",
  "    const tools=[...byId('role-tools').querySelectorAll('input:checked')].map(input=>input.value);",
  "    const registers=[...byId('role-registers').children].map(row=>({",
  "      tab:row.dataset.tab,read:row.querySelector('[value=read]').checked?row.querySelector('[value=read]').dataset.scope:'none',",
  "      write:row.querySelector('[value=write]').checked",
  "    }));",
  "    const role=await callBackend('roleCreator',session.token,{",
  "      id:roleForm.elements.id.value,label:roleForm.elements.label.value,update:Boolean(roleSelect.value),key:roleCatalog.roles.find(item=>roleOptionValue(item)===roleSelect.value)?.key,tools,registers",
  "    });",
  "    if(request!==roleRequest||session!==operator)return;",
  "    roleCatalog.roles=roleCatalog.roles.filter(item=>roleOptionValue(item)!==roleOptionValue(role)).concat(role);",
  "    renderRoleOptions(roleOptionValue(role));",
  "    roleStatus.textContent='Role saved. Existing accounts keep this role. Users can sign in again to refresh their menus.';",
  "  } catch(error) {",
  "    if(request===roleRequest&&session===operator)roleStatus.textContent=error.message;",
  "  } finally {",
  "    if(request===roleRequest&&session===operator)roleSave.disabled=false;",
  "  }",
  "};",
  "",
  "const profileKeys=['fullName','email','phone','designation','station','supervisorName','supervisorPhone'];",
  "const profileDialog=byId('my-profile');",
  "const profileForm=byId('my-profile-form');",
  "const profileStatus=byId('my-profile-status');",
  "const profileSave=profileForm.querySelector('[type=submit]');",
  "const profileAvatar=byId('open-my-profile');",
  "const profilePhotoInput=byId('profile-photo');",
  "let currentMyProfile, draftProfilePhoto='', profilePhotoVersion=0;",
  "",
  "function readProfileFields(form) {",
  "  return Object.fromEntries(profileKeys.map(key=>[key,form.elements[key].value]));",
  "}",
  "function renderProfileAvatar(profile) {",
  "  const image=profileAvatar.querySelector('img'), initials=profileAvatar.querySelector('span');",
  "  image.hidden=!profile.photo;",
  "  if(profile.photo)image.src=profile.photo;",
  "  else image.removeAttribute('src');",
  "  initials.hidden=Boolean(profile.photo);",
  "  initials.textContent=(profile.fullName||profile.userId||'').trim().split(/\\s+/).slice(0,2)",
  "    .map(word=>Array.from(word)[0]||'').join('').toUpperCase()||'?';",
  "  byId('profile-identity').textContent=[profile.email,profile.userId].filter(Boolean).join('\\n');",
  "}",
  "function loadMyProfile(session) {",
  "  currentMyProfile=null;",
  "  byId('profile-menu').hidden=false;",
  "  renderProfileAvatar({userId:session.userId});",
  "  callBackend('myProfile',session.token).then(profile=>{",
  "    if(session!==operator||currentMyProfile||!profile?.userId)return;",
  "    currentMyProfile=profile;",
  "    renderProfileAvatar(profile);",
  "  }).catch(()=>{});",
  "}",
  "function clearMyProfile() {",
  "  ++profilePhotoVersion;",
  "  byId('profile-menu').hidden=true;",
  "  profileDialog.close();",
  "  currentMyProfile=null;",
  "  profileForm.reset();",
  "  renderProfileAvatar({});",
  "}",
  "profileAvatar.onclick=async()=>{",
  "  const session=operator;",
  "  if(!session)return;",
  "  profileForm.reset();",
  "  profileSave.disabled=true;",
  "  profileStatus.textContent='Loading profile…';",
  "  profileDialog.showModal();",
  "  const request=++profilePhotoVersion;",
  "  try {",
  "    const profile=currentMyProfile||await callBackend('myProfile',session.token);",
  "    if(session!==operator||request!==profilePhotoVersion)return;",
  "    if(!profile?.userId)throw new Error('Deploy the updated Apps Script to use My Profile.');",
  "    currentMyProfile=profile;",
  "    renderProfileAvatar(profile);",
  "    byId('my-profile-user').value=profile.userId;",
  "    for(const key of profileKeys)profileForm.elements[key].value=profile[key]||'';",
  "    draftProfilePhoto=profile.photo||'';",
  "    profileSave.disabled=false;",
  "    profileStatus.textContent='';",
  "  } catch(error) {",
  "    if(session===operator&&request===profilePhotoVersion)profileStatus.textContent=error.message;",
  "  }",
  "};",
  "profileDialog.addEventListener('close',()=>{++profilePhotoVersion;});",
  "async function resizeProfilePhoto(file) {",
  "  const bitmap=await createImageBitmap(file);",
  "  try {",
  "    const canvas=document.createElement('canvas'),context=canvas.getContext('2d');",
  "    const side=Math.min(bitmap.width,bitmap.height);",
  "    for(const size of [96,72,48]){",
  "      canvas.width=canvas.height=size;",
  "      context.fillStyle='#fff';",
  "      context.fillRect(0,0,size,size);",
  "      context.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,size,size);",
  "      const image=canvas.toDataURL('image/jpeg',.76);",
  "      if(image.length<=6000)return image;",
  "    }",
  "  } finally {bitmap.close();}",
  "  throw new Error('Choose a smaller photo.');",
  "}",
  "profilePhotoInput.onchange=async()=>{",
  "  const [file]=profilePhotoInput.files;",
  "  if(!file||!currentMyProfile)return;",
  "  const version=++profilePhotoVersion;",
  "  profileSave.disabled=true;",
  "  try {",
  "    if(file.size>10*1024*1024)throw new Error('Choose a photo under 10 MB.');",
  "    const photo=await resizeProfilePhoto(file);",
  "    if(version!==profilePhotoVersion)return;",
  "    draftProfilePhoto=photo;",
  "    profileStatus.textContent='Photo ready to save.';",
  "  } catch(error) {",
  "    if(version===profilePhotoVersion)profileStatus.textContent=error.message;",
  "  } finally {",
  "    if(version===profilePhotoVersion)profileSave.disabled=false;",
  "  }",
  "};",
  "byId('remove-profile-photo').onclick=()=>{",
  "  if(!currentMyProfile||profileSave.disabled)return;",
  "  ++profilePhotoVersion;",
  "  draftProfilePhoto='';",
  "  profilePhotoInput.value='';",
  "  profileStatus.textContent='Select Save photo to confirm removal.';",
  "};",
  "profileForm.onsubmit=async event=>{",
  "  event.preventDefault();",
  "  const session=operator,version=profilePhotoVersion;",
  "  if(!session||profileSave.disabled)return;",
  "  profileSave.disabled=true;",
  "  try {",
  "    const profile=await callBackend('myProfile',session.token,{photo:draftProfilePhoto});",
  "    if(session!==operator)return;",
  "    currentMyProfile=profile;",
  "    renderProfileAvatar(profile);",
  "    if(version===profilePhotoVersion)profileStatus.textContent=draftProfilePhoto?'Photo saved.':'Photo removed.';",
  "  } catch(error) {",
  "    if(session===operator&&version===profilePhotoVersion)profileStatus.textContent=error.message;",
  "  } finally {",
  "    if(session===operator&&version===profilePhotoVersion)profileSave.disabled=false;",
  "  }",
  "};",
  "",
  "</script>",
  "</body>",
  "</html>",
  ""
].join("\n");

const trainingGatewayUrl = "https://script.google.com/macros/s/AKfycbwCH1KyGu2gRJOQ7HBhEKtG39Df4lyEh3uE1mHrag8GnjpKED6ugXViGqqIFv4wBCFdbw/exec";
const mchSheetGatewayUrl = "https://script.google.com/macros/s/AKfycbzRRe56vbQycDqJ4hn-i2E7MEbNnyc99dJO65Z1GK2BLSKBD8uCOecDryEyKPbGm9MzLw/exec";
const sheetConnectorErrors = [
  'Enter a valid Google Sheets URL or spreadsheet ID.',
  'The deployment account cannot access or edit that Google Sheet.',
  'The destination already contains this tab. Choose a spreadsheet without that tab.',
  'The connected Google Sheet or its response tab is unavailable.'
];

function connectorSpreadsheetId_(value) {
  const input=typeof value==='string'?value.trim():'';
  const id=input.match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)(?:[/?#]|$)/)?.[1]||input;
  if(!/^[\w-]{20,100}$/.test(id))throw new Error(sheetConnectorErrors[0]);
  return id;
}

function connectorOpen_(id) {
  try { return SpreadsheetApp.openById(id); }
  catch { throw new Error(sheetConnectorErrors[1]); }
}

function connectorCopy_(source,destination,name,initialize) {
  if(source?.getParent().getId()===destination.getId()){
    return source;
  }
  if(destination.getSheetByName(name))throw new Error(sheetConnectorErrors[2]);
  let target;
  try {
    target=source?source.copyTo(destination):destination.insertSheet(name);
    if(source)target.setName(name);
    initialize(target);
    SpreadsheetApp.flush();
    return target;
  } catch(error) {
    // This tab was created by this operation and is not yet an active destination.
    if(target)try {destination.deleteSheet(target);} catch {}
    throw new Error(sheetConnectorErrors[1]);
  }
}

const clinicalConnectionsTab_ = 'Dataverse Sheet Connections';

function clinicalConnectionId_(workbook,tab) {
  const settings=workbook?.getSheetByName(clinicalConnectionsTab_);
  if(!settings || settings.getLastRow()<2)return '';
  const row=settings.getRange(2,1,settings.getLastRow()-1,2).getDisplayValues().find(item=>item[0]===tab);
  return row?.[1]||'';
}

function clinicalConnector(token,tab,value) {
  const operator=operator_(token,tab,'admin-edit');
  const register=schema.registers.find(item=>item.tab===tab);
  if(!register)throw new Error('Invalid register.');
  const lock=LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const books=clinicalBooks_(operator);
    const home=clinicalBaseBook_(books,register);
    const active=requiredRegisterBook_(books,register);
    if(value===undefined || value===null)return {spreadsheetId:active.getId()};
    const id=connectorSpreadsheetId_(value);
    if(id===active.getId())return {spreadsheetId:id};
    if(!home)throw new Error(sheetConnectorErrors[3]);
    const target=connectorOpen_(id);
    const source=active.getSheetByName(tab);
    if(clinicalConnectionId_(home,tab)&&!source)throw new Error(sheetConnectorErrors[3]);
    const config=home.getSheetByName(clinicalConnectionsTab_)||home.insertSheet(clinicalConnectionsTab_);
    if(!config.getLastRow())config.appendRow(['Register','Spreadsheet ID']);
    const headers=config.getRange(1,1,1,2).getDisplayValues()[0];
    if(headers[0]!=='Register'||headers[1]!=='Spreadsheet ID')throw new Error(sheetConnectorErrors[3]);
    const data=config.getDataRange().getDisplayValues();
    const existing=data.findIndex((row,index)=>index>0&&row[0]===tab);
    connectorCopy_(source,target,tab,sheet=>ensureRegisterHeaders_(sheet,register));
    config.getRange(existing>0?existing+1:config.getLastRow()+1,1,1,2).setNumberFormat('@').setValues([[tab,id]]);
    SpreadsheetApp.flush();
    return {spreadsheetId:id};
  } finally {lock.releaseLock();}
}

function staffSheetConnector(token,value) {
  operator_(token,'','admin-edit');
  const secret=PropertiesService.getScriptProperties().getProperty('MCH_SHEET_GATEWAY_SECRET');
  if(!/^[a-f0-9]{64}$/.test(secret||'')) return {ok:false,error:'Staff Contact sheet connection is not configured.'};
  try {
    const response=UrlFetchApp.fetch(mchSheetGatewayUrl,{
      method:'post',contentType:'application/json',muteHttpExceptions:true,
      payload:JSON.stringify({action:'sheetConnector',args:[value],gateway:secret})
    });
    const result=JSON.parse(response.getContentText());
    if(typeof result?.ok==='boolean')return result;
  } catch {}
  return {ok:false,error:'Dataverse could not reach Staff Contact.'};
}

const formFieldTypes = {
  text:'Short text', paragraph:'Long text', email:'Email', phone:'Phone', number:'Number / scale',
  date:'Date', time:'Time', staffName:'Staff name (directory search)',
  staffDesignation:'Staff designation (directory search)', select:'Searchable dropdown', radio:'Single choice',
  multiple:'Multiple choices', checkbox:'Checkbox / consent', section:'Section heading'
};
const formChoiceTypes = ['select','radio','multiple'];
const formSetupError = 'Check the form title, questions, options and rules.';
const formAnswerError = 'Check the required answers and their formats.';

function normalizeFormDefinition(input) {
  const text = (value, limit, required = false) => {
    const result = typeof value === 'string' ? value.trim() : '';
    if (result.length > limit || (required && !result)) throw new Error(formSetupError);
    return result;
  };
  if (!Array.isArray(input?.fields) || input.fields.length < 1 || input.fields.length > 40) throw new Error(formSetupError);
  const seen = new Map();
  const fields = input.fields.map(raw => {
    const id = text(raw?.id, 40, true), type = raw?.type;
    if (!/^q[0-9]+$/.test(id) || seen.has(id) || !Object.prototype.hasOwnProperty.call(formFieldTypes,type)) throw new Error(formSetupError);
    const field = {id,type,label:text(raw.label,120,true),help:text(raw.help,500),required:raw.required===true};
    if (formChoiceTypes.includes(type)) {
      if (!Array.isArray(raw.options) || !raw.options.length || raw.options.length > 100) throw new Error(formSetupError);
      field.options = raw.options.map(option=>text(option,120,true));
      if (new Set(field.options).size !== field.options.length) throw new Error(formSetupError);
    }
    if (type === 'number') {
      for (const key of ['min','max']) {
        if (raw[key] === '' || raw[key] == null) continue;
        const bound = Number(raw[key]);
        if (!Number.isFinite(bound)) throw new Error(formSetupError);
        field[key] = bound;
      }
      if (field.min > field.max) throw new Error(formSetupError);
    }
    if (['text','paragraph'].includes(type)) field.writing = raw.writing === true;
    if (raw.rule?.source) {
      const source = seen.get(raw.rule.source), value = text(raw.rule.value,120,true);
      if (!source || !(source.type === 'checkbox' ? ['Yes','No'] : source.options)?.includes(value)) throw new Error(formSetupError);
      field.rule = {source:source.id,value,operator:raw.rule.operator==='isNot'?'isNot':'is'};
    }
    seen.set(id,field);
    return field;
  });
  if (!fields.some(field=>field.type!=='section')) throw new Error(formSetupError);
  return {title:text(input.title,120,true),description:text(input.description,1000),fields};
}

function formFieldVisible(field, answers) {
  if (!field.rule) return true;
  if (!Object.prototype.hasOwnProperty.call(answers,field.rule.source)) return false;
  const answer = answers[field.rule.source];
  if (answer === '' || (Array.isArray(answer) && !answer.length)) return false;
  const matches = Array.isArray(answer) ? answer.includes(field.rule.value) : answer === field.rule.value;
  return field.rule.operator === 'isNot' ? !matches : matches;
}

function validateFormAnswers(definition, input) {
  const answers = Object.create(null);
  for (const field of definition.fields) {
    if (field.type === 'section' || !formFieldVisible(field,answers)) continue;
    let value = Object.prototype.hasOwnProperty.call(input || {},field.id) ? input[field.id] : '';
    if (field.type === 'multiple') {
      if (value === '') value = [];
      if (!Array.isArray(value) || value.some(option=>!field.options.includes(option))) throw new Error(formAnswerError);
      value = [...new Set(value)];
      if (field.required && !value.length) throw new Error(formAnswerError);
    } else {
      if (typeof value !== 'string') throw new Error(formAnswerError);
      value = value.trim();
      const limit = field.type === 'paragraph' ? 4000 : field.type === 'text' ? 500 : 254;
      if (value.length > limit || (field.required && (!value || (field.type === 'checkbox' && value !== 'Yes')))) throw new Error(formAnswerError);
      if (value && (
        (field.options && !field.options.includes(value)) ||
        (field.type === 'checkbox' && !['Yes','No'].includes(value)) ||
        (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
        (field.type === 'phone' && !/^\+?[\d() .-]{6,30}$/.test(value)) ||
        (field.type === 'number' && (!Number.isFinite(Number(value)) || Number(value)<field.min || Number(value)>field.max)) ||
        (field.type === 'date' && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10)!==value)) ||
        (field.type === 'time' && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value))
      )) throw new Error(formAnswerError);
    }
    answers[field.id] = value;
  }
  return answers;
}

const INVITATION_DURATION_ERROR = 'Enter a valid positive whole-number invitation duration and select Hours, Days or Months.';

function invitationExpiry_(amount, unit, now = Date.now()) {
  const duration = Number(amount);
  if (!/^\d+$/.test(String(amount)) || !Number.isSafeInteger(duration) || duration < 1 ||
      !['hours','days','months'].includes(unit)) throw new Error(INVITATION_DURATION_ERROR);
  const hour = 60 * 60 * 1000;
  let expiry;
  if (unit === 'months') {
    // Bangladesh time is UTC+06:00. Keep the local time and clamp short months.
    const local = new Date(now + 6 * hour);
    const day = local.getUTCDate();
    local.setUTCDate(1);
    local.setUTCMonth(local.getUTCMonth() + duration);
    const lastDay = new Date(local);
    lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0);
    local.setUTCDate(Math.min(day, lastDay.getUTCDate()));
    expiry = new Date(local.getTime() - 6 * hour);
  } else {
    expiry = new Date(now + duration * hour * (unit === 'days' ? 24 : 1));
  }
  if (!Number.isFinite(expiry.getTime()) || expiry.getUTCFullYear() > 9999) throw new Error(INVITATION_DURATION_ERROR);
  return expiry.toISOString();
}


function validToken_(token) {
  return typeof token === 'string' && /^(?:[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}){2}$/i.test(token);
}


function ensureHeaders_(sheet, headers) {
  if (sheet.getMaxColumns() < headers.length) sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
  const previous = sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0];
  const used = previous.reduce((last, value, i) => value ? i + 1 : last, 0);
  if (previous.slice(0, used).some((value, i) => value !== headers[i])) {
    throw new Error(sheet.getName() + ' headers need review.');
  }
  if (used < headers.length) sheet.getRange(1, used + 1, 1, headers.length - used).setValues([headers.slice(used)]);
  sheet.setFrozenRows(1);
}


function invitationDigest_(token) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
}


function locked_(action) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try { return action(); } finally { lock.releaseLock(); }
}

function writeRow_(sheet, row, values, flush = true) {
  const range = sheet.getRange(row, 1, 1, values.length);
  range.setNumberFormat('@');
  range.setValues([values.map(value => /^[=+\-@]/.test(String(value)) ? "'" + value : String(value))]);
  if (flush) SpreadsheetApp.flush();
}

function formsCatalogBook_() {
  const properties=PropertiesService.getScriptProperties();
  const id=properties.getProperty('FORMS_CATALOG_SPREADSHEET_ID') || properties.getProperty('SPREADSHEET_ID');
  if(!id || properties.getProperty('IYCF_BRIDGE_ROLE')==='receiver')throw new Error(formStorageError);
  return connectorOpen_(id);
}

const CUSTOM_FORMS_SHEET = 'Custom Forms';
const CUSTOM_FORMS_HEADERS = ['id','definition','spreadsheetId','sheetId','tokenDigest','expiresAt','createdBy','lastEditRequest'];
const formDestinationError = 'Use an editable Google spreadsheet and an available response tab name.';
const formExpiredError = 'This form link has expired or been replaced. Ask the organizer for a new link.';
const formStorageError = 'The response sheet is unavailable or its headers have changed. Contact the organizer.';

function customFormsSheet_() {
  return formsCatalogBook_().getSheetByName(CUSTOM_FORMS_SHEET);
}

function customForms_() {
  const sheet = customFormsSheet_();
  return sheet ? sheet.getDataRange().getDisplayValues().slice(1).filter(row=>row[0]) : [];
}

function customFormHeaders_(definition) {
  return ['Response ID','Submitted at',...definition.fields.filter(field=>field.type!=='section')
    .map(field=>field.id+' · '+field.label)];
}

function customFormLink_(amount,unit) {
  const expiresAt = invitationExpiry_(amount,unit);
  const token = Utilities.getUuid()+Utilities.getUuid();
  return {token,expiresAt};
}

function publishCustomForm_(input,userId) {
  const definition = normalizeFormDefinition(input);
  const serialized = JSON.stringify(definition);
  if (serialized.length > 45000) throw new Error(formSetupError);
  const spreadsheetId = input.spreadsheetId;
  const tab = typeof input.tab === 'string' ? input.tab.trim() : '';
  if (typeof spreadsheetId !== 'string' || !/^[\w-]{20,100}$/.test(spreadsheetId) ||
      [CUSTOM_FORMS_SHEET,FORMS_STAFF_DIRECTORY].includes(tab) || !tab || tab.length>100 || /[:\\/?*\[\]]/.test(tab)) throw new Error(formDestinationError);
  return locked_(()=>{
    const invite = customFormLink_(input.amount,input.unit);
    let book;
    try { book=SpreadsheetApp.openById(spreadsheetId); } catch { throw new Error(formDestinationError); }
    if (book.getSheetByName(tab)) throw new Error(formDestinationError);
    const catalog = customFormsSheet_() || formsCatalogBook_().insertSheet(CUSTOM_FORMS_SHEET);
    ensureHeaders_(catalog,CUSTOM_FORMS_HEADERS);
    const headers = customFormHeaders_(definition);
    let sheet;
    try {
      sheet = book.insertSheet(tab);
      if (sheet.getMaxColumns()<headers.length) sheet.insertColumnsAfter(sheet.getMaxColumns(),headers.length-sheet.getMaxColumns());
      writeRow_(sheet,1,headers,false);
      sheet.setFrozenRows(1);
    } catch { throw new Error(formDestinationError); }
    const id=Utilities.getUuid();
    writeRow_(catalog,catalog.getLastRow()+1,[id,serialized,spreadsheetId,sheet.getSheetId(),
      invitationDigest_(invite.token),invite.expiresAt,userId]);
    return {id,...invite};
  });
}

function renewCustomForm_(id,amount,unit) {
  return locked_(()=>{
    const sheet=customFormsSheet_();
    const index=sheet?.getDataRange().getDisplayValues().findIndex((row,i)=>i>0&&row[0]===id);
    if (!(index>0)) throw new Error(formExpiredError);
    const invite=customFormLink_(amount,unit);
    sheet.getRange(index+1,5,1,2).setNumberFormat('@').setValues([[invitationDigest_(invite.token),invite.expiresAt]]);
    SpreadsheetApp.flush();
    return invite;
  });
}

function invitedCustomForm_(token) {
  if (!validToken_(token)) throw new Error(formExpiredError);
  const digest=invitationDigest_(token);
  const row=customForms_().find(item=>item[4]===digest);
  if (!row || !(Date.parse(row[5])>Date.now())) throw new Error(formExpiredError);
  return row;
}

const formResponsePermissionError = 'The organizer must give the Dataverse deployment account Editor access and allow edits to the response tab.';
const formResponseWriteError = 'Dataverse could not save the response to its Google Sheet. Try again or contact the organizer.';
const formSubmitBusyError = 'The response sheet is busy. Please try submitting again.';

function submitCustomForm_(token,requestId,input) {
  if (typeof requestId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(requestId)) throw new Error('Invalid request.');
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(15000))throw new Error(formSubmitBusyError);
  try{
    const row=invitedCustomForm_(token);
    const definition=JSON.parse(row[1]);
    const {sheet, ids} = customResponseSheet_(row, definition);
    const id='FR-'+requestId.toUpperCase();
    let lastRow;
    try{
      lastRow=sheet.getLastRow();
      if (lastRow>1 && sheet.getRange(2,1,lastRow-1,1).createTextFinder(id).matchEntireCell(true).findNext()) return {id};
    }catch{
      console.warn('Dataverse Forms: could not check the response receipt.');
      throw new Error(formStorageError);
    }
    const answers=validateFormAnswers(definition,input);
    const values=ids.map(fieldId=>{
      const value=Object.prototype.hasOwnProperty.call(answers,fieldId)?answers[fieldId]:'';
      return Array.isArray(value) ? (value.length ? JSON.stringify(value) : '') : value;
    });
    const maxRows=sheet.getMaxRows();
    try{
      const next=sheet.getRange(Math.min(lastRow+1,maxRows),1,1,ids.length+2);
      if(!next.canEdit())throw new Error(formResponsePermissionError);
      if(lastRow>=maxRows)sheet.insertRowsAfter(lastRow,1);
      const destination=lastRow>=maxRows?sheet.getRange(lastRow+1,1,1,ids.length+2):next;
      if(lastRow>=maxRows&&!destination.canEdit())throw new Error(formResponsePermissionError);
      // Write the whole row before returning its receipt; make user values literal.
      destination.setNumberFormat('@').setValues([[id,new Date().toISOString(),...values].map(value=>
        /^[=+\-@]/.test(String(value))?"'"+value:String(value))]);
      SpreadsheetApp.flush();
    }catch(error){
      if(error.message===formResponsePermissionError||
          /permission|protected|access denied|not authorized|cannot edit/i.test(error.message||'')){
        console.warn('Dataverse Forms: response row permission denied.');
        throw new Error(formResponsePermissionError);
      }
      console.warn('Dataverse Forms: response row write failed.');
      throw new Error(formResponseWriteError);
    }
    return {id};
  }finally{lock.releaseLock();}
}

const formEditConflictError = 'This form changed while you were editing. Open it again before saving.';
const formQuestionIdError = 'A retired question ID cannot be reused. Add the question as a new item.';

function customFormEntry_(id) {
  const catalog = customFormsSheet_();
  const rows = catalog?.getDataRange().getDisplayValues() || [];
  const index = rows.findIndex((row, i) => i > 0 && row[0] === id);
  if (index < 1) throw new Error(formExpiredError);
  return { catalog, index, row: rows[index] };
}

function customResponseSheet_(row, definition) {
  try {
    const sheet = SpreadsheetApp.openById(row[2]).getSheets().find(item => item.getSheetId() === Number(row[3]));
    if (!sheet || sheet.getLastColumn() < 2) throw new Error();
    const [idHeader, dateHeader, ...headers] = sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0];
    const ids = headers.map(header => /^([a-z][a-z0-9_-]{0,39}) · /.exec(header)?.[1]);
    if (idHeader !== 'Response ID' || dateHeader !== 'Submitted at' || ids.some(id => !id) ||
        new Set(ids).size !== ids.length || definition.fields.some(field => field.type !== 'section' && !ids.includes(field.id))) {
      throw new Error();
    }
    return {sheet, ids, headers};
  } catch {
    throw new Error(formStorageError);
  }
}

function customFormRevision_(row, tab) {
  return invitationDigest_(JSON.stringify([...row.slice(1,4),row[5],tab]));
}

function getCustomFormEditor_(id) {
  const {row} = customFormEntry_(id);
  const definition = JSON.parse(row[1]);
  const {ids,sheet} = customResponseSheet_(row, definition);
  return {definition,reservedIds:ids,revision:customFormRevision_(row,sheet.getName()),
    spreadsheetUrl:'https://docs.google.com/spreadsheets/d/'+row[2]+'/edit', tab:sheet.getName(),expiresAt:row[5]};
}

function updateCustomForm_(id, revision, input) {
  const definition = normalizeFormDefinition(input);
  const serialized = JSON.stringify(definition);
  if (serialized.length > 45000) throw new Error(formSetupError);
  const requestId=input.requestId;
  if(requestId!==undefined&&(typeof requestId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(requestId))) {
    throw new Error('Invalid request.');
  }
  const fingerprint=requestId?invitationDigest_(JSON.stringify([revision,serialized,input.spreadsheet??null,input.tab??null,
    input.changeExpiry===true,input.amount??null,input.unit??null])):'';
  return locked_(() => {
    const {catalog,index,row} = customFormEntry_(id);
    const previous = JSON.parse(row[1]);
    const {sheet,ids} = customResponseSheet_(row,previous);
    if(requestId && row[7]){
      const [savedId,savedFingerprint,moved,savedRevision]=row[7].split('|');
      if(savedId===requestId){
        const currentRevision=customFormRevision_(row,sheet.getName());
        if(fingerprint!==savedFingerprint || savedRevision!==currentRevision)throw new Error(formEditConflictError);
        return {id,revision:currentRevision,moved:moved==='1',expiresAt:row[5],
          spreadsheetUrl:'https://docs.google.com/spreadsheets/d/'+row[2]+'/edit',tab:sheet.getName()};
      }
    }
    if (revision !== customFormRevision_(row,sheet.getName())) throw new Error(formEditConflictError);
    const activeIds = new Set(previous.fields.filter(field => field.type !== 'section').map(field => field.id));
    const questions = definition.fields.filter(field => field.type !== 'section');
    if (questions.some(field => ids.includes(field.id) && !activeIds.has(field.id))) throw new Error(formQuestionIdError);
    const additions = questions.filter(field => !ids.includes(field.id)).map(field => field.id + ' · ' + field.label);
    const destinationId=input.spreadsheet===undefined?row[2]:connectorSpreadsheetId_(input.spreadsheet);
    const tab=typeof input.tab==='string'?input.tab.trim():sheet.getName();
    if([CUSTOM_FORMS_SHEET,FORMS_STAFF_DIRECTORY].includes(tab)||!tab||tab.length>100||/[:\\/?*\[\]]/.test(tab))throw new Error(formDestinationError);
    const appendHeaders=target=>{
      if(!additions.length)return;
      const column=ids.length+3;
      const required=column+additions.length-1;
      if(required>target.getMaxColumns())target.insertColumnsAfter(target.getMaxColumns(),required-target.getMaxColumns());
      target.getRange(1,column,1,additions.length).setNumberFormat('@').setValues([additions]);
    };
    const expiresAt=input.changeExpiry===true?invitationExpiry_(input.amount,input.unit):row[5];
    if(requestId)ensureHeaders_(catalog,CUSTOM_FORMS_HEADERS);
    const moved=destinationId!==row[2];
    let target=sheet;
    if(moved)target=connectorCopy_(sheet,connectorOpen_(destinationId),tab,appendHeaders);
    else {
      if(tab!==sheet.getName()){
        if(sheet.getParent().getSheetByName(tab))throw new Error(sheetConnectorErrors[2]);
        sheet.setName(tab);
      }
      appendHeaders(sheet);
    }
    const sheetId=String(target.getSheetId());
    const savedRevision=customFormRevision_([id,serialized,destinationId,sheetId,'',expiresAt],target.getName());
    const metadata=[serialized,destinationId,sheetId,row[4],expiresAt,row[6]];
    if(requestId)metadata.push([requestId,fingerprint,moved?'1':'0',savedRevision].join('|'));
    else if(row[7])metadata.push('');
    catalog.getRange(index+1,2,1,metadata.length).setNumberFormat('@').setValues([metadata]);
    SpreadsheetApp.flush();
    return {id,revision:savedRevision,moved,expiresAt,
      spreadsheetUrl:'https://docs.google.com/spreadsheets/d/'+destinationId+'/edit',tab:target.getName()};
  });
}

function dashboardAnswers_(value) {
  if (!value || value === '[]') return [];
  if (value.startsWith('[')) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed) && parsed.every(item => typeof item === 'string')) return [...new Set(parsed)];
    } catch {}
  }
  return [value];
}

const formResponseConflictError = 'This response was changed. Reload the dashboard before editing it again.';

function updateCustomResponse_(formId, edit) {
  return locked_(() => {
    const {row}=customFormEntry_(formId);
    const definition=JSON.parse(row[1]);
    const {sheet,ids}=customResponseSheet_(row,definition);
    const index=ids.indexOf(edit.field);
    const last=sheet.getLastRow();
    if(index<0||typeof edit.responseId!=='string'||!/^FR-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(edit.responseId)||last<2)
      throw new Error(formStorageError);
    const match=sheet.getRange(2,1,last-1,1).createTextFinder(edit.responseId).matchEntireCell(true).findNext();
    if(!match)throw new Error(formStorageError);
    const target=sheet.getRange(match.getRow(),index+3);
    if(target.getDisplayValue()!==edit.original)throw new Error(formResponseConflictError);
    const current=definition.fields.find(field=>field.id===edit.field&&field.type!=='section');
    const field=current?{...current,rule:undefined}:{id:edit.field,type:'paragraph',required:false};
    const value=validateFormAnswers({fields:[field]},{[field.id]:edit.value})[field.id];
    const serialized=Array.isArray(value)?(value.length?JSON.stringify(value):''):value;
    target.setNumberFormat('@').setValue(/^[=+\-@]/.test(serialized)?"'"+serialized:serialized);
    SpreadsheetApp.flush();
    return {value:serialized};
  });
}

function customFormDashboard_(id, query = {}) {
  if(query?.edit&&typeof query.edit==='object')return updateCustomResponse_(id,query.edit);
  const {row} = customFormEntry_(id);
  const definition = JSON.parse(row[1]);
  const {sheet,ids,headers} = customResponseSheet_(row,definition);
  const current = new Map(definition.fields.filter(field => field.type !== 'section').map(field => [field.id,field]));
  const fields = ids.map((fieldId,index) => {
    const field = current.get(fieldId);
    return {id:fieldId, label:field?.label ?? headers[index].slice(fieldId.length+3),
      archived:!field, type:field?.type || 'paragraph', required:field?.required===true, min:field?.min, max:field?.max, options:field?.type === 'checkbox' ? ['Yes','No'] : field?.options || []};
  });
  const last = sheet.getLastRow();
  if (query?.responseId) {
    if (typeof query.responseId !== 'string' || !/^FR-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(query.responseId) || last < 2) {
      throw new Error(formStorageError);
    }
    const match = sheet.getRange(2,1,last-1,1).createTextFinder(query.responseId).matchEntireCell(true).findNext();
    if (!match) throw new Error(formStorageError);
    const values = sheet.getRange(match.getRow(),1,1,fields.length+2).getDisplayValues()[0];
    return {id:values[0], submittedAt:values[1], fields:fields.map((field,index)=>({
      ...field, value:values[index+2]
    }))};
  }
  const pageSize = [20,50,100].includes(query?.pageSize) ? query.pageSize : 20;
  const page = Number.isSafeInteger(query?.page) && query.page>0 ? query.page : 1;
  const term = typeof query?.search === 'string' ? query.search.trim().toLowerCase().slice(0,200) : '';
  const filterIndex = fields.findIndex(field => field.id === query?.field);
  const answer = typeof query?.answer === 'string' ? query.answer.trim().slice(0,200) : '';
  const from = /^\d{4}-\d{2}-\d{2}$/.test(query?.from || '') ? query.from : '';
  const to = /^\d{4}-\d{2}-\d{2}$/.test(query?.to || '') ? query.to : '';
  if (from && to && from > to) throw new Error('Enter a valid date range.');
  const startTime = from ? Date.parse(from+'T00:00:00+06:00') : -Infinity;
  const endTime = to ? Date.parse(to+'T00:00:00+06:00')+86400000 : Infinity;
  const chartId=fields.some(field=>field.id===query?.chartField)?query.chartField:
    (fields.find(field=>field.type==='staffDesignation')||fields.find(field=>field.options.length)||fields[0])?.id;
  const chartCounts=new Map();
  const columnIndex=new Map([['responseId',0],['submittedAt',1],...fields.map((field,i)=>[field.id,i+2])]);
  const columns=Object.entries(query?.columns||{}).filter(([key,filter])=>columnIndex.has(key)&&
    typeof filter?.value==='string'&&filter.value.length<=4000&&filter.value.trim())
    .map(([key,filter])=>({index:columnIndex.get(key),value:filter.value.trim(),exact:filter.exact===true}));
  const facetIndex=query?.exportResponses===true?undefined:columnIndex.get(query?.facet);
  const facets=new Map();
  const summaries = fields.map(field=>({field,answered:0, counts:new Map(),sum:0,n:0,min:Infinity,max:-Infinity}));
  let total=0, matched=0;
  const days=new Map(), records=[], lastPage=[];
  const exporting=query?.exportResponses===true;
  const exportRows=[];
  const exportStart=exporting&&Number.isSafeInteger(query.beforeRow)?
    Math.max(1,Math.min(last,query.beforeRow)):last;
  const exportFloor=exporting?Math.max(2,exportStart-1999):2;
  let nextRow=null, exportSize=0;
  scan: for(let end=exportStart;end>=exportFloor;){
    const first=Math.max(exportFloor,end-399);
    const chunk=sheet.getRange(first,1,end-first+1,fields.length+2).getDisplayValues();
    for(let i=chunk.length-1;i>=0;i--){
      const record=chunk[i];
      if(!/^FR-/i.test(record[0]))continue;
      total++;
      const date=Date.parse(record[1]);
      if((from||to)&&(!Number.isFinite(date)||date<startTime||date>=endTime))continue;
      if(term&&!record.some(value=>value.toLowerCase().includes(term)))continue;
      if(filterIndex>=0&&answer){
        const answers=dashboardAnswers_(record[filterIndex+2]);
        const exact=fields[filterIndex].options.length>0;
        if(!answers.some(value=>exact?value===answer:value.toLowerCase().includes(answer.toLowerCase())))continue;
      }
      const answersAt=index=>index===1&&Number.isFinite(date)?
        [new Date(date+21600000).toISOString().slice(0,10)]:dashboardAnswers_(record[index]);
      if(columns.some(filter=>filter.index!==facetIndex&&!answersAt(filter.index).some(value=>
        filter.exact?value===filter.value:value.toLowerCase().includes(filter.value.toLowerCase()))))continue;
      if(exporting){
        const values=record.slice(2);
        const size=JSON.stringify(values).length;
        if(exportRows.length&&(exportSize+size>300000||exportRows.length>=250)){
          nextRow=first+i;
          break scan;
        }
        exportRows.push(values);
        exportSize+=size;
        continue;
      }
      if(facetIndex!==undefined){
        for(const value of answersAt(facetIndex))facets.set(value,(facets.get(value)||0)+1);
        continue;
      }
      matched++;
      if(Number.isFinite(date)){
        const day=new Date(date+21600000).toISOString().slice(0,10);
        days.set(day,(days.get(day)||0)+1);
      }
      if((matched-1)%pageSize===0)lastPage.length=0;
      const preview={id:record[0],submittedAt:record[1],values:record.slice(2)};
      lastPage.push(preview);
      if(Math.ceil(matched/pageSize)===page)records.push(preview);
      for(const [index,summary] of summaries.entries()){
        const value=record[index+2], {field}=summary;
        if(!value||value==='[]')continue;
        summary.answered++;
        if(field.id===chartId)for(const item of dashboardAnswers_(value))chartCounts.set(item,(chartCounts.get(item)||0)+1);
        if(field.options.length){
          for(const item of dashboardAnswers_(value)){
            const key=field.options.includes(item)?item:null;
            summary.counts.set(key,(summary.counts.get(key)||0)+1);
          }
        }else if(field.type==='number'){
          const number=Number(value);
          if(Number.isFinite(number)){summary.sum+=number;summary.n++;summary.min=Math.min(summary.min,number);summary.max=Math.max(summary.max,number);}
        }
      }
    }
    end=first-1;
  }
  if(exporting)return {headers:fields.map(field=>field.label),rows:exportRows,
    nextRow:nextRow??(exportFloor>2?exportFloor-1:null)};
  if(facetIndex!==undefined)return {categories:[...facets].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
  const pages=Math.max(1,Math.ceil(matched/pageSize));
  const questions=summaries.map(({field,answered,counts,sum,n,min,max})=>({
    id:field.id,label:field.label+(field.archived?' (archived)':''),answered,counts:[...counts].sort((a,b)=>b[1]-a[1]),numeric:n?{min,max,mean:sum/n}:null
  }));
  return {title:definition.title,total,matched,analyzed:matched,page:Math.min(page,pages),pageSize,pages,fields,previewFields:fields,chartId,chartCounts:[...chartCounts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])),
    records:page>pages?lastPage:records,days:[...days].sort(([a],[b])=>a.localeCompare(b)),questions};
}

function suggestCustomStaff_(token,fieldId,query) {
  const row=invitedCustomForm_(token);
  const field=JSON.parse(row[1]).fields.find(item=>item.id===fieldId);
  if (!['staffName','staffDesignation'].includes(field?.type)) return [];
  if (field.type==='staffDesignation') return formsStaffMatches_('role',query);
  return formsStaffMatches_('name',query).map(({name,role,posting})=>({name,role,posting}));
}

const FORMS_STAFF_DIRECTORY = 'Form Staff Directory';
const formImportError = 'The source spreadsheet must contain the original Custom Forms tab.';
const formsErrors = [formSetupError,formAnswerError,formDestinationError,formExpiredError,formStorageError,
  formEditConflictError,formResponseConflictError,formQuestionIdError,formImportError,
  formResponsePermissionError,formResponseWriteError,formSubmitBusyError,INVITATION_DURATION_ERROR,'Enter a valid date range.'];

function formsStaffRows_(book) {
  const sheet=book.getSheetByName(FORMS_STAFF_DIRECTORY)||book.getSheetByName('Staff List')||book.getSheetByName('Directory');
  if(!sheet)return [];
  const [headers,...rows]=sheet.getDataRange().getDisplayValues();
  if(!headers)return [];
  const names=headers.map(header=>header.trim().toLowerCase().replace(/[\s_-]+/g,''));
  const locate=(...labels)=>names.findIndex(name=>labels.includes(name));
  const name=locate('name','staffname','fullname'), role=locate('designation','role'),
    posting=locate('posting','postinglocation','camp'), type=locate('type','participanttype');
  if(name<0||role<0)return [];
  return rows.filter(row=>row[name]?.trim()&&(type<0||row[type].trim().toLowerCase()==='staff'))
    .map(row=>[row[name].trim(),row[role].trim(),posting<0?'':row[posting].trim()]);
}

function formsStaffMatches_(kind,query) {
  if(typeof query!=='string'||query.length>100)return [];
  const normalize=value=>value.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
  const text=normalize(query);
  if(text.length<2)return [];
  const terms=text.split(' ');
  const matches=value=>terms.every(term=>normalize(value).includes(term));
  const settings=PropertiesService.getScriptProperties();
  const directoryId=settings.getProperty('STAFF_DIRECTORY_SPREADSHEET_ID');
  const legacyId=settings.getProperty('FORMS_STAFF_DIRECTORY_SPREADSHEET_ID');
  const rows=directoryId&&legacyId===directoryId
    ? staffDirectoryRows_(staffDirectorySheet_(directoryId)).filter(row=>row[0]&&row[1])
      .map(row=>[row[1].trim(),row[2].trim(),row[4].trim()])
    : formsStaffRows_(legacyId?connectorOpen_(legacyId):formsCatalogBook_());
  if(kind==='role')return [...new Set(rows.map(row=>row[1]).filter(value=>value&&matches(value)))].slice(0,8);
  return rows.filter(row=>matches(row[0])).slice(0,8).map(([name,role,posting])=>({name,role,posting}));
}

function importLegacyForms_(value) {
  const sourceId=connectorSpreadsheetId_(value);
  return locked_(()=>{
    const target=formsCatalogBook_();
    if(sourceId===target.getId())throw new Error(formImportError);
    const source=connectorOpen_(sourceId);
    const incoming=source.getSheetByName(CUSTOM_FORMS_SHEET);
    if(!incoming)throw new Error(formImportError);
    const [headers,...rows]=incoming.getDataRange().getDisplayValues();
    if(!headers||CUSTOM_FORMS_HEADERS.slice(0,7).some((header,i)=>headers[i]!==header))throw new Error(formImportError);
    const known=customForms_();
    const ids=new Set(known.map(row=>row[0])), digests=new Set(known.map(row=>row[4]));
    const copies=[];
    let skipped=0, unavailable=0;
    for(const row of rows){
      if(!row[0])continue;
      if(ids.has(row[0])||digests.has(row[4])){skipped++;continue;}
      try{
        if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(row[0])||
            !/^[a-z0-9_-]{43}=?$/i.test(row[4])||!Number.isFinite(Date.parse(row[5])))throw new Error(formImportError);
        const definition=normalizeFormDefinition(JSON.parse(row[1]));
        customResponseSheet_(row,definition);
        const record=row.slice(0,7).map(value=>/^[=+\-@]/.test(value)?"'"+value:value);
        // An old request receipt belongs to the previous deployment.
        record.push('');
        copies.push(record);
        ids.add(row[0]);digests.add(row[4]);
      }catch{unavailable++;}
    }
    if(copies.length){
      const catalog=customFormsSheet_()||target.insertSheet(CUSTOM_FORMS_SHEET);
      ensureHeaders_(catalog,CUSTOM_FORMS_HEADERS);
      const start=catalog.getLastRow()+1, required=start+copies.length-1;
      if(required>catalog.getMaxRows())catalog.insertRowsAfter(catalog.getMaxRows(),required-catalog.getMaxRows());
      catalog.getRange(start,1,copies.length,CUSTOM_FORMS_HEADERS.length).setNumberFormat('@').setValues(copies);
    }
    let staffImported=0;
    if(!target.getSheetByName(FORMS_STAFF_DIRECTORY)){
      const staff=formsStaffRows_(source);
      if(staff.length){
        const directory=target.insertSheet(FORMS_STAFF_DIRECTORY);
        ensureHeaders_(directory,['Name','Designation','Posting Location']);
        if(staff.length+1>directory.getMaxRows())directory.insertRowsAfter(directory.getMaxRows(),staff.length+1-directory.getMaxRows());
        const literal=staff.map(row=>row.map(value=>/^[=+\-@]/.test(value)?"'"+value:value));
        directory.getRange(2,1,staff.length,3).setNumberFormat('@').setValues(literal);
        staffImported=staff.length;
      }
    }
    SpreadsheetApp.flush();
    return {imported:copies.length,skipped,unavailable,staffImported};
  });
}

function formsAdmin(token,action,args) {
  const admin=operator_(token,'',action==='importCustomForms'?'admin-edit':'form-creator');
  if(!Array.isArray(args))throw new Error('Invalid request.');
  switch(action){
    case 'listCustomForms': return customForms_().map(row=>({id:row[0],title:JSON.parse(row[1]).title,expiresAt:row[5]}));
    case 'publishCustomForm': return publishCustomForm_(args[0],admin.userId);
    case 'renewCustomForm': return renewCustomForm_(args[0],args[1],args[2]);
    case 'getCustomFormEditor': return getCustomFormEditor_(args[0]);
    case 'updateCustomForm': return updateCustomForm_(args[0],args[1],args[2]);
    case 'customFormDashboard': return customFormDashboard_(args[0],args[1]);
    case 'importCustomForms': return importLegacyForms_(args[0]);
    default: throw new Error('Invalid request.');
  }
}

const staffDesignationCollator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
function normalizeStaffDesignation(value){
 return String(value??'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
}

// Camp 21 MCH organogram, 23 December 2026. Groups follow the SmartArt reporting
// connections. Aliases cover the shorter labels used in the staff directory.
const staffOrganogramLevels=[
 [10,'Hospital Lead'],
 [20,'Senior Officer Pharmacy','Sr Officer Pharmacy','Consultant Clinical Lead','Technical Specialist IPC and WASH',
  'Technical Manager Laboratory','Admin and Logistics Manager','MIS Manager','MIS Managerr'],
 [30,'Officer Medical Warehouse','Pharmacist','Dispenser (Pharmacist)','Officer Pharmacy','Consultant Anaesthesiology',
  'Conslutant Anaesthesiology','Consultant Neonatology','Consulant Neonatology','Consultant Obs & Gynae','Quality Incharge',
  'Lab Technologist Lead','Laboratory Technologist Lead','Officer ICT','Officer Admin and Logistics','Officer (Admin & Logistics)',
  'Admin & Log Officer','Officer Procurement and Supply Chain','Officer Procurement & Supply Chain','Vendor Guard Lead','WASH Officer','MIS/SO Officer','MIS Officer'],
 [40,'Assistant Pharmacy Officer','Assistant Officer Pharmacy','Junior Consultant Anaesthesia','Senior Staff Nurse','OT Incharge',
  'Senior Medical Officer','Senior Medical Officer Neonatology','Junior Consultant Obs & Gynae','Senior Medical Officer Obs & Gynae',
  'BEmONC Lead','Ultrasonologist','Sr Medical Officer Emergency','Senior Medical Officer Emergency','Senior Medical Officer IPD',
  'Senior Medical Officer OPD','Lab Technologist','Laboratory Technologist','Phlebotomist','Phlebotomis t','Volunteer',
  'Admin and Logistic Assistant','Admin and Logistic Assitant','Assistant Officer (Admin & Logistics)','Kitchen Assistant',
  'Assistant Officer Electrician','Vendor Guard','Assistant Officer MIS'],
 [50,'Post Operative Nurse','OT Nurse','SCANU Incharge Nurse','Medical Officer','Medical Officer Maternity','Midwife Lead',
  'Medical Officer Emergency','Medical Assistant Lead','Medical Officer IPD','Senior Staff Nurse IPD','Medical Officer OPD',
  'CHW Supervisor','Clinical Psychologist','Sr Officer Rehabilitation','Senior Officer Rehabilitation'],
 [60,'SCANU Nurse','Midwife','Medical Assistant','Nurse IPD','Nurse','CHW Lead','Assistant CHW Supervisor','Assistant Officer MHPSS'],
 [70,'CHW','Community Health Worker']
];
const staffOrganogramRanks=new Map(staffOrganogramLevels.flatMap(([rank,...titles])=>
 titles.map(title=>[normalizeStaffDesignation(title),rank])));
const staffProjectLevels=[
 [0,/^project coordinator\b/],
 [15,/\bcoordinator\b/],
 [20,/\bmanager\b/],
 [29,/^(?:senior|sr) (?:[a-z]+ )*officer\b/],
 [41,/^(?:assistant|asst) (?:[a-z]+ )*officer\b/],
 [35,/\bofficer\b/],
 [46,/\blead\b/],
 [61,/^(?:assistant|asst) .*\bsupervisor\b/],
 [51,/\bsupervisor\b/],
 [48,/^(?:senior|sr)\b/],
 [75,/^(?:kitchen|office|general) assistant\b/]
];

function compareStaffDesignations(left,right){
 const rank=text=>text?(staffOrganogramRanks.get(text)??staffProjectLevels.find(([,pattern])=>pattern.test(text))?.[0]??65):80;
 const a=normalizeStaffDesignation(left),b=normalizeStaffDesignation(right);
 const lead=/ lead$/;
 const sameRole=a.replace(lead,'')===b.replace(lead,'');
 return rank(a)-rank(b)||(sameRole?Number(lead.test(b))-Number(lead.test(a)):0)||
  staffDesignationCollator.compare(left??'',right??'');
}

function compareStaffRecords(left,right){
 return compareStaffDesignations(left.designation,right.designation)||
  staffDesignationCollator.compare(left.name,right.name)||staffDesignationCollator.compare(left.id,right.id);
}

function compareStaffGroups(key,left,right){
 return key==='designation'?compareStaffDesignations(left[0],right[0]):
  right[1]-left[1]||staffDesignationCollator.compare(left[0],right[0]);
}

function staffPivotMeasureMatches(aggregate,value){
 return aggregate==='records'||(aggregate==='blank'?value==='':value!=='');
}

// Used by the Staff Database and its Apps Script Google Sheets export.
function buildStaffPivot(records, settings, fields, valueOf) {
 const {rows: rowKeys, columns: columnKeys, measure, aggregate, display, sort, limit, valueFilter}=settings;
 const compare=new Intl.Collator('en',{numeric:true,sensitivity:'base'}).compare;
 const id=values=>JSON.stringify(values);
 const byLabels=(a,b,keys)=>{
  const designation=keys.indexOf('designation');
  if(designation>=0){
   const rank=compareStaffDesignations(a[designation],b[designation]);if(rank)return rank;
  }
  for(let i=0;i<a.length;i++){const result=compare(a[i],b[i])||a[i].localeCompare(b[i],'en');if(result)return result;}
  return 0;
 };
 const bucket=()=>({count:0,distinct:new Set()});
 const tally=(group,value)=>{
  if(staffPivotMeasureMatches(aggregate,value))group.count++;
  if(aggregate==='distinct'&&value!=='')group.distinct.add(value);
 };
 const count=group=>group?(aggregate==='distinct'?group.distinct.size:group.count):0;
 const grouped=new Map(), columns=new Map();
 for(const record of records){
  const r=rowKeys.map(key=>valueOf(record,key)),c=columnKeys.map(key=>valueOf(record,key));
  const rowId=id(r),columnId=id(c);
  if(!grouped.has(rowId))grouped.set(rowId,{labels:r,cells:new Map(),records:[],id:rowId});
  if(!columns.has(columnId))columns.set(columnId,c);
  const row=grouped.get(rowId);
  if(!row.cells.has(columnId))row.cells.set(columnId,{bucket:bucket(),records:[]});
  const cell=row.cells.get(columnId);
  tally(cell.bucket,valueOf(record,measure));cell.records.push(record);row.records.push(record);
 }
 const subtotal=source=>{
  const total=bucket();for(const record of source)tally(total,valueOf(record,measure));
  return count(total);
 };
 const sorted=[...grouped.values()].map(row=>({...row,total:subtotal(row.records)}));
 const rowSort=rowKeys.includes('designation')?'az':sort;
 sorted.sort((a,b)=>(rowSort==='high'?b.total-a.total:rowSort==='low'?a.total-b.total:0)||
  (rowSort==='za'?-1:1)*byLabels(a.labels,b.labels,rowKeys));
 const eligible=valueFilter?sorted.filter(({total})=>valueFilter.operator==='gte'?total>=valueFilter.value:
  valueFilter.operator==='lte'?total<=valueFilter.value:total===valueFilter.value):sorted;
 const rows=limit?eligible.slice(0,limit):eligible;
 const included=rows.flatMap(row=>row.records);
 const includedColumns=new Set(rows.flatMap(row=>[...row.cells.keys()]));
 const cols=columnKeys.length?[...columns].filter(([key])=>includedColumns.has(key))
  .sort((a,b)=>byLabels(a[1],b[1],columnKeys)).map(([key,labels])=>({
   key,labels,total:subtotal(rows.flatMap(row=>row.cells.get(key)?.records||[]))
  })):[];
 const grand=subtotal(included);
 const percentage=display!=='count';
 const asValue=(value,rowTotal,colTotal)=>{
  if(!percentage)return value;
  const base=display==='row'?rowTotal:display==='column'?colTotal:grand;
  return base?Math.round(value/base*10000)/100:0;
 };
 const metric=(aggregate==='records'?'Count of records':
  ({filled:'Count of ',distinct:'Distinct count of ',blank:'Blank count of '})[aggregate]+fields[measure])+(percentage?' (%)':'');
 const rowWidth=Math.max(1,rowKeys.length);
 const headers=[...(rowKeys.length?rowKeys.map(key=>fields[key]):['Rows']),
  ...cols.map(col=>col.labels.map((label,i)=>fields[columnKeys[i]]+': '+(label||'(Blank)')).join(' / ')),metric];
 const groups=rows.map(row=>({
  labels:row.labels.length?row.labels:['All records'],keys:row.labels,
  counts:cols.map(col=>count(row.cells.get(col.key)?.bucket)),
  count:row.total,
  cells:cols.map(col=>asValue(count(row.cells.get(col.key)?.bucket),row.total,col.total)),
  total:asValue(row.total,row.total,grand)
 }));
 const footer=['Grand total',...Array(rowWidth-1).fill(''),...cols.map(col=>asValue(col.total,grand,col.total)),asValue(grand,grand,grand)];
 return {headers,rows:[...groups.map(group=>[...group.labels,...group.cells,group.total]),footer],groups,cols,
  footer,rowWidth,percentage,metric,matched:records.length,included:included.length,eligible:eligible.length};
}

const staffDirectoryFieldNames=['name','designation','joining','location','award','mobile','email','status','resignation'];
const staffDirectoryHeaders = ['Staff ID','Name','Designation','Joining Date','Posting Location','Award Name','Mobile No','Email','Staff Status','Resignation Date'];
const staffDirectoryErrors = [
  'Connect the Staff Records Google Sheet in the Staff Database workspace.',
  'The Staff Records tab must use the cleaned directory headers.',
  'Only HR and Dataverse administrators can edit staff records.',
  'This staff record changed. Reload it and try again.',
  'Enter the staff name, designation and posting location.',
  'Enter a valid joining date, mobile number and email.',
  'That mobile number or email already belongs to another staff record.',
  'Google Sheets export needs a verified export email configured by an administrator.',
  'Google Sheets export could not be created or shared.',
  'The staff record could not be saved to Google Sheets. Check the deployment account’s edit access and sheet protections.',
  'Choose Current or Passed. If provided, the resignation date must be valid, on or after the joining date, and for Passed staff only.',
  'Only HR and Admin can remove staff records.',
  'The staff record could not be removed from Google Sheets. Check edit access and sheet protections.'
];

function staffDirectorySheet_(id) {
  if (!id) throw new Error(staffDirectoryErrors[0]);
  const sheet=connectorOpen_(id).getSheetByName('Staff Records');
  const headers=sheet?.getRange(1,1,1,Math.min(sheet.getMaxColumns(),staffDirectoryHeaders.length)).getDisplayValues()[0];
  if(!headers || !staffDirectoryHeaders.every((header,index)=>headers[index]===header||index>=8&&!headers[index])) {
    throw new Error(staffDirectoryErrors[1]);
  }
  return sheet;
}

function staffDirectoryRows_(sheet) {
  const count=sheet.getLastRow()-1;
  if(count<=0)return [];
  const width=Math.min(sheet.getMaxColumns(),staffDirectoryHeaders.length);
  return sheet.getRange(2,1,count,width).getDisplayValues()
    .map(row=>staffDirectoryHeaders.map((_,index)=>row[index]??''));
}

function ensureStaffEmploymentColumns_(sheet){
  const width=staffDirectoryHeaders.length,existing=sheet.getMaxColumns();
  if(existing<width)sheet.insertColumnsAfter(existing,width-existing);
  const headers=sheet.getRange(1,9,1,2);
  if(headers.getDisplayValues()[0].some(value=>!value))headers.setValues([staffDirectoryHeaders.slice(8)]);
}

function staffDirectoryVisible_(row, privateAccess) {
  return {id:row[0],name:row[1],designation:row[2],location:row[4],award:row[5],status:row[8]||'Current',
    ...(privateAccess?{joining:row[3],mobile:row[6],email:row[7],resignation:row[9],revision:digest_(JSON.stringify(row))}:{})};
}

function validateStaffDirectory_(input,previous) {
  const fields=staffDirectoryFieldNames.map((key,index)=>{
    if(previous&&!Object.prototype.hasOwnProperty.call(input,key))return previous[index+1];
    return String(input[key]??'').trim().replace(/\s+/g,' ');
  });
  if(!previous)fields[7]=fields[7]||'Current';
  const changed=fields.map((value,index)=>previous?.[index+1]!==value);
  if(!fields[0]||!fields[1]||!fields[3]||fields.some((value,index)=>changed[index]&&value.length>300))
    throw new Error(staffDirectoryErrors[4]);
  const [,,date,,,mobile,email]=fields;
  if((changed[2]&&date&&!validDate(date))||
     (changed[5]&&mobile.split(';').some(value=>value.trim()&&!/^\+?[0-9 ()-]{7,25}$/.test(value.trim())))||
     (changed[6]&&email.split(';').some(value=>value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))))
    throw new Error(staffDirectoryErrors[5]);
  const [, ,joining,,,,,status,resignation]=fields;
  if((changed[7]||changed[8]||changed[2])&&(!['Current','Passed'].includes(status||'Current')||
     (resignation&&(!validDate(resignation)||status!=='Passed'||(validDate(joining)&&resignation<joining)))))
    throw new Error(staffDirectoryErrors[10]);
  return {fields,changed};
}

function writeStaffDirectoryChanges_(sheet,line,fields,changed){
  const first=changed.indexOf(true),last=changed.lastIndexOf(true);
  if(first<0)return;
  const range=sheet.getRange(line,first+2,1,last-first+1);
  const values=range.getValues()[0],formulas=range.getFormulas()[0],formats=range.getNumberFormats()[0];
  const output=values.map((value,i)=>{
    const index=first+i;
    if(!changed[index])return formulas[i]||value;
    formats[i]='@';
    return /^[=+\-@]/.test(fields[index])?"'"+fields[index]:fields[index];
  });
  range.setNumberFormats([formats]).setValues([output]);
  SpreadsheetApp.flush();
}

function staffDirectory(token,action,input) {
  const user=operator_(token,'','staff-directory');
  const edit=user.admin||user.role==='hr'||user.tools?.includes('staffEdit');
  const canRemove=['admin','hr'].includes(user.role);
  const settings=PropertiesService.getScriptProperties();
  const key='STAFF_DIRECTORY_SPREADSHEET_ID';
  if(action==='connect'){
    if(!user.admin)throw new Error(staffDirectoryErrors[2]);
    const id=connectorSpreadsheetId_(input);
    staffDirectorySheet_(id);
    settings.setProperty(key,id);
    return {connected:true};
  }
  if(action==='remove'){
    if(!canRemove)throw new Error(staffDirectoryErrors[11]);
    if(typeof input?.id!=='string'||!input.id||typeof input.revision!=='string')throw new Error('Invalid request.');
    return locked_(()=>{
      const active=staffDirectorySheet_(settings.getProperty(key));
      const rows=staffDirectoryRows_(active);
      const index=rows.findIndex(row=>row[0]===input.id);
      if(index<0||digest_(JSON.stringify(rows[index]))!==input.revision)throw new Error(staffDirectoryErrors[3]);
      try{active.deleteRow(index+2);SpreadsheetApp.flush();}
      catch{throw new Error(staffDirectoryErrors[12]);}
      return {id:input.id};
    });
  }
  const sheet=staffDirectorySheet_(settings.getProperty(key));
  if(action==='save'){
    if(!edit)throw new Error(staffDirectoryErrors[2]);
    if(!input||typeof input!=='object')throw new Error('Invalid request.');
    return locked_(()=>{
      const active=staffDirectorySheet_(settings.getProperty(key));
      const rows=staffDirectoryRows_(active);
      const index=input.id?rows.findIndex(row=>row[0]===input.id):-1;
      if(input.id&&(index<0||digest_(JSON.stringify(rows[index]))!==input.revision))throw new Error(staffDirectoryErrors[3]);
      const previous=index<0?null:rows[index];
      const changes=previous&&input.changes&&typeof input.changes==='object'&&!Array.isArray(input.changes)?input.changes:input;
      const {fields,changed}=validateStaffDirectory_(changes,previous);
      const contacts=value=>value.toLowerCase().split(';').map(item=>item.trim()).filter(Boolean);
      const phones=fields[5]!==rows[index]?.[6]?contacts(fields[5]).map(value=>value.replace(/[^\d]/g,'').replace(/^880/,'0')):[];
      const emails=fields[6]!==rows[index]?.[7]?contacts(fields[6]):[];
      if(rows.some((row,i)=>i!==index&&(contacts(row[6]).some(value=>phones.includes(value.replace(/[^\d]/g,'').replace(/^880/,'0')))||
          contacts(row[7]).some(value=>emails.includes(value)))))throw new Error(staffDirectoryErrors[6]);
      const id=input.id||'PHD-S-'+Utilities.getUuid();
      const line=index<0?active.getLastRow()+1:index+2;
      try{
        ensureStaffEmploymentColumns_(active);
        if(line>active.getMaxRows())active.insertRowsAfter(active.getMaxRows(),1);
        if(previous)writeStaffDirectoryChanges_(active,line,fields,changed);
        else writeRow_(active,line,[id,...fields]);
        const saved=active.getRange(line,1,1,staffDirectoryHeaders.length).getDisplayValues()[0];
        if(saved[0]!==id||fields.some((value,i)=>changed[i]&&saved[i+1]!==value))throw new Error('Readback mismatch');
        return {id,record:staffDirectoryVisible_(saved,true)};
      }catch(error){
        console.error('Staff directory save failed: '+(error.name||'Error'));
        throw new Error(staffDirectoryErrors[9]);
      }
    });
  }
  const rows=staffDirectoryRows_(sheet).filter(row=>row[0]&&row[1]).map(row=>staffDirectoryVisible_(row,edit));
  if(action==='list')return {rows,canEdit:edit,canConnect:user.admin,employmentFields:true,canRemove};
  if(action==='exportSheet'){
    const email=String(settings.getProperty('STAFF_EXPORT_EMAIL.'+user.userId)||'').trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error(staffDirectoryErrors[7]);
    const pivot=!Array.isArray(input);
    const ids=pivot?input?.ids:input;
    if(!Array.isArray(ids)||ids.length>rows.length)throw new Error('Invalid request.');
    const filter=new Set(ids);
    const visible=rows.filter(row=>filter.has(row.id)).sort(compareStaffRecords);
    if(!visible.length)throw new Error('Invalid request.');
    if(pivot)return createStaffExportSheet_(email,staffDirectoryPivot_(visible,input,edit),'PHD Staff Database - Pivot');
    const headings=['Staff ID','Name','Designation','Posting Location','Award Name','Staff Status',...(edit?['Joining Date','Mobile No','Email','Resignation Date']:[])];
    const values=visible.map(row=>[row.id,row.name,row.designation,row.location,row.award,row.status,...(edit?[row.joining,row.mobile,row.email,row.resignation]:[])]);
    return createStaffExportSheet_(email,[headings,...values]);
  }
  throw new Error('Invalid request.');
}

function staffDirectoryPivot_(rows,input,edit) {
  const fields={id:'Staff ID',name:'Name',designation:'Designation',location:'Posting location',award:'Award / programme',status:'Staff Status',
    ...(edit?{joining:'Joining date',mobile:'Mobile',email:'Email',resignation:'Resignation date'}:{})};
  const settings=input.settings??{rows:[input.row],columns:input.column?[input.column]:[],measure:'id',
    aggregate:'records',display:'count',sort:'az',limit:0};
  const allowed=key=>typeof key==='string'&&Object.prototype.hasOwnProperty.call(fields,key);
  const validAxis=axis=>Array.isArray(axis)&&axis.length<=Object.keys(fields).length&&new Set(axis).size===axis.length&&axis.every(allowed);
  if(!validAxis(settings.rows)||!validAxis(settings.columns)||!allowed(settings.measure)||
     !['records','filled','distinct','blank'].includes(settings.aggregate)||!['count','row','column','grand'].includes(settings.display)||
     !['az','za','high','low'].includes(settings.sort)||![0,5,10,20].includes(settings.limit)||
     (settings.valueFilter!=null&&(!['gte','lte','eq'].includes(settings.valueFilter.operator)||
       !Number.isInteger(settings.valueFilter.value)||settings.valueFilter.value<0)))throw new Error('Invalid request.');
  const normalize=value=>value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const aliases=['coxsbazar','coxbazar','coxsbazartown','coxsbazarcity','ককসবজর'];
  const value=(row,key)=>{
    const text=String(row[key]??'').trim();
    return key==='location'&&aliases.includes(normalize(text))?"Cox's Bazar":text;
  };
  const model=buildStaffPivot(rows,settings,fields,value);
  return [model.headers,...model.rows];
}

function createStaffExportSheet_(email,rows,name='PHD Staff Database - Filtered') {
  const base='https://www.googleapis.com/drive/v3/files';
  const headers={Authorization:'Bearer '+ScriptApp.getOAuthToken()};
  const request=(url,body)=>UrlFetchApp.fetch(url,{method:'post',headers,contentType:'application/json',
    muteHttpExceptions:true,payload:JSON.stringify(body)});
  const created=request(base+'?fields=id',{name,mimeType:'application/vnd.google-apps.spreadsheet'});
  if(created.getResponseCode()>=300)throw new Error(staffDirectoryErrors[8]);
  const {id}=JSON.parse(created.getContentText());
  try{
    const sheet=SpreadsheetApp.openById(id).getSheets()[0];
    if(rows.length>sheet.getMaxRows())sheet.insertRowsAfter(sheet.getMaxRows(),rows.length-sheet.getMaxRows());
    if(rows[0].length>sheet.getMaxColumns())sheet.insertColumnsAfter(sheet.getMaxColumns(),rows[0].length-sheet.getMaxColumns());
    sheet.getRange(1,1,rows.length,rows[0].length).setNumberFormat('@').setValues(rows.map(row=>row.map(value=>
      typeof value==='string'&&/^[=+\-@]/.test(value)?"'"+value:value)));
    sheet.setFrozenRows(1);
    SpreadsheetApp.flush();
    const shared=request(base+'/'+encodeURIComponent(id)+'/permissions?sendNotificationEmail=false',{type:'user',role:'writer',emailAddress:email});
    if(shared.getResponseCode()>=300)throw new Error(staffDirectoryErrors[8]);
    return {url:'https://docs.google.com/spreadsheets/d/'+id+'/edit'};
  }catch{
    try{UrlFetchApp.fetch(base+'/'+encodeURIComponent(id),{method:'delete',headers,muteHttpExceptions:true});}catch{}
    throw new Error(staffDirectoryErrors[8]);
  }
}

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
      case 'status': data = { version: 3, patientIdLength: 10, patientPrefixSearch: true, patientWorkflow: true, adminWorkflow: true, scopedRecordEdits: true, recordEditHistory: true, campHierarchy: true, separatedClinicalLocations: true, refugeeUpazila: true, communityIdentifiers: true, hostHoldingNumber: true }; break;
      case 'accountCreatorRoles': data = accountCreatorRoles(args[0], args[1]); break;
      case 'myProfile': data = myProfile(args[0], args[1]); break;
      case 'roleCreator': data = roleCreator(args[0], args[1]); break;
      case 'createDataverseAccount': data = createDataverseAccount(args[0], args[1]); break;
      case 'login': data = login(args[0], args[1]); break;
      case 'iycfAccessTicket': data = iycfAccessTicket(args[0]); break;
      case 'exchangeIycfTicket':
        try {
          data = exchangeIycfTicket(args[0]);
        } catch (error) {
          if (iycfTicketErrors.includes(error.message)) throw error;
          console.error('IYCF-E ticket exchange failed unexpectedly.');
          throw new Error('IYCF-E could not start a session. Ask the administrator to check Apps Script Executions.');
        }
        break;
      case 'clinicalConnector': data = clinicalConnector(args[0], args[1], args[2]); break;
      case 'staffSheetConnector': data = staffSheetConnector(args[0], args[1]); break;
      case 'staffDirectory': data=staffDirectory(args[0],args[1],args[2]); break;
      case 'formsAdmin': data = formsAdmin(args[0], args[1], args[2]); break;
      case 'customForm': {
        const row=invitedCustomForm_(args[0]);
        data={definition:JSON.parse(row[1]),expiresAt:row[5]};
        break;
      }
      case 'suggestCustomStaff': data=suggestCustomStaff_(args[0],args[1],args[2]); break;
      case 'submitCustomForm': data=submitCustomForm_(args[0],args[1],args[2]); break;
      case 'trainingGateway': data = trainingGateway(args[0], args[1], args[2]); break;
      case 'photoAdminTicket': data = photoAdminTicket(args[0]); break;
      case 'logout': logout(args[0]); data = null; break;
      case 'saveRecord': data = saveRecord(args[0], args[1], args[2], args[3]); break;
      case 'listRecords': data = listRecords(args[0], args[1], args[2]); break;
      case 'findPatientRecords': data = findPatientRecords(args[0], args[1], args[2]); break;
      case 'lookupPatient': data = lookupPatient(args[0], args[1], args[2], args[3]); break;
      case 'requestRecordEdit': data = requestRecordEdit(args[0], args[1], args[2], args[3], args[4]); break;
      case 'listEditRequests': data = listEditRequests(args[0], args[1], args[2]); break;
      case 'reviewRecordEdit': data = reviewRecordEdit(args[0], args[1], args[2], args[3]); break;
      case 'openApprovedEdit': data = openApprovedEdit(args[0], args[1]); break;
      case 'openAdminEdit': data = openAdminEdit(args[0], args[1], args[2]); break;
      case 'editRecordHistory': data = editRecordHistory(args[0], args[1], args[2]); break;
      case 'saveApprovedEdit': data = saveApprovedEdit(args[0], args[1], args[2], args[3]); break;
      default: throw new Error('Invalid request.');
    }
    result = { ok: true, data };
  } catch (error) {
    const readable = [...staffDirectoryErrors, ...formsErrors, ...accountCreatorErrors, ...sheetConnectorErrors, emergencyWorkbookError, 'Invalid request.', 'Invalid register.', 'Sign in again.', 'IYCF-E access is not configured.',
      'IYCF-E could not verify the Dataverse ticket. Ask the administrator to check the bridge configuration.',
      'The IYCF-E access ticket expired. Open the register again.',
      'IYCF-E could not start a session. Ask the administrator to check Apps Script Executions.',
      'The IYCF Google Sheet is unavailable. Ask the Dataverse deployer to check its access.'];
    result = { ok: false, error: readable.includes(error.message) ? error.message : 'Dataverse could not complete the request.' };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function trainingGateway(token, action, args) {
  const admin = operator_(token, '', action==='trainingSheetConnector'?'admin-edit':'training-tool');
  if (!['workspace', 'createInvitation', 'createTraining', 'review', 'trainingSheetConnector'].includes(action) || !Array.isArray(args)) {
    return { ok: false, error: 'Invalid training request.' };
  }
  const secret = PropertiesService.getScriptProperties().getProperty('TRAINING_GATEWAY_SECRET');
  const endpoint = PropertiesService.getScriptProperties().getProperty('TRAINING_GATEWAY_URL') || trainingGatewayUrl;
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint || '') || !/^[a-f0-9]{64}$/.test(secret || '')) {
    return { ok: false, error: 'Training integration is not configured in Dataverse.' };
  }
  let status;
  try {
    let response = UrlFetchApp.fetch(endpoint, {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true, followRedirects: false,
      payload: JSON.stringify({ action: 'dataverseGateway', args: [action, args], gateway: { secret, userId: admin.userId } })
    });
    status = response.getResponseCode();
    if ([301,302,303,307,308].includes(status)) {
      const headers = response.getAllHeaders();
      const header = Object.entries(headers).find(([key]) => key.toLowerCase() === 'location')?.[1];
      const location = Array.isArray(header) ? header[0] : header;
      if (typeof location !== 'string' ||
          !/^https:\/\/script\.googleusercontent\.com\/macros\/echo\?[^#\s]+$/.test(location)) {
        console.warn('Training Tracker unexpected redirect: '+action+' (HTTP '+status+')');
        return {ok:false,error:'Training Tracker redirected away from its response endpoint. Check the deployed web app URL and access settings.'};
      }
      // Apps Script ContentService serves the result of the POST at a separate, one-time GET URL.
      response = UrlFetchApp.fetch(location, { method:'get', muteHttpExceptions:true, followRedirects:false });
      status = response.getResponseCode();
    }
    const body = response.getContentText();
    if (status >= 200 && status < 300 && /^\s*\{/.test(body)) {
      const result = JSON.parse(body);
      if (typeof result?.ok === 'boolean') return result;
    }
    console.warn('Training Tracker response could not be read: '+action+' (HTTP '+status+')');
    if (status === 401 || status === 403) {
      return {ok:false,error:'Training Tracker denied access. Check the web app deployment access settings.'};
    }
    if (status === 404 || status === 410) {
      return {ok:false,error:'Training Tracker web app was not found. Check its deployed URL.'};
    }
  } catch {
    console.warn('Training Tracker request or response failed: '+action);
  }
  return {ok:false, retryable:true,error:'Dataverse could not confirm the Training Tracker response. Try again.'};
}

function photoAdminTicket(token) {
  const admin = operator_(token, '', 'photo-tool');
  const rawSession = CacheService.getScriptCache().get('session:' + digest_(token));
  if (!rawSession) throw new Error('Sign in again.');
  const secret = PropertiesService.getScriptProperties().getProperty('PHOTO_ADMIN_BRIDGE_SECRET');
  if (!/^[a-f0-9]{64}$/.test(secret || '')) throw new Error('Photo administration is not configured.');
  const payload = Utilities.base64EncodeWebSafe(JSON.stringify({
    audience: 'phd-photo-archive', user: admin.userId, nonce: Utilities.getUuid(),
    expires: Date.now() + 45000, parentExpires: JSON.parse(rawSession).expires
  })).replace(/=+$/, '');
  const signature = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, secret)).replace(/=+$/, '');
  return payload + '.' + signature;
}

function iycfAccessTicket(token) {
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty('IYCF_BRIDGE_SECRET');
  if (settings.getProperty('IYCF_BRIDGE_ROLE') !== 'issuer' || !/^[a-f0-9]{64}$/.test(secret || '')) {
    throw new Error('IYCF-E access is not configured.');
  }
  const operator = operator_(token, null, 'iycf-ticket');
  const permissions = Object.fromEntries(schema.registers.filter(register => register.department === 'iycf' &&
      (operator.permissions[register.tab]?.write || ['own', 'all'].includes(operator.permissions[register.tab]?.read)))
    .map(register => [register.tab, operator.permissions[register.tab]]));
  if (!Object.keys(permissions).length) throw new Error('Access denied for this register.');
  const ticket = { audience:'phd-dataverse-iycf', user:operator.userId, nonce:Utilities.getUuid(),
    expires:Math.min(operator.expires, Date.now() + 45000), parentExpires:operator.expires,
    permissions, admin:operator.admin, reviewer:operator.reviewer && !operator.managedRole };
  const payload = Utilities.base64EncodeWebSafe(JSON.stringify(ticket)).replace(/=+$/, '');
  const signature = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, secret)).replace(/=+$/, '');
  return payload + '.' + signature;
}

const iycfTicketErrors = [
  'IYCF-E access is not configured.',
  'IYCF-E could not verify the Dataverse ticket. Ask the administrator to check the bridge configuration.',
  'The IYCF-E access ticket expired. Open the register again.',
  'Invalid IYCF access.',
  'Invalid IYCF permissions.',
  'Sign in again.'
];

function exchangeIycfTicket(ticket) {
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty('IYCF_BRIDGE_SECRET');
  if (settings.getProperty('IYCF_BRIDGE_ROLE') !== 'receiver' || !/^[a-f0-9]{64}$/.test(secret || '')) {
    throw new Error('IYCF-E access is not configured.');
  }
  if (typeof ticket !== 'string' || !/^[\w-]{40,3500}\.[\w-]{43}$/.test(ticket)) throw new Error('Invalid IYCF access.');
  const [payload, signature] = ticket.split('.');
  const expected = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, secret)).replace(/=+$/, '');
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  if (difference) throw new Error('IYCF-E could not verify the Dataverse ticket. Ask the administrator to check the bridge configuration.');
  const padding = '='.repeat((4 - payload.length % 4) % 4);
  const claim = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(payload + padding)).getDataAsString());
  const now = Date.now();
  if (claim.audience !== 'phd-dataverse-iycf' || !/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(claim.user) ||
      !isReceipt_(claim.nonce) || !Number.isFinite(claim.expires) ||
      claim.expires > now + 45000 || !Number.isFinite(claim.parentExpires) ||
      claim.parentExpires < claim.expires) throw new Error('Invalid IYCF access.');
  if (claim.expires <= now) throw new Error('The IYCF-E access ticket expired. Open the register again.');
  const permissions = Object.fromEntries(schema.registers.filter(register => register.department === 'iycf')
    .map(register => [register.tab, claim.permissions?.[register.tab]])
    .filter(([, rule]) => rule && typeof rule.write === 'boolean' && ['none','own','all'].includes(rule.read)));
  if (!Object.keys(permissions).length) throw new Error('Invalid IYCF permissions.');
  const expires = Math.min(claim.parentExpires, now + 300000);
  const seconds = Math.floor((expires - now) / 1000);
  if (seconds < 1) throw new Error('Sign in again.');
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const cache = CacheService.getScriptCache();
    const nonce = 'iycf-ticket:' + claim.nonce;
    if (cache.get(nonce)) throw new Error('Invalid IYCF access.');
    cache.put(nonce, 'used', 60);
    const entropy = Utilities.getUuid() + Utilities.getUuid() + now;
    const token = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(entropy, secret)).replace(/=+$/, '');
    cache.put('session:' + digest_(token), JSON.stringify({ userId:claim.user, expires, permissions,
      admin:claim.admin === true, reviewer:claim.reviewer === true, iycfBridge:digest_(secret) }), seconds);
    return { token, expires };
  } finally {
    lock.releaseLock();
  }
}

const emergencyWorkbookId = '1Pku1dGUDFHpjvXIA_GAdFEsjnPoSO5vZ1YySiIZBiw4';
const emergencyWorkbookError = 'The Emergency Unit Google Sheet is unavailable. Give the Dataverse deployment account Editor access.';

const iycfWorkbookId = '1Clfw_q2xCfT05IhCZxZWgGzU76okS8MuYzx0lUZTZWI';

function clinicalBooks_(operator) {
  let general = null;
  try {
    if (operator.spreadsheetId && !(operator.iycfBridge && operator.spreadsheetId === iycfWorkbookId)) {
      general = SpreadsheetApp.openById(operator.spreadsheetId);
    }
  } catch (error) {
    if (!operator.iycfBridge) throw error;
  }
  let iycf = null;
  try {
    iycf = operator.spreadsheetId === iycfWorkbookId && general ? general : SpreadsheetApp.openById(iycfWorkbookId);
  } catch (error) {
    // The general registers remain available if the IYCF workbook has not been shared.
  }
  let emergency = null;
  if (!operator.iycfBridge) {
    try { emergency = SpreadsheetApp.openById(emergencyWorkbookId); }
    catch { /* Keep the other clinical registers available. */ }
  }
  return { general, iycf, emergency, editScope:operator.editScope, connected:new Map(), connections:new Map() };
}

function clinicalBaseBook_(books, register) {
  if (register.department === 'emergency') return books.emergency;
  return register.department === 'iycf' ? books.iycf : books.general;
}

function registerBook_(books, register) {
  const base=clinicalBaseBook_(books,register);
  if(!base)return null;
  const baseId=base.getId();
  if(!books.connections.has(baseId)){
    const settings=base.getSheetByName(clinicalConnectionsTab_);
    const map=new Map(settings?.getDataRange().getDisplayValues().slice(1).filter(row=>row[0]&&row[1])||[]);
    books.connections.set(baseId,map);
  }
  const id=books.connections.get(baseId).get(register.tab);
  if(!id||id===baseId)return base;
  if(!books.connected.has(id))books.connected.set(id,connectorOpen_(id));
  const destination=books.connected.get(id);
  if(!destination.getSheetByName(register.tab))throw new Error(sheetConnectorErrors[3]);
  return destination;
}

function requiredRegisterBook_(books, register) {
  const book = registerBook_(books, register);
  if (!book && register.department === 'emergency') throw new Error(emergencyWorkbookError);
  if (!book) throw new Error('The IYCF Google Sheet is unavailable. Ask the Dataverse deployer to check its access.');
  return book;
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
  const fields = sheetFields_(register);
  const headers = headers_(register);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const books = clinicalBooks_(operator);
    const workbook = requiredRegisterBook_(books, register);
    const sheet = workbook.getSheetByName(tab) || workbook.insertSheet(tab);
    ensureRegisterHeaders_(sheet, register);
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
    if (suppliedId && !patientIdExists_(books, suppliedId)) {
      return { errors: { patientId: 'Patient ID was not found. Check an earlier receipt or leave blank for a new patient.' } };
    }

    const conflict = patientIdentifierConflict_(books, register, result.values, suppliedId);
    if (conflict) return { errors: conflict };
    const patientId = suppliedId || createPatientId_(books);
    const previous = count ? sheet.getRange(2, 6, count, 1).getValues() : [];
    const highest = previous.reduce((max, [value]) =>
      Number.isSafeInteger(Number(value)) ? Math.max(max, Number(value)) : max, 0);
    const serial = highest + 1;
    if (!Number.isSafeInteger(serial)) throw new Error('Register serial limit reached.');
    Object.assign(result.values, { c1: serial, patientId });
    sheet.appendRow([requestId, new Date(), operator.userId, sheetText_(result.warnings.join(' | ')), String(serial),
      ...fields.map(field => sheetText_(result.values[field.id]))]);
    SpreadsheetApp.flush();
    return { ok: true, id: requestId, serial, patientId };
  } finally {
    lock.releaseLock();
  }
}

function ensureRegisterHeaders_(sheet, register) {
  const fields = sheetFields_(register);
  const headers = headers_(register);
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
}

function sheetFields_(register) {
  const fields = fieldsFor(register);
  const original = fields.filter(field => /^c\d+$/.test(field.id));
  const added = fields.filter(field => !/^c\d+$/.test(field.id) && field.id !== 'muac' && !field.locationExtension && !field.identityExtension && !['campBlock', 'campSubBlock'].includes(field.id));
  return [...original, ...added, { id: 'dobSource', label: 'Date of birth source' }, ...fields.filter(field => field.id === 'muac'), { id: 'lastEditRequest', label: 'Last edit request ID' }, ...fields.filter(field => ['campBlock', 'campSubBlock'].includes(field.id)), ...fields.filter(field => field.locationExtension), ...fields.filter(field => field.identityExtension)];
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

function patientIdExists_(books, patientId) {
  return schema.registers.some(register => {
    const sheet = registerBook_(books, register)?.getSheetByName(register.tab);
    return sheet && patientRows_(sheet, register, patientId).length > 0;
  });
}

function createPatientId_(books) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  for (let attempt = 0; attempt < 10; attempt++) {
    const bytes = Utilities.getUuid().replace(/-/g, '').match(/../g);
    // Discard UUID version and variant bytes, and use only evenly distributed values.
    const suffix = bytes.filter((_, index) => index !== 6 && index !== 8)
      .map(byte => parseInt(byte, 16)).filter(byte => byte < 252)
      .slice(0, 10).map(byte => alphabet[byte % alphabet.length]).join('');
    if (suffix.length !== 10 || !/[A-Z]/.test(suffix) || !/[0-9]/.test(suffix)) continue;
    const patientId = 'PHD-' + suffix;
    if (!patientIdExists_(books, patientId)) return patientId;
  }
  throw new Error('Could not assign a unique Patient ID.');
}

function patientRows_(sheet, register, patientId, prefix = false) {
  const column = headers_(register).indexOf('Patient ID') + 1;
  if (sheet.getLastColumn() < column || sheet.getLastRow() < 2) return [];
  if (sheet.getRange(1, column).getValue() !== 'Patient ID') return [];
  return sheet.getRange(2, column, sheet.getLastRow() - 1, 1)
    .createTextFinder(prefix ? '^' + patientId : patientId)
    .matchCase(true).matchEntireCell(!prefix).useRegularExpression(prefix)
    .findAll().map(cell => cell.getRow());
}

function recordFromRow_(register, row) {
  const payload = Object.fromEntries(sheetFields_(register).map((field, index) => [field.id, row[index + 5] || '']));
  return { tab: register.tab, receipt: row[0], submitted: row[1], operator: row[2], flags: row[3], values: payload };
}

function listRecords(token, tab, cursor) {
  const operator = operator_(token, tab, 'read');
  const register = schema.registers.find(item => item.tab === tab);
  const sheet = requiredRegisterBook_(clinicalBooks_(operator), register).getSheetByName(tab);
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
  if (typeof patientId !== 'string' || patientSearchPrefix(patientId) !== patientId) throw new Error('Invalid Patient ID.');
  if (cursor !== null && (!Number.isSafeInteger(cursor?.index) || cursor.index < 0 ||
      !Number.isSafeInteger(cursor.row) || cursor.row < 2)) throw new Error('Invalid page.');
  const operator = operator_(token, null, 'search');
  const books = clinicalBooks_(operator);
  const records = [];
  for (let index = cursor?.index ?? 0; index < schema.registers.length; index++) {
    const register = schema.registers[index];
    const rule = operator.permissions[register.tab];
    if (!rule || rule.read === 'none') continue;
    const sheet = registerBook_(books, register)?.getSheetByName(register.tab);
    if (!sheet) continue;
    const rows = patientRows_(sheet, register, patientId, true)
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

const editQueueName = '_Dataverse Edit Requests';
const editHistoryHeaders = ['Change history 1', 'Change history 2', 'Change history 3', 'Change history 4'];
const editHeaders = ['Request ID', 'Register', 'Receipt', 'Requested by', 'Reason', 'Requested at', 'Status', 'Reviewed by', 'Reviewed at', 'Applied at', 'Edit kind',
  'Editor name', 'Editor email', 'Editor contact number', 'Requested fields', 'Approved fields',
  'Reviewer name', 'Reviewer email', ...editHistoryHeaders];

function isReceipt_(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

function sheetText_(value) {
  return typeof value === 'string' && value !== '' ? "'" + value : (value ?? '');
}

function findExactRows_(sheet, column, value) {
  if (!column || sheet.getLastColumn() < column || sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, column, sheet.getLastRow() - 1, 1).createTextFinder(value)
    .matchCase(false).matchEntireCell(true).findAll().map(range => range.getRow());
}

function patientFields_(register) {
  const definitions = {
    name: /^(patient name|name of patient|name)$/i,
    sex: /^sex$/i,
    contact: /^contact\s*\(number\)/i
  };
  const fields = fieldsFor(register);
  const mapped = {};
  for (const [key, pattern] of Object.entries(definitions)) {
    const field = fields.find(item => pattern.test(item.label));
    if (field) mapped[key] = field.id;
  }
  return mapped;
}

function patientLocation_(register, values) {
  const config = register.clinicalLocation;
  if (!config) return null;
  const rawIds = [...new Set([config.community, config.address, config.legacySubBlock,
    ...Object.values(config.refugee), ...Object.values(config.host)].filter(Boolean))];
  const raw = Object.fromEntries(rawIds.filter(id => values[id]).map(id => [id, values[id]]));
  if (!Object.keys(raw).length) return null;
  const upazila = values[config.host.upazila] || values[config.refugee.camp] || '';
  const camp = values[config.refugee.camp] || '';
  const mode = values[config.community] || (/^(ukhia|ukhiya|teknaf)$/i.test(upazila) ? 'HC' :
    /^(camp[ -]|kutupalong rc$|nayapara rc$)/i.test(camp) ? 'RC' : '');
  const fields = mode === 'RC' ? config.refugee : mode === 'HC' ? config.host : {};
  const data = Object.fromEntries(Object.entries(fields).map(([key, id]) => [key, values[id] || '']));
  if (mode === 'RC' && !data.subblock && config.legacySubBlock) data.subblock = values[config.legacySubBlock] || '';
  if (mode === 'HC' && !data.upazila && /^(ukhia|ukhiya|teknaf)$/i.test(upazila)) data.upazila = upazila;
  return { mode, data, raw, tab: register.tab, address: config.address && values[config.address] };
}

function copyPatientLocation_(target, previous, data) {
  const config = target.clinicalLocation;
  if (!config || !previous) return;
  if (!['RC', 'HC'].includes(previous.mode)) {
    if (target.tab === previous.tab) Object.assign(data, previous.raw);
    return;
  }
  data[config.community] = previous.mode;
  const fields = previous.mode === 'RC' ? config.refugee : config.host;
  for (const [key, id] of Object.entries(fields)) if (previous.data[key]) data[id] = previous.data[key];
  if (config.address && previous.address) data[config.address] = previous.address;
}

function patientIdentifierColumns_(register, method) {
  const id = register.clinicalIdentity;
  if (method === 'patientId') return ['patientId'];
  if (method === 'fcn') return [id.fcn];
  if (method === 'refugeeProgress') return [id.progress];
  if (method === 'nid' || method === 'birthRegistration') return [id[method], id.progress];
  if (method === 'progress') return [id.progress, id.nid, id.birthRegistration];
  const fallback = patientFields_(register)[method];
  return fallback ? [fallback] : [];
}

function patientIdentifierMatches_(register, values, method, query, location) {
  const identity = register.clinicalIdentity;
  const same = value => String(value ?? '').toLowerCase() === query.toLowerCase();
  const mode = location?.mode;
  if (method === 'refugeeProgress' || method === 'fcn') {
    return mode !== 'HC' && same(values[method === 'fcn' ? identity.fcn : identity.progress]);
  }
  if (method === 'nid' || method === 'birthRegistration') {
    const expected = method === 'nid' ? 'NID' : 'Birth registration';
    return mode !== 'RC' && (values[identity.hostType] === expected && same(values[identity[method]]) ||
      !values[identity.hostType] && same(values[identity.progress]));
  }
  return patientIdentifierColumns_(register, method).some(field => same(values[field]));
}

function patientIdentity_(register, values, mode) {
  const id = register.clinicalIdentity;
  const type = values[id.hostType];
  if (mode === 'RC' && (values[id.progress] || values[id.fcn])) {
    return { mode, progress:values[id.progress], fcn:values[id.fcn] };
  }
  if (mode === 'HC') {
    const holding = values[id.holding];
    const key = type === 'NID' ? 'nid' : type === 'Birth registration' ? 'birthRegistration' : '';
    if (key && values[id[key]]) return { mode, hostType:type, [key]:values[id[key]], holding };
    if (holding) return { mode, holding };
  }
  return null;
}

function copyPatientIdentity_(target, identity, community, data) {
  if (!identity || identity.mode !== community) return;
  const ids = target.clinicalIdentity;
  for (const key of ['progress', 'fcn', 'holding', 'hostType', 'nid', 'birthRegistration']) {
    if (identity[key]) data[ids[key]] = identity[key];
  }
}

function patientMatches_(books, method, value) {
  const patients = new Map();
  let unlinked = false;
  for (const register of schema.registers) {
    const sheet = registerBook_(books, register)?.getSheetByName(register.tab);
    if (!sheet) continue;
    const fields = sheetFields_(register);
    const map = patientFields_(register);
    const rows = new Set();
    for (const id of patientIdentifierColumns_(register, method)) {
      const column = fields.findIndex(field => field.id === id);
      if (column >= 0) for (const row of findExactRows_(sheet, column + 6, value)) rows.add(row);
    }
    if (!rows.size) continue;
    const headers = headers_(register);
    const width = Math.min(headers.length, sheet.getLastColumn());
    verifyHeaders_(sheet, headers, register);
    for (const number of rows) {
      const row = sheet.getRange(number, 1, 1, width).getValues()[0];
      const record = recordFromRow_(register, row);
      if (!record.receipt) continue;
      const location = patientLocation_(register, record.values);
      if (!patientIdentifierMatches_(register, record.values, method, value, location)) continue;
      if (!patientIdValid(record.values.patientId)) {
        unlinked = true;
        continue;
      }
      const time = row[1] instanceof Date ? row[1].getTime() : Date.parse(String(row[1]));
      const previous = patients.get(record.values.patientId);
      const identity = patientIdentity_(register, record.values, location?.mode);
      const identityByMode = previous?.identityByMode || {};
      if (identity && (!identityByMode[identity.mode] || time >= identityByMode[identity.mode].time)) {
        identityByMode[identity.mode] = { identity, time };
      }
      const details = Object.fromEntries(Object.entries(map).map(([key, id]) => [key, String(record.values[id] || '')]));
      if (record.values.dobSource === 'Reported' && validDate(record.values.dob)) details.dob = record.values.dob;
      if (previous && previous.time > time) {
        for (const [key, value] of Object.entries(details)) if (!previous.details[key]) previous.details[key] = value;
        if (location && (!previous.location || time > previous.locationTime)) {
          previous.location = location;
          previous.locationTime = time;
        }
      } else {
        if (previous) {
          for (const [key, value] of Object.entries(previous.details)) if (!details[key]) details[key] = value;
        }
        patients.set(record.values.patientId, { id: record.values.patientId, time, details,
          location: location || previous?.location, locationTime: location ? time : previous?.locationTime, identityByMode });
      }
    }
  }
  return { patients, unlinked };
}

function lookupPatient(token, tab, method, value) {
  const operator = operator_(token, tab, 'write');
  if (!['patientId', 'progress', 'refugeeProgress', 'fcn', 'nid', 'birthRegistration'].includes(method) || typeof value !== 'string') throw new Error('Invalid lookup.');
  value = value.trim();
  if (method === 'patientId') value = value.toUpperCase();
  if (method === 'patientId' ? !patientIdValid(value) : !/^[\p{L}\p{N}][\p{L}\p{N} ./-]{0,79}$/u.test(value)) {
    return { error: 'Enter a complete identifier.' };
  }
  const books = clinicalBooks_(operator);
  const { patients, unlinked } = patientMatches_(books, method, value);
  if (patients.size > 12) return { error: 'Several patients share this identifier. Search by Patient ID or Progress ID instead.' };
  const target = schema.registers.find(register => register.tab === tab);
  const mapped = patientFields_(target);
  const matches = Array.from(patients.values(), ({ id, details, location, identityByMode }) => {
    const data = { patientId: id };
    for (const [key, targetId] of Object.entries(mapped)) {
      if (details[key]) data[targetId] = details[key];
    }
    copyPatientLocation_(target, location, data);
    copyPatientIdentity_(target, identityByMode[location?.mode]?.identity, location?.mode, data);
    if (details.dob) data.dob = details.dob;
    return { id, name: details.name || '', dob: details.dob || '', data };
  });
  return { matches, unlinked };
}

function canReviewEdits_(userId) {
  const value = PropertiesService.getScriptProperties().getProperty('EDIT_ADMIN_USERS') || '';
  return value.split(',').some(entry => entry.trim().toLowerCase() === userId);
}

function editQueue_(workbook, create = false) {
  const sheet = workbook.getSheetByName(editQueueName) || (create ? workbook.insertSheet(editQueueName) : null);
  if (sheet && create && sheet.getMaxColumns() < editHeaders.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), editHeaders.length - sheet.getMaxColumns());
  }
  if (sheet && create && !sheet.getLastRow()) {
    sheet.getRange(1, 1, 1, editHeaders.length).setValues([editHeaders]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else if (sheet && create && sheet.getLastColumn() < editHeaders.length) {
    const columns = sheet.getLastColumn();
    sheet.getRange(1, columns + 1, 1, editHeaders.length - columns).setValues([editHeaders.slice(columns)]);
  }
  return sheet;
}

function editRow_(sheet, number) {
  const width = Math.min(sheet.getLastColumn(), editHeaders.length - editHistoryHeaders.length);
  const [id, tab, receipt, user, reason, requestedAt, status, reviewedBy, reviewedAt, appliedAt, kind,
    editorName, editorEmail, editorPhone, requestedFields, approvedFields, reviewerName, reviewerEmail] =
    sheet.getRange(number, 1, 1, width).getDisplayValues()[0];
  return { id, tab, receipt, user, reason, requestedAt, status, reviewedBy, reviewedAt, appliedAt, kind, number,
    editorName, editorEmail, editorPhone, requestedFields: editFieldList_(requestedFields),
    approvedFields: editFieldList_(approvedFields), reviewerName, reviewerEmail };
}

function editFieldList_(value) {
  return typeof value === 'string' ? value.split(',').filter(Boolean) : [];
}

function editPerson_(input) {
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  const email = typeof input?.email === 'string' ? input.email.trim() : '';
  return name && name.length <= 120 && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? { name, email } : null;
}

function validEditFields_(register, selection) {
  const allowed = new Set(editableRecordFields(register).map(field => field.id));
  return Array.isArray(selection) && selection.length > 0 && new Set(selection).size === selection.length &&
    selection.every(id => allowed.has(id));
}

function submittedRow_(workbook, tab, receipt, userId) {
  if (!isReceipt_(receipt)) throw new Error('Invalid receipt.');
  const register = schema.registers.find(item => item.tab === tab);
  const sheet = workbook.getSheetByName(tab);
  if (!register || !sheet) throw new Error('Record not found.');
  const headers = headers_(register);
  verifyHeaders_(sheet, headers, register);
  const number = findExactRows_(sheet, 1, receipt)[0];
  if (!number) throw new Error('Record not found.');
  const row = sheet.getRange(number, 1, 1, Math.min(headers.length, sheet.getLastColumn())).getDisplayValues()[0];
  if (userId !== null && row[2] !== userId) throw new Error('Access denied for this record.');
  return { sheet, register, row, number, headers };
}

function requestRecordEdit(token, tab, receipt, reason, details) {
  const operator = operator_(token, tab, 'write');
  if (typeof reason !== 'string' || !reason.trim() || reason.length > 500) return { error: 'Enter a reason of up to 500 characters.' };
  const person = editPerson_(details);
  const phone = typeof details?.phone === 'string' ? details.phone.trim() : '';
  if (!person || !/^\+?[0-9][0-9 ()-]{5,29}$/.test(phone)) {
    return { error: 'Enter your name, email and contact number.' };
  }
  const register = schema.registers.find(item => item.tab === tab);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const books = clinicalBooks_(operator);
    const workbook = clinicalBaseBook_(books,register);
    const record = submittedRow_(requiredRegisterBook_(books,register), tab, receipt, operator.userId);
    if (!validEditFields_(record.register, details.fields)) return { error: 'Select the specific fields you want to edit.' };
    const queue = editQueue_(workbook, true);
    const current = findExactRows_(queue, 3, receipt).map(number => editRow_(queue, number))
      .find(item => item.tab === tab && item.user === operator.userId && ['Pending', 'Approved'].includes(item.status) && item.requestedFields.length);
    if (current) return { status: current.status };
    queue.appendRow([Utilities.getUuid(), sheetText_(tab), record.row[0], operator.userId, sheetText_(reason.trim()), new Date(), 'Pending', '', '', '', '',
      sheetText_(person.name), sheetText_(person.email), sheetText_(phone), details.fields.join(',')]);
    SpreadsheetApp.flush();
    return { status: 'Pending' };
  } finally {
    lock.releaseLock();
  }
}

function editWorkbooks_(books) {
  const workbooks = books.editScope === 'iycf' ? [books.iycf] :
    books.editScope === 'general' ? [books.general, books.emergency] : [books.general, books.iycf, books.emergency];
  return [...new Set(workbooks.filter(Boolean))];
}

function findEditRequest_(books, id) {
  for (const workbook of editWorkbooks_(books)) {
    const queue = editQueue_(workbook);
    const number = queue && findExactRows_(queue, 1, id)[0];
    if (number) return { workbook, queue, number };
  }
  throw new Error('Request not found.');
}

function listEditRequests(token, review, before) {
  const operator = operator_(token, null, review === true ? 'edit-review' : 'edit-own');
  const workbooks = editWorkbooks_(clinicalBooks_(operator));
  const cursor = typeof before === 'number' ? {book:0, row:before} : before;
  if (cursor !== null && (!Number.isSafeInteger(cursor?.book) || cursor.book < 0 ||
      (cursor.row !== null && (!Number.isSafeInteger(cursor.row) || cursor.row < 2)))) {
    throw new Error('Invalid page.');
  }
  const requests = [];
  for (let book = cursor?.book ?? 0; book < workbooks.length; book++) {
    const queue = editQueue_(workbooks[book]);
    if (!queue || queue.getLastRow() < 2) continue;
    const end = Math.min((book === cursor?.book && cursor.row) || queue.getLastRow(), queue.getLastRow());
    const start = Math.max(2, end - 49);
    for (let row = end; row >= start; row--) {
      const item = editRow_(queue, row);
      if ((review === true && (!operator.managedRole || operator.permissions[item.tab]?.read==='all')) || (review !== true && item.user === operator.userId && operator.permissions[item.tab]?.write)) requests.push(item);
    }
    if (start > 2) return { requests, next: {book, row:start - 1} };
  }
  return { requests, next: null };
}

function reviewRecordEdit(token, id, decision, details) {
  const operator = operator_(token, null, 'edit-review');
  if (!isReceipt_(id) || !['Approved', 'Rejected'].includes(decision)) throw new Error('Invalid decision.');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const books = clinicalBooks_(operator);
    const { workbook: workspace, queue, number } = findEditRequest_(books, id);
    const request = editRow_(queue, number);
    if (operator.managedRole && operator.permissions[request.tab]?.read!=='all') throw new Error('Access denied for this register.');
    if (request.user === operator.userId) throw new Error('A different administrator must review this request.');
    if (request.status === decision) return { status: decision };
    if (request.status !== 'Pending') throw new Error('Request already reviewed.');
    const person = editPerson_(details);
    if (!person) return { error: 'Enter the reviewer name and email.' };
    let approved = [];
    if (decision === 'Approved') {
      const target = schema.registers.find(item=>item.tab===request.tab);
      const { register } = submittedRow_(requiredRegisterBook_(books,target), request.tab, request.receipt, request.user);
      approved = details.fields;
      if (!validEditFields_(register, approved) || !approved.every(field => request.requestedFields.includes(field))) {
        return { error: 'Approve at least one requested field. Older requests without fields need to be resubmitted.' };
      }
    }
    editQueue_(workspace, true);
    const audit = queue.getRange(number, 7, 1, editHeaders.length - editHistoryHeaders.length - 6);
    const values = audit.getValues()[0];
    values.splice(0, 3, decision, operator.userId, new Date());
    values.splice(9, 3, approved.join(','), sheetText_(person.name), sheetText_(person.email));
    // Preserve existing editor details as literal text when writing the decision.
    for (const index of [5, 6, 7, 8]) values[index] = sheetText_(values[index]);
    audit.setValues([values]);
    SpreadsheetApp.flush();
    return { status: decision };
  } finally {
    lock.releaseLock();
  }
}

function approvedEdit_(token, id) {
  const operator = operator_(token, null, 'edit-own');
  if (!isReceipt_(id)) throw new Error('Invalid edit request.');
  const books = clinicalBooks_(operator);
  const { workbook, queue, number } = findEditRequest_(books, id);
  const request = editRow_(queue, number);
  if (request.user !== operator.userId || !operator.permissions[request.tab]?.write ||
      !['Approved', 'Applied'].includes(request.status)) throw new Error('Edit approval required.');
  const direct = request.kind === 'Admin';
  if (!direct && !request.approvedFields.length) throw new Error('Submit a new request with specific fields.');
  if (direct && !operator.admin) throw new Error('Administrator access required.');
  const target = schema.registers.find(item=>item.tab===request.tab);
  const record = submittedRow_(requiredRegisterBook_(books,target), request.tab, request.receipt, direct ? null : operator.userId);
  return { queue, request, record, workbook, books };
}

function openApprovedEdit(token, id) {
  const { request, record } = approvedEdit_(token, id);
  if (request.status !== 'Approved') throw new Error('Edit approval already used.');
  return editPayload_(request, record);
}

function editPayload_(request, record) {
  const values = recordFromRow_(record.register, record.row).values;
  return { id: request.id, tab: request.tab, receipt: request.receipt,
    revision: values.lastEditRequest, direct: request.kind === 'Admin', approvedFields: request.approvedFields, values };
}

function openAdminEdit(token, tab, receipt) {
  const operator = operator_(token, tab, 'admin-edit');
  const register = schema.registers.find(item => item.tab === tab);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const books = clinicalBooks_(operator);
    const workbook = clinicalBaseBook_(books,register);
    const record = submittedRow_(requiredRegisterBook_(books,register), tab, receipt, null);
    const queue = editQueue_(workbook, true);
    const current = findExactRows_(queue, 3, receipt).map(number => editRow_(queue, number))
      .find(item => item.kind === 'Admin' && item.tab === tab && item.user === operator.userId && item.status === 'Approved');
    if (current) return editPayload_(current, record);
    const id = Utilities.getUuid();
    const now = new Date();
    queue.appendRow([id, sheetText_(tab), record.row[0], operator.userId, 'Direct administrator edit',
      now, 'Approved', operator.userId, now, '', 'Admin']);
    SpreadsheetApp.flush();
    return editPayload_({ id, tab, receipt: record.row[0], kind: 'Admin' }, record);
  } finally {
    lock.releaseLock();
  }
}

function scopedEditResult_(register, original, input, approved, today) {
  if (!validEditFields_(register, approved)) return { error: 'The approved field list is invalid.' };
  const scope = new Set(approved);
  const ageId = register.ageField;
  const ageUnit = ageId + 'unit';
  const allowedInputs = new Set(approved);
  if (scope.has(ageId)) allowedInputs.add(ageUnit);
  if (scope.has('dob')) allowedInputs.add('dobMode');
  if (Object.keys(input).some(key => !allowedInputs.has(key))) {
    return { error: 'Only approved fields may be changed.' };
  }
  const age = /^(\d+) (years|months)$/.exec(original[ageId]);
  const existing = { ...original, [ageId]: age?.[1] ?? original[ageId], [ageUnit]: age?.[2] ?? 'years',
    dobMode: original.dobSource === 'Estimated from age' ? 'age' : 'reported' };
  const baseline = checkRecord(register, existing, today);
  const result = checkRecord(register, { ...existing, ...input }, today);
  const errors = Object.fromEntries(Object.entries(result.errors).filter(([field, message]) =>
    scope.has(field) || baseline.errors[field] !== message));
  if (Object.keys(errors).length) return { errors };
  const comparable = value => String(value ?? '');
  const changedDependency = editableRecordFields(register).find(field => !scope.has(field.id) &&
    comparable(baseline.values[field.id]) !== comparable(result.values[field.id]));
  if (changedDependency) return { error: 'This edit also affects ' + (changedDependency.displayLabel || changedDependency.label) +
    '. Ask the administrator to approve that field as well.' };
  const values = { ...original };
  for (const field of scope) {
    if (Object.prototype.hasOwnProperty.call(input, field) ||
        comparable(baseline.values[field]) !== comparable(result.values[field])) values[field] = result.values[field] ?? '';
  }
  if (scope.has('dob') || scope.has(ageId)) {
    values.dobSource = (values.dob && result.values.dobSource) || original.dobSource;
  }
  for (const field of fieldsFor(register)) {
    if (field.derivedFrom?.some(id => scope.has(id))) values[field.id] = result.values[field.id] ?? '';
  }
  if (register.tab === 'NCD' && (scope.has('c43') || scope.has('c44'))) values.c45 = result.values.c45 ?? '';
  return { values, warnings: result.warnings };
}

function editHistoryColumn_() {
  return editHeaders.length - editHistoryHeaders.length + 1;
}

function writeEditHistory_(queue, request, fields, original, values, updated) {
  const changes = fields.filter(field => field.id !== 'lastEditRequest' && updated.has(field.id))
    .flatMap(field => {
      const before = String(original[field.id] ?? '');
      const after = String(values[field.id] ?? '');
      return before === after ? [] : [{ field: field.id, before, after }];
    });
  const json = JSON.stringify({ at: new Date().toISOString(), changes })
    .replace(/[\uD800-\uDFFF]/g, character => '\\u' + character.charCodeAt(0).toString(16));
  const size = 40000;
  if (json.length > size * editHistoryHeaders.length) throw new Error('The edit history is too large to save.');
  const chunks = editHistoryHeaders.map((_, i) => sheetText_(json.slice(i * size, (i + 1) * size)));
  queue.getRange(request.number, editHistoryColumn_(), 1, chunks.length).setValues([chunks]);
  SpreadsheetApp.flush();
}

function markEditApplied_(queue, number) {
  queue.getRange(number, 10).setValue(new Date());
  queue.getRange(number, 7).setValue('Applied');
  SpreadsheetApp.flush();
}

function editRecordHistory(token, tab, receipt) {
  const operator = operator_(token, tab, 'admin-edit');
  const register = schema.registers.find(item => item.tab === tab);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const books = clinicalBooks_(operator);
    const workbook = clinicalBaseBook_(books,register);
    const record = submittedRow_(requiredRegisterBook_(books,register), tab, receipt, null);
    const queue = editQueue_(workbook);
    if (!queue) return { fields: [], legacy: false };
    const latest = recordFromRow_(record.register, record.row).values.lastEditRequest;
    const historyWidth = Math.min(editHistoryHeaders.length,
      Math.max(0, queue.getLastColumn() - editHistoryColumn_() + 1));
    const groups = new Map();
    const labels = new Map(sheetFields_(record.register).map(field => [field.id, field.displayLabel || field.label]));
    let legacy = false;
    for (const number of findExactRows_(queue, 3, receipt)) {
      const request = editRow_(queue, number);
      if (request.tab !== tab || (request.status !== 'Applied' && request.id !== latest)) continue;
      const json = historyWidth ? queue.getRange(number, editHistoryColumn_(), 1, historyWidth).getDisplayValues()[0].join('') : '';
      if (!json) {
        legacy = true;
        continue;
      }
      const entry = JSON.parse(json);
      for (const change of entry.changes) {
        if (!groups.has(change.field)) groups.set(change.field, []);
        groups.get(change.field).push({ before: change.before, after: change.after, at: entry.at,
          editor: request.editorName || request.user });
      }
    }
    return { fields: [...groups].map(([id, changes]) => ({ id, label: labels.get(id) || id,
      count: changes.length, changes: changes.sort((a, b) => b.at.localeCompare(a.at)) })), legacy };
  } finally {
    lock.releaseLock();
  }
}

function saveApprovedEdit(token, id, input, revision) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const { queue, request, record, workbook, books } = approvedEdit_(token, id);
    const { register, sheet, number, row } = record;
    const fields = sheetFields_(register);
    const original = recordFromRow_(register, row).values;
    if (request.status === 'Applied' || original.lastEditRequest === id) {
      if (request.status !== 'Applied') markEditApplied_(queue, request.number);
      return { ok: true, id: request.receipt, serial: row[5], patientId: original.patientId };
    }
    if ((revision ?? '') !== original.lastEditRequest) {
      return { error: 'This record changed while it was open. Reopen the edit to load the latest values.' };
    }
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid record.');
    const today = Utilities.formatDate(new Date(), 'Asia/Dhaka', 'yyyy-MM-dd');
    const direct = request.kind === 'Admin';
    const result = direct ? checkRecord(register, { ...input, patientId: original.patientId }, today) :
      scopedEditResult_(register, original, input, request.approvedFields, today);
    if (result.error) return { error: result.error };
    const errors = result.errors || {};
    if (direct && !original.patientId) delete errors.patientId;
    if (Object.keys(errors).length) return { errors };
    const identityFields = [...Object.values(register.clinicalIdentity), register.clinicalLocation.community];
    const conflict = (direct || request.approvedFields.some(field => identityFields.includes(field))) && patientIdentifierConflict_(books, register, result.values, original.patientId, request.kind === 'Admin' && !original.patientId);
    if (conflict) return { errors: conflict };
    ensureRegisterHeaders_(sheet, register);
    const serial = sheet.getRange(number, 6).getValue();
    const serialKey = sheet.getRange(number, 5).getValue();
    const identity = register.clinicalIdentity;
    const community = register.clinicalLocation.community;
    if (direct && (input[community] || '') === original[community] &&
        !Object.prototype.hasOwnProperty.call(input, identity.holding) && original[identity.holding]) {
      result.values[identity.holding] = original[identity.holding];
    }
    if (direct && (input[community] || '') === original[community] && input[community] !== 'RC') {
      const legacyFields = [identity.progress, identity.fcn];
      if (!Object.prototype.hasOwnProperty.call(input, identity.hostType)) {
        legacyFields.push(identity.hostType, identity.nid, identity.birthRegistration);
      }
      for (const field of legacyFields) {
        if (!Object.prototype.hasOwnProperty.call(input, field) && original[field]) result.values[field] = original[field];
      }
    }
    Object.assign(result.values, { c1: serial, patientId: original.patientId, lastEditRequest: id });
    const currentFields = direct ? null : sheet.getRange(number, 6, 1, fields.length);
    const preserved = currentFields?.getValues()[0];
    const formulas = currentFields?.getFormulas()[0];
    const updated = new Set([...request.approvedFields, 'lastEditRequest']);
    if (updated.has('dob') || updated.has(register.ageField)) updated.add('dobSource');
    for (const field of fields) {
      if (field.derivedFrom?.some(id => updated.has(id))) updated.add(field.id);
    }
    if (register.tab === 'NCD' && (updated.has('c43') || updated.has('c44'))) updated.add('c45');
    const update = [sheetText_(result.warnings.join(' | ')), sheetText_(serialKey),
      ...fields.map((field, index) => direct || updated.has(field.id)
        ? sheetText_(result.values[field.id]) : formulas[index] || sheetText_(preserved[index]))];
    editQueue_(workbook, true);
    if (original.lastEditRequest) {
      const previousNumber = findExactRows_(queue, 1, original.lastEditRequest)[0];
      const previous = previousNumber && editRow_(queue, previousNumber);
      if (previous && previous.status === 'Approved' && previous.tab === request.tab &&
          previous.receipt === request.receipt) markEditApplied_(queue, previousNumber);
    }
    const changedFields = direct ? new Set(fields.map(field => field.id)) : updated;
    writeEditHistory_(queue, request, fields, original, result.values, changedFields);
    sheet.getRange(number, 4, 1, update.length).setValues([update]);
    SpreadsheetApp.flush();
    markEditApplied_(queue, request.number);
    return { ok: true, id: request.receipt, serial: row[5], patientId: original.patientId };
  } finally {
    lock.releaseLock();
  }
}

function patientIdentifierConflict_(books, register, values, patientId, allowUnlinked = false) {
  const identity = register.clinicalIdentity;
  const mode = values[register.clinicalLocation.community];
  const type = values[identity.hostType];
  const method = mode === 'RC' ? 'refugeeProgress' : type === 'NID' ? 'nid' : type === 'Birth registration' ? 'birthRegistration' : 'progress';
  const field = method === 'nid' || method === 'birthRegistration' ? identity[method] : identity.progress;
  const identifier = values[field];
  if (!identifier) return null;
  const { patients, unlinked } = patientMatches_(books, method, identifier);
  if (Array.from(patients.keys()).some(id => id !== patientId)) {
    return { [field]: 'This identifier belongs to an existing Patient ID. Use Patient Lookup to link the visit.' };
  }
  if (unlinked && !patientId && !allowUnlinked) return { [field]: 'A historical record uses this identifier without a Patient ID. Ask the administrator to link it before creating a patient.' };
  return null;
}
