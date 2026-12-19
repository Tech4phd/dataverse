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

const schema = {"registers":[{"tab":"OPD","title":"Outpatient department","description":"Consultations, examinations and treatment","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Type of Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/ Village","type":"text"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Assessment","fields":[{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c13","label":"Person with Disability","type":"select","options":"yesno"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability"},{"id":"c15","label":"BP / MUAC (mm)","type":"text","displayLabel":"BP","sheetLabel":"BP"},{"id":"muac","label":"MUAC (mm)","type":"number","min":0},{"id":"c16","label":"Respiratory Rate","type":"number","min":0},{"id":"c17","label":"Pulse Rate","type":"number","min":0},{"id":"c18","label":"Temp","type":"number","min":0},{"id":"c19","label":"Under-5 Weight(kg)","type":"number","min":0},{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true}]},{"title":"Diagnosis and care","fields":[{"id":"c23","label":"Primary Diagnosis","type":"text"},{"id":"c24","label":"Secondary Diagnosis","type":"text"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"cvdChoice","label":"CVD Risk Percentage (Non Lab Based)","type":"select","options":"cvdChoice"},{"id":"c29","label":"CVD Risk Percentage (Non Lab Based)","type":"number","min":0,"max":100,"displayLabel":"CVD risk (%)","when":"cvdChoice"},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c31","label":"Follow up outcome/Date","type":"textarea","when":"c8","whenValue":"FC"},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"}]}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"},"legacySubBlock":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"NCD","title":"Noncommunicable diseases","description":"Assessments, counselling and follow-up","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Type of Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/Village","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"c12","label":"Camp/ Upazila","type":"text","campLocation":"camp","communityField":"c9"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Assessment","fields":[{"id":"c13","label":"Person with Disability","type":"select","options":"yesno"},{"id":"c14","label":"Type of Disability","type":"select","options":"disability"},{"id":"c15","label":"BP","type":"text"},{"id":"c16","label":"RR","type":"number","min":0},{"id":"c17","label":"PR","type":"number","min":0},{"id":"c18","label":"Temp","type":"number","min":0},{"id":"c19","label":"Patient Complaint","type":"textarea"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c20","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c21","label":"Lab Investigation/ Examination findings","type":"textarea"}]},{"title":"Diagnosis and risk","fields":[{"id":"c22","label":"Primary Diagnosis","type":"text"},{"id":"c23","label":"Disease-01","type":"select","options":"ncd","searchable":true},{"id":"c24","label":"Disease-02","type":"select","options":"ncd","searchable":true},{"id":"c25","label":"Disease-03","type":"select","options":"ncd","searchable":true},{"id":"c26","label":"Disease-04","type":"select","options":"ncd","searchable":true},{"id":"c27","label":"CVD Risk Percentage          (Lab Based)","type":"number","min":0,"max":100},{"id":"cvdChoice","label":"CVD Risk Percentage (Non Lab Based)","type":"select","options":"cvdChoice"},{"id":"c28","label":"CVD Risk Percentage          (Non Lab Based)","type":"number","min":0,"max":100,"displayLabel":"CVD risk (%)","when":"cvdChoice"}]},{"title":"Follow-up and treatment","fields":[{"id":"c29","label":"Lifestyle counselling provided","type":"select","options":"binary"},{"id":"c30","label":"Follow-up RBS (mmol/L)","type":"number","min":0},{"id":"c31","label":"Stopped tobacco","type":"select","options":"binary"},{"id":"c32","label":"Medication taken yesterday","type":"select","options":"binary"},{"id":"c33","label":"Change in medication","type":"select","options":"binary"},{"id":"c34","label":"Uninterrupted NCD treatment","type":"select","options":"binary"},{"id":"c35","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c36","label":"Follow-up outcome / date","type":"textarea","when":"c8","whenValue":"FC"},{"id":"c37","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c38","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c39","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c40","label":"Remarks","type":"textarea"}]},{"title":"Lifestyle and measurements","fields":[{"id":"c41","label":"Current use of Tobacco","type":"select","options":"tobacco"},{"id":"c42","label":"Current Use of Added Salt","type":"select","options":"binary"},{"id":"c43","label":"Weight (kg)","type":"number","min":0},{"id":"c44","label":"Height (cm)","type":"number","min":0},{"id":"c45","label":"BMI (kg/m²)","type":"calculated","min":0},{"id":"c46","label":"Assessment RBS (mmol/L)","type":"number","min":0},{"id":"c47","label":"Serum creatinine (mg/dL)","type":"number","min":0}]}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"c10","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"Referred In","title":"Referred in","description":"Incoming referrals and services received","groups":[{"title":"Referral and identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Client ID / referral form number","type":"text"},{"id":"c3","label":"Date","type":"date","required":true,"past":true},{"id":"c4","label":"Time","type":"time"},{"id":"c5","label":"Name Of Patient","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c6","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c7","label":"Sex","type":"select","options":"sex","required":true},{"id":"c8","label":"Contact (Number)","type":"text"},{"id":"c9","label":"Sub-block/ Village","type":"text","campLocation":"subblock"},{"id":"c10","label":"Houshold Number/ Union","type":"text"},{"id":"c11","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"addressCommunity","label":"Community","type":"select","locationExtension":true,"options":"community"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"refugeeProgress","label":"ProGres ID","type":"text","identityExtension":true},{"id":"refugeeFcn","label":"FCN","type":"text","identityExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Receiving details","fields":[{"id":"c12","label":"Diagnosis at Initiating Facility","type":"text"},{"id":"c13","label":"Summary of Service Received at Initiating Facility","type":"textarea"},{"id":"c14","label":"Referred From","type":"text","required":true}]}],"ageField":"c6","clinicalLocation":{"community":"addressCommunity","refugee":{"upazila":"refugeeUpazila","camp":"c11","block":"campBlock","subblock":"c9","household":"c10"},"host":{"upazila":"c11","union":"c10","ward":"hostWard","village":"c9"}},"clinicalIdentity":{"progress":"refugeeProgress","fcn":"refugeeFcn","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"Referred Out","title":"Referred out","description":"Outgoing referrals and follow-up outcomes","groups":[{"title":"Referral and identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Number on Referral Form","type":"text"},{"id":"c3","label":"OPD Register Serial","type":"text"},{"id":"c4","label":"Date","type":"date","required":true,"past":true},{"id":"c5","label":"Time","type":"time"},{"id":"c6","label":"Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c7","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c8","label":"Sex","type":"select","options":"sex","required":true},{"id":"c9","label":"Sub-block/ Village","type":"text","campLocation":"subblock"},{"id":"c10","label":"Houshold Number/ Union","type":"text"},{"id":"c11","label":"Camp/ Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"addressCommunity","label":"Community","type":"select","locationExtension":true,"options":"community"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"refugeeProgress","label":"ProGres ID","type":"text","identityExtension":true},{"id":"refugeeFcn","label":"FCN","type":"text","identityExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Transfer and follow-up","fields":[{"id":"c12","label":"Patient Complaint","type":"textarea"},{"id":"c13","label":"Name of Attendents & Contact Number","type":"text"},{"id":"c14","label":"Reason Of Refer","type":"select","required":true,"options":"referral"},{"id":"c15","label":"Refer Hospital","type":"text","required":true},{"id":"c16","label":"F/U Outcome","type":"textarea"},{"id":"c17","label":"Remarks","type":"textarea"}]}],"ageField":"c7","clinicalLocation":{"community":"addressCommunity","refugee":{"upazila":"refugeeUpazila","camp":"c11","block":"campBlock","subblock":"c9","household":"c10"},"host":{"upazila":"c11","union":"c10","ward":"hostWard","village":"c9"}},"clinicalIdentity":{"progress":"refugeeProgress","fcn":"refugeeFcn","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"PWD","title":"Persons with disabilities","description":"Disability register and consultations","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN","type":"text"},{"id":"c7","label":"Progress ID/ NID","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Community","type":"select","options":"community"},{"id":"c10","label":"Sub-block/ Village","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp","communityField":"c9"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Consultation details","fields":[{"id":"c13","label":"Chief Complains","type":"textarea","displayLabel":"Patient Complaint"},{"id":"c14","label":"Types of Disability","type":"select","options":"disability","required":true},{"id":"c15","label":"Remarks","type":"textarea"},{"id":"c16","label":"Clinician On Day","type":"select","options":"clinician","searchable":true}]}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"c10","household":"c11"},"host":{"upazila":"c12","union":"c11","ward":"hostWard","village":"c10"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"Circumcision","title":"Circumcision","description":"Procedure register and follow-up","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"AGE","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"MOHA / Progress ID / NID","type":"text"},{"id":"c8","label":"Address","type":"textarea"},{"id":"c9","label":"Person with Disability","type":"select","options":"yesno"},{"id":"addressCommunity","label":"Community","type":"select","locationExtension":true,"options":"community"},{"id":"addressCamp","label":"Camp","type":"text","locationExtension":true,"campLocation":"camp"},{"id":"addressBlock","label":"Block","type":"text","locationExtension":true,"campLocation":"block"},{"id":"addressSubBlock","label":"Sub-block","type":"text","locationExtension":true,"campLocation":"subblock"},{"id":"hostUpazila","label":"Upazila","type":"text","locationExtension":true},{"id":"hostUnion","label":"Union","type":"text","locationExtension":true},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"hostVillage","label":"Village","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Assessment and treatment","fields":[{"id":"c10","label":"RR","type":"number","min":0},{"id":"c11","label":"PR","type":"number","min":0},{"id":"c12","label":"Temp","type":"number","min":0},{"id":"c13","label":"Patient Complaint","type":"textarea"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c14","label":"Past/Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c15","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c16","label":"Diagnosis","type":"text"},{"id":"c17","label":"Medication","type":"textarea","medicationPicker":true}]},{"title":"Referral and follow-up","fields":[{"id":"c18","label":"Referral Reason","type":"text"},{"id":"c19","label":"Referred From","type":"text"},{"id":"c20","label":"Referred To","type":"text"},{"id":"c21","label":"Follow up outcome","type":"textarea"},{"id":"c22","label":"Clinical site","type":"text","fixed":"MCH"},{"id":"c23","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c24","label":"Registrar","type":"select","options":"registrar","searchable":true}]}],"ageField":"c4","clinicalLocation":{"community":"addressCommunity","refugee":{"upazila":"refugeeUpazila","camp":"addressCamp","block":"addressBlock","subblock":"addressSubBlock"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"},"address":"c8"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"Hep-C","title":"Hepatitis C","description":"Treatment and follow-up milestones","groups":[{"title":"Identity","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"1st Visit Date","type":"date","required":true,"past":true},{"id":"c3","label":"Patient Name","type":"text","required":true},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age (years)","type":"age","min":0,"max":125,"required":true,"displayLabel":"Age"},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"MOHA / Progress ID / NID","type":"text"},{"id":"c8","label":"Consultation","type":"select","options":"consultation"},{"id":"c9","label":"Community","type":"select","options":"community"},{"id":"c10","label":"Address","type":"textarea"},{"id":"c11","label":"Camp No","type":"text","campLocation":"camp","communityField":"c9"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c12","label":"Person with Disability","type":"select","options":"yesno"},{"id":"hostUpazila","label":"Upazila","type":"text","locationExtension":true},{"id":"hostUnion","label":"Union","type":"text","locationExtension":true},{"id":"hostWard","label":"Ward","type":"text","locationExtension":true},{"id":"hostVillage","label":"Village","type":"text","locationExtension":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Assessment and treatment","fields":[{"id":"c13","label":"BP","type":"text"},{"id":"c14","label":"RR","type":"number","min":0},{"id":"c15","label":"PR","type":"number","min":0},{"id":"c16","label":"Temp","type":"number","min":0},{"id":"c17","label":"Patient Complaint","type":"textarea"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c18","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c19","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c20","label":"CVD Risk % (>40 Years old)","type":"number","min":0,"max":100},{"id":"c21","label":"Primary Diagnosis","type":"text"},{"id":"c22","label":"Secondary Diagnosis","type":"text"},{"id":"c23","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c24","label":"Regimen Weeks","type":"number","min":0}]},{"title":"Follow-up visits","fields":[{"id":"c25","label":"1st Follow-Up Visit","type":"date"},{"id":"c26","label":"2nd Follow-Up Visit","type":"date"},{"id":"c27","label":"3rd Follow-Up Visit","type":"date"},{"id":"c28","label":"12 Weeks Completed Dose Receive Date","type":"date"},{"id":"c29","label":"4th Follow-Up Visit","type":"date"},{"id":"c30","label":"5th Follow-Up Visit","type":"date"},{"id":"c31","label":"6th Follow-Up Visit","type":"date"},{"id":"c32","label":"24 Weeks Completed Dose Receive Date","type":"date"},{"id":"c33","label":"Post-assessment sample collection","type":"date","displayLabel":"Post-Assessment Sample Collection Date"},{"id":"c34","label":"Post-assessment report on EWARS","type":"select","displayLabel":"Post-Assessment Report on EWRS","options":"ewars"}]},{"title":"Treatment outcome","fields":[{"id":"c35","label":"Treatment Status","type":"select","options":"treatment"},{"id":"c36","label":"Clinical site","type":"text","fixed":"MCH"},{"id":"c37","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c38","label":"Remarks","type":"textarea"}]}],"ageField":"c4","clinicalLocation":{"community":"c9","refugee":{"upazila":"refugeeUpazila","camp":"c11","block":"campBlock","subblock":"campSubBlock"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"},"address":"c10"},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"}},{"tab":"IYCF - Pregnant Women","title":"IYCF-E · Pregnant women","description":"Pregnancy assessment, measurements and counselling.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Pregnant Women (PW)"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true,"ageUnit":"years"},{"id":"beneficiaryAgeCategory","label":"Age category","type":"calculated","calculation":"ageCategory","derivedFrom":["c4"]},{"id":"c5","label":"Sex","type":"calculated","calculation":"femaleAgeBand","derivedFrom":["c4"],"options":"sex"},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text"}]},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostUpazila","label":"Host upazila","type":"text"},{"id":"hostUnion","label":"Host union / municipality","type":"text"},{"id":"hostWard","label":"Host ward","type":"text"},{"id":"hostVillage","label":"Host village / para","type":"text"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Pregnancy and nutrition","fields":[{"id":"pregnancyWeeks","label":"Gestational age (weeks)","type":"number","min":0,"max":42,"integer":true},{"id":"expectedDelivery","label":"Expected date of delivery","type":"date"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true},{"id":"assessmentType","label":"Assessment type","type":"select","options":"iycfAssessment","searchable":true},{"id":"ancCount","label":"ANC check-up number","type":"number","min":0,"max":100,"integer":true},{"id":"maternalHeight","label":"Mother’s height (cm)","type":"number","min":0,"max":300},{"id":"maternalWeight","label":"Mother’s weight (kg)","type":"number","min":0,"max":350},{"id":"maternalMuac","label":"Mother’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"maternalNutrition","label":"Nutritional status","type":"select","options":"iycfNutritionStatus","searchable":true},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up"}]},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH"}]}]},{"tab":"IYCF - CIMAMI 0-6 Months","title":"CIMAMI · 0–6 months","description":"Infant and caregiver assessment and enrolment.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Child, 0–6 months"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":6,"required":true,"ageUnit":"months"},{"id":"ageInMonthsAndDays","label":"Exact age at service","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2","c4"]},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text"}]},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostUpazila","label":"Host upazila","type":"text"},{"id":"hostUnion","label":"Host union / municipality","type":"text"},{"id":"hostWard","label":"Host ward","type":"text"},{"id":"hostVillage","label":"Host village / para","type":"text"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Caregiver and enrolment","fields":[{"id":"caregiver","label":"Mother / nurse / caregiver name","type":"text"},{"id":"caregiverAge","label":"Caregiver age (years)","type":"number","min":0,"max":125},{"id":"caregiverAgeCategory","label":"Caregiver age category","type":"calculated","calculation":"ageCategory","derivedFrom":["caregiverAge"]},{"id":"caregiverGender","label":"Caregiver gender from workbook age rule","type":"calculated","calculation":"femaleAgeBand","derivedFrom":["caregiverAge"]},{"id":"fatherName","label":"Father / husband name","type":"text"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true},{"id":"infChild","label":"Registered in INF (child)","type":"select","options":"yesno","searchable":true},{"id":"infMother","label":"Registered in INF (mother)","type":"select","options":"yesno","searchable":true},{"id":"pncCount","label":"Number of PNC check-ups","type":"number","min":0,"max":10,"integer":true},{"id":"cmamiEnrolment","label":"CMAMI enrolment","type":"select","options":"yesno","searchable":true}]},{"title":"Infant and maternal measurements","fields":[{"id":"childHeight","label":"Child’s length / height (cm)","type":"number","min":0,"max":250},{"id":"childWeight","label":"Child’s weight (kg)","type":"number","min":0,"max":150},{"id":"childMuac","label":"Child’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"oedema","label":"Child’s oedema","type":"select","options":"iycfOedema","searchable":true},{"id":"childWhz","label":"Child’s nutritional status (WHZ)","type":"select","options":"iycfNutritionStatus","searchable":true},{"id":"maternalHeight","label":"Mother’s height (cm)","type":"number","min":0,"max":300},{"id":"maternalWeight","label":"Mother’s weight (kg)","type":"number","min":0,"max":350},{"id":"maternalMuac","label":"Mother’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"maternalNutrition","label":"Mother’s nutritional status from MUAC","type":"calculated","calculation":"maternalMuac","derivedFrom":["maternalMuac"]},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up"}]},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH"}]}]},{"tab":"IYCF - Growth Monitoring 24-59","title":"Growth monitoring · 24–59 months","description":"Growth measurements, nutrition status and counselling.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Child, 24–59 months"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":24,"max":59,"required":true,"ageUnit":"months"},{"id":"ageInMonthsAndDays","label":"Exact age at service","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2","c4"]},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text"}]},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostUpazila","label":"Host upazila","type":"text"},{"id":"hostUnion","label":"Host union / municipality","type":"text"},{"id":"hostWard","label":"Host ward","type":"text"},{"id":"hostVillage","label":"Host village / para","type":"text"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Growth monitoring","fields":[{"id":"householdNumber","label":"Household number (host, if applicable)","type":"text","when":"c9","whenValue":"HC"},{"id":"caregiver","label":"Mother / nurse / caregiver name","type":"text"},{"id":"fatherName","label":"Father / husband name","type":"text"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true},{"id":"registeredInf","label":"Registered in INF","type":"select","options":"yesno","searchable":true},{"id":"childHeight","label":"Child’s length / height (cm)","type":"number","min":0,"max":250},{"id":"childWeight","label":"Child’s weight (kg)","type":"number","min":0,"max":150},{"id":"childMuac","label":"Child’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"oedema","label":"Child’s oedema","type":"select","options":"iycfOedema","searchable":true},{"id":"childWhz","label":"Child’s nutritional status (WHZ)","type":"select","options":"iycfNutritionStatus","searchable":true},{"id":"childMuacStatus","label":"Child’s nutritional status from MUAC","type":"calculated","calculation":"childMuac","derivedFrom":["childMuac"]},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up"}]},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH"}]}]},{"tab":"IYCF - Child 6-23 Months","title":"IYCF-E · 6–23 months","description":"Feeding assessment, growth measurements and counselling.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true},{"id":"beneficiaryType","label":"Beneficiary type","type":"text","fixed":"Child, 6–23 months"},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":6,"max":23,"required":true,"ageUnit":"months"},{"id":"ageInMonthsAndDays","label":"Exact age at service","type":"calculated","calculation":"ageInMonthsAndDays","derivedFrom":["dob","c2","c4"]},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text"}]},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostUpazila","label":"Host upazila","type":"text"},{"id":"hostUnion","label":"Host union / municipality","type":"text"},{"id":"hostWard","label":"Host ward","type":"text"},{"id":"hostVillage","label":"Host village / para","type":"text"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Caregiver and assessment","fields":[{"id":"householdNumber","label":"Household number (host, if applicable)","type":"text","when":"c9","whenValue":"HC"},{"id":"caregiver","label":"Mother / nurse / caregiver name","type":"text"},{"id":"caregiverAge","label":"Caregiver age (years)","type":"number","min":0,"max":125},{"id":"caregiverAgeCategory","label":"Caregiver age category","type":"calculated","calculation":"ageCategory","derivedFrom":["caregiverAge"]},{"id":"caregiverGender","label":"Caregiver gender from workbook age rule","type":"calculated","calculation":"femaleAgeBand","derivedFrom":["caregiverAge"]},{"id":"fatherName","label":"Father / husband name","type":"text"},{"id":"iycfDisability","label":"PWD identification","type":"select","options":"iycfDisability","searchable":true},{"id":"fullAssessment","label":"Underwent full IYCF assessment","type":"select","options":"yesno","searchable":true},{"id":"registeredInf","label":"Registered in INF","type":"select","options":"yesno","searchable":true}]},{"title":"Child and maternal measurements","fields":[{"id":"childHeight","label":"Child’s length / height (cm)","type":"number","min":0,"max":250},{"id":"childWeight","label":"Child’s weight (kg)","type":"number","min":0,"max":150},{"id":"childMuac","label":"Child’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"oedema","label":"Child’s oedema","type":"select","options":"iycfOedema","searchable":true},{"id":"childWhz","label":"Child’s nutritional status (WHZ)","type":"select","options":"iycfNutritionStatus","searchable":true},{"id":"childMuacStatus","label":"Child’s nutritional status from MUAC","type":"calculated","calculation":"childMuac","derivedFrom":["childMuac"]},{"id":"maternalHeight","label":"Mother’s height (cm)","type":"number","min":0,"max":300},{"id":"maternalWeight","label":"Mother’s weight (kg)","type":"number","min":0,"max":350},{"id":"maternalMuac","label":"Mother’s MUAC (cm)","type":"number","min":0,"max":100},{"id":"maternalNutrition","label":"Mother’s nutritional status from MUAC","type":"calculated","calculation":"maternalMuac","derivedFrom":["maternalMuac"]},{"id":"counsellingTopic","label":"Counselling topic or code","type":"textarea","writingTopic":"notes"},{"id":"iycfFollowUp","label":"Follow-up outcome / date","type":"textarea","writingTopic":"notes","when":"iycfServiceType","whenValue":"Follow-up"}]},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH"}]}]},{"tab":"IYCF - Referral Out","title":"IYCF-E · Referral out","description":"Outgoing referrals and follow-up outcomes.","department":"iycf","ageField":"c4","serviceDateField":"c2","clinicalLocation":{"community":"c9","address":"locationDetails","refugee":{"upazila":"refugeeUpazila","camp":"c12","block":"campBlock","subblock":"campSubBlock","household":"c11"},"host":{"upazila":"hostUpazila","union":"hostUnion","ward":"hostWard","village":"hostVillage"}},"clinicalIdentity":{"progress":"c7","fcn":"c6","hostType":"hostIdType","nid":"hostNid","birthRegistration":"hostBirthRegistration","holding":"hostHolding"},"groups":[{"title":"Visit and beneficiary","fields":[{"id":"c1","label":"Register serial number","type":"serial"},{"id":"patientId","label":"Patient ID","type":"patientId"},{"id":"c2","label":"Date","type":"date","required":true,"past":true,"displayLabel":"Date of service"},{"id":"reportingMonth","label":"Reporting month","type":"month"},{"id":"iycfServiceType","label":"Service type","type":"select","options":"iycfService","searchable":true,"required":true},{"id":"c3","label":"Patient name","type":"text","required":true,"displayLabel":"Beneficiary name"},{"id":"dob","label":"Date of birth","type":"date","past":true},{"id":"c4","label":"Age","type":"age","min":0,"max":125,"required":true},{"id":"c5","label":"Sex","type":"select","options":"sex","required":true,"searchable":false},{"id":"legacyRegistration","label":"Previous register number (if available)","type":"text"}]},{"title":"Location and identifiers","fields":[{"id":"c9","label":"Type of Community","type":"select","options":"community","required":true},{"id":"refugeeUpazila","label":"Refugee Upazila","type":"select","options":"refugeeUpazilas","locationExtension":true},{"id":"c12","label":"Camp/Upazila","type":"text","campLocation":"camp"},{"id":"campBlock","label":"Block","type":"text","campLocation":"block"},{"id":"campSubBlock","label":"Sub-block","type":"text","campLocation":"subblock"},{"id":"c11","label":"Houshold Number/ Union","type":"text"},{"id":"hostUpazila","label":"Host upazila","type":"text"},{"id":"hostUnion","label":"Host union / municipality","type":"text"},{"id":"hostWard","label":"Host ward","type":"text"},{"id":"hostVillage","label":"Host village / para","type":"text"},{"id":"locationDetails","label":"Location details (with consent)","type":"textarea","writingTopic":"notes"},{"id":"c6","label":"FCN/ Holding no.","type":"text"},{"id":"c7","label":"Progress ID / NID / Birth Certificate","type":"text"},{"id":"hostIdType","label":"Identification type","type":"select","identityExtension":true,"options":"hostIdentification"},{"id":"hostNid","label":"NID number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostBirthRegistration","label":"Birth registration number","type":"text","identityExtension":true,"inputMode":"numeric"},{"id":"hostHolding","label":"Holding Number (Optional)","sheetLabel":"Holding Number","type":"text","identityExtension":true}]},{"title":"Referral details","fields":[{"id":"referralNumber","label":"Number on referral form","type":"text"},{"id":"referralTime","label":"Time","type":"time"},{"id":"attendant","label":"Attendant name","type":"text"},{"id":"attendantPhone","label":"Attendant contact number","type":"text","inputMode":"tel"},{"id":"referralDiagnosis","label":"Diagnosis","type":"textarea","writingTopic":"notes"},{"id":"referralReason","label":"Reason for referral","type":"textarea","writingTopic":"notes"},{"id":"referralHospital","label":"Referral hospital","type":"text"},{"id":"referralName","label":"Referral name","type":"text"},{"id":"referralOutcome","label":"Follow-up outcome","type":"textarea","writingTopic":"notes"}]},{"title":"Clinical details and staff","fields":[{"id":"c20","label":"Chief complaint","type":"textarea","displayLabel":"Patient Complaint"},{"id":"historyChoice","label":"Past / Family History","type":"select","options":"yesno"},{"id":"c21","label":"Past/ Family History","type":"textarea","displayLabel":"History details","when":"historyChoice"},{"id":"c22","label":"Lab Investigation/ Examination findings","type":"textarea"},{"id":"c25","label":"Disease-01","type":"select","options":"disease","searchable":true},{"id":"c26","label":"Disease-02","type":"select","options":"disease","searchable":true},{"id":"c27","label":"Disease-03","type":"select","options":"disease","searchable":true},{"id":"c28","label":"Disease-04","type":"select","options":"disease","searchable":true},{"id":"c30","label":"Medication","type":"textarea","medicationPicker":true},{"id":"c32","label":"Clinician on that date","type":"select","options":"clinician","searchable":true},{"id":"c33","label":"Patient Status (Color)","type":"select","options":"status"},{"id":"c34","label":"Registrar","type":"select","options":"registrar","searchable":true},{"id":"c35","label":"Remarks","type":"textarea"},{"id":"clinicalSite","label":"Clinical site","type":"text","fixed":"MCH"}]}]}],"options":{"sex":[{"value":"Boy","label":"Boy"},{"value":"Girl","label":"Girl"},{"value":"Male","label":"Male"},{"value":"Female","label":"Female"},{"value":"GDP","label":"GDP"}],"disability":[{"value":"Vision","label":"Vision"},{"value":"Hearing","label":"Hearing"},{"value":"Mobility / Walking","label":"Mobility / Walking"},{"value":"Cognition / Remembering","label":"Cognition / Remembering"},{"value":"Self-care","label":"Self-care"},{"value":"Communication","label":"Communication"},{"value":"Not applicable","label":"Not applicable"}],"disease":[{"value":"URTI","label":"URTI"},{"value":"Pneumonia","label":"Pneumonia"},{"value":"LRTI","label":"LRTI"},{"value":"Skin diseases","label":"Skin diseases"},{"value":"Acute watery diarrhoea","label":"Acute watery diarrhoea"},{"value":"Gastroenteric problems/PUD","label":"Gastroenteric problems/PUD"},{"value":"Musculoskeletal problem","label":"Musculoskeletal problem"},{"value":"Generalised weakness","label":"Generalised weakness"},{"value":"Urinary tract infection","label":"Urinary tract infection"},{"value":"Others","label":"Others"},{"value":"Measles / rubella","label":"Measles / rubella"},{"value":"Hepatobiliary Diseases","label":"Hepatobiliary Diseases"},{"value":"Eye infection","label":"Eye infection"},{"value":"Eye problem- Acute Eye Injury","label":"Eye problem- Acute Eye Injury"},{"value":"Eye problem Other","label":"Eye problem Other"},{"value":"Ear infection","label":"Ear infection"},{"value":"Intestinal parasitosis","label":"Intestinal parasitosis"},{"value":"Gynaecological disease","label":"Gynaecological disease"},{"value":"Physical assault (Non-GBV)","label":"Physical assault (Non-GBV)"},{"value":"Chicken Pox","label":"Chicken Pox"},{"value":"Dengue (Suspected)","label":"Dengue (Suspected)"},{"value":"Dengue (Confirmed)","label":"Dengue (Confirmed)"},{"value":"Acute bloody diarrhoea","label":"Acute bloody diarrhoea"},{"value":"Mumps","label":"Mumps"},{"value":"Abscess","label":"Abscess"},{"value":"Arthritis","label":"Arthritis"},{"value":"Acute Conditions","label":"Acute Conditions"},{"value":"Dental related complaint","label":"Dental related complaint"},{"value":"Diarrhoea: other","label":"Diarrhoea: other"},{"value":"Acute flaccid paralysis","label":"Acute flaccid paralysis"},{"value":"Meningitis","label":"Meningitis"},{"value":"Acute jaundice syndrome","label":"Acute jaundice syndrome"},{"value":"Hemorrhagic fever","label":"Hemorrhagic fever"},{"value":"Neonatal tetanus","label":"Neonatal tetanus"},{"value":"Tetanus (Adult)","label":"Tetanus (Adult)"},{"value":"Malaria (Suspected)","label":"Malaria (Suspected)"},{"value":"Malaria (Confirmed)","label":"Malaria (Confirmed)"},{"value":"Unexplained fever>38.5oC (101oF)","label":"Unexplained fever>38.5oC (101oF)"},{"value":"SAM with complications","label":"SAM with complications"},{"value":"SAM without complications","label":"SAM without complications"},{"value":"Injuries / Wounds","label":"Injuries / Wounds"},{"value":"Accidents (Including Road accidents)","label":"Accidents (Including Road accidents)"},{"value":"Acute encephalitis syndrome","label":"Acute encephalitis syndrome"},{"value":"AIDS (suspected or confirmed)","label":"AIDS (suspected or confirmed)"},{"value":"Allergic reaction","label":"Allergic reaction"},{"value":"Anaemia","label":"Anaemia"},{"value":"Bites (Dogs)","label":"Bites (Dogs)"},{"value":"Bites (Snake)","label":"Bites (Snake)"},{"value":"Bites (Others)","label":"Bites (Others)"},{"value":"Burns","label":"Burns"},{"value":"Cancer","label":"Cancer"},{"value":"Cardiovascular Disease","label":"Cardiovascular Disease"},{"value":"Cerebrovascular Diseases","label":"Cerebrovascular Diseases"},{"value":"Epilepsy","label":"Epilepsy"},{"value":"Headache/ unspecific Symptom","label":"Headache/ unspecific Symptom"},{"value":"MAM with Complication","label":"MAM with Complication"},{"value":"MAM without complications","label":"MAM without complications"},{"value":"Pertussis","label":"Pertussis"},{"value":"Renal Diseases","label":"Renal Diseases"},{"value":"STI","label":"STI"},{"value":"Suspected COVID-19","label":"Suspected COVID-19"},{"value":"Thyroid Diseases","label":"Thyroid Diseases"},{"value":"Tuberculosis (Known case)","label":"Tuberculosis (Known case)"},{"value":"Tuberculosis (Suspected)","label":"Tuberculosis (Suspected)"},{"value":"Typhoid fever (suspected)","label":"Typhoid fever (suspected)"},{"value":"Wound Infection (Post Operative)","label":"Wound Infection (Post Operative)"},{"value":"Cholera","label":"Cholera"},{"value":"Chronic Condition","label":"Chronic Condition"},{"value":"Congenital Diseases","label":"Congenital Diseases"},{"value":"Diphtheria","label":"Diphtheria"},{"value":"Alcohol or other substance use disorder","label":"Alcohol or other substance use disorder"},{"value":"Dementia or delirium","label":"Dementia or delirium"},{"value":"Epilepsy or seizure","label":"Epilepsy or seizure"},{"value":"Developmental disorder or intellectual disability","label":"Developmental disorder or intellectual disability"},{"value":"Medically unexplained somatic complaint","label":"Medically unexplained somatic complaint"},{"value":"Moderate to severe emotional disorder","label":"Moderate to severe emotional disorder"},{"value":"Psychosis (including bipolar disorder)","label":"Psychosis (including bipolar disorder)"},{"value":"Self-harm or suicidal thoughts/Suicide","label":"Self-harm or suicidal thoughts/Suicide"},{"value":"Other psychological complaint","label":"Other psychological complaint"},{"value":"Not Applicable","label":"Not Applicable"}],"ncd":[{"value":"COPD","label":"COPD"},{"value":"Asthma","label":"Asthma"},{"value":"Diabetes (DM)","label":"Diabetes (DM)"},{"value":"Hypertension (HTN)","label":"Hypertension (HTN)"},{"value":"Cardiovascular Disease","label":"Cardiovascular Disease"},{"value":"Not Applicable","label":"Not Applicable"}],"yesno":[{"value":"Yes","label":"Yes"},{"value":"No","label":"No"}],"binary":[{"value":"Yes","label":"Yes"},{"value":"No","label":"No"},{"value":"NM","label":"NM"}],"tobacco":[{"value":"Yes","label":"Yes"},{"value":"No","label":"No"}],"referral":[{"value":"Diagnostic Testing","label":"Diagnostic Testing"},{"value":"Surgical Service","label":"Surgical Service"},{"value":"Medical Service","label":"Medical Service"},{"value":"N/A","label":"N/A"}],"status":[{"value":"Red","label":"Red · High priority"},{"value":"Yellow","label":"Yellow · Medium priority"},{"value":"Green","label":"Green · Low priority"}],"consultation":[{"value":"NC","label":"New consultation (NC)"},{"value":"FC","label":"Follow-up consultation (FC)"}],"community":[{"value":"RC","label":"Rohingya community (RC)"},{"value":"HC","label":"Host community (HC)"}],"clinician":[{"value":"Dr. Sadia Afsana Tahin","label":"Dr. Sadia Afsana Tahin"},{"value":"Dr. Mamunur Rashid","label":"Dr. Mamunur Rashid"},{"value":"Dr. Rashedul Islam","label":"Dr. Rashedul Islam"},{"value":"Dr. Sadman Sifat","label":"Dr. Sadman Sifat"},{"value":"Dr. Rozi Nahar","label":"Dr. Rozi Nahar"},{"value":"Dr. Sonalika Mahmud","label":"Dr. Sonalika Mahmud"},{"value":"Dr. Mumtahina Mumu","label":"Dr. Mumtahina Mumu"},{"value":"Dr. Sagar Sharma","label":"Dr. Sagar Sharma"},{"value":"Dr. Mahbuba Akter","label":"Dr. Mahbuba Akter"},{"value":"MA Fazlul Hoque","label":"MA Fazlul Hoque"},{"value":"MA Noor Nobi","label":"MA Noor Nobi"},{"value":"MA Riyanka Sarker","label":"MA Riyanka Sarker"},{"value":"MA Salma Akter","label":"MA Salma Akter"},{"value":"MA Shohel Rana","label":"MA Shohel Rana"},{"value":"Nurse Jayson Baskey","label":"Nurse Jayson Baskey"},{"value":"Dr. Russel Uddin","label":"Dr. Russel Uddin"},{"value":"Nur. Tory Khatun","label":"Nur. Tory Khatun"},{"value":"Nur. Tona Chakma","label":"Nur. Tona Chakma"},{"value":"OT Inc. Md Akramuzzaman","label":"OT Inc. Md Akramuzzaman"},{"value":"Nur. Noel Mandol","label":"Nur. Noel Mandol"},{"value":"MA Abu Saleh","label":"MA Abu Saleh"},{"value":"MA Nasir Uddin","label":"MA Nasir Uddin"},{"value":"Nurse Tamil Hossain","label":"Nurse Tamil Hossain"},{"value":"Dr. Bipasha Chambugong","label":"Dr. Bipasha Chambugong"},{"value":"Dr. Md Rabiul Hasan Khandaker","label":"Dr. Md Rabiul Hasan Khandaker"},{"value":"Dr. Laila Alam","label":"Dr. Laila Alam"},{"value":"Dr. Rehena Sultana Keya","label":"Dr. Rehena Sultana Keya"},{"value":"Dr. Namira Rahman","label":"Dr. Namira Rahman"},{"value":"MA Naeem Ahmed","label":"MA Naeem Ahmed"},{"value":"Dr. Fatema Binte Maksud","label":"Dr. Fatema Binte Maksud"},{"value":"Dr. Fatema Rahman","label":"Dr. Fatema Rahman"},{"value":"Dr. Tahmina Akter","label":"Dr. Tahmina Akter"},{"value":"Dr. Sumaiya Zinnat Prova","label":"Dr. Sumaiya Zinnat Prova"},{"value":"Dr. Mehedi Hasan","label":"Dr. Mehedi Hasan"},{"value":"Dr. Nafiul Alam","label":"Dr. Nafiul Alam"},{"value":"Dr. Shohag","label":"Dr. Shohag"},{"value":"Dr. Abu Mahmud Rayhan","label":"Dr. Abu Mahmud Rayhan"},{"value":"Dr. Ohidul Islam","label":"Dr. Ohidul Islam"},{"value":"Dr. Raihan Zannat","label":"Dr. Raihan Zannat"},{"value":"Dr. Priunka Dutta","label":"Dr. Priunka Dutta"},{"value":"Dr. Debasree Das","label":"Dr. Debasree Das"},{"value":"Dr. Md Tajwar Rahman Khan","label":"Dr. Md Tajwar Rahman Khan"},{"value":"MA Joyonto Biswas","label":"MA Joyonto Biswas"}],"registrar":[{"value":"Biswajit Chandra Paul","label":"Biswajit Chandra Paul"},{"value":"Harun Rashid","label":"Harun Rashid"},{"value":"Hridoy Karmakar","label":"Hridoy Karmakar"},{"value":"Omme Sufina","label":"Omme Sufina"},{"value":"Raihan Riaz","label":"Raihan Riaz"},{"value":"Saiful Islam","label":"Saiful Islam"},{"value":"Shah Imran Nayem","label":"Shah Imran Nayem"},{"value":"Tonmoy Dey","label":"Tonmoy Dey"},{"value":"Var Mawi Kim","label":"Var Mawi Kim"},{"value":"Younus Arfat","label":"Younus Arfat"},{"value":"Zamal Uddin Babul","label":"Zamal Uddin Babul"}],"cvdChoice":[{"value":"Yes","label":"Yes"},{"value":"Not Applicable","label":"Not Applicable"}],"ewars":[{"value":"Reported","label":"Reported"},{"value":"Not Reported Yet","label":"Not Reported Yet"}],"treatment":[{"value":"Ongoing","label":"Ongoing"},{"value":"Completed","label":"Completed"}],"refugeeUpazilas":[{"label":"Teknaf","value":"Teknaf"},{"label":"Ukhiya","value":"Ukhiya"}],"hostIdentification":[{"value":"NID","label":"National ID (NID)"},{"value":"Birth registration","label":"Birth registration"}],"iycfService":[{"label":"New","value":"New"},{"label":"Follow-up","value":"Follow-up"}],"iycfDisability":[{"label":"Hearing","value":"Hearing"},{"label":"Walking","value":"Walking"},{"label":"Remembering","value":"Remembering"},{"label":"Self-care","value":"Self-care"},{"label":"Communication","value":"Communication"},{"label":"Seeing","value":"Seeing"},{"label":"No","value":"No"}],"iycfOedema":[{"label":"No","value":"No"},{"label":"+","value":"+"},{"label":"++","value":"++"},{"label":"+++","value":"+++"}],"iycfAssessment":[{"label":"Only Rapid Assessment","value":"Only Rapid Assessment"},{"label":"Full Assessment","value":"Full Assessment"}],"iycfNutritionStatus":[{"label":"Severe Acute Malnutrition (SAM)","value":"Severe Acute Malnutrition (SAM)"},{"label":"Moderate Acute Malnutrition (MAM)","value":"Moderate Acute Malnutrition (MAM)"},{"label":"Normal Nutritional Status","value":"Normal Nutritional Status"},{"label":"Overweight","value":"Overweight"}]}};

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

function rolePermissions_(name) {
  if (name === 'admin') return Object.fromEntries(schema.registers.map(register => [
    register.tab, { read: 'all', write: true }
  ]));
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
  if (!Object.values(permissions).some(rule => rule.write || rule.read !== 'none')) return null;
  const entropy = Utilities.getUuid() + Utilities.getUuid() + Date.now();
  const token = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(entropy, secret)).replace(/=+$/, '');
  const expires = Date.now() + sessionSeconds * 1000;
  CacheService.getScriptCache().put('session:' + digest_(token), JSON.stringify({
    userId, expires, role: account.role, version: digest_(secret + account.hash)
  }), sessionSeconds);
  return { token, userId, role: account.role, permissions, expires,
    canManageRecords: account.role === 'admin', canReviewEdits: account.role === 'admin' || canReviewEdits_(userId) };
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
  let permissions, admin, reviewer;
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
    admin = account.role === 'admin';
    reviewer = admin || canReviewEdits_(session.userId);
  }
  const isIycfRegister = schema.registers.some(register => register.tab === tab && register.department === 'iycf');
  if ((mode === 'issuer' && isIycfRegister && action !== 'iycf-ticket') ||
      (session.iycfBridge && ((tab && !isIycfRegister) || (!tab && action === 'admin-edit')))) throw new Error('Access denied for this register.');
  const permission = permissions[tab];
  const allowed = action === 'iycf-ticket' ? mode === 'issuer' && !session.iycfBridge :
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
  return { userId: session.userId, spreadsheetId, readScope: permission?.read, permissions, admin, reviewer, expires:session.expires, iycfBridge:Boolean(session.iycfBridge), editScope:session.iycfBridge ? 'iycf' : mode === 'issuer' ? 'general' : '' };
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
  ".shell{width:min(1180px,calc(100% - 64px));margin:auto;isolation:isolate}header{min-height:84px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--line)}.brand{display:flex;align-items:center;gap:13px;color:var(--ink);text-decoration:none;font-weight:730}.brand-logo{display:block;width:51px;height:51px;flex:none;border-radius:8px}.brand small{display:block;color:var(--muted);font-weight:450;font-size:11px;margin-top:3px}nav{display:flex;align-items:center;gap:20px}nav a{text-decoration:none;color:var(--muted);font-size:14px}nav a:hover{color:var(--ink)}",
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
  "  .brand-logo{width:38px;height:38px}",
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
  "  .brand-logo{width:36px;height:36px}",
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
  "/* Clinical register tree */",
  ".register-collection{--tree-indent:clamp(18px,4vw,48px);--tree-edge:#75b8fc;--tree-node-width:12rem;width:100%;max-width:58rem;margin-inline:auto}",
  ".register-section{min-width:0}",
  ".register-section>summary,.register-section>.cards>.card{",
  "  position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;",
  "  gap:8px;width:min(100%,var(--tree-node-width));min-height:0;aspect-ratio:1;padding:16px;text-align:left;",
  "  border:1px solid var(--line);border-radius:10px;background:#102c3b;color:var(--ink);",
  "  line-height:1.3;cursor:pointer;list-style:none;overflow-wrap:anywhere",
  "}",
  ".register-collection>summary{font-size:1.25rem}",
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
  "  display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin:0;",
  "  padding:14px 0 0 var(--tree-indent)",
  "}",
  ".register-sections>.register-section,.register-subsections>.register-section,.register-section>.cards>.card{position:relative}",
  ".register-sections>.register-section::before,.register-subsections>.register-section::before,.register-section>.cards>.card::before{",
  "  content:\"\";position:absolute;pointer-events:none;left:calc(-1 * var(--tree-indent));",
  "  top:-14px;bottom:0;border-left:1px solid var(--tree-edge)",
  "}",
  ".register-sections>.register-section::after,.register-subsections>.register-section::after,.register-section>.cards>.card::after{",
  "  content:\"\";position:absolute;pointer-events:none;left:calc(-1 * var(--tree-indent));top:calc(var(--tree-node-width) / 2 - 14px);",
  "  width:var(--tree-indent);height:14px;border:solid var(--tree-edge);border-width:0 0 1px 1px;border-radius:0 0 0 14px",
  "}",
  ".register-sections>.register-section:last-child::before,.register-subsections>.register-section:last-child::before,.register-section>.cards>.card:last-child::before{",
  "  bottom:auto;height:calc(var(--tree-node-width) / 2)",
  "}",
  ".register-section-description{font-size:.85rem;font-weight:400;color:var(--muted)}",
  ".register-section-empty{margin:10px 0 0;padding-inline-start:var(--tree-indent)}",
  ".register-section>.cards>.card .code{font-size:.72rem;margin:0}",
  ".register-section>.cards>.card .muted{font-size:.84rem;margin:0}",
  "@media(max-width:400px){.register-collection{--tree-node-width:10.5rem}}",
  "@media(prefers-reduced-motion:no-preference){",
  "  .register-section>summary,.register-section>.cards>.card{transition:background-color 180ms,border-color 180ms,box-shadow 180ms}",
  "  .register-section>summary::after{transition:transform 220ms}",
  "  .register-section[open]>.register-sections>.register-section,",
  "  .register-section[open]>.register-subsections>.register-section,",
  "  .register-section[open]>.cards>.card{",
  "    animation:register-branch-in 340ms cubic-bezier(.2,.7,.3,1) both;",
  "    animation-delay:calc(var(--branch-order,0) * 45ms)",
  "  }",
  "  @keyframes register-branch-in{from{opacity:0;translate:0 -12px}to{opacity:1;translate:0 0}}",
  "}",
  "</style>",
  "</head>",
  "<body>",
  "<div class=\"shell\">",
  "<header><a class=\"brand\" href=\"#\" id=\"home\"><img class=\"brand-logo\" src=\"data:image/png;base64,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\" width=\"51\" height=\"51\" alt=\"\"><span>PHD Dataverse<small>Partners in Health and Development</small></span></a><nav aria-label=\"Main navigation\"><a href=\"#registers\" id=\"register-link\" hidden>Registers</a><a href=\"#guide\" id=\"guide-link\">Guide</a><button class=\"button\" id=\"logout\" type=\"button\" hidden>Sign out</button></nav></header>",
  "<main>",
  "<div id=\"landing\">",
  "<div class=\"hero-art\" aria-hidden=\"true\">",
  "<picture><source media=\"(max-width: 600px)\" srcset=\"https://tech4phd.github.io/dataverse/media/clinic-at-golden-hour-mobile.webp\"><img src=\"https://tech4phd.github.io/dataverse/media/clinic-at-golden-hour.webp\" alt=\"\" width=\"1280\" height=\"720\" fetchpriority=\"high\"></picture>",
  "<video id=\"hero-video\" data-wide=\"https://tech4phd.github.io/dataverse/media/clinic-at-golden-hour\" data-portrait=\"https://tech4phd.github.io/dataverse/media/clinic-at-golden-hour-mobile\" muted loop playsinline preload=\"none\" tabindex=\"-1\"></video>",
  "</div>",
  "<section class=\"hero\">",
  "<div class=\"hero-copy\"><div class=\"eyebrow\">Health information system</div><h1>Clinical data.<br><span>Better records.</span></h1><p>Capture consultations, referrals and follow-up care in one workspace with validation as you type.</p></div>",
  "<section class=\"login\" aria-labelledby=\"login-title\">",
  "<img class=\"login-logo\" src=\"/* PHD LOGO */\" width=\"66\" height=\"66\" alt=\"\">",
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
  "<section id=\"registers\" hidden><div class=\"section-head\"><div><h2 id=\"register-heading\">Clinical registers</h2><p id=\"register-description\">Select a register to open its form.</p></div><div class=\"actions\"><button type=\"button\" class=\"button\" id=\"review-edits\" hidden>Review edit requests</button><button type=\"button\" class=\"button\" id=\"photo-admin\" hidden>Photo Archive</button><a id=\"guide-section-link\" href=\"#guide\">View the coding guide ↗</a></div></div><p id=\"photo-admin-status\" role=\"status\" hidden></p><details class=\"register-section register-collection\" id=\"register-collection\"><summary><strong>All Clinical Registers</strong></summary><div class=\"register-sections\" id=\"cards\"></div></details></section>",
  "</div>",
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
  "const schema = {\"registers\":[{\"tab\":\"OPD\",\"title\":\"Outpatient department\",\"description\":\"Consultations, examinations and treatment\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Sub-block/ Village\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Assessment\",\"fields\":[{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c13\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Type of Disability\",\"type\":\"select\",\"options\":\"disability\"},{\"id\":\"c15\",\"label\":\"BP / MUAC (mm)\",\"type\":\"text\",\"displayLabel\":\"BP\",\"sheetLabel\":\"BP\"},{\"id\":\"muac\",\"label\":\"MUAC (mm)\",\"type\":\"number\",\"min\":0},{\"id\":\"c16\",\"label\":\"Respiratory Rate\",\"type\":\"number\",\"min\":0},{\"id\":\"c17\",\"label\":\"Pulse Rate\",\"type\":\"number\",\"min\":0},{\"id\":\"c18\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c19\",\"label\":\"Under-5 Weight(kg)\",\"type\":\"number\",\"min\":0},{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true}]},{\"title\":\"Diagnosis and care\",\"fields\":[{\"id\":\"c23\",\"label\":\"Primary Diagnosis\",\"type\":\"text\"},{\"id\":\"c24\",\"label\":\"Secondary Diagnosis\",\"type\":\"text\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"cvdChoice\",\"label\":\"CVD Risk Percentage (Non Lab Based)\",\"type\":\"select\",\"options\":\"cvdChoice\"},{\"id\":\"c29\",\"label\":\"CVD Risk Percentage (Non Lab Based)\",\"type\":\"number\",\"min\":0,\"max\":100,\"displayLabel\":\"CVD risk (%)\",\"when\":\"cvdChoice\"},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c31\",\"label\":\"Follow up outcome/Date\",\"type\":\"textarea\",\"when\":\"c8\",\"whenValue\":\"FC\"},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}],\"ageField\":\"c4\",\"clinicalLocation\":{\"community\":\"c9\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"c12\",\"union\":\"c11\",\"ward\":\"hostWard\",\"village\":\"c10\"},\"legacySubBlock\":\"c10\"},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"NCD\",\"title\":\"Noncommunicable diseases\",\"description\":\"Assessments, counselling and follow-up\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Sub-block/Village\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c12\",\"label\":\"Camp/ Upazila\",\"type\":\"text\",\"campLocation\":\"camp\",\"communityField\":\"c9\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Assessment\",\"fields\":[{\"id\":\"c13\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Type of Disability\",\"type\":\"select\",\"options\":\"disability\"},{\"id\":\"c15\",\"label\":\"BP\",\"type\":\"text\"},{\"id\":\"c16\",\"label\":\"RR\",\"type\":\"number\",\"min\":0},{\"id\":\"c17\",\"label\":\"PR\",\"type\":\"number\",\"min\":0},{\"id\":\"c18\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c19\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c20\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c21\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"}]},{\"title\":\"Diagnosis and risk\",\"fields\":[{\"id\":\"c22\",\"label\":\"Primary Diagnosis\",\"type\":\"text\"},{\"id\":\"c23\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"ncd\",\"searchable\":true},{\"id\":\"c24\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"ncd\",\"searchable\":true},{\"id\":\"c25\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"ncd\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"ncd\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"CVD Risk Percentage          (Lab Based)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"cvdChoice\",\"label\":\"CVD Risk Percentage (Non Lab Based)\",\"type\":\"select\",\"options\":\"cvdChoice\"},{\"id\":\"c28\",\"label\":\"CVD Risk Percentage          (Non Lab Based)\",\"type\":\"number\",\"min\":0,\"max\":100,\"displayLabel\":\"CVD risk (%)\",\"when\":\"cvdChoice\"}]},{\"title\":\"Follow-up and treatment\",\"fields\":[{\"id\":\"c29\",\"label\":\"Lifestyle counselling provided\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c30\",\"label\":\"Follow-up RBS (mmol/L)\",\"type\":\"number\",\"min\":0},{\"id\":\"c31\",\"label\":\"Stopped tobacco\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c32\",\"label\":\"Medication taken yesterday\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c33\",\"label\":\"Change in medication\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c34\",\"label\":\"Uninterrupted NCD treatment\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c35\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c36\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"when\":\"c8\",\"whenValue\":\"FC\"},{\"id\":\"c37\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c38\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c39\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c40\",\"label\":\"Remarks\",\"type\":\"textarea\"}]},{\"title\":\"Lifestyle and measurements\",\"fields\":[{\"id\":\"c41\",\"label\":\"Current use of Tobacco\",\"type\":\"select\",\"options\":\"tobacco\"},{\"id\":\"c42\",\"label\":\"Current Use of Added Salt\",\"type\":\"select\",\"options\":\"binary\"},{\"id\":\"c43\",\"label\":\"Weight (kg)\",\"type\":\"number\",\"min\":0},{\"id\":\"c44\",\"label\":\"Height (cm)\",\"type\":\"number\",\"min\":0},{\"id\":\"c45\",\"label\":\"BMI (kg/m²)\",\"type\":\"calculated\",\"min\":0},{\"id\":\"c46\",\"label\":\"Assessment RBS (mmol/L)\",\"type\":\"number\",\"min\":0},{\"id\":\"c47\",\"label\":\"Serum creatinine (mg/dL)\",\"type\":\"number\",\"min\":0}]}],\"ageField\":\"c4\",\"clinicalLocation\":{\"community\":\"c9\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"c10\",\"household\":\"c11\"},\"host\":{\"upazila\":\"c12\",\"union\":\"c11\",\"ward\":\"hostWard\",\"village\":\"c10\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"Referred In\",\"title\":\"Referred in\",\"description\":\"Incoming referrals and services received\",\"groups\":[{\"title\":\"Referral and identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Client ID / referral form number\",\"type\":\"text\"},{\"id\":\"c3\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c4\",\"label\":\"Time\",\"type\":\"time\"},{\"id\":\"c5\",\"label\":\"Name Of Patient\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c6\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c7\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c8\",\"label\":\"Contact (Number)\",\"type\":\"text\"},{\"id\":\"c9\",\"label\":\"Sub-block/ Village\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c10\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"addressCommunity\",\"label\":\"Community\",\"type\":\"select\",\"locationExtension\":true,\"options\":\"community\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"refugeeProgress\",\"label\":\"ProGres ID\",\"type\":\"text\",\"identityExtension\":true},{\"id\":\"refugeeFcn\",\"label\":\"FCN\",\"type\":\"text\",\"identityExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Receiving details\",\"fields\":[{\"id\":\"c12\",\"label\":\"Diagnosis at Initiating Facility\",\"type\":\"text\"},{\"id\":\"c13\",\"label\":\"Summary of Service Received at Initiating Facility\",\"type\":\"textarea\"},{\"id\":\"c14\",\"label\":\"Referred From\",\"type\":\"text\",\"required\":true}]}],\"ageField\":\"c6\",\"clinicalLocation\":{\"community\":\"addressCommunity\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c11\",\"block\":\"campBlock\",\"subblock\":\"c9\",\"household\":\"c10\"},\"host\":{\"upazila\":\"c11\",\"union\":\"c10\",\"ward\":\"hostWard\",\"village\":\"c9\"}},\"clinicalIdentity\":{\"progress\":\"refugeeProgress\",\"fcn\":\"refugeeFcn\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"Referred Out\",\"title\":\"Referred out\",\"description\":\"Outgoing referrals and follow-up outcomes\",\"groups\":[{\"title\":\"Referral and identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Number on Referral Form\",\"type\":\"text\"},{\"id\":\"c3\",\"label\":\"OPD Register Serial\",\"type\":\"text\"},{\"id\":\"c4\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c5\",\"label\":\"Time\",\"type\":\"time\"},{\"id\":\"c6\",\"label\":\"Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c7\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c8\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c9\",\"label\":\"Sub-block/ Village\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c10\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c11\",\"label\":\"Camp/ Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"addressCommunity\",\"label\":\"Community\",\"type\":\"select\",\"locationExtension\":true,\"options\":\"community\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"refugeeProgress\",\"label\":\"ProGres ID\",\"type\":\"text\",\"identityExtension\":true},{\"id\":\"refugeeFcn\",\"label\":\"FCN\",\"type\":\"text\",\"identityExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Transfer and follow-up\",\"fields\":[{\"id\":\"c12\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"c13\",\"label\":\"Name of Attendents & Contact Number\",\"type\":\"text\"},{\"id\":\"c14\",\"label\":\"Reason Of Refer\",\"type\":\"select\",\"required\":true,\"options\":\"referral\"},{\"id\":\"c15\",\"label\":\"Refer Hospital\",\"type\":\"text\",\"required\":true},{\"id\":\"c16\",\"label\":\"F/U Outcome\",\"type\":\"textarea\"},{\"id\":\"c17\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}],\"ageField\":\"c7\",\"clinicalLocation\":{\"community\":\"addressCommunity\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c11\",\"block\":\"campBlock\",\"subblock\":\"c9\",\"household\":\"c10\"},\"host\":{\"upazila\":\"c11\",\"union\":\"c10\",\"ward\":\"hostWard\",\"village\":\"c9\"}},\"clinicalIdentity\":{\"progress\":\"refugeeProgress\",\"fcn\":\"refugeeFcn\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"PWD\",\"title\":\"Persons with disabilities\",\"description\":\"Disability register and consultations\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID/ NID\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Sub-block/ Village\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\",\"communityField\":\"c9\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Consultation details\",\"fields\":[{\"id\":\"c13\",\"label\":\"Chief Complains\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"c14\",\"label\":\"Types of Disability\",\"type\":\"select\",\"options\":\"disability\",\"required\":true},{\"id\":\"c15\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"c16\",\"label\":\"Clinician On Day\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true}]}],\"ageField\":\"c4\",\"clinicalLocation\":{\"community\":\"c9\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"c10\",\"household\":\"c11\"},\"host\":{\"upazila\":\"c12\",\"union\":\"c11\",\"ward\":\"hostWard\",\"village\":\"c10\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"Circumcision\",\"title\":\"Circumcision\",\"description\":\"Procedure register and follow-up\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"AGE\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"MOHA / Progress ID / NID\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Address\",\"type\":\"textarea\"},{\"id\":\"c9\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"addressCommunity\",\"label\":\"Community\",\"type\":\"select\",\"locationExtension\":true,\"options\":\"community\"},{\"id\":\"addressCamp\",\"label\":\"Camp\",\"type\":\"text\",\"locationExtension\":true,\"campLocation\":\"camp\"},{\"id\":\"addressBlock\",\"label\":\"Block\",\"type\":\"text\",\"locationExtension\":true,\"campLocation\":\"block\"},{\"id\":\"addressSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"locationExtension\":true,\"campLocation\":\"subblock\"},{\"id\":\"hostUpazila\",\"label\":\"Upazila\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostUnion\",\"label\":\"Union\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostVillage\",\"label\":\"Village\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Assessment and treatment\",\"fields\":[{\"id\":\"c10\",\"label\":\"RR\",\"type\":\"number\",\"min\":0},{\"id\":\"c11\",\"label\":\"PR\",\"type\":\"number\",\"min\":0},{\"id\":\"c12\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c13\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c14\",\"label\":\"Past/Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c15\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c16\",\"label\":\"Diagnosis\",\"type\":\"text\"},{\"id\":\"c17\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true}]},{\"title\":\"Referral and follow-up\",\"fields\":[{\"id\":\"c18\",\"label\":\"Referral Reason\",\"type\":\"text\"},{\"id\":\"c19\",\"label\":\"Referred From\",\"type\":\"text\"},{\"id\":\"c20\",\"label\":\"Referred To\",\"type\":\"text\"},{\"id\":\"c21\",\"label\":\"Follow up outcome\",\"type\":\"textarea\"},{\"id\":\"c22\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"},{\"id\":\"c23\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c24\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true}]}],\"ageField\":\"c4\",\"clinicalLocation\":{\"community\":\"addressCommunity\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"addressCamp\",\"block\":\"addressBlock\",\"subblock\":\"addressSubBlock\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"},\"address\":\"c8\"},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"Hep-C\",\"title\":\"Hepatitis C\",\"description\":\"Treatment and follow-up milestones\",\"groups\":[{\"title\":\"Identity\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"1st Visit Date\",\"type\":\"date\",\"required\":true,\"past\":true},{\"id\":\"c3\",\"label\":\"Patient Name\",\"type\":\"text\",\"required\":true},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age (years)\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true,\"displayLabel\":\"Age\"},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"MOHA / Progress ID / NID\",\"type\":\"text\"},{\"id\":\"c8\",\"label\":\"Consultation\",\"type\":\"select\",\"options\":\"consultation\"},{\"id\":\"c9\",\"label\":\"Community\",\"type\":\"select\",\"options\":\"community\"},{\"id\":\"c10\",\"label\":\"Address\",\"type\":\"textarea\"},{\"id\":\"c11\",\"label\":\"Camp No\",\"type\":\"text\",\"campLocation\":\"camp\",\"communityField\":\"c9\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c12\",\"label\":\"Person with Disability\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"hostUpazila\",\"label\":\"Upazila\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostUnion\",\"label\":\"Union\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostWard\",\"label\":\"Ward\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"hostVillage\",\"label\":\"Village\",\"type\":\"text\",\"locationExtension\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Assessment and treatment\",\"fields\":[{\"id\":\"c13\",\"label\":\"BP\",\"type\":\"text\"},{\"id\":\"c14\",\"label\":\"RR\",\"type\":\"number\",\"min\":0},{\"id\":\"c15\",\"label\":\"PR\",\"type\":\"number\",\"min\":0},{\"id\":\"c16\",\"label\":\"Temp\",\"type\":\"number\",\"min\":0},{\"id\":\"c17\",\"label\":\"Patient Complaint\",\"type\":\"textarea\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c18\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c19\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c20\",\"label\":\"CVD Risk % (>40 Years old)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"c21\",\"label\":\"Primary Diagnosis\",\"type\":\"text\"},{\"id\":\"c22\",\"label\":\"Secondary Diagnosis\",\"type\":\"text\"},{\"id\":\"c23\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c24\",\"label\":\"Regimen Weeks\",\"type\":\"number\",\"min\":0}]},{\"title\":\"Follow-up visits\",\"fields\":[{\"id\":\"c25\",\"label\":\"1st Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c26\",\"label\":\"2nd Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c27\",\"label\":\"3rd Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c28\",\"label\":\"12 Weeks Completed Dose Receive Date\",\"type\":\"date\"},{\"id\":\"c29\",\"label\":\"4th Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c30\",\"label\":\"5th Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c31\",\"label\":\"6th Follow-Up Visit\",\"type\":\"date\"},{\"id\":\"c32\",\"label\":\"24 Weeks Completed Dose Receive Date\",\"type\":\"date\"},{\"id\":\"c33\",\"label\":\"Post-assessment sample collection\",\"type\":\"date\",\"displayLabel\":\"Post-Assessment Sample Collection Date\"},{\"id\":\"c34\",\"label\":\"Post-assessment report on EWARS\",\"type\":\"select\",\"displayLabel\":\"Post-Assessment Report on EWRS\",\"options\":\"ewars\"}]},{\"title\":\"Treatment outcome\",\"fields\":[{\"id\":\"c35\",\"label\":\"Treatment Status\",\"type\":\"select\",\"options\":\"treatment\"},{\"id\":\"c36\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"},{\"id\":\"c37\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c38\",\"label\":\"Remarks\",\"type\":\"textarea\"}]}],\"ageField\":\"c4\",\"clinicalLocation\":{\"community\":\"c9\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c11\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"},\"address\":\"c10\"},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"}},{\"tab\":\"IYCF - Pregnant Women\",\"title\":\"IYCF-E · Pregnant women\",\"description\":\"Pregnancy assessment, measurements and counselling.\",\"department\":\"iycf\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"address\":\"locationDetails\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and beneficiary\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"reportingMonth\",\"label\":\"Reporting month\",\"type\":\"month\"},{\"id\":\"iycfServiceType\",\"label\":\"Service type\",\"type\":\"select\",\"options\":\"iycfService\",\"searchable\":true,\"required\":true},{\"id\":\"beneficiaryType\",\"label\":\"Beneficiary type\",\"type\":\"text\",\"fixed\":\"Pregnant Women (PW)\"},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true,\"displayLabel\":\"Beneficiary name\"},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true,\"ageUnit\":\"years\"},{\"id\":\"beneficiaryAgeCategory\",\"label\":\"Age category\",\"type\":\"calculated\",\"calculation\":\"ageCategory\",\"derivedFrom\":[\"c4\"]},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"calculated\",\"calculation\":\"femaleAgeBand\",\"derivedFrom\":[\"c4\"],\"options\":\"sex\"},{\"id\":\"legacyRegistration\",\"label\":\"Previous register number (if available)\",\"type\":\"text\"}]},{\"title\":\"Location and identifiers\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\",\"required\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostUpazila\",\"label\":\"Host upazila\",\"type\":\"text\"},{\"id\":\"hostUnion\",\"label\":\"Host union / municipality\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Host ward\",\"type\":\"text\"},{\"id\":\"hostVillage\",\"label\":\"Host village / para\",\"type\":\"text\"},{\"id\":\"locationDetails\",\"label\":\"Location details (with consent)\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Pregnancy and nutrition\",\"fields\":[{\"id\":\"pregnancyWeeks\",\"label\":\"Gestational age (weeks)\",\"type\":\"number\",\"min\":0,\"max\":42,\"integer\":true},{\"id\":\"expectedDelivery\",\"label\":\"Expected date of delivery\",\"type\":\"date\"},{\"id\":\"iycfDisability\",\"label\":\"PWD identification\",\"type\":\"select\",\"options\":\"iycfDisability\",\"searchable\":true},{\"id\":\"assessmentType\",\"label\":\"Assessment type\",\"type\":\"select\",\"options\":\"iycfAssessment\",\"searchable\":true},{\"id\":\"ancCount\",\"label\":\"ANC check-up number\",\"type\":\"number\",\"min\":0,\"max\":100,\"integer\":true},{\"id\":\"maternalHeight\",\"label\":\"Mother’s height (cm)\",\"type\":\"number\",\"min\":0,\"max\":300},{\"id\":\"maternalWeight\",\"label\":\"Mother’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":350},{\"id\":\"maternalMuac\",\"label\":\"Mother’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"maternalNutrition\",\"label\":\"Nutritional status\",\"type\":\"select\",\"options\":\"iycfNutritionStatus\",\"searchable\":true},{\"id\":\"counsellingTopic\",\"label\":\"Counselling topic or code\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"iycfFollowUp\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"writingTopic\":\"notes\",\"when\":\"iycfServiceType\",\"whenValue\":\"Follow-up\"}]},{\"title\":\"Clinical details and staff\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"clinicalSite\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"}]}]},{\"tab\":\"IYCF - CIMAMI 0-6 Months\",\"title\":\"CIMAMI · 0–6 months\",\"description\":\"Infant and caregiver assessment and enrolment.\",\"department\":\"iycf\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"address\":\"locationDetails\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and beneficiary\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"reportingMonth\",\"label\":\"Reporting month\",\"type\":\"month\"},{\"id\":\"iycfServiceType\",\"label\":\"Service type\",\"type\":\"select\",\"options\":\"iycfService\",\"searchable\":true,\"required\":true},{\"id\":\"beneficiaryType\",\"label\":\"Beneficiary type\",\"type\":\"text\",\"fixed\":\"Child, 0–6 months\"},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true,\"displayLabel\":\"Beneficiary name\"},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":6,\"required\":true,\"ageUnit\":\"months\"},{\"id\":\"ageInMonthsAndDays\",\"label\":\"Exact age at service\",\"type\":\"calculated\",\"calculation\":\"ageInMonthsAndDays\",\"derivedFrom\":[\"dob\",\"c2\",\"c4\"]},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true,\"searchable\":false},{\"id\":\"legacyRegistration\",\"label\":\"Previous register number (if available)\",\"type\":\"text\"}]},{\"title\":\"Location and identifiers\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\",\"required\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostUpazila\",\"label\":\"Host upazila\",\"type\":\"text\"},{\"id\":\"hostUnion\",\"label\":\"Host union / municipality\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Host ward\",\"type\":\"text\"},{\"id\":\"hostVillage\",\"label\":\"Host village / para\",\"type\":\"text\"},{\"id\":\"locationDetails\",\"label\":\"Location details (with consent)\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Caregiver and enrolment\",\"fields\":[{\"id\":\"caregiver\",\"label\":\"Mother / nurse / caregiver name\",\"type\":\"text\"},{\"id\":\"caregiverAge\",\"label\":\"Caregiver age (years)\",\"type\":\"number\",\"min\":0,\"max\":125},{\"id\":\"caregiverAgeCategory\",\"label\":\"Caregiver age category\",\"type\":\"calculated\",\"calculation\":\"ageCategory\",\"derivedFrom\":[\"caregiverAge\"]},{\"id\":\"caregiverGender\",\"label\":\"Caregiver gender from workbook age rule\",\"type\":\"calculated\",\"calculation\":\"femaleAgeBand\",\"derivedFrom\":[\"caregiverAge\"]},{\"id\":\"fatherName\",\"label\":\"Father / husband name\",\"type\":\"text\"},{\"id\":\"iycfDisability\",\"label\":\"PWD identification\",\"type\":\"select\",\"options\":\"iycfDisability\",\"searchable\":true},{\"id\":\"infChild\",\"label\":\"Registered in INF (child)\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true},{\"id\":\"infMother\",\"label\":\"Registered in INF (mother)\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true},{\"id\":\"pncCount\",\"label\":\"Number of PNC check-ups\",\"type\":\"number\",\"min\":0,\"max\":10,\"integer\":true},{\"id\":\"cmamiEnrolment\",\"label\":\"CMAMI enrolment\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true}]},{\"title\":\"Infant and maternal measurements\",\"fields\":[{\"id\":\"childHeight\",\"label\":\"Child’s length / height (cm)\",\"type\":\"number\",\"min\":0,\"max\":250},{\"id\":\"childWeight\",\"label\":\"Child’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":150},{\"id\":\"childMuac\",\"label\":\"Child’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"oedema\",\"label\":\"Child’s oedema\",\"type\":\"select\",\"options\":\"iycfOedema\",\"searchable\":true},{\"id\":\"childWhz\",\"label\":\"Child’s nutritional status (WHZ)\",\"type\":\"select\",\"options\":\"iycfNutritionStatus\",\"searchable\":true},{\"id\":\"maternalHeight\",\"label\":\"Mother’s height (cm)\",\"type\":\"number\",\"min\":0,\"max\":300},{\"id\":\"maternalWeight\",\"label\":\"Mother’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":350},{\"id\":\"maternalMuac\",\"label\":\"Mother’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"maternalNutrition\",\"label\":\"Mother’s nutritional status from MUAC\",\"type\":\"calculated\",\"calculation\":\"maternalMuac\",\"derivedFrom\":[\"maternalMuac\"]},{\"id\":\"counsellingTopic\",\"label\":\"Counselling topic or code\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"iycfFollowUp\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"writingTopic\":\"notes\",\"when\":\"iycfServiceType\",\"whenValue\":\"Follow-up\"}]},{\"title\":\"Clinical details and staff\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"clinicalSite\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"}]}]},{\"tab\":\"IYCF - Growth Monitoring 24-59\",\"title\":\"Growth monitoring · 24–59 months\",\"description\":\"Growth measurements, nutrition status and counselling.\",\"department\":\"iycf\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"address\":\"locationDetails\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and beneficiary\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"reportingMonth\",\"label\":\"Reporting month\",\"type\":\"month\"},{\"id\":\"iycfServiceType\",\"label\":\"Service type\",\"type\":\"select\",\"options\":\"iycfService\",\"searchable\":true,\"required\":true},{\"id\":\"beneficiaryType\",\"label\":\"Beneficiary type\",\"type\":\"text\",\"fixed\":\"Child, 24–59 months\"},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true,\"displayLabel\":\"Beneficiary name\"},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":24,\"max\":59,\"required\":true,\"ageUnit\":\"months\"},{\"id\":\"ageInMonthsAndDays\",\"label\":\"Exact age at service\",\"type\":\"calculated\",\"calculation\":\"ageInMonthsAndDays\",\"derivedFrom\":[\"dob\",\"c2\",\"c4\"]},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true,\"searchable\":false},{\"id\":\"legacyRegistration\",\"label\":\"Previous register number (if available)\",\"type\":\"text\"}]},{\"title\":\"Location and identifiers\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\",\"required\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostUpazila\",\"label\":\"Host upazila\",\"type\":\"text\"},{\"id\":\"hostUnion\",\"label\":\"Host union / municipality\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Host ward\",\"type\":\"text\"},{\"id\":\"hostVillage\",\"label\":\"Host village / para\",\"type\":\"text\"},{\"id\":\"locationDetails\",\"label\":\"Location details (with consent)\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Growth monitoring\",\"fields\":[{\"id\":\"householdNumber\",\"label\":\"Household number (host, if applicable)\",\"type\":\"text\",\"when\":\"c9\",\"whenValue\":\"HC\"},{\"id\":\"caregiver\",\"label\":\"Mother / nurse / caregiver name\",\"type\":\"text\"},{\"id\":\"fatherName\",\"label\":\"Father / husband name\",\"type\":\"text\"},{\"id\":\"iycfDisability\",\"label\":\"PWD identification\",\"type\":\"select\",\"options\":\"iycfDisability\",\"searchable\":true},{\"id\":\"registeredInf\",\"label\":\"Registered in INF\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true},{\"id\":\"childHeight\",\"label\":\"Child’s length / height (cm)\",\"type\":\"number\",\"min\":0,\"max\":250},{\"id\":\"childWeight\",\"label\":\"Child’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":150},{\"id\":\"childMuac\",\"label\":\"Child’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"oedema\",\"label\":\"Child’s oedema\",\"type\":\"select\",\"options\":\"iycfOedema\",\"searchable\":true},{\"id\":\"childWhz\",\"label\":\"Child’s nutritional status (WHZ)\",\"type\":\"select\",\"options\":\"iycfNutritionStatus\",\"searchable\":true},{\"id\":\"childMuacStatus\",\"label\":\"Child’s nutritional status from MUAC\",\"type\":\"calculated\",\"calculation\":\"childMuac\",\"derivedFrom\":[\"childMuac\"]},{\"id\":\"counsellingTopic\",\"label\":\"Counselling topic or code\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"iycfFollowUp\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"writingTopic\":\"notes\",\"when\":\"iycfServiceType\",\"whenValue\":\"Follow-up\"}]},{\"title\":\"Clinical details and staff\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"clinicalSite\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"}]}]},{\"tab\":\"IYCF - Child 6-23 Months\",\"title\":\"IYCF-E · 6–23 months\",\"description\":\"Feeding assessment, growth measurements and counselling.\",\"department\":\"iycf\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"address\":\"locationDetails\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and beneficiary\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"reportingMonth\",\"label\":\"Reporting month\",\"type\":\"month\"},{\"id\":\"iycfServiceType\",\"label\":\"Service type\",\"type\":\"select\",\"options\":\"iycfService\",\"searchable\":true,\"required\":true},{\"id\":\"beneficiaryType\",\"label\":\"Beneficiary type\",\"type\":\"text\",\"fixed\":\"Child, 6–23 months\"},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true,\"displayLabel\":\"Beneficiary name\"},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":6,\"max\":23,\"required\":true,\"ageUnit\":\"months\"},{\"id\":\"ageInMonthsAndDays\",\"label\":\"Exact age at service\",\"type\":\"calculated\",\"calculation\":\"ageInMonthsAndDays\",\"derivedFrom\":[\"dob\",\"c2\",\"c4\"]},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true,\"searchable\":false},{\"id\":\"legacyRegistration\",\"label\":\"Previous register number (if available)\",\"type\":\"text\"}]},{\"title\":\"Location and identifiers\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\",\"required\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostUpazila\",\"label\":\"Host upazila\",\"type\":\"text\"},{\"id\":\"hostUnion\",\"label\":\"Host union / municipality\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Host ward\",\"type\":\"text\"},{\"id\":\"hostVillage\",\"label\":\"Host village / para\",\"type\":\"text\"},{\"id\":\"locationDetails\",\"label\":\"Location details (with consent)\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Caregiver and assessment\",\"fields\":[{\"id\":\"householdNumber\",\"label\":\"Household number (host, if applicable)\",\"type\":\"text\",\"when\":\"c9\",\"whenValue\":\"HC\"},{\"id\":\"caregiver\",\"label\":\"Mother / nurse / caregiver name\",\"type\":\"text\"},{\"id\":\"caregiverAge\",\"label\":\"Caregiver age (years)\",\"type\":\"number\",\"min\":0,\"max\":125},{\"id\":\"caregiverAgeCategory\",\"label\":\"Caregiver age category\",\"type\":\"calculated\",\"calculation\":\"ageCategory\",\"derivedFrom\":[\"caregiverAge\"]},{\"id\":\"caregiverGender\",\"label\":\"Caregiver gender from workbook age rule\",\"type\":\"calculated\",\"calculation\":\"femaleAgeBand\",\"derivedFrom\":[\"caregiverAge\"]},{\"id\":\"fatherName\",\"label\":\"Father / husband name\",\"type\":\"text\"},{\"id\":\"iycfDisability\",\"label\":\"PWD identification\",\"type\":\"select\",\"options\":\"iycfDisability\",\"searchable\":true},{\"id\":\"fullAssessment\",\"label\":\"Underwent full IYCF assessment\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true},{\"id\":\"registeredInf\",\"label\":\"Registered in INF\",\"type\":\"select\",\"options\":\"yesno\",\"searchable\":true}]},{\"title\":\"Child and maternal measurements\",\"fields\":[{\"id\":\"childHeight\",\"label\":\"Child’s length / height (cm)\",\"type\":\"number\",\"min\":0,\"max\":250},{\"id\":\"childWeight\",\"label\":\"Child’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":150},{\"id\":\"childMuac\",\"label\":\"Child’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"oedema\",\"label\":\"Child’s oedema\",\"type\":\"select\",\"options\":\"iycfOedema\",\"searchable\":true},{\"id\":\"childWhz\",\"label\":\"Child’s nutritional status (WHZ)\",\"type\":\"select\",\"options\":\"iycfNutritionStatus\",\"searchable\":true},{\"id\":\"childMuacStatus\",\"label\":\"Child’s nutritional status from MUAC\",\"type\":\"calculated\",\"calculation\":\"childMuac\",\"derivedFrom\":[\"childMuac\"]},{\"id\":\"maternalHeight\",\"label\":\"Mother’s height (cm)\",\"type\":\"number\",\"min\":0,\"max\":300},{\"id\":\"maternalWeight\",\"label\":\"Mother’s weight (kg)\",\"type\":\"number\",\"min\":0,\"max\":350},{\"id\":\"maternalMuac\",\"label\":\"Mother’s MUAC (cm)\",\"type\":\"number\",\"min\":0,\"max\":100},{\"id\":\"maternalNutrition\",\"label\":\"Mother’s nutritional status from MUAC\",\"type\":\"calculated\",\"calculation\":\"maternalMuac\",\"derivedFrom\":[\"maternalMuac\"]},{\"id\":\"counsellingTopic\",\"label\":\"Counselling topic or code\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"iycfFollowUp\",\"label\":\"Follow-up outcome / date\",\"type\":\"textarea\",\"writingTopic\":\"notes\",\"when\":\"iycfServiceType\",\"whenValue\":\"Follow-up\"}]},{\"title\":\"Clinical details and staff\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"clinicalSite\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"}]}]},{\"tab\":\"IYCF - Referral Out\",\"title\":\"IYCF-E · Referral out\",\"description\":\"Outgoing referrals and follow-up outcomes.\",\"department\":\"iycf\",\"ageField\":\"c4\",\"serviceDateField\":\"c2\",\"clinicalLocation\":{\"community\":\"c9\",\"address\":\"locationDetails\",\"refugee\":{\"upazila\":\"refugeeUpazila\",\"camp\":\"c12\",\"block\":\"campBlock\",\"subblock\":\"campSubBlock\",\"household\":\"c11\"},\"host\":{\"upazila\":\"hostUpazila\",\"union\":\"hostUnion\",\"ward\":\"hostWard\",\"village\":\"hostVillage\"}},\"clinicalIdentity\":{\"progress\":\"c7\",\"fcn\":\"c6\",\"hostType\":\"hostIdType\",\"nid\":\"hostNid\",\"birthRegistration\":\"hostBirthRegistration\",\"holding\":\"hostHolding\"},\"groups\":[{\"title\":\"Visit and beneficiary\",\"fields\":[{\"id\":\"c1\",\"label\":\"Register serial number\",\"type\":\"serial\"},{\"id\":\"patientId\",\"label\":\"Patient ID\",\"type\":\"patientId\"},{\"id\":\"c2\",\"label\":\"Date\",\"type\":\"date\",\"required\":true,\"past\":true,\"displayLabel\":\"Date of service\"},{\"id\":\"reportingMonth\",\"label\":\"Reporting month\",\"type\":\"month\"},{\"id\":\"iycfServiceType\",\"label\":\"Service type\",\"type\":\"select\",\"options\":\"iycfService\",\"searchable\":true,\"required\":true},{\"id\":\"c3\",\"label\":\"Patient name\",\"type\":\"text\",\"required\":true,\"displayLabel\":\"Beneficiary name\"},{\"id\":\"dob\",\"label\":\"Date of birth\",\"type\":\"date\",\"past\":true},{\"id\":\"c4\",\"label\":\"Age\",\"type\":\"age\",\"min\":0,\"max\":125,\"required\":true},{\"id\":\"c5\",\"label\":\"Sex\",\"type\":\"select\",\"options\":\"sex\",\"required\":true,\"searchable\":false},{\"id\":\"legacyRegistration\",\"label\":\"Previous register number (if available)\",\"type\":\"text\"}]},{\"title\":\"Location and identifiers\",\"fields\":[{\"id\":\"c9\",\"label\":\"Type of Community\",\"type\":\"select\",\"options\":\"community\",\"required\":true},{\"id\":\"refugeeUpazila\",\"label\":\"Refugee Upazila\",\"type\":\"select\",\"options\":\"refugeeUpazilas\",\"locationExtension\":true},{\"id\":\"c12\",\"label\":\"Camp/Upazila\",\"type\":\"text\",\"campLocation\":\"camp\"},{\"id\":\"campBlock\",\"label\":\"Block\",\"type\":\"text\",\"campLocation\":\"block\"},{\"id\":\"campSubBlock\",\"label\":\"Sub-block\",\"type\":\"text\",\"campLocation\":\"subblock\"},{\"id\":\"c11\",\"label\":\"Houshold Number/ Union\",\"type\":\"text\"},{\"id\":\"hostUpazila\",\"label\":\"Host upazila\",\"type\":\"text\"},{\"id\":\"hostUnion\",\"label\":\"Host union / municipality\",\"type\":\"text\"},{\"id\":\"hostWard\",\"label\":\"Host ward\",\"type\":\"text\"},{\"id\":\"hostVillage\",\"label\":\"Host village / para\",\"type\":\"text\"},{\"id\":\"locationDetails\",\"label\":\"Location details (with consent)\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"c6\",\"label\":\"FCN/ Holding no.\",\"type\":\"text\"},{\"id\":\"c7\",\"label\":\"Progress ID / NID / Birth Certificate\",\"type\":\"text\"},{\"id\":\"hostIdType\",\"label\":\"Identification type\",\"type\":\"select\",\"identityExtension\":true,\"options\":\"hostIdentification\"},{\"id\":\"hostNid\",\"label\":\"NID number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostBirthRegistration\",\"label\":\"Birth registration number\",\"type\":\"text\",\"identityExtension\":true,\"inputMode\":\"numeric\"},{\"id\":\"hostHolding\",\"label\":\"Holding Number (Optional)\",\"sheetLabel\":\"Holding Number\",\"type\":\"text\",\"identityExtension\":true}]},{\"title\":\"Referral details\",\"fields\":[{\"id\":\"referralNumber\",\"label\":\"Number on referral form\",\"type\":\"text\"},{\"id\":\"referralTime\",\"label\":\"Time\",\"type\":\"time\"},{\"id\":\"attendant\",\"label\":\"Attendant name\",\"type\":\"text\"},{\"id\":\"attendantPhone\",\"label\":\"Attendant contact number\",\"type\":\"text\",\"inputMode\":\"tel\"},{\"id\":\"referralDiagnosis\",\"label\":\"Diagnosis\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"referralReason\",\"label\":\"Reason for referral\",\"type\":\"textarea\",\"writingTopic\":\"notes\"},{\"id\":\"referralHospital\",\"label\":\"Referral hospital\",\"type\":\"text\"},{\"id\":\"referralName\",\"label\":\"Referral name\",\"type\":\"text\"},{\"id\":\"referralOutcome\",\"label\":\"Follow-up outcome\",\"type\":\"textarea\",\"writingTopic\":\"notes\"}]},{\"title\":\"Clinical details and staff\",\"fields\":[{\"id\":\"c20\",\"label\":\"Chief complaint\",\"type\":\"textarea\",\"displayLabel\":\"Patient Complaint\"},{\"id\":\"historyChoice\",\"label\":\"Past / Family History\",\"type\":\"select\",\"options\":\"yesno\"},{\"id\":\"c21\",\"label\":\"Past/ Family History\",\"type\":\"textarea\",\"displayLabel\":\"History details\",\"when\":\"historyChoice\"},{\"id\":\"c22\",\"label\":\"Lab Investigation/ Examination findings\",\"type\":\"textarea\"},{\"id\":\"c25\",\"label\":\"Disease-01\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c26\",\"label\":\"Disease-02\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c27\",\"label\":\"Disease-03\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c28\",\"label\":\"Disease-04\",\"type\":\"select\",\"options\":\"disease\",\"searchable\":true},{\"id\":\"c30\",\"label\":\"Medication\",\"type\":\"textarea\",\"medicationPicker\":true},{\"id\":\"c32\",\"label\":\"Clinician on that date\",\"type\":\"select\",\"options\":\"clinician\",\"searchable\":true},{\"id\":\"c33\",\"label\":\"Patient Status (Color)\",\"type\":\"select\",\"options\":\"status\"},{\"id\":\"c34\",\"label\":\"Registrar\",\"type\":\"select\",\"options\":\"registrar\",\"searchable\":true},{\"id\":\"c35\",\"label\":\"Remarks\",\"type\":\"textarea\"},{\"id\":\"clinicalSite\",\"label\":\"Clinical site\",\"type\":\"text\",\"fixed\":\"MCH\"}]}]}],\"options\":{\"sex\":[{\"value\":\"Boy\",\"label\":\"Boy\"},{\"value\":\"Girl\",\"label\":\"Girl\"},{\"value\":\"Male\",\"label\":\"Male\"},{\"value\":\"Female\",\"label\":\"Female\"},{\"value\":\"GDP\",\"label\":\"GDP\"}],\"disability\":[{\"value\":\"Vision\",\"label\":\"Vision\"},{\"value\":\"Hearing\",\"label\":\"Hearing\"},{\"value\":\"Mobility / Walking\",\"label\":\"Mobility / Walking\"},{\"value\":\"Cognition / Remembering\",\"label\":\"Cognition / Remembering\"},{\"value\":\"Self-care\",\"label\":\"Self-care\"},{\"value\":\"Communication\",\"label\":\"Communication\"},{\"value\":\"Not applicable\",\"label\":\"Not applicable\"}],\"disease\":[{\"value\":\"URTI\",\"label\":\"URTI\"},{\"value\":\"Pneumonia\",\"label\":\"Pneumonia\"},{\"value\":\"LRTI\",\"label\":\"LRTI\"},{\"value\":\"Skin diseases\",\"label\":\"Skin diseases\"},{\"value\":\"Acute watery diarrhoea\",\"label\":\"Acute watery diarrhoea\"},{\"value\":\"Gastroenteric problems/PUD\",\"label\":\"Gastroenteric problems/PUD\"},{\"value\":\"Musculoskeletal problem\",\"label\":\"Musculoskeletal problem\"},{\"value\":\"Generalised weakness\",\"label\":\"Generalised weakness\"},{\"value\":\"Urinary tract infection\",\"label\":\"Urinary tract infection\"},{\"value\":\"Others\",\"label\":\"Others\"},{\"value\":\"Measles / rubella\",\"label\":\"Measles / rubella\"},{\"value\":\"Hepatobiliary Diseases\",\"label\":\"Hepatobiliary Diseases\"},{\"value\":\"Eye infection\",\"label\":\"Eye infection\"},{\"value\":\"Eye problem- Acute Eye Injury\",\"label\":\"Eye problem- Acute Eye Injury\"},{\"value\":\"Eye problem Other\",\"label\":\"Eye problem Other\"},{\"value\":\"Ear infection\",\"label\":\"Ear infection\"},{\"value\":\"Intestinal parasitosis\",\"label\":\"Intestinal parasitosis\"},{\"value\":\"Gynaecological disease\",\"label\":\"Gynaecological disease\"},{\"value\":\"Physical assault (Non-GBV)\",\"label\":\"Physical assault (Non-GBV)\"},{\"value\":\"Chicken Pox\",\"label\":\"Chicken Pox\"},{\"value\":\"Dengue (Suspected)\",\"label\":\"Dengue (Suspected)\"},{\"value\":\"Dengue (Confirmed)\",\"label\":\"Dengue (Confirmed)\"},{\"value\":\"Acute bloody diarrhoea\",\"label\":\"Acute bloody diarrhoea\"},{\"value\":\"Mumps\",\"label\":\"Mumps\"},{\"value\":\"Abscess\",\"label\":\"Abscess\"},{\"value\":\"Arthritis\",\"label\":\"Arthritis\"},{\"value\":\"Acute Conditions\",\"label\":\"Acute Conditions\"},{\"value\":\"Dental related complaint\",\"label\":\"Dental related complaint\"},{\"value\":\"Diarrhoea: other\",\"label\":\"Diarrhoea: other\"},{\"value\":\"Acute flaccid paralysis\",\"label\":\"Acute flaccid paralysis\"},{\"value\":\"Meningitis\",\"label\":\"Meningitis\"},{\"value\":\"Acute jaundice syndrome\",\"label\":\"Acute jaundice syndrome\"},{\"value\":\"Hemorrhagic fever\",\"label\":\"Hemorrhagic fever\"},{\"value\":\"Neonatal tetanus\",\"label\":\"Neonatal tetanus\"},{\"value\":\"Tetanus (Adult)\",\"label\":\"Tetanus (Adult)\"},{\"value\":\"Malaria (Suspected)\",\"label\":\"Malaria (Suspected)\"},{\"value\":\"Malaria (Confirmed)\",\"label\":\"Malaria (Confirmed)\"},{\"value\":\"Unexplained fever>38.5oC (101oF)\",\"label\":\"Unexplained fever>38.5oC (101oF)\"},{\"value\":\"SAM with complications\",\"label\":\"SAM with complications\"},{\"value\":\"SAM without complications\",\"label\":\"SAM without complications\"},{\"value\":\"Injuries / Wounds\",\"label\":\"Injuries / Wounds\"},{\"value\":\"Accidents (Including Road accidents)\",\"label\":\"Accidents (Including Road accidents)\"},{\"value\":\"Acute encephalitis syndrome\",\"label\":\"Acute encephalitis syndrome\"},{\"value\":\"AIDS (suspected or confirmed)\",\"label\":\"AIDS (suspected or confirmed)\"},{\"value\":\"Allergic reaction\",\"label\":\"Allergic reaction\"},{\"value\":\"Anaemia\",\"label\":\"Anaemia\"},{\"value\":\"Bites (Dogs)\",\"label\":\"Bites (Dogs)\"},{\"value\":\"Bites (Snake)\",\"label\":\"Bites (Snake)\"},{\"value\":\"Bites (Others)\",\"label\":\"Bites (Others)\"},{\"value\":\"Burns\",\"label\":\"Burns\"},{\"value\":\"Cancer\",\"label\":\"Cancer\"},{\"value\":\"Cardiovascular Disease\",\"label\":\"Cardiovascular Disease\"},{\"value\":\"Cerebrovascular Diseases\",\"label\":\"Cerebrovascular Diseases\"},{\"value\":\"Epilepsy\",\"label\":\"Epilepsy\"},{\"value\":\"Headache/ unspecific Symptom\",\"label\":\"Headache/ unspecific Symptom\"},{\"value\":\"MAM with Complication\",\"label\":\"MAM with Complication\"},{\"value\":\"MAM without complications\",\"label\":\"MAM without complications\"},{\"value\":\"Pertussis\",\"label\":\"Pertussis\"},{\"value\":\"Renal Diseases\",\"label\":\"Renal Diseases\"},{\"value\":\"STI\",\"label\":\"STI\"},{\"value\":\"Suspected COVID-19\",\"label\":\"Suspected COVID-19\"},{\"value\":\"Thyroid Diseases\",\"label\":\"Thyroid Diseases\"},{\"value\":\"Tuberculosis (Known case)\",\"label\":\"Tuberculosis (Known case)\"},{\"value\":\"Tuberculosis (Suspected)\",\"label\":\"Tuberculosis (Suspected)\"},{\"value\":\"Typhoid fever (suspected)\",\"label\":\"Typhoid fever (suspected)\"},{\"value\":\"Wound Infection (Post Operative)\",\"label\":\"Wound Infection (Post Operative)\"},{\"value\":\"Cholera\",\"label\":\"Cholera\"},{\"value\":\"Chronic Condition\",\"label\":\"Chronic Condition\"},{\"value\":\"Congenital Diseases\",\"label\":\"Congenital Diseases\"},{\"value\":\"Diphtheria\",\"label\":\"Diphtheria\"},{\"value\":\"Alcohol or other substance use disorder\",\"label\":\"Alcohol or other substance use disorder\"},{\"value\":\"Dementia or delirium\",\"label\":\"Dementia or delirium\"},{\"value\":\"Epilepsy or seizure\",\"label\":\"Epilepsy or seizure\"},{\"value\":\"Developmental disorder or intellectual disability\",\"label\":\"Developmental disorder or intellectual disability\"},{\"value\":\"Medically unexplained somatic complaint\",\"label\":\"Medically unexplained somatic complaint\"},{\"value\":\"Moderate to severe emotional disorder\",\"label\":\"Moderate to severe emotional disorder\"},{\"value\":\"Psychosis (including bipolar disorder)\",\"label\":\"Psychosis (including bipolar disorder)\"},{\"value\":\"Self-harm or suicidal thoughts/Suicide\",\"label\":\"Self-harm or suicidal thoughts/Suicide\"},{\"value\":\"Other psychological complaint\",\"label\":\"Other psychological complaint\"},{\"value\":\"Not Applicable\",\"label\":\"Not Applicable\"}],\"ncd\":[{\"value\":\"COPD\",\"label\":\"COPD\"},{\"value\":\"Asthma\",\"label\":\"Asthma\"},{\"value\":\"Diabetes (DM)\",\"label\":\"Diabetes (DM)\"},{\"value\":\"Hypertension (HTN)\",\"label\":\"Hypertension (HTN)\"},{\"value\":\"Cardiovascular Disease\",\"label\":\"Cardiovascular Disease\"},{\"value\":\"Not Applicable\",\"label\":\"Not Applicable\"}],\"yesno\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"No\",\"label\":\"No\"}],\"binary\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"No\",\"label\":\"No\"},{\"value\":\"NM\",\"label\":\"NM\"}],\"tobacco\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"No\",\"label\":\"No\"}],\"referral\":[{\"value\":\"Diagnostic Testing\",\"label\":\"Diagnostic Testing\"},{\"value\":\"Surgical Service\",\"label\":\"Surgical Service\"},{\"value\":\"Medical Service\",\"label\":\"Medical Service\"},{\"value\":\"N/A\",\"label\":\"N/A\"}],\"status\":[{\"value\":\"Red\",\"label\":\"Red · High priority\"},{\"value\":\"Yellow\",\"label\":\"Yellow · Medium priority\"},{\"value\":\"Green\",\"label\":\"Green · Low priority\"}],\"consultation\":[{\"value\":\"NC\",\"label\":\"New consultation (NC)\"},{\"value\":\"FC\",\"label\":\"Follow-up consultation (FC)\"}],\"community\":[{\"value\":\"RC\",\"label\":\"Rohingya community (RC)\"},{\"value\":\"HC\",\"label\":\"Host community (HC)\"}],\"clinician\":[{\"value\":\"Dr. Sadia Afsana Tahin\",\"label\":\"Dr. Sadia Afsana Tahin\"},{\"value\":\"Dr. Mamunur Rashid\",\"label\":\"Dr. Mamunur Rashid\"},{\"value\":\"Dr. Rashedul Islam\",\"label\":\"Dr. Rashedul Islam\"},{\"value\":\"Dr. Sadman Sifat\",\"label\":\"Dr. Sadman Sifat\"},{\"value\":\"Dr. Rozi Nahar\",\"label\":\"Dr. Rozi Nahar\"},{\"value\":\"Dr. Sonalika Mahmud\",\"label\":\"Dr. Sonalika Mahmud\"},{\"value\":\"Dr. Mumtahina Mumu\",\"label\":\"Dr. Mumtahina Mumu\"},{\"value\":\"Dr. Sagar Sharma\",\"label\":\"Dr. Sagar Sharma\"},{\"value\":\"Dr. Mahbuba Akter\",\"label\":\"Dr. Mahbuba Akter\"},{\"value\":\"MA Fazlul Hoque\",\"label\":\"MA Fazlul Hoque\"},{\"value\":\"MA Noor Nobi\",\"label\":\"MA Noor Nobi\"},{\"value\":\"MA Riyanka Sarker\",\"label\":\"MA Riyanka Sarker\"},{\"value\":\"MA Salma Akter\",\"label\":\"MA Salma Akter\"},{\"value\":\"MA Shohel Rana\",\"label\":\"MA Shohel Rana\"},{\"value\":\"Nurse Jayson Baskey\",\"label\":\"Nurse Jayson Baskey\"},{\"value\":\"Dr. Russel Uddin\",\"label\":\"Dr. Russel Uddin\"},{\"value\":\"Nur. Tory Khatun\",\"label\":\"Nur. Tory Khatun\"},{\"value\":\"Nur. Tona Chakma\",\"label\":\"Nur. Tona Chakma\"},{\"value\":\"OT Inc. Md Akramuzzaman\",\"label\":\"OT Inc. Md Akramuzzaman\"},{\"value\":\"Nur. Noel Mandol\",\"label\":\"Nur. Noel Mandol\"},{\"value\":\"MA Abu Saleh\",\"label\":\"MA Abu Saleh\"},{\"value\":\"MA Nasir Uddin\",\"label\":\"MA Nasir Uddin\"},{\"value\":\"Nurse Tamil Hossain\",\"label\":\"Nurse Tamil Hossain\"},{\"value\":\"Dr. Bipasha Chambugong\",\"label\":\"Dr. Bipasha Chambugong\"},{\"value\":\"Dr. Md Rabiul Hasan Khandaker\",\"label\":\"Dr. Md Rabiul Hasan Khandaker\"},{\"value\":\"Dr. Laila Alam\",\"label\":\"Dr. Laila Alam\"},{\"value\":\"Dr. Rehena Sultana Keya\",\"label\":\"Dr. Rehena Sultana Keya\"},{\"value\":\"Dr. Namira Rahman\",\"label\":\"Dr. Namira Rahman\"},{\"value\":\"MA Naeem Ahmed\",\"label\":\"MA Naeem Ahmed\"},{\"value\":\"Dr. Fatema Binte Maksud\",\"label\":\"Dr. Fatema Binte Maksud\"},{\"value\":\"Dr. Fatema Rahman\",\"label\":\"Dr. Fatema Rahman\"},{\"value\":\"Dr. Tahmina Akter\",\"label\":\"Dr. Tahmina Akter\"},{\"value\":\"Dr. Sumaiya Zinnat Prova\",\"label\":\"Dr. Sumaiya Zinnat Prova\"},{\"value\":\"Dr. Mehedi Hasan\",\"label\":\"Dr. Mehedi Hasan\"},{\"value\":\"Dr. Nafiul Alam\",\"label\":\"Dr. Nafiul Alam\"},{\"value\":\"Dr. Shohag\",\"label\":\"Dr. Shohag\"},{\"value\":\"Dr. Abu Mahmud Rayhan\",\"label\":\"Dr. Abu Mahmud Rayhan\"},{\"value\":\"Dr. Ohidul Islam\",\"label\":\"Dr. Ohidul Islam\"},{\"value\":\"Dr. Raihan Zannat\",\"label\":\"Dr. Raihan Zannat\"},{\"value\":\"Dr. Priunka Dutta\",\"label\":\"Dr. Priunka Dutta\"},{\"value\":\"Dr. Debasree Das\",\"label\":\"Dr. Debasree Das\"},{\"value\":\"Dr. Md Tajwar Rahman Khan\",\"label\":\"Dr. Md Tajwar Rahman Khan\"},{\"value\":\"MA Joyonto Biswas\",\"label\":\"MA Joyonto Biswas\"}],\"registrar\":[{\"value\":\"Biswajit Chandra Paul\",\"label\":\"Biswajit Chandra Paul\"},{\"value\":\"Harun Rashid\",\"label\":\"Harun Rashid\"},{\"value\":\"Hridoy Karmakar\",\"label\":\"Hridoy Karmakar\"},{\"value\":\"Omme Sufina\",\"label\":\"Omme Sufina\"},{\"value\":\"Raihan Riaz\",\"label\":\"Raihan Riaz\"},{\"value\":\"Saiful Islam\",\"label\":\"Saiful Islam\"},{\"value\":\"Shah Imran Nayem\",\"label\":\"Shah Imran Nayem\"},{\"value\":\"Tonmoy Dey\",\"label\":\"Tonmoy Dey\"},{\"value\":\"Var Mawi Kim\",\"label\":\"Var Mawi Kim\"},{\"value\":\"Younus Arfat\",\"label\":\"Younus Arfat\"},{\"value\":\"Zamal Uddin Babul\",\"label\":\"Zamal Uddin Babul\"}],\"cvdChoice\":[{\"value\":\"Yes\",\"label\":\"Yes\"},{\"value\":\"Not Applicable\",\"label\":\"Not Applicable\"}],\"ewars\":[{\"value\":\"Reported\",\"label\":\"Reported\"},{\"value\":\"Not Reported Yet\",\"label\":\"Not Reported Yet\"}],\"treatment\":[{\"value\":\"Ongoing\",\"label\":\"Ongoing\"},{\"value\":\"Completed\",\"label\":\"Completed\"}],\"refugeeUpazilas\":[{\"label\":\"Teknaf\",\"value\":\"Teknaf\"},{\"label\":\"Ukhiya\",\"value\":\"Ukhiya\"}],\"hostIdentification\":[{\"value\":\"NID\",\"label\":\"National ID (NID)\"},{\"value\":\"Birth registration\",\"label\":\"Birth registration\"}],\"iycfService\":[{\"label\":\"New\",\"value\":\"New\"},{\"label\":\"Follow-up\",\"value\":\"Follow-up\"}],\"iycfDisability\":[{\"label\":\"Hearing\",\"value\":\"Hearing\"},{\"label\":\"Walking\",\"value\":\"Walking\"},{\"label\":\"Remembering\",\"value\":\"Remembering\"},{\"label\":\"Self-care\",\"value\":\"Self-care\"},{\"label\":\"Communication\",\"value\":\"Communication\"},{\"label\":\"Seeing\",\"value\":\"Seeing\"},{\"label\":\"No\",\"value\":\"No\"}],\"iycfOedema\":[{\"label\":\"No\",\"value\":\"No\"},{\"label\":\"+\",\"value\":\"+\"},{\"label\":\"++\",\"value\":\"++\"},{\"label\":\"+++\",\"value\":\"+++\"}],\"iycfAssessment\":[{\"label\":\"Only Rapid Assessment\",\"value\":\"Only Rapid Assessment\"},{\"label\":\"Full Assessment\",\"value\":\"Full Assessment\"}],\"iycfNutritionStatus\":[{\"label\":\"Severe Acute Malnutrition (SAM)\",\"value\":\"Severe Acute Malnutrition (SAM)\"},{\"label\":\"Moderate Acute Malnutrition (MAM)\",\"value\":\"Moderate Acute Malnutrition (MAM)\"},{\"label\":\"Normal Nutritional Status\",\"value\":\"Normal Nutritional Status\"},{\"label\":\"Overweight\",\"value\":\"Overweight\"}]}};",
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
  "  complaint: ['Patient reports ', 'The symptoms began ', 'রোগী জানান যে '],",
  "  history: ['Relevant medical history includes ', 'Family history includes ', 'পূর্বের চিকিৎসার ইতিহাসে '],",
  "  followup: ['At follow-up, the patient reported ', 'The next review is scheduled for ', 'ফলো-আপে রোগী জানান যে '],",
  "  findings: ['On examination, ', 'Investigation results showed ', 'পরীক্ষায় দেখা গেছে যে '],",
  "  referral: ['The patient was referred for ', 'Services provided included ', 'রোগীকে রেফার করা হয়েছে '],",
  "  notes: ['Additional observations include ', 'অতিরিক্ত পর্যবেক্ষণ '],",
  "  caption: ['The photo shows ', 'ছবিতে দেখা যাচ্ছে '],",
  "  story: ['The team conducted ', 'The photo was taken during ', 'এই ছবির পেছনের গল্প হলো ']",
  "};",
  "",
  "const writingWords = [...new Set([",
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
  "    englishDictionaryRequest = fetch('https://tech4phd.github.io/dataverse/media/english-words-v1.txt', {credentials: 'omit'})",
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
  "    if (handoff?.expires > Date.now() && handoff.session?.token &&",
  "        /^[\\w-]{43}$/.test(handoff.session.token) && ['chw', 'admin'].includes(handoff.session.role)) {",
  "      return handoff.session;",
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
  "    const { appsScriptUrl, iycfAppsScriptUrl } = config;",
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
  "function show(section) {",
  "  if (saving) return;",
  "  currentSection = section;",
  "  for (const id of ['landing', 'workspace', 'guide']) byId(id).hidden = id !== section;",
  "  syncBackground();",
  "  if (section === 'workspace') byId('form-title').focus();",
  "  if (section === 'guide') byId('guide-title').focus();",
  "}",
  "",
  "const registerSections = [",
  "  { title: 'OPD', myEditRequests: true, description: 'Outpatient consultations, screening and follow-up care.', sections: [",
  "    { title: 'General OPD', description: 'General consultations, referrals and existing specialty registers.',",
  "      registers: ['OPD', 'NCD', 'Referred In', 'Referred Out', 'PWD', 'Circumcision', 'Hep-C'] },",
  "    { title: 'SRH-OPD', description: 'Sexual and reproductive health consultations and referrals.' },",
  "    { title: 'EPI', description: 'Routine immunization and vaccination follow-up.' },",
  "    { title: 'IYCF-E', department: 'iycf', description: 'Infant and Young Child Feeding in Emergencies, including feeding counselling and support.' },",
  "    { title: 'Rehabilitation', description: 'Functional assessment, therapy and rehabilitation follow-up.' }",
  "  ] },",
  "  { title: 'IPD', description: 'Inpatient admissions, ward care and discharge.' },",
  "  { title: 'Emergency Unit', description: 'Triage, urgent treatment and emergency referrals.' },",
  "  { title: 'SCANU', description: 'Special Care Newborn Unit for newborn monitoring and care.' },",
  "  { title: 'OT', description: 'Operation theatre procedures and perioperative care.' },",
  "  { title: 'Maternity Department', description: 'Antenatal care, labour, delivery and postnatal care.' },",
  "  { title: 'MHPSS', description: 'Mental health and psychosocial support, including counselling and referrals.' },",
  "  { title: 'CHW', description: 'Community health worker outreach, household visits and referrals.' },",
  "  { title: 'Lab', description: 'Laboratory test requests, specimen collection and results.' }",
  "];",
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
  "      if (section.myEditRequests && patientWorkflowReady && !(adminWorkflowReady && session.canManageRecords === true) &&",
  "          section.sections.some(child => child.registers?.some(tab => session.permissions[tab]?.write))) {",
  "        const actions = node('div', '', 'actions register-section-empty');",
  "        const button = node('button', 'My edit requests', 'button');",
  "        button.type = 'button';",
  "        button.addEventListener('click', () => {",
  "          if (session === operator) showEditRequests(false);",
  "        });",
  "        actions.append(button);",
  "        details.append(actions);",
  "      }",
  "      const children = node('div', '', 'register-subsections');",
  "      children.append(...section.sections.map(renderSection));",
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
  "    if (section.department === 'iycf' && cards.childElementCount) {",
  "      const actions = node('div', '', 'actions register-section-empty');",
  "      for (const [visible, review, label] of [",
  "        [session.canReviewEdits === true, true, 'Review IYCF-E edit requests'],",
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
  "    if (section.department === 'iycf') details.append(accessStatus);",
  "    details.append(cards.childElementCount ? cards : node('p',",
  "      tabs.length ? 'No forms available to your account.' : 'No forms are configured for this section.',",
  "      'register-section-empty muted'));",
  "    return details;",
  "  }",
  "  byId('cards').replaceChildren(...registerSections.map(renderSection));",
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
  "      control.placeholder = 'Calculated from weight and height';",
  "    }",
  "  }",
  "  if (control.tagName === 'TEXTAREA') control.maxLength = 2000;",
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
  "  const writingTopic = field.writingTopic || clinicalWritingTopic(field);",
  "  if (writingTopic) addWritingAssist(control, writingTopic, wrapper);",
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
  "  return draftPrefix + operator.userId + ':' + active.tab + (activeEdit ? ':edit:' + activeEdit.id : '');",
  "}",
  "",
  "function persistDraft(data) {",
  "  if (!draftKey || !operator || submitted || restoringDraft) return;",
  "  const key = draftKey;",
  "  const location = draftLocation();",
  "  const payload = JSON.stringify({ data, requestId, dobMode, linkedPatient, editRevision: activeEdit?.revision ?? '' });",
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
  "  community.closest('.field').after(section);",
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
  "  community.closest('.field').after(group);",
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
  "  for (const field of fieldsFor(active).filter(field => field.calculation)) {",
  "    byId(field.id).value = result.values[field.id] ?? '';",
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
  "  const iycfToken = iycfSession?.token;",
  "  operator = null;",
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
  "if (!signInReady) {",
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
  "  }).catch(() => {",
  "    byId('login-status').textContent = backendUrl",
  "      ? 'Clinical sign-in is unavailable. You can open the clinical staff portal.'",
  "      : 'Clinical sign-in will open after the PHD administrator connects Apps Script.';",
  "    byId('login-redirect').hidden = !backendUrl;",
  "  });",
  "}",
  "byId('login-redirect').addEventListener('click', () => window.location.assign(backendUrl));",
  "",
  "function enterPhotoWorkspace(session) {",
  "  if (!session?.token) throw new Error('Photo access was not confirmed.');",
  "  sessionStorage.setItem(photoSessionKey, JSON.stringify({ session, expires: Date.now() + 60000 }));",
  "  window.location.assign(photoArchiveUrl);",
  "}",
  "",
  "byId('photo-admin').addEventListener('click', async () => {",
  "  if (!operator?.canManageRecords) return;",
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
  "    enterPhotoWorkspace(photoSession);",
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
  "const staffLoginForm = byId('login-form');",
  "window.addEventListener('pageshow', event => {",
  "  if (!event.persisted || operator) return;",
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
  "    operator = session;",
  "    expiresTimer = setTimeout(() => endSession('Your session ended. Sign in again.'), Math.max(0, session.expires - Date.now()));",
  "    byId('login-form').hidden = true;",
  "    byId('login-status').textContent = 'Signed in as ' + session.userId + ' · ' + session.role;",
  "    byId('logout').hidden = false;",
  "    byId('registers').hidden = false;",
  "    byId('register-link').hidden = false;",
  "    const admin = adminWorkflowReady && session.canManageRecords === true;",
  "    byId('photo-admin').hidden = !admin;",
  "    byId('register-heading').textContent = admin ? 'Administration' : 'Clinical registers';",
  "    byId('register-description').textContent = admin ? 'Enter, view, or edit records in these registers.' :",
  "      'Select a register to open its form.';",
  "    byId('review-edits').hidden = !patientWorkflowReady || session.canReviewEdits !== true;",
  "    renderRegisterSections(session);",
  "    byId('registers').scrollIntoView();",
  "    byId('register-collection').querySelector('summary').focus({ preventScroll: true });",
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
  "function showEditRequests(review, iycf = false) {",
  "  if (!operator || saving) return;",
  "  reviewMode = review;",
  "  iycfEdits = iycf;",
  "  const requestForm = byId('edit-request-form');",
  "  requestForm.hidden = review || !scopedEditsReady;",
  "  requestForm.reset();",
  "  const select = byId('edit-register');",
  "  select.replaceChildren();",
  "  optionList(select, schema.registers.filter(register => iycfTabs.has(register.tab) === iycfEdits && operator.permissions[register.tab]?.write)",
  "    .map(register => ({ value: register.tab, label: register.title })), false);",
  "  if (active && iycfTabs.has(active.tab) === iycfEdits && operator.permissions[active.tab]?.write) select.value = active.tab;",
  "  if (!review && lastSubmission && iycfTabs.has(lastSubmission.tab) === iycfEdits) {",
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
  "    for (const request of page.requests) {",
  "      if (iycfTabs.has(request.tab) !== iycfEdits) continue;",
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
  "    status.textContent = page.requests.length ? '' : 'No requests on this page.';",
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
      case 'status': data = { version: 3, patientIdLength: 10, patientPrefixSearch: true, patientWorkflow: true, adminWorkflow: true, scopedRecordEdits: true, recordEditHistory: true, campHierarchy: true, separatedClinicalLocations: true, refugeeUpazila: true, communityIdentifiers: true, hostHoldingNumber: true }; break;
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
    const readable = ['Sign in again.', 'IYCF-E access is not configured.',
      'IYCF-E could not verify the Dataverse ticket. Ask the administrator to check the bridge configuration.',
      'The IYCF-E access ticket expired. Open the register again.',
      'IYCF-E could not start a session. Ask the administrator to check Apps Script Executions.',
      'The IYCF Google Sheet is unavailable. Ask the Dataverse deployer to check its access.'];
    result = { ok: false, error: readable.includes(error.message) ? error.message : 'Dataverse could not complete the request.' };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function photoAdminTicket(token) {
  const admin = operator_(token, '', 'admin-edit');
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
    permissions, admin:operator.admin, reviewer:operator.reviewer };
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
  return { general, iycf, editScope:operator.editScope };
}

function registerBook_(books, register) {
  return register.department === 'iycf' ? books.iycf : books.general;
}

function requiredRegisterBook_(books, register) {
  const book = registerBook_(books, register);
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
  const books = clinicalBooks_(operator);
  const workbook = requiredRegisterBook_(books, register);
  const fields = sheetFields_(register);
  const headers = headers_(register);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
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
  const workbook = requiredRegisterBook_(clinicalBooks_(operator), register);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const record = submittedRow_(workbook, tab, receipt, operator.userId);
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
    books.editScope === 'general' ? [books.general] : [books.general, books.iycf];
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
      if (review === true || (item.user === operator.userId && operator.permissions[item.tab]?.write)) requests.push(item);
    }
    if (start > 2) return { requests, next: {book, row:start - 1} };
  }
  return { requests, next: null };
}

function reviewRecordEdit(token, id, decision, details) {
  const operator = operator_(token, null, 'edit-review');
  if (!isReceipt_(id) || !['Approved', 'Rejected'].includes(decision)) throw new Error('Invalid decision.');
  const books = clinicalBooks_(operator);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const { workbook: workspace, queue, number } = findEditRequest_(books, id);
    const request = editRow_(queue, number);
    if (request.user === operator.userId) throw new Error('A different administrator must review this request.');
    if (request.status === decision) return { status: decision };
    if (request.status !== 'Pending') throw new Error('Request already reviewed.');
    const person = editPerson_(details);
    if (!person) return { error: 'Enter the reviewer name and email.' };
    let approved = [];
    if (decision === 'Approved') {
      const { register } = submittedRow_(workspace, request.tab, request.receipt, request.user);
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
  const record = submittedRow_(workbook, request.tab, request.receipt, direct ? null : operator.userId);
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
  const workbook = requiredRegisterBook_(clinicalBooks_(operator), register);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const record = submittedRow_(workbook, tab, receipt, null);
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
  const workbook = requiredRegisterBook_(clinicalBooks_(operator), register);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const record = submittedRow_(workbook, tab, receipt, null);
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
