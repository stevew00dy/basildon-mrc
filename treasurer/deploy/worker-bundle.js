var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// node_modules/fflate/esm/browser.js
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = /* @__PURE__ */ __name(function(eb, start) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
}, "freb");
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = /* @__PURE__ */ __name((function(cd, mb, r) {
  var s = cd.length;
  var i2 = 0;
  var l = new u16(mb);
  for (; i2 < s; ++i2) {
    if (cd[i2])
      ++l[cd[i2] - 1];
  }
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2) {
    le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
  }
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        var sv = i2 << 4 | cd[i2];
        var r_1 = mb - cd[i2];
        var v = le[cd[i2] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s);
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
      }
    }
  }
  return co;
}), "hMap");
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flm = /* @__PURE__ */ hMap(flt, 9, 0);
var fdm = /* @__PURE__ */ hMap(fdt, 5, 0);
var shft = /* @__PURE__ */ __name(function(p) {
  return (p + 7) / 8 | 0;
}, "shft");
var slc = /* @__PURE__ */ __name(function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
}, "slc");
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "invalid extra field",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data",
  // determined by unknown compression method
  "comment too long"
];
var err = /* @__PURE__ */ __name(function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
}, "err");
var wbits = /* @__PURE__ */ __name(function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
}, "wbits");
var wbits16 = /* @__PURE__ */ __name(function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
  d[o + 2] |= v >> 16;
}, "wbits16");
var hTree = /* @__PURE__ */ __name(function(d, mb) {
  var t = [];
  for (var i2 = 0; i2 < d.length; ++i2) {
    if (d[i2])
      t.push({ s: i2, f: d[i2] });
  }
  var s = t.length;
  var t2 = t.slice();
  if (s <= 1) {
    var c = s && t[0].s;
    var v = new u8(c + 1);
    v[c] = 1;
    return { t: v, l: 1 };
  }
  t.sort(function(a, b) {
    return a.f - b.f;
  });
  t.push({ s: -1, f: 25001 });
  var l = t[0], r = t[1], i0 = 0, i1 = 1, i22 = 2;
  t[0] = { s: -1, f: l.f + r.f, l, r };
  while (i1 != s - 1) {
    l = t[t[i0].f < t[i22].f ? i0++ : i22++];
    r = t[i0 != i1 && t[i0].f < t[i22].f ? i0++ : i22++];
    t[i1++] = { s: -1, f: l.f + r.f, l, r };
  }
  var maxSym = t2[0].s;
  for (var i2 = 1; i2 < s; ++i2) {
    if (t2[i2].s > maxSym)
      maxSym = t2[i2].s;
  }
  var tr = new u16(maxSym + 1);
  var mbt = ln(t[i1 - 1], tr, 0);
  if (mbt > mb) {
    var i2 = 0, dt = 0;
    var lft = mbt - mb, cst = 1 << lft;
    t2.sort(function(a, b) {
      return tr[b.s] - tr[a.s] || a.f - b.f;
    });
    for (; i2 < s; ++i2) {
      var i2_1 = t2[i2].s;
      if (tr[i2_1] > mb) {
        dt += cst - (1 << mbt - tr[i2_1]);
        tr[i2_1] = mb;
      } else
        break;
    }
    dt >>= lft;
    while (dt > 0) {
      var i2_2 = t2[i2].s;
      if (tr[i2_2] < mb)
        dt -= 1 << mb - tr[i2_2]++ - 1;
      else
        ++i2;
    }
    for (; i2 >= 0 && dt; --i2) {
      var i2_3 = t2[i2].s;
      if (tr[i2_3] == mb) {
        --tr[i2_3];
        ++dt;
      }
    }
    mbt = mb;
  }
  return { t: new u8(tr), l: mbt };
}, "hTree");
var ln = /* @__PURE__ */ __name(function(n, l, d) {
  return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
}, "ln");
var lc = /* @__PURE__ */ __name(function(c) {
  var s = c.length;
  while (s && !c[--s])
    ;
  var cl = new u16(++s);
  var cli = 0, cln = c[0], cls = 1;
  var w = /* @__PURE__ */ __name(function(v) {
    cl[cli++] = v;
  }, "w");
  for (var i2 = 1; i2 <= s; ++i2) {
    if (c[i2] == cln && i2 != s)
      ++cls;
    else {
      if (!cln && cls > 2) {
        for (; cls > 138; cls -= 138)
          w(32754);
        if (cls > 2) {
          w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
          cls = 0;
        }
      } else if (cls > 3) {
        w(cln), --cls;
        for (; cls > 6; cls -= 6)
          w(8304);
        if (cls > 2)
          w(cls - 3 << 5 | 8208), cls = 0;
      }
      while (cls--)
        w(cln);
      cls = 1;
      cln = c[i2];
    }
  }
  return { c: cl.subarray(0, cli), n: s };
}, "lc");
var clen = /* @__PURE__ */ __name(function(cf, cl) {
  var l = 0;
  for (var i2 = 0; i2 < cl.length; ++i2)
    l += cf[i2] * cl[i2];
  return l;
}, "clen");
var wfblk = /* @__PURE__ */ __name(function(out, pos, dat) {
  var s = dat.length;
  var o = shft(pos + 2);
  out[o] = s;
  out[o + 1] = s >> 8;
  out[o + 2] = out[o] ^ 255;
  out[o + 3] = out[o + 1] ^ 255;
  for (var i2 = 0; i2 < s; ++i2)
    out[o + i2 + 4] = dat[i2];
  return (o + 4 + s) * 8;
}, "wfblk");
var wblk = /* @__PURE__ */ __name(function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
  wbits(out, p++, final);
  ++lf[256];
  var _a2 = hTree(lf, 15), dlt = _a2.t, mlb = _a2.l;
  var _b2 = hTree(df, 15), ddt = _b2.t, mdb = _b2.l;
  var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
  var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
  var lcfreq = new u16(19);
  for (var i2 = 0; i2 < lclt.length; ++i2)
    ++lcfreq[lclt[i2] & 31];
  for (var i2 = 0; i2 < lcdt.length; ++i2)
    ++lcfreq[lcdt[i2] & 31];
  var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
  var nlcc = 19;
  for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
    ;
  var flen = bl + 5 << 3;
  var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
  var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
  if (bs >= 0 && flen <= ftlen && flen <= dtlen)
    return wfblk(out, p, dat.subarray(bs, bs + bl));
  var lm, ll, dm, dl;
  wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
  if (dtlen < ftlen) {
    lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
    var llm = hMap(lct, mlcb, 0);
    wbits(out, p, nlc - 257);
    wbits(out, p + 5, ndc - 1);
    wbits(out, p + 10, nlcc - 4);
    p += 14;
    for (var i2 = 0; i2 < nlcc; ++i2)
      wbits(out, p + 3 * i2, lct[clim[i2]]);
    p += 3 * nlcc;
    var lcts = [lclt, lcdt];
    for (var it = 0; it < 2; ++it) {
      var clct = lcts[it];
      for (var i2 = 0; i2 < clct.length; ++i2) {
        var len = clct[i2] & 31;
        wbits(out, p, llm[len]), p += lct[len];
        if (len > 15)
          wbits(out, p, clct[i2] >> 5 & 127), p += clct[i2] >> 12;
      }
    }
  } else {
    lm = flm, ll = flt, dm = fdm, dl = fdt;
  }
  for (var i2 = 0; i2 < li; ++i2) {
    var sym = syms[i2];
    if (sym > 255) {
      var len = sym >> 18 & 31;
      wbits16(out, p, lm[len + 257]), p += ll[len + 257];
      if (len > 7)
        wbits(out, p, sym >> 23 & 31), p += fleb[len];
      var dst = sym & 31;
      wbits16(out, p, dm[dst]), p += dl[dst];
      if (dst > 3)
        wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst];
    } else {
      wbits16(out, p, lm[sym]), p += ll[sym];
    }
  }
  wbits16(out, p, lm[256]);
  return p + ll[256];
}, "wblk");
var deo = /* @__PURE__ */ new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
var et = /* @__PURE__ */ new u8(0);
var dflt = /* @__PURE__ */ __name(function(dat, lvl, plvl, pre, post, st) {
  var s = st.z == null ? dat.length : st.z;
  var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
  var w = o.subarray(pre, o.length - post);
  var lst = st.l;
  var pos = (st.r || 0) & 7, wi = st.w || 0;
  if (lvl) {
    if (pos)
      w[0] = st.r >> 3;
    var opt = deo[lvl - 1];
    var n = opt >> 13, c = opt & 8191;
    var msk_1 = (1 << plvl) - 1;
    var prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1);
    var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
    var hsh = /* @__PURE__ */ __name(function(i3) {
      return (dat[i3] ^ dat[i3 + 1] << bs1_1 ^ dat[i3 + 2] << bs2_1) & msk_1;
    }, "hsh");
    var syms = new i32(25e3);
    var lf = new u16(288), df = new u16(32);
    var lc_1 = 0, eb = 0, i2 = st.i || 0, li = 0, bs = wi;
    for (; i2 + 2 < s; ++i2) {
      var hv = hsh(i2);
      var imod = i2 & 32767, pimod = head[hv];
      prev[imod] = pimod;
      head[hv] = imod;
      if (wi <= i2) {
        var rem = s - i2;
        if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
          pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i2 - bs, pos);
          li = lc_1 = eb = 0, bs = i2;
          for (var j = 0; j < 286; ++j)
            lf[j] = 0;
          for (var j = 0; j < 30; ++j)
            df[j] = 0;
        }
        var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
        if (rem > 2 && hv == hsh(i2 - dif)) {
          var maxn = Math.min(n, rem) - 1;
          var maxd = Math.min(32767, i2);
          var ml = Math.min(258, rem);
          while (dif <= maxd && --ch_1 && imod != pimod) {
            if (dat[i2 + l] == dat[i2 + l - dif]) {
              var nl = 0;
              for (; nl < ml && dat[i2 + nl] == dat[i2 + nl - dif]; ++nl)
                ;
              if (nl > l) {
                l = nl, d = dif;
                if (nl > maxn)
                  break;
                var mmd = Math.min(dif, nl - 2);
                var md = 0;
                for (var j = 0; j < mmd; ++j) {
                  var ti = i2 - dif + j & 32767;
                  var pti = prev[ti];
                  var cd = ti - pti & 32767;
                  if (cd > md)
                    md = cd, pimod = ti;
                }
              }
            }
            imod = pimod, pimod = prev[imod];
            dif += imod - pimod & 32767;
          }
        }
        if (d) {
          syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
          var lin = revfl[l] & 31, din = revfd[d] & 31;
          eb += fleb[lin] + fdeb[din];
          ++lf[257 + lin];
          ++df[din];
          wi = i2 + l;
          ++lc_1;
        } else {
          syms[li++] = dat[i2];
          ++lf[dat[i2]];
        }
      }
    }
    for (i2 = Math.max(i2, wi); i2 < s; ++i2) {
      syms[li++] = dat[i2];
      ++lf[dat[i2]];
    }
    pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i2 - bs, pos);
    if (!lst) {
      st.r = pos & 7 | w[pos / 8 | 0] << 3;
      pos -= 7;
      st.h = head, st.p = prev, st.i = i2;
    }
  } else {
    var z = Math.max(s, wi + lst);
    for (var i2 = wi; i2 < z; i2 += 65535) {
      var e = i2 + 65535;
      if (e >= s) {
        w[pos / 8 | 0] = lst;
        e = s;
      }
      pos = wfblk(w, pos + 1, dat.subarray(i2, e));
    }
    st.i = s;
  }
  return slc(o, 0, pre + shft(pos) + post);
}, "dflt");
var crct = /* @__PURE__ */ (function() {
  var t = new Int32Array(256);
  for (var i2 = 0; i2 < 256; ++i2) {
    var c = i2, k = 9;
    while (--k)
      c = (c & 1 && -306674912) ^ c >>> 1;
    t[i2] = c;
  }
  return t;
})();
var crc = /* @__PURE__ */ __name(function() {
  var c = -1;
  return {
    p: /* @__PURE__ */ __name(function(d) {
      var cr = c;
      for (var i2 = 0; i2 < d.length; ++i2)
        cr = crct[cr & 255 ^ d[i2]] ^ cr >>> 8;
      c = cr;
    }, "p"),
    d: /* @__PURE__ */ __name(function() {
      return ~c;
    }, "d")
  };
}, "crc");
var dopt = /* @__PURE__ */ __name(function(dat, opt, pre, post, st) {
  if (!st) {
    st = { l: 1 };
    if (opt.dictionary) {
      var dict = opt.dictionary.subarray(-32768);
      var newDat = new u8(dict.length + dat.length);
      newDat.set(dict);
      newDat.set(dat, dict.length);
      dat = newDat;
      st.w = dict.length;
    }
  }
  return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
}, "dopt");
var mrg = /* @__PURE__ */ __name(function(a, b) {
  var o = {};
  for (var k in a)
    o[k] = a[k];
  for (var k in b)
    o[k] = b[k];
  return o;
}, "mrg");
var wbytes = /* @__PURE__ */ __name(function(d, b, v) {
  for (; v; ++b)
    d[b] = v, v >>>= 8;
}, "wbytes");
var wbytes8 = /* @__PURE__ */ __name(function(d, b, v) {
  for (; v; ++b)
    v -= d[b] = v % 256, v /= 256;
}, "wbytes8");
function deflateSync(data, opts) {
  return dopt(data, opts || {}, 0, 0);
}
__name(deflateSync, "deflateSync");
var fltn = /* @__PURE__ */ __name(function(d, p, t, o) {
  for (var k in d) {
    var val = d[k], n = p + k, op = o;
    if (Array.isArray(val))
      op = mrg(o, val[1]), val = val[0];
    if (ArrayBuffer.isView(val))
      t[n] = [val, op];
    else {
      t[n += "/"] = [new u8(0), op];
      fltn(val, n, t, o);
    }
  }
}, "fltn");
var te = typeof TextEncoder != "undefined" && /* @__PURE__ */ new TextEncoder();
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}
function strToU8(str, latin1) {
  if (latin1) {
    var ar_1 = new u8(str.length);
    for (var i2 = 0; i2 < str.length; ++i2)
      ar_1[i2] = str.charCodeAt(i2);
    return ar_1;
  }
  if (te)
    return te.encode(str);
  var l = str.length;
  var ar = new u8(str.length + (str.length >> 1));
  var ai = 0;
  var w = /* @__PURE__ */ __name(function(v) {
    ar[ai++] = v;
  }, "w");
  for (var i2 = 0; i2 < l; ++i2) {
    if (ai + 5 > ar.length) {
      var n = new u8(ai + 8 + (l - i2 << 1));
      n.set(ar);
      ar = n;
    }
    var c = str.charCodeAt(i2);
    if (c < 128 || latin1)
      w(c);
    else if (c < 2048)
      w(192 | c >> 6), w(128 | c & 63);
    else if (c > 55295 && c < 57344)
      c = 65536 + ((c & 1023) << 10) | str.charCodeAt(++i2) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
    else
      w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
  }
  return slc(ar, 0, ai);
}
__name(strToU8, "strToU8");
var exfl = /* @__PURE__ */ __name(function(ex) {
  var le = 0;
  if (ex) {
    for (var k in ex) {
      var l = ex[k].length;
      le += l + 4;
    }
  }
  if (le > 65535)
    err(9);
  return le;
}, "exfl");
var z64es = /* @__PURE__ */ __name(function(su, sc, lh) {
  return Math.max(su, sc, lh) > 4294967295 ? lh < 0 ? 20 : 28 : 0;
}, "z64es");
var wzh = /* @__PURE__ */ __name(function(d, b, f, fn, u, c, ce, co) {
  var fl2 = fn.length, col = co && co.length;
  var ex = f.extra, su = f.size;
  if (ex && ex[1])
    err(9);
  wbytes(d, b, ce >= 0 ? 33639248 : 67324752), b += 4;
  if (ce >= 0)
    d[b++] = 20, d[b++] = f.os;
  d[b] = 20, b += 2;
  d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
  d[b++] = f.compression, d[b++] = f.compression >> 8;
  var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
  if (y < 0 || y > 119)
    err(10);
  wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
  if (c >= 0) {
    var z64s = z64es(su, c, ce);
    if (z64s) {
      var z64e = new u8(z64s - 4);
      ex = mrg(ex || {}, { 1: z64e });
      wbytes8(z64e, 0, su);
      wbytes8(z64e, 8, c);
      if (ce >= 0) {
        wbytes8(z64e, 16, ce);
        ce = 4294967295;
      }
      su = c = 4294967295;
    }
    wbytes(d, b, f.crc);
    wbytes(d, b + 4, c);
    wbytes(d, b + 8, su);
  }
  wbytes(d, b + 12, fl2);
  wbytes(d, b + 14, exfl(ex)), b += 16;
  if (ce >= 0) {
    wbytes(d, b, col);
    wbytes(d, b + 6, f.attrs);
    wbytes(d, b + 10, ce), b += 14;
  }
  d.set(fn, b);
  b += fl2;
  for (var k in ex) {
    var exf = ex[k], l = exf.length;
    wbytes(d, b, +k);
    wbytes(d, b + 2, l);
    d.set(exf, b + 4), b += 4 + l;
  }
  if (col)
    d.set(co, b), b += col;
  return b;
}, "wzh");
var zfl = /* @__PURE__ */ __name(function(c, e) {
  return c > 65535 || e > 4294967295 ? 98 : 22;
}, "zfl");
var wzf = /* @__PURE__ */ __name(function(o, b, p, c, d, e) {
  if (c > 65535 || e > 4294967295) {
    wbytes(o, b, 101075792);
    o[b + 4] = 44;
    o[b + 12] = o[b + 14] = 45;
    wbytes8(o, b + 24, c);
    wbytes8(o, b + 32, c);
    wbytes8(o, b + 40, d);
    wbytes8(o, b + 48, e);
    wbytes(o, b + 56, 117853008);
    wbytes8(o, b + 64, b + p);
    o[b + 72] = 1;
    c = 65535, d = e = 4294967295, b += 76;
  }
  wbytes(o, b, 101010256);
  wbytes(o, b + 8, c);
  wbytes(o, b + 10, c);
  wbytes(o, b + 12, d);
  wbytes(o, b + 16, e);
}, "wzf");
function zipSync(data, opts) {
  if (!opts)
    opts = {};
  var r = /* @__PURE__ */ Object.create(null);
  var files = [];
  fltn(data, "", r, opts);
  var o = 0;
  var tot = 0;
  for (var fn in r) {
    var _a2 = r[fn], file = _a2[0], p = _a2[1];
    var compression = p.level == 0 ? 0 : 8;
    var f = strToU8(fn), s = f.length;
    var com = p.comment, m = com && strToU8(com), ms = m ? m.length : 0;
    var exl = exfl(p.extra);
    if (s > 65535)
      err(11);
    if (ms > 65535)
      err(15);
    var d = compression ? deflateSync(file, p) : file, l = d.length;
    var c = crc();
    c.p(file);
    files.push(mrg(p, {
      size: file.length,
      crc: c.d(),
      c: d,
      f,
      m,
      u: s != fn.length || m && com.length != ms,
      o,
      compression
    }));
    var linc = 30 + s + exl + z64es(file.length, l, -1) + l;
    tot += linc + 46 + s + exl + z64es(file.length, l, o) + ms;
    o += linc;
  }
  var out = new u8(tot + zfl(files.length, o)), oe = o, cdl = tot - o;
  for (var i2 = 0; i2 < files.length; ++i2) {
    var f = files[i2];
    out.set(f.c, wzh(out, f.o, f, f.f, f.u, f.c.length, -1));
    o = wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m);
  }
  wzf(out, o, 0, files.length, cdl, oe);
  return out;
}
__name(zipSync, "zipSync");

// worker/period.js
function parsePeriod(url) {
  const now = /* @__PURE__ */ new Date();
  const period = url.searchParams.get("period") || "this_year";
  const from = url.searchParams.get("from") ? new Date(url.searchParams.get("from")) : null;
  const to = url.searchParams.get("to") ? new Date(url.searchParams.get("to")) : null;
  let start;
  let end;
  if (from && to && !isNaN(from.getTime()) && !isNaN(to.getTime())) {
    start = from;
    end = to;
  } else {
    switch (period) {
      case "this_month":
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = /* @__PURE__ */ new Date();
        break;
      case "last_month":
        start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
        break;
      case "this_quarter": {
        const q = Math.floor(now.getMonth() / 3) + 1;
        start = new Date(now.getFullYear(), (q - 1) * 3, 1);
        end = /* @__PURE__ */ new Date();
        break;
      }
      case "last_quarter": {
        const q2 = Math.floor(now.getMonth() / 3) + 1;
        const prevQ = q2 === 1 ? 4 : q2 - 1;
        const prevY = q2 === 1 ? now.getFullYear() - 1 : now.getFullYear();
        start = new Date(prevY, (prevQ - 1) * 3, 1);
        end = new Date(prevY, prevQ * 3, 0, 23, 59, 59);
        break;
      }
      case "last_year":
        start = new Date(now.getFullYear() - 1, 0, 1);
        end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59);
        break;
      case "this_year":
      default:
        start = new Date(now.getFullYear(), 0, 1);
        end = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
        break;
    }
  }
  return { start, end };
}
__name(parsePeriod, "parsePeriod");
function parseStoredDate(value) {
  if (value === null || value === void 0 || value === "") return null;
  if (typeof value === "number" || /^-?\d+$/.test(String(value))) {
    const date2 = new Date(Number(value));
    return Number.isNaN(date2.getTime()) ? null : date2;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
__name(parseStoredDate, "parseStoredDate");
function isoDate(value) {
  const date = parseStoredDate(value) || /* @__PURE__ */ new Date();
  return date.toISOString();
}
__name(isoDate, "isoDate");
function day(value) {
  const date = parseStoredDate(value);
  return date ? date.toISOString().slice(0, 10) : "";
}
__name(day, "day");

// worker/util.js
function newId() {
  return crypto.randomUUID();
}
__name(newId, "newId");
function nowIso() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
__name(nowIso, "nowIso");
function asBool(value) {
  return value === true || value === 1 || value === "1";
}
__name(asBool, "asBool");
function asBoolOrNull(value) {
  if (value === null || value === void 0) return null;
  return asBool(value);
}
__name(asBoolOrNull, "asBoolOrNull");
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}
__name(json, "json");
function error(message, status = 500) {
  return json({ error: message }, status);
}
__name(error, "error");
function categoryCodeNumber(code) {
  if (code === null || code === void 0 || code === "") return Number.MAX_SAFE_INTEGER;
  const n = parseInt(String(code).trim(), 10);
  return Number.isFinite(n) ? n : Number.MAX_SAFE_INTEGER;
}
__name(categoryCodeNumber, "categoryCodeNumber");
function compareCategoriesByCode(a, b) {
  const byCode = categoryCodeNumber(a?.code) - categoryCodeNumber(b?.code);
  if (byCode !== 0) return byCode;
  return String(a?.name || "").localeCompare(String(b?.name || ""));
}
__name(compareCategoriesByCode, "compareCategoriesByCode");
function sortCategoriesByNumericCode(categories, { groupByType = false } = {}) {
  return [...categories].sort((a, b) => {
    if (groupByType && a.type !== b.type) {
      return String(a.type).localeCompare(String(b.type));
    }
    return compareCategoriesByCode(a, b);
  });
}
__name(sortCategoriesByNumericCode, "sortCategoriesByNumericCode");
async function readBody(request) {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const body = {};
    let receipt = null;
    for (const [key, value] of form.entries()) {
      if (key === "receipt" && value instanceof File) receipt = value;
      else body[key] = typeof value === "string" ? value : value.name;
    }
    return { body, receipt };
  }
  if (contentType.includes("application/json")) {
    return { body: await request.json(), receipt: null };
  }
  return { body: {}, receipt: null };
}
__name(readBody, "readBody");
function asIsoDate(value) {
  if (value === null || value === void 0 || value === "") return value ?? null;
  if (typeof value === "number" || /^-?\d+$/.test(String(value))) {
    const date = new Date(Number(value));
    return Number.isNaN(date.getTime()) ? value : date.toISOString();
  }
  return value;
}
__name(asIsoDate, "asIsoDate");
function mapDates(row, fields) {
  if (!row) return null;
  const next = { ...row };
  for (const field of fields) {
    if (field in next) next[field] = asIsoDate(next[field]);
  }
  return next;
}
__name(mapDates, "mapDates");
function mapMember(row, membershipType = null) {
  if (!row) return null;
  return {
    ...mapDates(row, ["dateOfBirth", "joinDate", "leaveDate", "nextRenewalDate", "createdAt", "updatedAt"]),
    isTrustee: asBool(row.isTrustee),
    isKeyholder: asBool(row.isKeyholder),
    isExhibitor: asBool(row.isExhibitor),
    constitutionReceived: asBoolOrNull(row.constitutionReceived),
    homeLayout: asBoolOrNull(row.homeLayout),
    membershipType: membershipType || void 0
  };
}
__name(mapMember, "mapMember");
function mapTodo(row, member = null) {
  if (!row) return null;
  return {
    ...mapDates(row, ["dueDate", "createdAt", "updatedAt"]),
    completed: asBool(row.completed),
    member: member || void 0
  };
}
__name(mapTodo, "mapTodo");

// worker/backup.js
var BACKUP_FORMAT = "bmrc-treasurer-backup-v1";
async function buildBackupDump(db, all2) {
  return {
    exportedAt: nowIso(),
    accounts: (await all2(db, `SELECT * FROM "Account"`)).map((row) => mapDates(row, ["createdAt", "updatedAt"])),
    categories: await all2(db, `SELECT * FROM "Category"`),
    transactions: (await all2(db, `SELECT * FROM "Transaction"`)).map((row) => mapDates(row, ["date", "createdAt", "updatedAt"])),
    members: (await all2(db, `SELECT * FROM "Member"`)).map((row) => mapMember(row)),
    membershipTypes: await all2(db, `SELECT * FROM "MembershipType"`),
    memberPayments: (await all2(db, `SELECT * FROM "MemberPayment"`)).map((row) => mapDates(row, ["periodStart", "periodEnd"])),
    assets: (await all2(db, `SELECT * FROM "Asset"`)).map((row) => mapDates(row, ["dateAcquired", "createdAt", "updatedAt"])),
    assetCategories: await all2(db, `SELECT * FROM "AssetCategory"`),
    liabilities: (await all2(db, `SELECT * FROM "Liability"`)).map((row) => mapDates(row, ["dueDate", "dateRecorded", "createdAt", "updatedAt"])),
    todos: (await all2(db, `SELECT * FROM "Todo"`)).map((row) => mapTodo(row)),
    financialYears: (await all2(db, `SELECT * FROM "FinancialYear"`)).map((row) => mapDates(row, ["startDate", "endDate", "closedAt", "createdAt"])),
    settings: await all2(db, `SELECT * FROM "Setting" WHERE id NOT LIKE 'ratelimit:%'`)
  };
}
__name(buildBackupDump, "buildBackupDump");
function backupJsonResponse(dump) {
  return new Response(JSON.stringify(dump, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="bmrc-backup-${day(/* @__PURE__ */ new Date())}.json"`,
      "Cache-Control": "no-store"
    }
  });
}
__name(backupJsonResponse, "backupJsonResponse");
function assetPathsFromHtml(html) {
  const paths = /* @__PURE__ */ new Set();
  const re = /(?:src|href)=["']([^"']+)["']/gi;
  let match;
  while (match = re.exec(html)) {
    const raw = match[1];
    if (raw.startsWith("http") || raw.startsWith("data:") || raw.startsWith("#") || raw.startsWith("mailto:")) continue;
    const path = raw.startsWith("/") ? raw.split("?")[0] : `/${raw.split("?")[0]}`;
    if (!path.startsWith("/api/") && !path.startsWith("/receipts/")) paths.add(path);
  }
  return [...paths];
}
__name(assetPathsFromHtml, "assetPathsFromHtml");
async function collectStaticAssets(env) {
  const files = {};
  if (!env.ASSETS) return files;
  const queue = ["/", "/index.html"];
  const seen = /* @__PURE__ */ new Set();
  while (queue.length) {
    const pathname = queue.shift();
    if (seen.has(pathname)) continue;
    seen.add(pathname);
    const fetchPath = pathname === "/" ? "/index.html" : pathname;
    const res = await env.ASSETS.fetch(new Request(`https://assets.local${fetchPath}`));
    if (!res.ok) continue;
    const bytes = new Uint8Array(await res.arrayBuffer());
    const zipPath = pathname === "/" ? "static/index.html" : `static${pathname}`;
    files[zipPath] = bytes;
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("html")) {
      const html = new TextDecoder().decode(bytes);
      for (const p of assetPathsFromHtml(html)) {
        if (!seen.has(p)) queue.push(p);
      }
    }
  }
  return files;
}
__name(collectStaticAssets, "collectStaticAssets");
async function collectReceiptFiles(env, db, all2) {
  const files = {};
  if (!env.RECEIPTS) return files;
  const rows = await all2(db, `SELECT DISTINCT receiptPath FROM "Transaction" WHERE receiptPath IS NOT NULL AND receiptPath != ''`);
  for (const row of rows) {
    const key = String(row.receiptPath).replace(/^\/receipts\//, "");
    if (!key) continue;
    const object = await env.RECEIPTS.get(key);
    if (!object) continue;
    files[`receipts/${key}`] = new Uint8Array(await object.arrayBuffer());
  }
  return files;
}
__name(collectReceiptFiles, "collectReceiptFiles");
async function backupZipResponse(env, db, all2) {
  const dump = await buildBackupDump(db, all2);
  const staticFiles = await collectStaticAssets(env);
  const receiptFiles = await collectReceiptFiles(env, db, all2);
  const manifest = {
    exportedAt: dump.exportedAt,
    format: BACKUP_FORMAT,
    includes: {
      database: true,
      static: Object.keys(staticFiles).length > 0,
      receipts: Object.keys(receiptFiles).length > 0
    },
    staticPaths: Object.keys(staticFiles),
    receiptPaths: Object.keys(receiptFiles)
  };
  const entries = {
    "database.json": strToU8(JSON.stringify(dump, null, 2)),
    "manifest.json": strToU8(JSON.stringify(manifest, null, 2)),
    "README.txt": strToU8(
      [
        "BMRC Treasurer full backup",
        `Exported: ${dump.exportedAt}`,
        "",
        "Contents:",
        "  database.json  \u2014 full D1 export (accounts, transactions, members, etc.)",
        "  static/        \u2014 deployed SPA assets (HTML, JS, CSS) when available",
        "  receipts/      \u2014 uploaded receipt images when R2 is configured",
        "  manifest.json  \u2014 inventory of this archive",
        "",
        "JSON-only backup is also available at GET /api/backup"
      ].join("\n")
    ),
    ...staticFiles,
    ...receiptFiles
  };
  const zipped = zipSync(entries, { level: 6 });
  return new Response(zipped, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="bmrc-full-backup-${day(/* @__PURE__ */ new Date())}.zip"`,
      "Cache-Control": "no-store"
    }
  });
}
__name(backupZipResponse, "backupZipResponse");

// worker/financialYear.js
var SETTING_ACTIVE_YEAR = "activeFinancialYearId";
var BUILDING_RENT_CATEGORY = {
  name: "OVERHEADS-Building Rent",
  code: "7000",
  type: "expense",
  parentGroup: "OVERHEADS"
};
async function ensureTreasurerMigrations(db, run2, first2) {
  await run2(
    db,
    `CREATE TABLE IF NOT EXISTS "FinancialYear" (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      startDate TEXT NOT NULL,
      endDate TEXT,
      status TEXT NOT NULL DEFAULT 'open',
      closedAt TEXT,
      summaryJson TEXT,
      createdAt TEXT NOT NULL
    )`
  );
  const cols = await allRows(db, `SELECT name FROM pragma_table_info('Transaction')`);
  const hasFinancialYearId = cols.some((c) => c.name === "financialYearId");
  if (!hasFinancialYearId) {
    try {
      await run2(db, `ALTER TABLE "Transaction" ADD COLUMN financialYearId TEXT`);
    } catch (e) {
      const msg = String(e?.message || e);
      if (!/duplicate column name/i.test(msg)) throw e;
    }
  }
}
__name(ensureTreasurerMigrations, "ensureTreasurerMigrations");
async function allRows(db, sql, binds = []) {
  const stmt = db.prepare(sql);
  const result = binds.length ? await stmt.bind(...binds).all() : await stmt.all();
  return result.results || [];
}
__name(allRows, "allRows");
async function ensureDefaultCategories(db, run2, first2, incomeCategories2, expenseCategories2) {
  const templates = [...incomeCategories2, ...expenseCategories2];
  if (!templates.some((c) => c.code === BUILDING_RENT_CATEGORY.code)) {
    templates.push(BUILDING_RENT_CATEGORY);
  }
  for (const c of templates) {
    if (!c.code) continue;
    const existing = await first2(db, `SELECT id, sortOrder FROM "Category" WHERE code = ?`, [c.code]);
    if (!existing) {
      await run2(
        db,
        `INSERT INTO "Category" (id, name, code, type, parentGroup, sortOrder) VALUES (?, ?, ?, ?, ?, ?)`,
        [newId(), c.name, c.code, c.type, c.parentGroup, c.sortOrder]
      );
    } else if (existing.sortOrder !== c.sortOrder) {
      await run2(db, `UPDATE "Category" SET sortOrder = ? WHERE code = ?`, [c.sortOrder, c.code]);
    }
  }
}
__name(ensureDefaultCategories, "ensureDefaultCategories");
function calendarYearBounds(year) {
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31, 23, 59, 59, 999);
  return { start, end };
}
__name(calendarYearBounds, "calendarYearBounds");
function mapFinancialYear(row) {
  if (!row) return null;
  let summary = null;
  if (row.summaryJson) {
    try {
      summary = JSON.parse(row.summaryJson);
    } catch {
      summary = null;
    }
  }
  return {
    ...mapDates(row, ["startDate", "endDate", "closedAt", "createdAt"]),
    summary
  };
}
__name(mapFinancialYear, "mapFinancialYear");
async function setActiveYearId(db, run2, yearId) {
  await run2(
    db,
    `INSERT INTO "Setting" (id, key, value) VALUES (?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET value = excluded.value`,
    [SETTING_ACTIVE_YEAR, SETTING_ACTIVE_YEAR, yearId]
  );
}
__name(setActiveYearId, "setActiveYearId");
async function getActiveFinancialYearId(db, first2) {
  const row = await first2(db, `SELECT value FROM "Setting" WHERE id = ?`, [SETTING_ACTIVE_YEAR]);
  return row?.value || null;
}
__name(getActiveFinancialYearId, "getActiveFinancialYearId");
async function getFinancialYear(db, first2, id) {
  return mapFinancialYear(await first2(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [id]));
}
__name(getFinancialYear, "getFinancialYear");
async function listFinancialYears(db, all2) {
  const rows = await all2(db, `SELECT * FROM "FinancialYear" ORDER BY startDate DESC`);
  return rows.map(mapFinancialYear);
}
__name(listFinancialYears, "listFinancialYears");
async function computeYearSummary(db, all2, yearId, startIso, endIso) {
  const transactions = await all2(
    db,
    `SELECT t.amount, t.type, c.name AS catName, c.code AS catCode
     FROM "Transaction" t
     LEFT JOIN "Category" c ON c.id = t.categoryId
     WHERE t.financialYearId = ? AND t.type IN ('income', 'expense')`,
    [yearId]
  );
  let incomeTotal = 0;
  let expenseTotal = 0;
  const byCategory = {};
  for (const t of transactions) {
    const key = t.catCode || t.catName || "other";
    if (!byCategory[key]) byCategory[key] = { name: t.catName || "Other", code: t.catCode || null, income: 0, expense: 0 };
    if (t.amount > 0) {
      incomeTotal += t.amount;
      byCategory[key].income += t.amount;
    } else {
      expenseTotal += Math.abs(t.amount);
      byCategory[key].expense += Math.abs(t.amount);
    }
  }
  const accounts = await all2(db, `SELECT name, currentBalance FROM "Account" ORDER BY name ASC`);
  return {
    incomeTotal,
    expenseTotal,
    netSurplus: incomeTotal - expenseTotal,
    transactionCount: transactions.length,
    byCategory: Object.values(byCategory).sort((a, b) => b.income + b.expense - (a.income + a.expense)),
    accountBalances: accounts.map((a) => ({ name: a.name, balance: a.currentBalance })),
    period: { start: day(startIso), end: day(endIso) }
  };
}
__name(computeYearSummary, "computeYearSummary");
async function findOrCreateYearForCalendar(db, run2, first2, all2, calendarYear, nowYear) {
  const { start, end } = calendarYearBounds(calendarYear);
  const startIso = start.toISOString();
  let row = await first2(db, `SELECT * FROM "FinancialYear" WHERE label = ?`, [String(calendarYear)]);
  if (row) return row;
  const status = calendarYear < nowYear ? "closed" : "open";
  const id = newId();
  const endIso = status === "closed" ? end.toISOString() : null;
  row = {
    id,
    label: String(calendarYear),
    startDate: startIso,
    endDate: endIso,
    status,
    closedAt: status === "closed" ? endIso : null,
    summaryJson: null,
    createdAt: nowIso()
  };
  await run2(
    db,
    `INSERT INTO "FinancialYear" (id, label, startDate, endDate, status, closedAt, summaryJson, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [row.id, row.label, row.startDate, row.endDate, row.status, row.closedAt, row.summaryJson, row.createdAt]
  );
  if (status === "closed") {
    const summary = await computeYearSummary(db, all2, id, startIso, endIso);
    await run2(db, `UPDATE "FinancialYear" SET summaryJson = ? WHERE id = ?`, [JSON.stringify(summary), id]);
  }
  return row;
}
__name(findOrCreateYearForCalendar, "findOrCreateYearForCalendar");
async function ensureFinancialYearsInitialized(db, run2, first2, all2) {
  const nowYear = (/* @__PURE__ */ new Date()).getFullYear();
  const yearsWithTx = await all2(
    db,
    `SELECT DISTINCT CAST(strftime('%Y', date) AS INTEGER) AS y FROM "Transaction" WHERE date IS NOT NULL`
  );
  const calendarYears = /* @__PURE__ */ new Set([nowYear]);
  for (const row of yearsWithTx) {
    if (row.y) calendarYears.add(Number(row.y));
  }
  for (const y of [...calendarYears].sort((a, b) => a - b)) {
    await findOrCreateYearForCalendar(db, run2, first2, all2, y, nowYear);
  }
  const open = await first2(db, `SELECT * FROM "FinancialYear" WHERE status = 'open' ORDER BY startDate DESC LIMIT 1`);
  if (!open) {
    const created = await findOrCreateYearForCalendar(db, run2, first2, all2, nowYear, nowYear);
    await run2(db, `UPDATE "FinancialYear" SET status = 'open', endDate = NULL, closedAt = NULL WHERE id = ?`, [created.id]);
    await setActiveYearId(db, run2, created.id);
  } else {
    const activeId = await getActiveFinancialYearId(db, first2);
    if (!activeId) await setActiveYearId(db, run2, open.id);
  }
  const years = await all2(db, `SELECT * FROM "FinancialYear"`);
  const byLabel = Object.fromEntries(years.map((y) => [y.label, y]));
  await run2(
    db,
    `UPDATE "Transaction"
     SET financialYearId = (
       SELECT fy.id FROM "FinancialYear" fy
       WHERE fy.label = CAST(strftime('%Y', "Transaction".date) AS TEXT)
       LIMIT 1
     )
     WHERE (financialYearId IS NULL OR financialYearId = '')
       AND date IS NOT NULL
       AND EXISTS (
         SELECT 1 FROM "FinancialYear" fy
         WHERE fy.label = CAST(strftime('%Y', "Transaction".date) AS TEXT)
       )`
  );
}
__name(ensureFinancialYearsInitialized, "ensureFinancialYearsInitialized");
async function resolveReportWindow(db, first2, url, parsePeriodFn) {
  const financialYearId = url.searchParams.get("financialYearId");
  if (financialYearId) {
    const year = await getFinancialYear(db, first2, financialYearId);
    if (!year) return { error: "Unknown financial year", status: 404 };
    const start2 = new Date(year.startDate);
    const end2 = year.endDate ? new Date(year.endDate) : /* @__PURE__ */ new Date();
    return { start: start2, end: end2, financialYear: year };
  }
  const { start, end } = parsePeriodFn(url);
  return { start, end, financialYear: null };
}
__name(resolveReportWindow, "resolveReportWindow");
async function assertFinancialYearOpen(db, first2, yearId) {
  const year = await first2(db, `SELECT status FROM "FinancialYear" WHERE id = ?`, [yearId]);
  if (!year) return "Unknown financial year";
  if (year.status !== "open") return "That financial year is closed. Reopen it or choose another active year to add or change entries.";
  return null;
}
__name(assertFinancialYearOpen, "assertFinancialYearOpen");
async function requireActiveYearId(db, first2) {
  const id = await getActiveFinancialYearId(db, first2);
  if (id) {
    const year = await first2(db, `SELECT id FROM "FinancialYear" WHERE id = ?`, [id]);
    if (year) return id;
  }
  const open = await first2(db, `SELECT id FROM "FinancialYear" WHERE status = 'open' ORDER BY startDate DESC LIMIT 1`);
  return open?.id || null;
}
__name(requireActiveYearId, "requireActiveYearId");
async function setActiveFinancialYear(db, run2, first2, yearId) {
  const year = await first2(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [yearId]);
  if (!year) return { error: "Not found", status: 404 };
  await setActiveYearId(db, run2, yearId);
  return { active: mapFinancialYear(year), activeFinancialYearId: yearId };
}
__name(setActiveFinancialYear, "setActiveFinancialYear");
async function reopenFinancialYear(db, run2, first2, yearId) {
  const year = await first2(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [yearId]);
  if (!year) return { error: "Not found", status: 404 };
  if (year.status === "open") return { error: "Year is already open", status: 400 };
  await run2(
    db,
    `UPDATE "FinancialYear" SET status = 'open', closedAt = NULL WHERE id = ?`,
    [yearId]
  );
  return { year: mapFinancialYear(await first2(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [yearId])) };
}
__name(reopenFinancialYear, "reopenFinancialYear");
async function closeFinancialYear(db, run2, first2, all2, yearId, body = {}) {
  const year = await first2(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [yearId]);
  if (!year) return { error: "Not found", status: 404 };
  if (year.status !== "open") return { error: "Year is already closed", status: 400 };
  const end = body.endDate ? new Date(body.endDate) : /* @__PURE__ */ new Date();
  if (Number.isNaN(end.getTime())) return { error: "Invalid endDate", status: 400 };
  const endIso = isoDate(end);
  const summary = await computeYearSummary(db, all2, yearId, year.startDate, endIso);
  await run2(
    db,
    `UPDATE "FinancialYear" SET status = 'closed', endDate = ?, closedAt = ?, summaryJson = ? WHERE id = ?`,
    [endIso, nowIso(), JSON.stringify(summary), yearId]
  );
  const nextLabel = String(parseInt(year.label, 10) + 1);
  const nextStart = new Date(end);
  nextStart.setDate(nextStart.getDate() + 1);
  nextStart.setHours(0, 0, 0, 0);
  const newId_ = newId();
  await run2(
    db,
    `INSERT INTO "FinancialYear" (id, label, startDate, endDate, status, closedAt, summaryJson, createdAt)
     VALUES (?, ?, ?, ?, 'open', NULL, NULL, ?)`,
    [newId_, nextLabel, nextStart.toISOString(), null, nowIso()]
  );
  await setActiveYearId(db, run2, newId_);
  return {
    closed: mapFinancialYear(await first2(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [yearId])),
    opened: mapFinancialYear(await first2(db, `SELECT * FROM "FinancialYear" WHERE id = ?`, [newId_]))
  };
}
__name(closeFinancialYear, "closeFinancialYear");
async function accountantYearsTable(db, all2) {
  const years = await listFinancialYears(db, all2);
  return years.map((y) => ({
    id: y.id,
    label: y.label,
    status: y.status,
    startDate: day(y.startDate),
    endDate: y.endDate ? day(y.endDate) : null,
    closedAt: y.closedAt ? day(y.closedAt) : null,
    incomeTotal: y.summary?.incomeTotal ?? null,
    expenseTotal: y.summary?.expenseTotal ?? null,
    netSurplus: y.summary?.netSurplus ?? null,
    transactionCount: y.summary?.transactionCount ?? null
  }));
}
__name(accountantYearsTable, "accountantYearsTable");

// worker/pdf.js
function escapePdf(text) {
  return String(text ?? "").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
__name(escapePdf, "escapePdf");
function buildPdf(title, lines) {
  const pages = [];
  let current = [`BT /F1 16 Tf 50 780 Td (${escapePdf(title)}) Tj ET`];
  let y = 750;
  for (const line of lines) {
    if (y < 50) {
      pages.push(current);
      current = [];
      y = 760;
    }
    current.push(`BT /F1 10 Tf 50 ${y} Td (${escapePdf(line)}) Tj ET`);
    y -= 16;
  }
  pages.push(current);
  const objects = [];
  const pageIds = [];
  let nextId = 3;
  const fontId = 3 + pages.length * 2;
  objects[0] = "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj";
  for (const pageLines of pages) {
    const pageId = nextId++;
    const contentId = nextId++;
    pageIds.push(pageId);
    const stream = pageLines.join("\n");
    objects[pageId - 1] = `${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontId} 0 R >> >> >> endobj`;
    objects[contentId - 1] = `${contentId} 0 obj << /Length ${stream.length} >> stream
${stream}
endstream endobj`;
  }
  objects[1] = `2 0 obj << /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >> endobj`;
  objects[fontId - 1] = `${fontId} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj`;
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i2 = 0; i2 < objects.length; i2++) {
    offsets.push(pdf.length);
    pdf += objects[i2] + "\n";
  }
  const xref = pdf.length;
  pdf += `xref
0 ${objects.length + 1}
0000000000 65535 f 
`;
  for (let i2 = 1; i2 <= objects.length; i2++) {
    pdf += `${String(offsets[i2]).padStart(10, "0")} 00000 n 
`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>
startxref
${xref}
%%EOF`;
  return new TextEncoder().encode(pdf);
}
__name(buildPdf, "buildPdf");
function pdfResponse(filename, title, lines) {
  return new Response(buildPdf(title, lines), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  });
}
__name(pdfResponse, "pdfResponse");
function csvResponse(filename, csv) {
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  });
}
__name(csvResponse, "csvResponse");
function money(n) {
  return "\xA3" + Number(n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
__name(money, "money");

// worker/security.js
function clientIp(request) {
  return request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() || "unknown";
}
__name(clientIp, "clientIp");
async function ipToken(secret, ip) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${secret}:ip:${ip}`));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
__name(ipToken, "ipToken");
function rateLimitSecret(env) {
  return env.SESSION_SECRET || env.SITE_PASSWORD || "";
}
__name(rateLimitSecret, "rateLimitSecret");
async function readBucket(db, id) {
  return db.prepare(`SELECT value FROM "Setting" WHERE id = ?`).bind(id).first();
}
__name(readBucket, "readBucket");
async function writeBucket(db, id, key, value) {
  await db.prepare(
    `INSERT INTO "Setting" (id, key, value) VALUES (?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET value = excluded.value`
  ).bind(id, key, value).run();
}
__name(writeBucket, "writeBucket");
async function consumeRateLimit(db, env, bucket, ip, { max, windowMs }) {
  const secret = rateLimitSecret(env);
  if (!secret) return { allowed: true };
  const token = await ipToken(secret, ip);
  const settingId = `ratelimit:${bucket}:${token}`;
  const now = Date.now();
  const row = await readBucket(db, settingId);
  let data = row?.value ? JSON.parse(row.value) : { count: 0, windowStart: now };
  if (now - data.windowStart > windowMs) {
    data = { count: 0, windowStart: now };
  }
  if (data.count >= max) {
    const retryAfterSec = Math.max(1, Math.ceil((data.windowStart + windowMs - now) / 1e3));
    return { allowed: false, retryAfterSec };
  }
  data.count += 1;
  await writeBucket(db, settingId, settingId, JSON.stringify(data));
  return { allowed: true };
}
__name(consumeRateLimit, "consumeRateLimit");
async function clearRateLimit(db, env, bucket, ip) {
  const secret = rateLimitSecret(env);
  if (!secret) return;
  const token = await ipToken(secret, ip);
  const settingId = `ratelimit:${bucket}:${token}`;
  await db.prepare(`DELETE FROM "Setting" WHERE id = ?`).bind(settingId).run();
}
__name(clearRateLimit, "clearRateLimit");
function rateLimitResponse(retryAfterSec) {
  return new Response(JSON.stringify({ error: "Too many requests. Please wait and try again." }), {
    status: 429,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Retry-After": String(retryAfterSec),
      "Cache-Control": "no-store"
    }
  });
}
__name(rateLimitResponse, "rateLimitResponse");
function withSecurityHeaders(response, { noStore = true } = {}) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  if (noStore && !headers.has("Cache-Control")) {
    headers.set("Cache-Control", "no-store");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
__name(withSecurityHeaders, "withSecurityHeaders");

// worker/migrations.js
var TREASURER_SCHEMA_VERSION = 5;
var VERSION_SETTING_ID = "treasurerSchemaVersion";
var isolateSchemaVersion = null;
async function readSchemaVersion(db, first2) {
  const row = await first2(db, `SELECT value FROM "Setting" WHERE id = ?`, [VERSION_SETTING_ID]);
  const n = row?.value != null ? parseInt(String(row.value), 10) : 0;
  return Number.isFinite(n) ? n : 0;
}
__name(readSchemaVersion, "readSchemaVersion");
async function writeSchemaVersion(db, run2, version) {
  await run2(
    db,
    `INSERT INTO "Setting" (id, key, value) VALUES (?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET value = excluded.value`,
    [VERSION_SETTING_ID, VERSION_SETTING_ID, String(version)]
  );
}
__name(writeSchemaVersion, "writeSchemaVersion");
var BUILDING_RENT_CODE = "7000";
var BUILDING_RENT_NAME = "OVERHEADS-Building Rent";
async function consolidateBuildingRentCategory(db, run2, first2, all2) {
  const rentRows = await all2(
    db,
    `SELECT id, code, name FROM "Category"
     WHERE name LIKE '%Building Rent%'
        OR code IN ('700', '7000', '7200')`
  );
  if (!rentRows.length) return;
  let keep = rentRows.find((r) => r.code === BUILDING_RENT_CODE) || rentRows.find((r) => String(r.name).includes("Building Rent")) || rentRows[0];
  await run2(
    db,
    `UPDATE "Category" SET code = ?, name = ?, type = 'expense', parentGroup = 'OVERHEADS' WHERE id = ?`,
    [BUILDING_RENT_CODE, BUILDING_RENT_NAME, keep.id]
  );
  for (const row of rentRows) {
    if (row.id === keep.id) continue;
    await run2(db, `UPDATE "Transaction" SET categoryId = ? WHERE categoryId = ?`, [keep.id, row.id]);
    await run2(db, `DELETE FROM "Category" WHERE id = ?`, [row.id]);
  }
  const stray700 = await all2(db, `SELECT id FROM "Category" WHERE code = '700'`);
  for (const row of stray700) {
    if (row.id === keep.id) continue;
    await run2(db, `DELETE FROM "Category" WHERE id = ?`, [row.id]);
  }
}
__name(consolidateBuildingRentCategory, "consolidateBuildingRentCategory");
async function cleanupCategoryChartOrder(db, run2, first2, all2) {
  await consolidateBuildingRentCategory(db, run2, first2, all2);
  for (const type of ["income", "expense"]) {
    const rows = await all2(db, `SELECT id, code, name FROM "Category" WHERE type = ?`, [type]);
    rows.sort((a, b) => {
      const na = parseInt(String(a.code), 10);
      const nb = parseInt(String(b.code), 10);
      const ca = Number.isFinite(na) ? na : Number.MAX_SAFE_INTEGER;
      const cb = Number.isFinite(nb) ? nb : Number.MAX_SAFE_INTEGER;
      if (ca !== cb) return ca - cb;
      return String(a.name).localeCompare(String(b.name));
    });
    for (let i2 = 0; i2 < rows.length; i2++) {
      await run2(db, `UPDATE "Category" SET sortOrder = ? WHERE id = ?`, [i2 + 1, rows[i2].id]);
    }
  }
}
__name(cleanupCategoryChartOrder, "cleanupCategoryChartOrder");
async function ensureIndexes(db, run2) {
  await run2(db, `CREATE INDEX IF NOT EXISTS idx_category_code ON "Category" (code)`);
  await run2(db, `CREATE INDEX IF NOT EXISTS idx_category_type_sort ON "Category" (type, sortOrder)`);
  await run2(db, `CREATE INDEX IF NOT EXISTS idx_transaction_financial_year ON "Transaction" (financialYearId)`);
  await run2(db, `CREATE INDEX IF NOT EXISTS idx_transaction_date ON "Transaction" (date)`);
  await run2(db, `CREATE INDEX IF NOT EXISTS idx_transaction_year_date ON "Transaction" (financialYearId, date)`);
}
__name(ensureIndexes, "ensureIndexes");
async function ensureTreasurerReady(db, run2, first2, all2, { incomeCategories: incomeCategories2, expenseCategories: expenseCategories2 }) {
  if (isolateSchemaVersion !== null && isolateSchemaVersion >= TREASURER_SCHEMA_VERSION) {
    return;
  }
  const dbVersion = await readSchemaVersion(db, first2);
  if (dbVersion >= TREASURER_SCHEMA_VERSION) {
    isolateSchemaVersion = dbVersion;
    return;
  }
  await ensureTreasurerMigrations(db, run2, first2);
  await ensureIndexes(db, run2);
  await ensureDefaultCategories(db, run2, first2, incomeCategories2, expenseCategories2);
  await ensureFinancialYearsInitialized(db, run2, first2, all2);
  await cleanupCategoryChartOrder(db, run2, first2, all2);
  await writeSchemaVersion(db, run2, TREASURER_SCHEMA_VERSION);
  isolateSchemaVersion = TREASURER_SCHEMA_VERSION;
}
__name(ensureTreasurerReady, "ensureTreasurerReady");

// worker/api.js
function sortSeedCategories(categories) {
  return [...categories].sort((a, b) => Number(a.code) - Number(b.code)).map((c, index) => ({ ...c, sortOrder: index + 1 }));
}
__name(sortSeedCategories, "sortSeedCategories");
var incomeCategories = sortSeedCategories([
  { name: "REVENUES-Food and Drink Sales", code: "4005", type: "income", parentGroup: "REVENUES" },
  { name: "REVENUES-Clothing Sales", code: "4015", type: "income", parentGroup: "REVENUES" },
  { name: "REVENUES-Equipment Sales", code: "4020", type: "income", parentGroup: "REVENUES" },
  { name: "REVENUES-Ticket Sales", code: "4025", type: "income", parentGroup: "REVENUES" },
  { name: "OTHER INCOME-Miscellaneous Donations", code: "4105", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Gift Aid Donations", code: "4115", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Tax Reclaimed on Gift Aid", code: "4120", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Bank Interest", code: "4125", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Donations Rec'd for Charitable Causes", code: "4130", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Cash Back Rec'd", code: "4135", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Income from Assets sold", code: "4136", type: "income", parentGroup: "OTHER INCOME" },
  { name: "OTHER INCOME-Misc. Receipts", code: "4140", type: "income", parentGroup: "OTHER INCOME" },
  { name: "FUNDRAISING INCOME-Entrance Fees / Ticket Sales", code: "4305", type: "income", parentGroup: "FUNDRAISING INCOME" },
  { name: "FUNDRAISING INCOME-Raffle Ticket Sales", code: "4310", type: "income", parentGroup: "FUNDRAISING INCOME" },
  { name: "FUNDRAISING INCOME-General Event Sales", code: "4315", type: "income", parentGroup: "FUNDRAISING INCOME" },
  { name: "FUNDRAISING INCOME-Misc Event Income", code: "4320", type: "income", parentGroup: "FUNDRAISING INCOME" },
  { name: "MEMBERSHIP INCOME-Membership Fees", code: "5001", type: "income", parentGroup: "MEMBERSHIP INCOME" },
  { name: "SPONSORSHIP INCOME-Advertising Income", code: "5101", type: "income", parentGroup: "SPONSORSHIP INCOME" },
  { name: "SPONSORSHIP INCOME-Sponsorship", code: "5102", type: "income", parentGroup: "SPONSORSHIP INCOME" }
]);
var expenseCategories = sortSeedCategories([
  { name: "OVERHEADS-Building Rent", code: "7000", type: "expense", parentGroup: "OVERHEADS" },
  { name: "COST OF SALES-Food and Drink Expenses", code: "7001", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-License Costs", code: "7002", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Event Hire and Rental Costs", code: "7003", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-General Program/Event Expenses", code: "7004", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Payments to 3rd Parties", code: "7008", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Purchase of Equipment for Resale", code: "7009", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Purchase of Clothing for Resale", code: "7010", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Fundraising Costs", code: "7011", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Bar Expenses", code: "7012", type: "expense", parentGroup: "COST OF SALES" },
  { name: "COST OF SALES-Other Costs", code: "7013", type: "expense", parentGroup: "COST OF SALES" },
  { name: "OVERHEADS-Postage", code: "7201", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Heat and Light", code: "7202", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Professional Fees", code: "7203", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Printing & Stationary", code: "7204", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Repair & Maintenance", code: "7205", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Insurance Costs", code: "7206", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Bank Charges & Expenses", code: "7207", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Audit Fees", code: "7208", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Electricity Costs", code: "7209", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Gas Costs", code: "7210", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Water Rates", code: "7211", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Salaries", code: "7212", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Telephone Costs", code: "7213", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Travel and Accommodation", code: "7214", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Bad Debts", code: "7215", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Computer Expenses", code: "7216", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Maintenance of Clubhouse", code: "7217", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Maintenance of Fields and Tractor", code: "7218", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Photocopier Lease Payment", code: "7219", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Purchase of Clothing (not for resale)", code: "7220", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Purchase of Equipment (not for resale)", code: "7221", type: "expense", parentGroup: "OVERHEADS" },
  { name: "OVERHEADS-Council Tax / Rates", code: "7222", type: "expense", parentGroup: "OVERHEADS" }
]);
var assetCategories = [
  { name: "Layout", sortOrder: 1 },
  { name: "Rolling stock", sortOrder: 2 },
  { name: "Buildings / scenery", sortOrder: 3 },
  { name: "Tools / equipment", sortOrder: 4 },
  { name: "IT", sortOrder: 5 },
  { name: "Furniture", sortOrder: 6 },
  { name: "Other", sortOrder: 7 }
];
var membershipTypes = [
  { name: "Full", renewalPeriodMonths: 3, feeAmount: 45 },
  { name: "Junior", renewalPeriodMonths: 12, feeAmount: 0 }
];
async function all(db, sql, binds = []) {
  const stmt = db.prepare(sql);
  const result = binds.length ? await stmt.bind(...binds).all() : await stmt.all();
  return result.results || [];
}
__name(all, "all");
async function first(db, sql, binds = []) {
  const stmt = db.prepare(sql);
  return binds.length ? stmt.bind(...binds).first() : stmt.first();
}
__name(first, "first");
async function run(db, sql, binds = []) {
  const stmt = db.prepare(sql);
  return binds.length ? stmt.bind(...binds).run() : stmt.run();
}
__name(run, "run");
async function membershipTypeMap(db) {
  const rows = await all(db, `SELECT * FROM "MembershipType"`);
  return Object.fromEntries(rows.map((row) => [row.id, row]));
}
__name(membershipTypeMap, "membershipTypeMap");
async function categoryMap(db) {
  const rows = await all(db, `SELECT * FROM "Category"`);
  return Object.fromEntries(rows.map((row) => [row.id, row]));
}
__name(categoryMap, "categoryMap");
async function accountMap(db) {
  const rows = await all(db, `SELECT * FROM "Account"`);
  return Object.fromEntries(rows.map((row) => [row.id, row]));
}
__name(accountMap, "accountMap");
async function memberNameMap(db) {
  const rows = await all(db, `SELECT id, name FROM "Member"`);
  return Object.fromEntries(rows.map((row) => [row.id, { id: row.id, name: row.name }]));
}
__name(memberNameMap, "memberNameMap");
function csvEscape(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}
__name(csvEscape, "csvEscape");
function ageFromDob(dobValue) {
  if (!dobValue) return null;
  const dob = new Date(dobValue);
  if (isNaN(dob.getTime())) return null;
  const today = /* @__PURE__ */ new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const mth = today.getMonth() - dob.getMonth();
  if (mth < 0 || mth === 0 && today.getDate() < dob.getDate()) age--;
  return age;
}
__name(ageFromDob, "ageFromDob");
async function saveReceipt(env, file) {
  if (!file || !env.RECEIPTS) return null;
  const ext = file.name && file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")) : ".jpg";
  const key = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  await env.RECEIPTS.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type || "application/octet-stream" }
  });
  return `/receipts/${key}`;
}
__name(saveReceipt, "saveReceipt");
async function transactionYearGuard(db, first2, financialYearId) {
  if (!financialYearId) return null;
  return assertFinancialYearOpen(db, first2, financialYearId);
}
__name(transactionYearGuard, "transactionYearGuard");
async function handleApi(request, env, url) {
  const db = env.DB;
  const path = url.pathname;
  const method = request.method;
  try {
    await ensureTreasurerReady(db, run, first, all, { incomeCategories, expenseCategories });
    if (path === "/api/accounts" && method === "GET") {
      return json((await all(db, `SELECT * FROM "Account" ORDER BY name ASC`)).map((row) => mapDates(row, ["createdAt", "updatedAt"])));
    }
    if (path === "/api/accounts" && method === "POST") {
      const { body } = await readBody(request);
      const opening = Number(body.openingBalance) || 0;
      const row = {
        id: newId(),
        name: body.name || "Account",
        openingBalance: opening,
        currentBalance: opening,
        createdAt: nowIso(),
        updatedAt: nowIso()
      };
      await run(db, `INSERT INTO "Account" (id, name, openingBalance, currentBalance, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)`, [row.id, row.name, row.openingBalance, row.currentBalance, row.createdAt, row.updatedAt]);
      return json(row);
    }
    if (path.startsWith("/api/accounts/") && method === "PATCH") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      await run(db, `UPDATE "Account" SET name = COALESCE(?, name), currentBalance = COALESCE(?, currentBalance), updatedAt = ? WHERE id = ?`, [body.name ?? null, body.currentBalance ?? null, nowIso(), id]);
      return json(mapDates(await first(db, `SELECT * FROM "Account" WHERE id = ?`, [id]), ["createdAt", "updatedAt"]));
    }
    if (path === "/api/categories" && method === "GET") {
      const type = url.searchParams.get("type");
      const rows = type ? await all(db, `SELECT * FROM "Category" WHERE type = ?`, [type]) : await all(db, `SELECT * FROM "Category"`);
      const sorted = sortCategoriesByNumericCode(rows, { groupByType: !type });
      return json(sorted);
    }
    if (path === "/api/categories" && method === "POST") {
      const { body } = await readBody(request);
      if (!body.name || !body.type) return error("name and type required", 400);
      const max = await first(db, `SELECT MAX(sortOrder) AS n FROM "Category" WHERE type = ?`, [body.type]);
      const row = {
        id: newId(),
        name: body.name,
        code: body.code || null,
        type: body.type,
        parentGroup: body.parentGroup || (body.type === "income" ? "Income" : "Expenditure"),
        sortOrder: (max?.n ?? 0) + 1
      };
      await run(db, `INSERT INTO "Category" (id, name, code, type, parentGroup, sortOrder) VALUES (?, ?, ?, ?, ?, ?)`, [row.id, row.name, row.code, row.type, row.parentGroup, row.sortOrder]);
      return json(row);
    }
    if (path === "/api/transactions" && method === "GET") {
      const limit = url.searchParams.get("limit");
      const type = url.searchParams.get("type");
      const accountId = url.searchParams.get("accountId");
      const financialYearId = url.searchParams.get("financialYearId") || url.searchParams.get("yearId") || (url.searchParams.get("allYears") === "true" ? null : await requireActiveYearId(db, first));
      let sql = `SELECT * FROM "Transaction" WHERE 1=1`;
      const binds = [];
      if (financialYearId) {
        sql += ` AND financialYearId = ?`;
        binds.push(financialYearId);
      }
      if (type) {
        sql += ` AND type = ?`;
        binds.push(type);
      }
      if (accountId) {
        sql += ` AND (accountId = ? OR fromAccountId = ? OR toAccountId = ?)`;
        binds.push(accountId, accountId, accountId);
      }
      sql += ` ORDER BY date DESC`;
      if (limit) {
        sql += ` LIMIT ?`;
        binds.push(parseInt(limit, 10));
      }
      const rows = await all(db, sql, binds);
      const cats = await categoryMap(db);
      const accounts = await accountMap(db);
      const members = await memberNameMap(db);
      return json(rows.map((tx) => ({
        ...mapDates(tx, ["date", "createdAt", "updatedAt"]),
        category: tx.categoryId ? cats[tx.categoryId] || null : null,
        account: tx.accountId ? accounts[tx.accountId] || null : null,
        member: tx.memberId ? members[tx.memberId] || null : null
      })));
    }
    if (path === "/api/transactions" && method === "POST") {
      const { body, receipt } = await readBody(request);
      const activeYearId = await requireActiveYearId(db, first);
      if (!activeYearId) return error("No open financial year", 400);
      const yearError = await assertFinancialYearOpen(db, first, activeYearId);
      if (yearError) return error(yearError, 400);
      const type = body.type || "income";
      const amount = Math.abs(Number(body.amount));
      const receiptPath = await saveReceipt(env, receipt) || body.receiptPath || null;
      if (type === "transfer") {
        await run(db, `UPDATE "Account" SET currentBalance = currentBalance - ?, updatedAt = ? WHERE id = ?`, [amount, nowIso(), body.fromAccountId]);
        await run(db, `UPDATE "Account" SET currentBalance = currentBalance + ?, updatedAt = ? WHERE id = ?`, [amount, nowIso(), body.toAccountId]);
        const tx2 = {
          id: newId(),
          date: isoDate(body.date || Date.now()),
          amount,
          description: body.description || "Transfer",
          type: "transfer",
          fromAccountId: body.fromAccountId,
          toAccountId: body.toAccountId,
          financialYearId: activeYearId,
          createdAt: nowIso(),
          updatedAt: nowIso()
        };
        await run(db, `INSERT INTO "Transaction" (id, date, amount, description, type, fromAccountId, toAccountId, financialYearId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [tx2.id, tx2.date, tx2.amount, tx2.description, tx2.type, tx2.fromAccountId, tx2.toAccountId, tx2.financialYearId, tx2.createdAt, tx2.updatedAt]);
        return json(tx2);
      }
      if (!body.accountId) return error("accountId required", 400);
      const signedAmount = type === "income" ? amount : -amount;
      await run(db, `UPDATE "Account" SET currentBalance = currentBalance + ?, updatedAt = ? WHERE id = ?`, [signedAmount, nowIso(), body.accountId]);
      const tx = {
        id: newId(),
        date: isoDate(body.date || Date.now()),
        amount: signedAmount,
        description: body.description || null,
        type,
        paymentMethod: body.paymentMethod || null,
        receiptPath,
        categoryId: body.categoryId || null,
        accountId: body.accountId,
        memberId: body.memberId || null,
        financialYearId: activeYearId,
        createdAt: nowIso(),
        updatedAt: nowIso()
      };
      await run(db, `INSERT INTO "Transaction" (id, date, amount, description, type, paymentMethod, receiptPath, categoryId, accountId, memberId, financialYearId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [tx.id, tx.date, tx.amount, tx.description, tx.type, tx.paymentMethod, tx.receiptPath, tx.categoryId, tx.accountId, tx.memberId, tx.financialYearId, tx.createdAt, tx.updatedAt]);
      if (body.memberId && type === "income") {
        await run(db, `INSERT INTO "MemberPayment" (id, memberId, transactionId, periodStart, periodEnd) VALUES (?, ?, ?, ?, ?)`, [newId(), body.memberId, tx.id, tx.date, tx.date]);
      }
      const cats = await categoryMap(db);
      const accounts = await accountMap(db);
      const members = await memberNameMap(db);
      return json({
        ...tx,
        category: tx.categoryId ? cats[tx.categoryId] || null : null,
        account: accounts[tx.accountId] || null,
        member: tx.memberId ? members[tx.memberId] || null : null
      });
    }
    if (path.startsWith("/api/transactions/") && method === "PATCH") {
      const id = path.split("/")[3];
      const existing = await first(db, `SELECT * FROM "Transaction" WHERE id = ?`, [id]);
      if (!existing) return error("Not found", 404);
      const guard = await transactionYearGuard(db, first, existing.financialYearId);
      if (guard) return error(guard, 400);
      const { body, receipt } = await readBody(request);
      const receiptPath = await saveReceipt(env, receipt) || body.receiptPath || existing.receiptPath;
      const date = body.date ? isoDate(body.date) : existing.date;
      const amount = body.amount !== void 0 ? Number(body.amount) : existing.amount;
      await run(
        db,
        `UPDATE "Transaction" SET date = ?, amount = ?, description = ?, paymentMethod = ?, receiptPath = ?, categoryId = ?, memberId = ?, updatedAt = ? WHERE id = ?`,
        [date, amount, body.description ?? existing.description, body.paymentMethod ?? existing.paymentMethod, receiptPath, body.categoryId ?? existing.categoryId, body.memberId ?? existing.memberId, nowIso(), id]
      );
      return json(await first(db, `SELECT * FROM "Transaction" WHERE id = ?`, [id]));
    }
    if (path.startsWith("/api/transactions/") && method === "DELETE") {
      const id = path.split("/")[3];
      const tx = await first(db, `SELECT * FROM "Transaction" WHERE id = ?`, [id]);
      if (!tx) return error("Not found", 404);
      const guard = await transactionYearGuard(db, first, tx.financialYearId);
      if (guard) return error(guard, 400);
      if (tx.type === "transfer") {
        await run(db, `UPDATE "Account" SET currentBalance = currentBalance + ?, updatedAt = ? WHERE id = ?`, [tx.amount, nowIso(), tx.fromAccountId]);
        await run(db, `UPDATE "Account" SET currentBalance = currentBalance - ?, updatedAt = ? WHERE id = ?`, [tx.amount, nowIso(), tx.toAccountId]);
      } else if (tx.accountId) {
        await run(db, `UPDATE "Account" SET currentBalance = currentBalance - ?, updatedAt = ? WHERE id = ?`, [tx.amount, nowIso(), tx.accountId]);
      }
      await run(db, `DELETE FROM "MemberPayment" WHERE transactionId = ?`, [id]);
      await run(db, `DELETE FROM "Transaction" WHERE id = ?`, [id]);
      return json({ ok: true });
    }
    if (path === "/api/members/types" && method === "GET") {
      return json(await all(db, `SELECT * FROM "MembershipType" ORDER BY name ASC`));
    }
    if (path === "/api/members/types" && method === "POST") {
      const { body } = await readBody(request);
      if (!body.name) return error("name required", 400);
      const row = { id: newId(), name: String(body.name).trim(), renewalPeriodMonths: Number(body.renewalPeriodMonths) || 12, feeAmount: body.feeAmount != null ? Number(body.feeAmount) : null };
      await run(db, `INSERT INTO "MembershipType" (id, name, renewalPeriodMonths, feeAmount) VALUES (?, ?, ?, ?)`, [row.id, row.name, row.renewalPeriodMonths, row.feeAmount]);
      return json(row);
    }
    if (path === "/api/members/due-renewal" && method === "GET") {
      const endOfMonth = /* @__PURE__ */ new Date();
      endOfMonth.setMonth(endOfMonth.getMonth() + 1);
      endOfMonth.setDate(0);
      const start = /* @__PURE__ */ new Date();
      start.setDate(1);
      const rows = await all(db, `SELECT * FROM "Member" WHERE status = 'active' AND nextRenewalDate <= ? AND nextRenewalDate >= ? ORDER BY nextRenewalDate ASC`, [endOfMonth.toISOString(), start.toISOString()]);
      const types = await membershipTypeMap(db);
      return json(rows.map((row) => mapMember(row, types[row.membershipTypeId] || null)));
    }
    if (path === "/api/members" && method === "GET") {
      const status = url.searchParams.get("status");
      const search = url.searchParams.get("search");
      const trustees = url.searchParams.get("trustees");
      let sql = `SELECT * FROM "Member" WHERE 1=1`;
      const binds = [];
      if (status) {
        sql += ` AND status = ?`;
        binds.push(status);
      }
      if (trustees === "true" || trustees === "1") sql += ` AND isTrustee = 1`;
      if (search) {
        sql += ` AND (name LIKE ? OR email LIKE ?)`;
        binds.push(`%${search}%`, `%${search}%`);
      }
      sql += ` ORDER BY name ASC`;
      const rows = await all(db, sql, binds);
      const types = await membershipTypeMap(db);
      return json(rows.map((row) => mapMember(row, types[row.membershipTypeId] || null)));
    }
    if (path === "/api/members" && method === "POST") {
      const { body } = await readBody(request);
      const joinDate = isoDate(body.joinDate || Date.now());
      let nextRenewal = null;
      if (body.membershipTypeId) {
        const mt = await first(db, `SELECT * FROM "MembershipType" WHERE id = ?`, [body.membershipTypeId]);
        if (mt) {
          const d = new Date(joinDate);
          d.setMonth(d.getMonth() + mt.renewalPeriodMonths);
          nextRenewal = d.toISOString();
        }
      }
      const name = [body.firstName, body.lastName].filter(Boolean).join(" ") || body.name;
      const address = [body.street, body.postcode].filter(Boolean).join(", ") || body.address || null;
      const gauges = Array.isArray(body.gauges) ? JSON.stringify(body.gauges) : null;
      const skills = Array.isArray(body.skills) ? JSON.stringify(body.skills) : null;
      const id = newId();
      await run(
        db,
        `INSERT INTO "Member" (id, name, membershipNumber, firstName, lastName, email, phone, homePhone, mobilePhone, address, street, postcode, dateOfBirth, joinDate, leaveDate, status, role, isTrustee, isKeyholder, gauges, skills, constitutionReceived, experience, homeLayout, nextRenewalDate, notes, membershipTypeId, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, name, body.membershipNumber || null, body.firstName || null, body.lastName || null, body.email || null, body.phone || null, body.homePhone || null, body.mobilePhone || null, address, body.street || null, body.postcode || null, body.dateOfBirth ? isoDate(body.dateOfBirth) : null, joinDate, body.leaveDate ? isoDate(body.leaveDate) : null, body.status || "active", body.role || null, body.isTrustee === true ? 1 : 0, body.isKeyholder === true ? 1 : 0, gauges, skills, body.constitutionReceived ?? null, body.experience || null, body.homeLayout ?? null, nextRenewal, body.notes || null, body.membershipTypeId || null, nowIso(), nowIso()]
      );
      const types = await membershipTypeMap(db);
      const row = await first(db, `SELECT * FROM "Member" WHERE id = ?`, [id]);
      return json(mapMember(row, types[row.membershipTypeId] || null));
    }
    if (path.startsWith("/api/members/") && method === "GET") {
      const id = path.split("/")[3];
      const row = await first(db, `SELECT * FROM "Member" WHERE id = ?`, [id]);
      if (!row) return error("Not found", 404);
      const types = await membershipTypeMap(db);
      const transactions = (await all(db, `SELECT * FROM "Transaction" WHERE memberId = ? ORDER BY date DESC LIMIT 20`, [id])).map((tx) => mapDates(tx, ["date", "createdAt", "updatedAt"]));
      return json({ ...mapMember(row, types[row.membershipTypeId] || null), transactions });
    }
    if (path.startsWith("/api/members/") && method === "PATCH") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      const existing = await first(db, `SELECT * FROM "Member" WHERE id = ?`, [id]);
      if (!existing) return error("Not found", 404);
      const next = { ...existing };
      const allowed = ["name", "membershipNumber", "firstName", "lastName", "email", "phone", "homePhone", "mobilePhone", "address", "street", "postcode", "dateOfBirth", "joinDate", "leaveDate", "status", "role", "isTrustee", "isKeyholder", "membershipTypeId", "gauges", "skills", "constitutionReceived", "experience", "homeLayout", "notes", "nextRenewalDate"];
      for (const key of allowed) {
        if (body[key] === void 0) continue;
        if (key === "gauges" || key === "skills") next[key] = Array.isArray(body[key]) ? JSON.stringify(body[key]) : body[key];
        else if (key === "constitutionReceived" || key === "homeLayout") next[key] = body[key] === true ? 1 : body[key] === false ? 0 : null;
        else if (["joinDate", "dateOfBirth", "leaveDate", "nextRenewalDate"].includes(key)) next[key] = body[key] ? isoDate(body[key]) : null;
        else if (key === "isTrustee" || key === "isKeyholder") next[key] = body[key] === true ? 1 : 0;
        else next[key] = body[key];
      }
      if (body.firstName !== void 0 || body.lastName !== void 0) {
        const name = [next.firstName, next.lastName].filter(Boolean).join(" ");
        if (name) next.name = name;
      }
      if (body.street !== void 0 || body.postcode !== void 0) {
        next.address = [next.street, next.postcode].filter(Boolean).join(", ") || null;
      }
      next.updatedAt = nowIso();
      await run(
        db,
        `UPDATE "Member" SET name=?, membershipNumber=?, firstName=?, lastName=?, email=?, phone=?, homePhone=?, mobilePhone=?, address=?, street=?, postcode=?, dateOfBirth=?, joinDate=?, leaveDate=?, status=?, role=?, isTrustee=?, isKeyholder=?, membershipTypeId=?, gauges=?, skills=?, constitutionReceived=?, experience=?, homeLayout=?, notes=?, nextRenewalDate=?, updatedAt=? WHERE id=?`,
        [next.name, next.membershipNumber, next.firstName, next.lastName, next.email, next.phone, next.homePhone, next.mobilePhone, next.address, next.street, next.postcode, next.dateOfBirth, next.joinDate, next.leaveDate, next.status, next.role, next.isTrustee, next.isKeyholder, next.membershipTypeId, next.gauges, next.skills, next.constitutionReceived, next.experience, next.homeLayout, next.notes, next.nextRenewalDate, next.updatedAt, id]
      );
      const types = await membershipTypeMap(db);
      return json(mapMember(await first(db, `SELECT * FROM "Member" WHERE id = ?`, [id]), types[next.membershipTypeId] || null));
    }
    if (path.startsWith("/api/members/") && method === "DELETE") {
      const id = path.split("/")[3];
      await run(db, `DELETE FROM "MemberPayment" WHERE memberId = ?`, [id]);
      await run(db, `DELETE FROM "Member" WHERE id = ?`, [id]);
      return json({ ok: true });
    }
    if (path === "/api/assets/categories" && method === "GET") {
      return json(await all(db, `SELECT * FROM "AssetCategory" ORDER BY sortOrder ASC`));
    }
    if (path === "/api/assets/categories" && method === "POST") {
      const { body } = await readBody(request);
      if (!body.name) return error("name required", 400);
      const max = await first(db, `SELECT MAX(sortOrder) AS n FROM "AssetCategory"`);
      const row = { id: newId(), name: String(body.name).trim(), sortOrder: (max?.n ?? 0) + 1 };
      await run(db, `INSERT INTO "AssetCategory" (id, name, sortOrder) VALUES (?, ?, ?)`, [row.id, row.name, row.sortOrder]);
      return json(row);
    }
    if (path === "/api/assets" && method === "GET") {
      const categoryId = url.searchParams.get("categoryId");
      const rows = categoryId ? await all(db, `SELECT * FROM "Asset" WHERE categoryId = ? ORDER BY description ASC`, [categoryId]) : await all(db, `SELECT * FROM "Asset" ORDER BY description ASC`);
      const cats = Object.fromEntries((await all(db, `SELECT * FROM "AssetCategory"`)).map((c) => [c.id, c]));
      return json(rows.map((row) => ({ ...mapDates(row, ["dateAcquired", "createdAt", "updatedAt"]), category: row.categoryId ? cats[row.categoryId] || null : null })));
    }
    if (path === "/api/assets" && method === "POST") {
      const { body } = await readBody(request);
      const row = {
        id: newId(),
        description: body.description,
        value: Number(body.value) || 0,
        dateAcquired: body.dateAcquired ? isoDate(body.dateAcquired) : null,
        location: body.location || null,
        condition: body.condition || null,
        notes: body.notes || null,
        categoryId: body.categoryId || null,
        createdAt: nowIso(),
        updatedAt: nowIso()
      };
      await run(db, `INSERT INTO "Asset" (id, description, value, dateAcquired, location, condition, notes, categoryId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [row.id, row.description, row.value, row.dateAcquired, row.location, row.condition, row.notes, row.categoryId, row.createdAt, row.updatedAt]);
      return json(row);
    }
    if (path.startsWith("/api/assets/") && method === "PATCH") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      const existing = await first(db, `SELECT * FROM "Asset" WHERE id = ?`, [id]);
      if (!existing) return error("Not found", 404);
      const next = {
        ...existing,
        ...body,
        value: body.value !== void 0 ? Number(body.value) : existing.value,
        dateAcquired: body.dateAcquired ? isoDate(body.dateAcquired) : existing.dateAcquired,
        updatedAt: nowIso()
      };
      await run(db, `UPDATE "Asset" SET description=?, value=?, dateAcquired=?, location=?, condition=?, notes=?, categoryId=?, updatedAt=? WHERE id=?`, [next.description, next.value, next.dateAcquired, next.location, next.condition, next.notes, next.categoryId, next.updatedAt, id]);
      return json(await first(db, `SELECT * FROM "Asset" WHERE id = ?`, [id]));
    }
    if (path.startsWith("/api/assets/") && method === "DELETE") {
      await run(db, `DELETE FROM "Asset" WHERE id = ?`, [path.split("/")[3]]);
      return json({ ok: true });
    }
    if (path === "/api/liabilities" && method === "GET") {
      const status = url.searchParams.get("status");
      return json((status ? await all(db, `SELECT * FROM "Liability" WHERE status = ? ORDER BY dueDate ASC`, [status]) : await all(db, `SELECT * FROM "Liability" ORDER BY dueDate ASC`)).map((row) => mapDates(row, ["dueDate", "dateRecorded", "createdAt", "updatedAt"])));
    }
    if (path === "/api/liabilities" && method === "POST") {
      const { body } = await readBody(request);
      const row = {
        id: newId(),
        description: body.description,
        amount: Number(body.amount) || 0,
        creditor: body.creditor,
        dueDate: body.dueDate ? isoDate(body.dueDate) : null,
        status: body.status || "outstanding",
        notes: body.notes || null,
        dateRecorded: nowIso(),
        createdAt: nowIso(),
        updatedAt: nowIso()
      };
      await run(db, `INSERT INTO "Liability" (id, description, amount, creditor, dueDate, status, notes, dateRecorded, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [row.id, row.description, row.amount, row.creditor, row.dueDate, row.status, row.notes, row.dateRecorded, row.createdAt, row.updatedAt]);
      return json(row);
    }
    if (path.startsWith("/api/liabilities/") && method === "PATCH") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      const existing = await first(db, `SELECT * FROM "Liability" WHERE id = ?`, [id]);
      if (!existing) return error("Not found", 404);
      const next = { ...existing, ...body, amount: body.amount !== void 0 ? Number(body.amount) : existing.amount, dueDate: body.dueDate ? isoDate(body.dueDate) : existing.dueDate, updatedAt: nowIso() };
      await run(db, `UPDATE "Liability" SET description=?, amount=?, creditor=?, dueDate=?, status=?, notes=?, updatedAt=? WHERE id=?`, [next.description, next.amount, next.creditor, next.dueDate, next.status, next.notes, next.updatedAt, id]);
      return json(await first(db, `SELECT * FROM "Liability" WHERE id = ?`, [id]));
    }
    if (path.startsWith("/api/liabilities/") && method === "DELETE") {
      await run(db, `DELETE FROM "Liability" WHERE id = ?`, [path.split("/")[3]]);
      return json({ ok: true });
    }
    if (path === "/api/todos" && method === "GET") {
      const completed = url.searchParams.get("completed");
      const rows = completed !== null ? await all(db, `SELECT * FROM "Todo" WHERE completed = ? ORDER BY completed ASC, dueDate ASC`, [completed === "true" ? 1 : 0]) : await all(db, `SELECT * FROM "Todo" ORDER BY completed ASC, dueDate ASC`);
      const members = await memberNameMap(db);
      return json(rows.map((row) => mapTodo(row, row.memberId ? members[row.memberId] || null : null)));
    }
    if (path === "/api/todos" && method === "POST") {
      const { body } = await readBody(request);
      const row = { id: newId(), title: body.title, completed: 0, dueDate: body.dueDate ? isoDate(body.dueDate) : null, memberId: body.memberId || null, createdAt: nowIso(), updatedAt: nowIso() };
      await run(db, `INSERT INTO "Todo" (id, title, completed, dueDate, memberId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`, [row.id, row.title, row.completed, row.dueDate, row.memberId, row.createdAt, row.updatedAt]);
      const members = await memberNameMap(db);
      return json(mapTodo(row, row.memberId ? members[row.memberId] || null : null));
    }
    if (path.startsWith("/api/todos/") && method === "PATCH") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      const existing = await first(db, `SELECT * FROM "Todo" WHERE id = ?`, [id]);
      if (!existing) return error("Not found", 404);
      const next = {
        title: body.title !== void 0 ? body.title : existing.title,
        completed: body.completed !== void 0 ? body.completed ? 1 : 0 : existing.completed,
        dueDate: body.dueDate !== void 0 ? body.dueDate ? isoDate(body.dueDate) : null : existing.dueDate,
        memberId: body.memberId !== void 0 ? body.memberId : existing.memberId,
        updatedAt: nowIso()
      };
      await run(db, `UPDATE "Todo" SET title=?, completed=?, dueDate=?, memberId=?, updatedAt=? WHERE id=?`, [next.title, next.completed, next.dueDate, next.memberId, next.updatedAt, id]);
      const members = await memberNameMap(db);
      const row = await first(db, `SELECT * FROM "Todo" WHERE id = ?`, [id]);
      return json(mapTodo(row, row.memberId ? members[row.memberId] || null : null));
    }
    if (path.startsWith("/api/todos/") && method === "DELETE") {
      await run(db, `DELETE FROM "Todo" WHERE id = ?`, [path.split("/")[3]]);
      return json({ ok: true });
    }
    if (path === "/api/setup/status" && method === "GET") {
      const accounts = await first(db, `SELECT COUNT(*) AS n FROM "Account"`);
      const categories = await first(db, `SELECT COUNT(*) AS n FROM "Category"`);
      return json({ needsSetup: (accounts?.n || 0) === 0 || (categories?.n || 0) === 0 });
    }
    if (path === "/api/setup/complete" && method === "POST") {
      const { body } = await readBody(request);
      const categoryCount = await first(db, `SELECT COUNT(*) AS n FROM "Category"`);
      if ((categoryCount?.n || 0) === 0) {
        for (const c of [...incomeCategories, ...expenseCategories]) {
          await run(db, `INSERT INTO "Category" (id, name, code, type, parentGroup, sortOrder) VALUES (?, ?, ?, ?, ?, ?)`, [newId(), c.name, c.code, c.type, c.parentGroup, c.sortOrder]);
        }
      } else {
        await ensureDefaultCategories(db, run, first, incomeCategories, expenseCategories);
      }
      const assetCatCount = await first(db, `SELECT COUNT(*) AS n FROM "AssetCategory"`);
      if ((assetCatCount?.n || 0) === 0) {
        for (const c of assetCategories) {
          await run(db, `INSERT INTO "AssetCategory" (id, name, sortOrder) VALUES (?, ?, ?)`, [newId(), c.name, c.sortOrder]);
        }
      }
      const typeCount = await first(db, `SELECT COUNT(*) AS n FROM "MembershipType"`);
      if ((typeCount?.n || 0) === 0) {
        for (const t of membershipTypes) {
          await run(db, `INSERT INTO "MembershipType" (id, name, renewalPeriodMonths, feeAmount) VALUES (?, ?, ?, ?)`, [newId(), t.name, t.renewalPeriodMonths, t.feeAmount]);
        }
      }
      const accountCount = await first(db, `SELECT COUNT(*) AS n FROM "Account"`);
      if ((accountCount?.n || 0) === 0) {
        const bank = Number(body.bankBalance) || 0;
        await run(db, `INSERT INTO "Account" (id, name, openingBalance, currentBalance, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)`, [newId(), "Bank", bank, bank, nowIso(), nowIso()]);
        if (!body.skipPettyCash) {
          const cash = Number(body.pettyCash) || 0;
          await run(db, `INSERT INTO "Account" (id, name, openingBalance, currentBalance, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)`, [newId(), "Petty cash", cash, cash, nowIso(), nowIso()]);
        }
      }
      return json({ ok: true });
    }
    if (path === "/api/financial-years" && method === "GET") {
      const accountant = url.searchParams.get("accountant") === "true";
      if (accountant) return json({ years: await accountantYearsTable(db, all) });
      const years = await listFinancialYears(db, all);
      const activeFinancialYearId = await getActiveFinancialYearId(db, first);
      return json({ activeFinancialYearId, years });
    }
    if (path === "/api/financial-years/active" && method === "GET") {
      const activeFinancialYearId = await requireActiveYearId(db, first);
      if (!activeFinancialYearId) return error("No financial year is set", 404);
      const activeYear = await getFinancialYear(db, first, activeFinancialYearId);
      if (!activeYear) return error("Not found", 404);
      return json(activeYear);
    }
    if (path.match(/^\/api\/financial-years\/[^/]+$/) && method === "GET") {
      const id = path.split("/")[3];
      const year = await getFinancialYear(db, first, id);
      if (!year) return error("Not found", 404);
      return json(year);
    }
    if (path.match(/^\/api\/financial-years\/[^/]+\/close$/) && method === "POST") {
      const id = path.split("/")[3];
      const { body } = await readBody(request);
      const result = await closeFinancialYear(db, run, first, all, id, body);
      if (result.error) return error(result.error, result.status);
      return json(result);
    }
    if (path.match(/^\/api\/financial-years\/[^/]+\/reopen$/) && method === "POST") {
      const id = path.split("/")[3];
      const result = await reopenFinancialYear(db, run, first, id);
      if (result.error) return error(result.error, result.status);
      return json(result);
    }
    if (path.match(/^\/api\/financial-years\/[^/]+\/activate$/) && method === "POST") {
      const id = path.split("/")[3];
      const result = await setActiveFinancialYear(db, run, first, id);
      if (result.error) return error(result.error, result.status);
      return json(result);
    }
    if (path.startsWith("/api/reports/")) {
      return handleReports(request, env, url);
    }
    if (path === "/api/backup" && method === "GET") {
      const ip = clientIp(request);
      const limited = await consumeRateLimit(db, env, "backup-json", ip, { max: 10, windowMs: 60 * 60 * 1e3 });
      if (!limited.allowed) return rateLimitResponse(limited.retryAfterSec);
      return backupJsonResponse(await buildBackupDump(db, all));
    }
    if (path === "/api/backup.zip" && method === "GET") {
      const ip = clientIp(request);
      const limited = await consumeRateLimit(db, env, "backup-zip", ip, { max: 5, windowMs: 60 * 60 * 1e3 });
      if (!limited.allowed) return rateLimitResponse(limited.retryAfterSec);
      return backupZipResponse(env, db, all);
    }
    return error("Not found", 404);
  } catch (e) {
    return error(e.message || "Something went wrong", 500);
  }
}
__name(handleApi, "handleApi");
async function handleReports(request, env, url) {
  const db = env.DB;
  const path = url.pathname;
  const window = await resolveReportWindow(db, first, url, parsePeriod);
  if (window.error) return error(window.error, window.status);
  const { start, end, financialYear } = window;
  const startIso = start.toISOString();
  const endIso = end.toISOString();
  if (path === "/api/reports/summary") {
    const transactions = financialYear ? await all(db, `SELECT t.*, c.id AS catId, c.name AS catName, c.code AS catCode FROM "Transaction" t LEFT JOIN "Category" c ON c.id = t.categoryId WHERE t.financialYearId = ? AND t.type IN ('income','expense')`, [financialYear.id]) : await all(db, `SELECT t.*, c.id AS catId, c.name AS catName, c.code AS catCode FROM "Transaction" t LEFT JOIN "Category" c ON c.id = t.categoryId WHERE t.date >= ? AND t.date <= ? AND t.type IN ('income','expense')`, [startIso, endIso]);
    const byCategory = {};
    let incomeTotal = 0;
    let expenseTotal = 0;
    for (const t of transactions) {
      const key = t.catId || "other";
      if (!byCategory[key]) byCategory[key] = { name: t.catName || "Other", code: t.catCode || null, income: 0, expense: 0 };
      if (t.amount > 0) {
        byCategory[key].income += t.amount;
        incomeTotal += t.amount;
      } else {
        byCategory[key].expense += Math.abs(t.amount);
        expenseTotal += Math.abs(t.amount);
      }
    }
    const accounts = await all(db, `SELECT * FROM "Account"`);
    const assets = await all(db, `SELECT * FROM "Asset"`);
    const liabilities = await all(db, `SELECT * FROM "Liability" WHERE status != 'paid'`);
    return json({
      period: { start: day(start), end: day(end) },
      financialYear: financialYear ? { id: financialYear.id, label: financialYear.label, status: financialYear.status } : null,
      incomeTotal,
      expenseTotal,
      netSurplus: incomeTotal - expenseTotal,
      byCategory: Object.values(byCategory).sort((a, b) => b.income + b.expense - (a.income + a.expense)),
      cashTotal: accounts.reduce((s, a) => s + a.currentBalance, 0),
      assetsTotal: assets.reduce((s, a) => s + a.value, 0),
      liabilitiesTotal: liabilities.reduce((s, l) => s + l.amount, 0)
    });
  }
  if (path === "/api/reports/monthly") {
    const months = Math.min(12, Math.max(3, parseInt(url.searchParams.get("months"), 10) || 6));
    const now = /* @__PURE__ */ new Date();
    const result = [];
    for (let i2 = months - 1; i2 >= 0; i2--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i2, 1);
      const mStart = new Date(d.getFullYear(), d.getMonth(), 1);
      const mEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      const transactions = await all(db, `SELECT amount FROM "Transaction" WHERE date >= ? AND date <= ? AND type IN ('income','expense')`, [mStart.toISOString(), mEnd.toISOString()]);
      let income = 0;
      let expense = 0;
      for (const t of transactions) {
        if (t.amount > 0) income += t.amount;
        else expense += Math.abs(t.amount);
      }
      result.push({
        month: mStart.toISOString().slice(0, 7),
        label: mStart.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
        income,
        expense,
        net: income - expense
      });
    }
    return json(result);
  }
  if (path === "/api/reports/membership-fees") {
    const data = await membershipFees(db, startIso, endIso);
    return json({ period: { start: day(start), end: day(end) }, ...data });
  }
  if (path === "/api/reports/transactions") {
    const type = url.searchParams.get("type");
    let sql;
    const binds = [];
    if (financialYear) {
      sql = `SELECT * FROM "Transaction" WHERE financialYearId = ?`;
      binds.push(financialYear.id);
    } else {
      sql = `SELECT * FROM "Transaction" WHERE date >= ? AND date <= ?`;
      binds.push(startIso, endIso);
    }
    if (type && type !== "all") {
      sql += ` AND type = ?`;
      binds.push(type);
    }
    sql += ` ORDER BY date ASC`;
    const transactions = await hydrateTransactions(db, await all(db, sql, binds));
    return json({
      period: { start: day(start), end: day(end) },
      financialYear: financialYear ? { id: financialYear.id, label: financialYear.label, status: financialYear.status } : null,
      transactions
    });
  }
  if (path === "/api/reports/members") {
    const members = await memberReportRows(db);
    return json({ asAt: day(/* @__PURE__ */ new Date()), members });
  }
  if (path === "/api/reports/statement") {
    return json(await statementData(db));
  }
  if (path === "/api/reports/csv") {
    return csvReport(db, url, start, end);
  }
  if (path.startsWith("/api/reports/pdf/")) {
    return pdfReport(db, url, start, end);
  }
  return error("Not found", 404);
}
__name(handleReports, "handleReports");
async function hydrateTransactions(db, rows) {
  const cats = await categoryMap(db);
  const accounts = await accountMap(db);
  const members = await all(db, `SELECT * FROM "Member"`);
  const memberMap = Object.fromEntries(members.map((m) => [m.id, m]));
  return rows.map((tx) => ({
    ...mapDates(tx, ["date", "createdAt", "updatedAt"]),
    category: tx.categoryId ? cats[tx.categoryId] || null : null,
    account: tx.accountId ? accounts[tx.accountId] || null : null,
    member: tx.memberId ? mapMember(memberMap[tx.memberId]) : null
  }));
}
__name(hydrateTransactions, "hydrateTransactions");
async function membershipFees(db, startIso, endIso) {
  const membershipCats = await all(db, `SELECT * FROM "Category" WHERE type = 'income' AND name LIKE '%Membership%'`);
  const catIds = membershipCats.map((c) => c.id);
  if (!catIds.length) return { total: 0, byMember: [] };
  const placeholders = catIds.map(() => "?").join(",");
  const transactions = await all(db, `SELECT t.*, m.name AS memberName FROM "Transaction" t LEFT JOIN "Member" m ON m.id = t.memberId WHERE t.date >= ? AND t.date <= ? AND t.type = 'income' AND t.categoryId IN (${placeholders})`, [startIso, endIso, ...catIds]);
  const byMember = {};
  let total = 0;
  for (const t of transactions) {
    const name = t.memberName || "Unassigned";
    if (!byMember[name]) byMember[name] = { name, count: 0, total: 0 };
    byMember[name].count += 1;
    byMember[name].total += t.amount;
    total += t.amount;
  }
  return { total, byMember: Object.values(byMember).sort((a, b) => b.total - a.total) };
}
__name(membershipFees, "membershipFees");
async function memberReportRows(db) {
  const members = await all(db, `SELECT * FROM "Member" WHERE status NOT IN ('resigned','archived') ORDER BY name ASC`);
  const types = await membershipTypeMap(db);
  return members.map((m) => ({
    id: m.id,
    membershipNumber: m.membershipNumber,
    name: m.name,
    email: m.email,
    phone: m.homePhone || m.mobilePhone || m.phone,
    homePhone: m.homePhone,
    mobilePhone: m.mobilePhone,
    address: m.address,
    street: m.street,
    postcode: m.postcode,
    role: m.role,
    isTrustee: asBool(m.isTrustee),
    isKeyholder: asBool(m.isKeyholder),
    membershipType: types[m.membershipTypeId]?.name || null,
    status: m.status,
    joinDate: day(m.joinDate),
    age: ageFromDob(m.dateOfBirth)
  }));
}
__name(memberReportRows, "memberReportRows");
async function statementData(db) {
  const accounts = await all(db, `SELECT * FROM "Account"`);
  const assets = await all(db, `SELECT a.*, c.name AS categoryName FROM "Asset" a LEFT JOIN "AssetCategory" c ON c.id = a.categoryId`);
  const liabilities = await all(db, `SELECT * FROM "Liability"`);
  const cashTotal = accounts.reduce((s, a) => s + a.currentBalance, 0);
  const assetsTotal = assets.reduce((s, a) => s + a.value, 0);
  const unpaid = liabilities.filter((l) => l.status !== "paid");
  const liabilitiesTotal = unpaid.reduce((s, l) => s + l.amount, 0);
  return {
    asAt: day(/* @__PURE__ */ new Date()),
    cashTotal,
    assetsTotal,
    liabilitiesTotal,
    netPosition: cashTotal + assetsTotal - liabilitiesTotal,
    accounts: accounts.map((a) => ({ name: a.name, balance: a.currentBalance })),
    assets: assets.map((a) => ({ description: a.description, category: a.categoryName, value: a.value })),
    liabilities: unpaid.map((l) => ({ description: l.description, creditor: l.creditor, amount: l.amount, status: l.status }))
  };
}
__name(statementData, "statementData");
async function csvReport(db, url, start, end) {
  const report = url.searchParams.get("report") || "transactions";
  if (report === "members") {
    const members = await memberReportRows(db);
    const headers2 = ["Membership No", "Name", "Role", "Trustee", "Keyholder", "Email", "Home", "Mobile", "Address", "Postcode", "Type", "Status", "Join Date", "Age"];
    const rows2 = members.map((m) => [m.membershipNumber || "", m.name, m.role ? m.role.replace("_", " ") : "", m.isTrustee ? "Yes" : "", m.isKeyholder ? "Yes" : "", m.email || "", m.homePhone || "", m.mobilePhone || "", m.street || m.address || "", m.postcode || "", m.membershipType || "", m.status, m.joinDate, m.age ?? ""]);
    return csvResponse(`bmrc-members-${day(/* @__PURE__ */ new Date())}.csv`, [headers2.join(","), ...rows2.map((r) => r.map(csvEscape).join(","))].join("\n"));
  }
  if (report === "income-expenditure") {
    const summaryUrl = new URL(url.toString());
    summaryUrl.pathname = "/api/reports/summary";
    const summary = await (await handleReports(new Request(summaryUrl), { DB: db }, summaryUrl)).json();
    const rows2 = summary.byCategory.map((c) => [c.name, c.code || "", c.income, c.expense]);
    return csvResponse(`bmrc-income-expenditure-${day(start)}-to-${day(end)}.csv`, ["Category,Cost code,Income,Expenditure", ...rows2.map((r) => r.map(csvEscape).join(","))].join("\n"));
  }
  if (report === "membership-fees") {
    const data = await membershipFees(db, start.toISOString(), end.toISOString());
    const rows2 = data.byMember.map((m) => [m.name, m.count, m.total]);
    return csvResponse(`bmrc-membership-fees-${day(start)}-to-${day(end)}.csv`, ["Member,Payments,Total", ...rows2.map((r) => r.map(csvEscape).join(","))].join("\n"));
  }
  if (report === "statement") {
    const data = await statementData(db);
    const rows2 = [
      ["Cash at bank and in hand", "", data.cashTotal],
      ...data.accounts.map((a) => [a.name, "", a.balance]),
      ["Total assets", "", data.assetsTotal],
      ...data.assets.map((a) => [a.description, a.category || "", a.value]),
      ["Total liabilities", "", data.liabilitiesTotal],
      ...data.liabilities.map((l) => [l.description, l.creditor, l.amount]),
      ["Net position", "", data.netPosition]
    ];
    return csvResponse(`bmrc-statement-${day(/* @__PURE__ */ new Date())}.csv`, ["Item,Detail,Amount", ...rows2.map((r) => r.map(csvEscape).join(","))].join("\n"));
  }
  const transactions = await hydrateTransactions(db, await all(db, `SELECT * FROM "Transaction" WHERE date >= ? AND date <= ? ORDER BY date ASC`, [start.toISOString(), end.toISOString()]));
  const headers = ["Date", "Type", "Amount", "Description", "Category", "Cost code", "Account", "Member", "Receipt"];
  const rows = transactions.map((t) => [day(t.date), t.type, t.amount, t.description || "", t.category?.name || "", t.category?.code || "", t.account?.name || (t.fromAccountId ? "Transfer" : ""), t.member?.name || "", t.receiptPath ? "Yes" : ""]);
  return csvResponse(`bmrc-transactions-${day(start)}-to-${day(end)}.csv`, [headers.join(","), ...rows.map((r) => r.map(csvEscape).join(","))].join("\n"));
}
__name(csvReport, "csvReport");
async function pdfReport(db, url, start, end) {
  const path = url.pathname;
  if (path === "/api/reports/pdf/income-expenditure") {
    const summary = await (await handleReports(new Request(`https://local/api/reports/summary${url.search}`), { DB: db }, new URL(`https://local/api/reports/summary${url.search}`))).json();
    const lines = [
      `Period: ${day(start)} to ${day(end)}`,
      `Income: ${money(summary.incomeTotal)}`,
      `Expenditure: ${money(summary.expenseTotal)}`,
      `Net surplus: ${money(summary.netSurplus)}`,
      "",
      ...summary.byCategory.map((c) => `${c.name}  ${money(c.income)} / ${money(c.expense)}`)
    ];
    return pdfResponse(`bmrc-income-expenditure-${day(start)}-to-${day(end)}.pdf`, "BMRC Treasurer - Income & Expenditure", lines);
  }
  if (path === "/api/reports/pdf/statement") {
    const data = await statementData(db);
    const lines = [
      `As at: ${data.asAt}`,
      "Cash at bank and in hand",
      ...data.accounts.map((a) => `  ${a.name}: ${money(a.balance)}`),
      `  Total: ${money(data.cashTotal)}`,
      "Assets",
      ...data.assets.map((a) => `  ${a.description}: ${money(a.value)}`),
      `  Total: ${money(data.assetsTotal)}`,
      "Liabilities",
      ...data.liabilities.map((l) => `  ${l.description} (${l.creditor}): ${money(l.amount)}`),
      `  Total: ${money(data.liabilitiesTotal)}`,
      `Net position: ${money(data.netPosition)}`
    ];
    return pdfResponse(`bmrc-statement-${day(/* @__PURE__ */ new Date())}.pdf`, "BMRC Treasurer - Statement of Assets & Liabilities", lines);
  }
  if (path === "/api/reports/pdf/membership-fees") {
    const data = await membershipFees(db, start.toISOString(), end.toISOString());
    const lines = [`Period: ${day(start)} to ${day(end)}`, `Total: ${money(data.total)}`, "", ...data.byMember.map((m) => `${m.name}: ${m.count} payments, ${money(m.total)}`)];
    return pdfResponse(`bmrc-membership-fees-${day(start)}-to-${day(end)}.pdf`, "BMRC Treasurer - Membership Fees Received", lines);
  }
  if (path === "/api/reports/pdf/transactions") {
    const transactions = await hydrateTransactions(db, await all(db, `SELECT * FROM "Transaction" WHERE date >= ? AND date <= ? ORDER BY date ASC`, [start.toISOString(), end.toISOString()]));
    const lines = [`Period: ${day(start)} to ${day(end)} (${transactions.length} transactions)`, "", ...transactions.map((t) => `${day(t.date)}  ${money(t.amount)}  ${(t.description || t.category?.name || t.type || "").slice(0, 40)}`)];
    return pdfResponse(`bmrc-transactions-${day(start)}-to-${day(end)}.pdf`, "BMRC Treasurer - Transaction List", lines);
  }
  if (path === "/api/reports/pdf/members") {
    const members = await memberReportRows(db);
    const lines = [`As at ${day(/* @__PURE__ */ new Date())} (${members.length} members)`, "", ...members.map((m) => `${m.membershipNumber || "-"}  ${m.name}  ${m.membershipType || ""}  ${m.email || ""}`)];
    return pdfResponse(`bmrc-members-${day(/* @__PURE__ */ new Date())}.pdf`, "BMRC - Members List", lines);
  }
  return error("Not found", 404);
}
__name(pdfReport, "pdfReport");
async function serveReceipt(env, pathname) {
  if (!env.RECEIPTS) return new Response("Not found", { status: 404 });
  const key = pathname.replace(/^\/receipts\//, "");
  const object = await env.RECEIPTS.get(key);
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  return new Response(object.body, { headers });
}
__name(serveReceipt, "serveReceipt");

// worker/auth.js
var COOKIE = "bmrc_session";
var MAX_AGE = 60 * 60 * 24 * 14;
function toBase64Url(bytes) {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
__name(toBase64Url, "toBase64Url");
function fromBase64Url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i2 = 0; i2 < binary.length; i2++) bytes[i2] = binary.charCodeAt(i2);
  return bytes;
}
__name(fromBase64Url, "fromBase64Url");
async function hmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}
__name(hmacKey, "hmacKey");
async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return new Uint8Array(digest);
}
__name(sha256, "sha256");
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i2 = 0; i2 < a.length; i2++) diff |= a[i2] ^ b[i2];
  return diff === 0;
}
__name(timingSafeEqual, "timingSafeEqual");
async function passwordsMatch(provided, expected) {
  if (!provided || !expected) return false;
  const [left, right] = await Promise.all([sha256(provided), sha256(expected)]);
  return timingSafeEqual(left, right);
}
__name(passwordsMatch, "passwordsMatch");
function cookieFlags(secure) {
  return `HttpOnly; SameSite=Lax; Path=/;${secure ? " Secure;" : ""}`;
}
__name(cookieFlags, "cookieFlags");
async function createSessionCookie(secret, secure = true) {
  const payload = toBase64Url(new TextEncoder().encode(JSON.stringify({ exp: Date.now() + MAX_AGE * 1e3 })));
  const key = await hmacKey(secret);
  const signature = toBase64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))));
  return `${COOKIE}=${payload}.${signature}; ${cookieFlags(secure)} Max-Age=${MAX_AGE}`;
}
__name(createSessionCookie, "createSessionCookie");
function clearSessionCookie(secure = true) {
  return `${COOKIE}=; ${cookieFlags(secure)} Max-Age=0`;
}
__name(clearSessionCookie, "clearSessionCookie");
function readCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}
__name(readCookie, "readCookie");
async function hasValidSession(request, secret) {
  if (!secret) return false;
  const token = readCookie(request, COOKIE);
  if (!token || !token.includes(".")) return false;
  const [payload, signature] = token.split(".");
  try {
    const key = await hmacKey(secret);
    const ok = await crypto.subtle.verify(
      "HMAC",
      key,
      fromBase64Url(signature),
      new TextEncoder().encode(payload)
    );
    if (!ok) return false;
    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    return typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}
__name(hasValidSession, "hasValidSession");
function loginPage(message = "") {
  const error2 = message ? `<p class="error">${message}</p>` : "";
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>BMRC Treasurer</title>
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f5f0e8; color: #2a2a2a; font-family: Inter, system-ui, sans-serif; }
      form { width: min(92vw, 380px); background: #fff; border: 1px solid #e0dbd2; border-radius: 16px; padding: 28px; box-shadow: 0 10px 30px rgba(0,0,0,.06); }
      h1 { margin: 0 0 8px; font-family: Georgia, serif; color: #2d5a27; }
      p { margin: 0 0 18px; color: #5a5a5a; }
      label { display: block; font-size: 14px; margin-bottom: 6px; }
      input { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid #e0dbd2; border-radius: 8px; font-size: 16px; }
      button { margin-top: 16px; width: 100%; border: 0; border-radius: 8px; padding: 11px 14px; background: #2d5a27; color: #fff; font-size: 16px; cursor: pointer; }
      .error { color: #8b2232; }
    </style>
  </head>
  <body>
    <form method="post" action="/api/login">
      <h1>BMRC Treasurer</h1>
      <p>Enter the club password to open the accounts.</p>
      ${error2}
      <label for="password">Password</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required />
      <button type="submit">Open accounts</button>
    </form>
  </body>
</html>`;
}
__name(loginPage, "loginPage");

// worker/financialYearsUi.js
var FINANCIAL_YEARS_SCOPED_STYLES = `
#bmrc-financial-years-mount{--green:#2d5a27;--cream:#f5f0e8;--border:#e0dbd2;--text:#2a2a2a;--muted:#5a5a5a;--warn:#8b6914;--warn-bg:#fff8e6;--err:#8b2232;box-sizing:border-box;background:var(--cream);color:var(--text);font-family:Inter,system-ui,sans-serif;font-size:18px;line-height:1.5;flex:1;width:100%;overflow:auto}
#bmrc-financial-years-mount *,#bmrc-financial-years-mount *::before,#bmrc-financial-years-mount *::after{box-sizing:border-box}
#bmrc-financial-years-mount .wrap{max-width:640px;margin:0 auto;padding:24px 20px 48px}
#bmrc-financial-years-mount h1{font-family:Georgia,serif;color:var(--green);font-size:1.75rem;margin:0 0 8px}
#bmrc-financial-years-mount .card{background:#fff;border:1px solid var(--border);border-radius:16px;padding:24px;margin-bottom:20px;box-shadow:0 8px 24px rgba(0,0,0,.05)}
#bmrc-financial-years-mount .card h2{margin:0 0 12px;font-size:1.25rem;color:var(--green)}
#bmrc-financial-years-mount .muted{color:var(--muted);margin:0 0 16px}
#bmrc-financial-years-mount .big-year{font-size:2rem;font-weight:700;color:var(--green);margin:0 0 4px}
#bmrc-financial-years-mount .status-pill{display:inline-block;padding:4px 12px;border-radius:999px;font-size:.85rem;background:#e8f5e9;color:var(--green);margin-bottom:16px}
#bmrc-financial-years-mount .status-pill.closed{background:#eee;color:var(--muted)}
#bmrc-financial-years-mount .btn{display:block;width:100%;border:0;border-radius:10px;padding:16px 20px;font-size:1.1rem;cursor:pointer;text-align:center}
#bmrc-financial-years-mount .btn-primary{background:var(--green);color:#fff;margin-top:8px}
#bmrc-financial-years-mount .btn-primary:disabled{opacity:.5;cursor:not-allowed}
#bmrc-financial-years-mount .btn-ghost{background:#fff;color:var(--text);border:1px solid var(--border);margin-top:10px}
#bmrc-financial-years-mount .confirm-box{display:none;margin-top:20px;padding:20px;background:var(--warn-bg);border:1px solid #e6d9a8;border-radius:12px}
#bmrc-financial-years-mount .confirm-box.visible{display:block}
#bmrc-financial-years-mount .confirm-box p{margin:0 0 16px}
#bmrc-financial-years-mount .msg{padding:14px 16px;border-radius:10px;margin-bottom:16px;display:none}
#bmrc-financial-years-mount .msg.ok{display:block;background:#e8f5e9;color:var(--green)}
#bmrc-financial-years-mount .msg.err{display:block;background:#fdecea;color:var(--err)}
#bmrc-financial-years-mount .year-list{list-style:none;padding:0;margin:0}
#bmrc-financial-years-mount .year-list li{margin-bottom:10px}
#bmrc-financial-years-mount .year-list button{width:100%;text-align:left;padding:16px 18px;font-size:1.05rem;border:1px solid var(--border);border-radius:12px;background:#fff;cursor:pointer}
#bmrc-financial-years-mount .year-list button:hover,#bmrc-financial-years-mount .year-list button[aria-pressed="true"]{border-color:var(--green);background:#f0f7ef}
#bmrc-financial-years-mount .year-list .sub{display:block;font-size:.9rem;color:var(--muted);margin-top:4px}
#bmrc-financial-years-mount .archive{display:none;margin-top:16px;padding-top:16px;border-top:1px solid var(--border)}
#bmrc-financial-years-mount .archive.visible{display:block}
#bmrc-financial-years-mount .stat-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0}
#bmrc-financial-years-mount .stat{background:var(--cream);padding:14px;border-radius:10px}
#bmrc-financial-years-mount .stat label{display:block;font-size:.8rem;color:var(--muted);margin-bottom:4px}
#bmrc-financial-years-mount .stat strong{font-size:1.15rem}
#bmrc-financial-years-mount .loading{color:var(--muted)}
#bmrc-financial-years-mount .year-select{width:100%;font-size:1.1rem;padding:14px 16px;border-radius:10px;border:1px solid var(--border);background:#fff;margin-top:4px}
#bmrc-financial-years-mount .btn-inline{display:inline-block;width:auto;padding:12px 18px;font-size:1rem;margin-top:12px}
#bmrc-financial-years-mount .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0}
@media (min-width:480px){#bmrc-financial-years-mount .stat-grid{grid-template-columns:repeat(3,1fr)}}
`;
var FINANCIAL_YEARS_INNER_HTML = `<div class="wrap">
    <h1>Year end &amp; past years</h1>
    <p class="muted">Choose which year you are working in, close a year when it is finished, or reopen a closed year to change its entries.</p>
    <div id="flash" class="msg" role="status"></div>

    <section class="card" id="active-card" tabindex="-1">
      <h2>Working in (new entries)</h2>
      <p class="muted">Money in and money out you add in the club accounts go into this year.</p>
      <label class="sr-only" for="active-year-select">Active financial year</label>
      <select id="active-year-select" class="year-select"></select>
      <p class="muted" id="active-closed-warn" hidden>If this year is closed, reopen it below before you can add or change entries.</p>
    </section>

    <section class="card" id="current-card">
      <h2>This year (the one you are working in now)</h2>
      <p class="loading" id="current-loading">Loading\u2026</p>
      <div id="current-body" hidden>
        <p class="big-year" id="current-label"></p>
        <span class="status-pill" id="current-status">Open</span>
        <p class="muted" id="current-dates"></p>
        <button type="button" class="btn btn-primary" id="btn-start-close">Close this year and start the next</button>
        <button type="button" class="btn btn-ghost btn-inline" id="btn-reopen-current" hidden>Reopen this year</button>
        <div class="confirm-box" id="confirm-box" aria-live="polite">
          <p id="confirm-text"><strong>Please check:</strong> closing locks this year so you cannot add more entries to it. The club will move on to the next year for new entries.</p>
          <button type="button" class="btn btn-primary" id="btn-confirm-close">Yes \u2014 close this year</button>
          <button type="button" class="btn btn-ghost" id="btn-cancel-close">Cancel</button>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>Past years (tap to view)</h2>
      <p class="muted">These years are finished and saved. Tap a year to see the totals.</p>
      <ul class="year-list" id="past-list"></ul>
      <div class="archive" id="archive-panel" aria-live="polite">
        <h3 style="margin:0 0 8px;font-size:1.15rem;color:var(--green)" id="archive-title"></h3>
        <p class="muted" id="archive-dates"></p>
        <div class="stat-grid">
          <div class="stat"><label>Money in</label><strong id="archive-income">\u2014</strong></div>
          <div class="stat"><label>Money out</label><strong id="archive-expense">\u2014</strong></div>
          <div class="stat"><label>Left over</label><strong id="archive-net">\u2014</strong></div>
        </div>
        <p class="muted" id="archive-count"></p>
      </div>
      <p class="muted loading" id="past-empty" hidden>No past years yet. After you close your first year, it will appear here.</p>
    </section>
  </div>`;
var FINANCIAL_YEARS_CLIENT_JS = `
    const root = document.getElementById("bmrc-financial-years-mount");
    const q = (id) => root.querySelector("#" + id);
    const money = (n) => new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(Number(n) || 0);
    const fmtDate = (iso) => {
      if (!iso) return "";
      const d = new Date(iso);
      return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    };
    let activeId = null;
    let openYear = null;

    const flash = (text, ok) => {
      const el = q("flash");
      el.textContent = text;
      el.className = "msg " + (ok ? "ok" : "err");
    };

    async function loadYears() {
      const res = await fetch("/api/financial-years");
      if (!res.ok) throw new Error("Could not load years");
      return res.json();
    }

    async function loadYearDetail(id) {
      const res = await fetch("/api/financial-years/" + encodeURIComponent(id));
      if (!res.ok) throw new Error("Could not load year");
      return res.json();
    }

    function renderActiveSelect(years, activeFinancialYearId) {
      const sel = q("active-year-select");
      const sorted = [...years].sort((a, b) => Number(b.label) - Number(a.label));
      sel.innerHTML = "";
      for (const y of sorted) {
        const opt = document.createElement("option");
        opt.value = y.id;
        const status = y.status === "open" ? "open" : "closed";
        opt.textContent = "Year " + y.label + (y.id === activeFinancialYearId ? " \u2014 working in now" : "") + " (" + status + ")";
        opt.selected = y.id === activeFinancialYearId;
        sel.appendChild(opt);
      }
      const active = years.find((y) => y.id === activeFinancialYearId);
      q("active-closed-warn").hidden = !active || active.status === "open";
    }

    async function activateYear(id) {
      const res = await fetch("/api/financial-years/" + encodeURIComponent(id) + "/activate", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Could not switch year");
      activeId = body.activeFinancialYearId || id;
      flash("You are now working in year " + (body.active?.label || "") + ".", true);
    }

    async function reopenYear(id) {
      const res = await fetch("/api/financial-years/" + encodeURIComponent(id) + "/reopen", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Could not reopen year");
      flash("Year " + (body.year?.label || "") + " is open again. You can change its entries.", true);
    }

    function renderPast(years) {
      const closed = years.filter((y) => y.status === "closed").sort((a, b) => Number(b.label) - Number(a.label));
      const list = q("past-list");
      const empty = q("past-empty");
      list.innerHTML = "";
      if (!closed.length) {
        empty.hidden = false;
        return;
      }
      empty.hidden = true;
      for (const y of closed) {
        const li = document.createElement("li");
        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.gap = "10px";
        row.style.flexWrap = "wrap";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.style.flex = "1";
        btn.dataset.id = y.id;
        btn.setAttribute("aria-pressed", "false");
        btn.innerHTML = "<strong>" + y.label + "</strong><span class=\\"sub\\">" + (y.endDate ? "Finished " + fmtDate(y.endDate) : "Closed") + "</span>";
        btn.onclick = () => showArchive(y.id, btn);
        const reopen = document.createElement("button");
        reopen.type = "button";
        reopen.className = "btn btn-ghost btn-inline";
        reopen.style.marginTop = "0";
        reopen.style.flex = "0 0 auto";
        reopen.textContent = "Reopen";
        reopen.onclick = async () => {
          reopen.disabled = true;
          try { await reopenYear(y.id); await init(); } catch (e) { flash(e.message, false); }
          finally { reopen.disabled = false; }
        };
        row.appendChild(btn);
        row.appendChild(reopen);
        list.appendChild(li);
        li.appendChild(row);
      }
    }

    async function showArchive(id, btn) {
      root.querySelectorAll(".year-list button").forEach((b) => b.setAttribute("aria-pressed", "false"));
      if (btn) btn.setAttribute("aria-pressed", "true");
      const panel = q("archive-panel");
      panel.classList.add("visible");
      q("archive-title").textContent = "Loading\u2026";
      try {
        const y = await loadYearDetail(id);
        q("archive-title").textContent = "Year " + y.label;
        q("archive-dates").textContent =
          (y.startDate ? "From " + fmtDate(y.startDate) : "") +
          (y.endDate ? " \xB7 Finished " + fmtDate(y.endDate) : "");
        const s = y.summary || {};
        q("archive-income").textContent = money(s.incomeTotal);
        q("archive-expense").textContent = money(s.expenseTotal);
        q("archive-net").textContent = money(s.netSurplus);
        const n = s.transactionCount;
        q("archive-count").textContent = n != null ? n + " entries recorded in this year." : "";
      } catch (e) {
        q("archive-title").textContent = "Could not load this year";
      }
    }

    function renderCurrent(year) {
      openYear = year;
      q("current-loading").hidden = true;
      q("current-body").hidden = false;
      q("current-label").textContent = "Year " + year.label;
      q("current-dates").textContent = year.startDate ? "Started " + fmtDate(year.startDate) : "";
      const status = q("current-status");
      status.textContent = year.status === "open" ? "Open \u2014 you can still add entries" : "Closed";
      status.classList.toggle("closed", year.status !== "open");
      q("btn-start-close").hidden = year.status !== "open";
      const reopenBtn = q("btn-reopen-current");
      reopenBtn.hidden = year.status === "open";
      reopenBtn.onclick = async () => {
        reopenBtn.disabled = true;
        try { await reopenYear(year.id); await init(); } catch (e) { flash(e.message, false); }
        finally { reopenBtn.disabled = false; }
      };
    }

    async function init() {
      try {
        const data = await loadYears();
        activeId = data.activeFinancialYearId;
        const years = data.years || [];
        const current = years.find((y) => y.id === activeId) || years.find((y) => y.status === "open");
        renderActiveSelect(years, activeId);
        if (current) renderCurrent(current);
        else q("current-loading").textContent = "No open year found. You can reopen a past year or ask for help.";
        renderPast(years);
        if (location.hash === "#active") q("active-card")?.scrollIntoView({ behavior: "smooth" });
        const params = new URLSearchParams(location.search);
        const view = params.get("view");
        if (view) {
          const btn = [...root.querySelectorAll(".year-list button")].find((b) => b.dataset.id === view);
          showArchive(view, btn);
        }
      } catch (e) {
        q("current-loading").textContent = "Something went wrong loading this page. Try refreshing.";
      }
    }

    q("active-year-select").onchange = async (e) => {
      const id = e.target.value;
      if (!id || id === activeId) return;
      e.target.disabled = true;
      try { await activateYear(id); await init(); } catch (err) { flash(err.message, false); e.target.value = activeId; }
      finally { e.target.disabled = false; }
    };

    q("btn-start-close").onclick = () => {
      const next = openYear ? String(Number(openYear.label) + 1) : "next";
      q("confirm-text").innerHTML =
        "<strong>Please check:</strong> This will finish <strong>year " + openYear.label + "</strong> and lock it. " +
        "New entries will go into <strong>year " + next + "</strong>. You can reopen a closed year later if needed.";
      q("confirm-box").classList.add("visible");
    };
    q("btn-cancel-close").onclick = () => q("confirm-box").classList.remove("visible");
    q("btn-confirm-close").onclick = async () => {
      if (!openYear) return;
      const btn = q("btn-confirm-close");
      btn.disabled = true;
      try {
        const res = await fetch("/api/financial-years/" + encodeURIComponent(openYear.id) + "/close", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || "Close failed");
        q("confirm-box").classList.remove("visible");
        flash("Done. Year " + body.closed.label + " is closed. You are now working in year " + body.opened.label + ".", true);
        await init();
        root.scrollTo({ top: 0, behavior: "smooth" });
      } catch (e) {
        flash(e.message || "Could not close the year. Try again or ask for help.", false);
      } finally {
        btn.disabled = false;
      }
    };

    init();
`;

// worker/financialYearsSpaMount.js
var FINANCIAL_YEARS_MOUNT_PATCH = `<script id="bmrc-financial-years-mount-patch">(function(){if(location.pathname!=="/financial-years")return;if(window.__bmrcFinancialYearsMount)return;window.__bmrcFinancialYearsMount=1;
const STYLES=${JSON.stringify(FINANCIAL_YEARS_SCOPED_STYLES)};
const INNER=${JSON.stringify(FINANCIAL_YEARS_INNER_HTML)};
const CLIENT=${JSON.stringify(FINANCIAL_YEARS_CLIENT_JS)};
function findHeader(){return document.querySelector("#root header")||document.querySelector("header")||document.querySelector('[role="banner"]');}
function hideMain(app,header){if(!app||!header)return;for(const main of app.querySelectorAll("main,[role=main]")){main.setAttribute("data-bmrc-years-hidden","1");main.style.setProperty("display","none","important");}const host=header.closest("#root > *")||app;for(const ch of host.children){if(ch.contains(header)||ch===header)continue;if(ch.tagName==="HEADER"||ch.querySelector("header"))continue;ch.setAttribute("data-bmrc-years-hidden","1");ch.style.setProperty("display","none","important");}}
function mount(){if(document.getElementById("bmrc-financial-years-mount"))return true;const header=findHeader();if(!header)return false;const app=header.closest("#root > *")||document.getElementById("root");if(!app)return false;hideMain(app,header);const el=document.createElement("div");el.id="bmrc-financial-years-mount";el.innerHTML="<style>"+STYLES+"</style>"+INNER;const scr=document.createElement("script");scr.textContent=CLIENT;el.appendChild(scr);app.appendChild(el);document.title="Year end \\u0026 past years \\u2014 BMRC accounts";if(location.hash==="#active")setTimeout(()=>document.getElementById("active-card")?.scrollIntoView({behavior:"smooth"}),300);return true;}
function tick(){try{mount();}catch(e){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",tick);else tick();
new MutationObserver(tick).observe(document.documentElement,{childList:true,subtree:true});
})();<\/script>`;
function injectFinancialYearsMount(html) {
  if (!html.includes("</body>") || html.includes("bmrc-financial-years-mount-patch")) return html;
  return html.replace("</body>", `${FINANCIAL_YEARS_MOUNT_PATCH}</body>`);
}
__name(injectFinancialYearsMount, "injectFinancialYearsMount");
async function financialYearsSpaPageResponse(env, request, injectSpaHelpers2) {
  const home = new URL("/", request.url);
  const assetResponse = await env.ASSETS.fetch(new Request(home.toString(), request));
  if (!assetResponse.ok) {
    return new Response("The accounts app could not be loaded.", {
      status: 502,
      headers: { "Content-Type": "text/plain; charset=utf-8" }
    });
  }
  let html = injectSpaHelpers2(await assetResponse.text());
  html = injectFinancialYearsMount(html);
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
  });
}
__name(financialYearsSpaPageResponse, "financialYearsSpaPageResponse");

// worker/settingsNavPatch.js
var SETTINGS_NAV_PATCH = `<script id="bmrc-settings-nav-patch">(function(){if(window.__bmrcSettingsNavPatch)return;window.__bmrcSettingsNavPatch=1;
const COG_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
function removeLegacyPill(){const el=document.getElementById("bmrc-years-nav");if(el)el.remove();}
function navRoot(){return document.querySelector("header")||document.querySelector('[role="banner"]')||document.querySelector("nav")||document.body;}
function inTopNav(el){return !!el.closest("header,nav,[role=banner],[class*=nav],[class*=Nav],[class*=header],[class*=Header],[class*=topbar],[class*=TopBar]");}
function findCharityControl(root){const nodes=[...root.querySelectorAll("a,button,[role=button],[role=tab]")].filter(inTopNav);const hits=nodes.filter((el)=>/charity\\s*status/i.test(el.textContent||""));if(!hits.length){const loose=[...root.querySelectorAll("*")].filter((el)=>{const t=(el.textContent||"").trim();return/^charity\\s*status$/i.test(t)&&inTopNav(el);});hits.push(...loose);}return hits.sort((a,b)=>(a.textContent||"").length-(b.textContent||"").length)[0];}
function findNeighborNavControl(slot){const parent=slot?.parentElement;if(!parent)return null;for(const sib of parent.children){if(sib===slot)continue;const ctrl=sib.matches("a,button")?sib:sib.querySelector?.("a,button");if(ctrl&&inTopNav(ctrl))return ctrl;}return null;}
function hideCharity(el){el.setAttribute("data-bmrc-charity-proxy","1");el.setAttribute("aria-hidden","true");el.tabIndex=-1;Object.assign(el.style,{position:"fixed",left:"-9999px",top:"0",width:"1px",height:"1px",overflow:"hidden",opacity:"0",pointerEvents:"none"});}
function mirrorNavButton(cogBtn,ref){if(!ref)return;cogBtn.className=ref.className;cogBtn.removeAttribute("style");const rs=getComputedStyle(ref);if(rs.width&&rs.width!=="auto")cogBtn.style.width=rs.width;if(rs.height&&rs.height!=="auto")cogBtn.style.height=rs.height;if(rs.padding)cogBtn.style.padding=rs.padding;if(rs.margin)cogBtn.style.margin=rs.margin;if(rs.borderRadius)cogBtn.style.borderRadius=rs.borderRadius;cogBtn.style.display=rs.display.includes("flex")?rs.display:"inline-flex";cogBtn.style.alignItems="center";cogBtn.style.justifyContent="center";cogBtn.style.lineHeight=rs.lineHeight;cogBtn.style.verticalAlign=rs.verticalAlign;cogBtn.style.color=rs.color;cogBtn.style.background=rs.backgroundColor==="rgba(0, 0, 0, 0)"?"transparent":rs.backgroundColor;cogBtn.innerHTML=COG_SVG;const refSvg=ref.querySelector("svg");const svg=cogBtn.querySelector("svg");if(svg&&refSvg){const w=refSvg.getAttribute("width")||refSvg.style.width||getComputedStyle(refSvg).width;const h=refSvg.getAttribute("height")||refSvg.style.height||getComputedStyle(refSvg).height;if(w)svg.setAttribute("width",String(w).replace("px",""));if(h)svg.setAttribute("height",String(h).replace("px",""));}else if(svg){svg.setAttribute("width","22");svg.setAttribute("height","22");}}
function closeMenu(wrap){wrap.classList.remove("open");wrap.querySelector(".bmrc-cog-btn")?.setAttribute("aria-expanded","false");}
function openMenu(wrap){wrap.classList.add("open");wrap.querySelector(".bmrc-cog-btn")?.setAttribute("aria-expanded","true");}
function install(){removeLegacyPill();const existing=document.getElementById("bmrc-settings-nav");const root=navRoot();const charity=findCharityControl(root);if(!charity&&!existing)return;const slot=charity?(charity.closest("li")||charity.parentElement):existing?.parentElement;if(!slot)return;
if(charity&&!existing){hideCharity(charity);const wrap=document.createElement("div");wrap.id="bmrc-settings-nav";wrap.setAttribute("data-bmrc-settings-nav","1");wrap.innerHTML='<style>#bmrc-settings-nav{position:relative;display:inline-flex;align-items:center;align-self:center;vertical-align:middle;z-index:10000}#bmrc-settings-nav .bmrc-menu{display:none;position:absolute;top:calc(100% + 6px);right:0;min-width:240px;margin:0;padding:6px 0;list-style:none;background:#fff;border:1px solid #e0dbd2;border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.12)}#bmrc-settings-nav.open .bmrc-menu{display:block}#bmrc-settings-nav .bmrc-menu button{width:100%;text-align:left;padding:12px 16px;border:0;background:transparent;font:inherit;font-size:15px;color:#2a2a2a;cursor:pointer}#bmrc-settings-nav .bmrc-menu button:hover,#bmrc-settings-nav .bmrc-menu button:focus-visible{background:#f0f7ef;outline:none}</style><button type="button" class="bmrc-cog-btn" aria-label="Settings" aria-haspopup="menu" aria-expanded="false">'+COG_SVG+'</button><ul class="bmrc-menu" role="menu" aria-label="Settings"><li role="none"><button type="button" role="menuitem" data-action="charity">Charity status</button></li><li role="none"><button type="button" role="menuitem" data-action="year-end">End of year</button></li></ul>';
const cog=wrap.querySelector(".bmrc-cog-btn");mirrorNavButton(cog,findNeighborNavControl(slot));if(slot.style.display)cog.style.verticalAlign="middle";else{slot.style.display="flex";slot.style.alignItems="center";}
cog.addEventListener("click",(e)=>{e.stopPropagation();wrap.classList.contains("open")?closeMenu(wrap):openMenu(wrap);});
wrap.querySelector('[data-action="charity"]').addEventListener("click",()=>{closeMenu(wrap);charity.click();});
wrap.querySelector('[data-action="year-end"]').addEventListener("click",()=>{closeMenu(wrap);location.assign("/financial-years");});
document.addEventListener("click",(e)=>{if(!wrap.contains(e.target))closeMenu(wrap);});
document.addEventListener("keydown",(e)=>{if(e.key==="Escape")closeMenu(wrap);});
if(charity.parentElement===slot)slot.replaceChild(wrap,charity);else slot.insertBefore(wrap,charity);
wrap.appendChild(charity);slot.setAttribute("data-bmrc-settings-slot","1");}
else if(existing){const cog=existing.querySelector(".bmrc-cog-btn");if(cog)mirrorNavButton(cog,findNeighborNavControl(slot));}}
function boot(){try{install();}catch(e){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
const mo=new MutationObserver(()=>{boot();});mo.observe(document.documentElement,{childList:true,subtree:true});
})();<\/script>`;

// worker/index.js
var LOGIN_LIMIT = { max: 12, windowMs: 15 * 60 * 1e3 };
var CATEGORY_SORT_PATCH = `<script id="bmrc-category-sort-patch">(function(){if(window.__bmrcCategorySortPatch)return;window.__bmrcCategorySortPatch=1;const num=c=>{const n=parseInt(String(c&&c.code!=null?c.code:""),10);return Number.isFinite(n)?n:1/0};const sortRows=a=>Array.isArray(a)?[...a].sort((x,y)=>num(x)-num(y)||String(x.name||"").localeCompare(String(y.name||""))):a;const orig=fetch;window.fetch=async function(input,init){const res=await orig(input,init);try{const url=typeof input==="string"?input:input&&input.url||"";if(url.includes("/api/categories")){const data=sortRows(await res.clone().json());return new Response(JSON.stringify(data),{status:res.status,statusText:res.statusText,headers:res.headers});}}catch{}return res;};})();<\/script>`;
function injectSpaHelpers(html) {
  let out = html;
  if (!out.includes("bmrc-category-sort-patch") && out.includes("</head>")) {
    out = out.replace("</head>", `${CATEGORY_SORT_PATCH}</head>`);
  }
  if (!out.includes("bmrc-settings-nav-patch") && out.includes("</head>")) {
    out = out.replace("</head>", `${SETTINGS_NAV_PATCH}</head>`);
  }
  return out;
}
__name(injectSpaHelpers, "injectSpaHelpers");
function sessionSecret(env) {
  return env.SESSION_SECRET || env.SITE_PASSWORD || "";
}
__name(sessionSecret, "sessionSecret");
function isSecureRequest(request) {
  return new URL(request.url).protocol === "https:";
}
__name(isSecureRequest, "isSecureRequest");
async function handleLogin(request, env) {
  if (!env.SITE_PASSWORD) return error("Password is not configured", 503);
  const ip = clientIp(request);
  const limited = await consumeRateLimit(env.DB, env, "login", ip, LOGIN_LIMIT);
  if (!limited.allowed) return rateLimitResponse(limited.retryAfterSec);
  let password = "";
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = await request.json();
    password = body.password || "";
  } else {
    const form = await request.formData();
    password = String(form.get("password") || "");
  }
  const ok = await passwordsMatch(password, env.SITE_PASSWORD);
  if (!ok) {
    if (contentType.includes("application/json")) return error("Wrong password", 401);
    return new Response(loginPage("Wrong password. Try again."), {
      status: 401,
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
  await clearRateLimit(env.DB, env, "login", ip);
  const cookie = await createSessionCookie(sessionSecret(env), isSecureRequest(request));
  if (contentType.includes("application/json")) {
    return json({ ok: true }, 200, { "Set-Cookie": cookie });
  }
  return new Response(null, { status: 302, headers: { Location: "/", "Set-Cookie": cookie } });
}
__name(handleLogin, "handleLogin");
function wrap(response, options) {
  return withSecurityHeaders(response, options);
}
__name(wrap, "wrap");
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!env.SITE_PASSWORD) {
      return wrap(new Response("This site is locked until a password is configured.", { status: 503 }));
    }
    if (url.pathname === "/api/login") {
      if (request.method !== "POST") {
        return wrap(error("Method not allowed", 405));
      }
      return wrap(await handleLogin(request, env));
    }
    if (url.pathname === "/api/logout" && request.method === "POST") {
      return wrap(json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie(isSecureRequest(request)) }));
    }
    const authed = await hasValidSession(request, sessionSecret(env));
    if (url.pathname === "/api/auth/me") {
      return wrap(authed ? json({ ok: true }) : error("Unauthorised", 401));
    }
    if (!authed) {
      if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/receipts/")) {
        return wrap(error("Unauthorised", 401));
      }
      return wrap(new Response(loginPage(), { headers: { "Content-Type": "text/html; charset=utf-8" } }));
    }
    if (url.pathname.startsWith("/api/")) {
      return wrap(await handleApi(request, env, url));
    }
    if (url.pathname.startsWith("/receipts/")) {
      return wrap(await serveReceipt(env, url.pathname));
    }
    if (url.pathname === "/financial-years" && request.method === "GET") {
      return wrap(await financialYearsSpaPageResponse(env, request, injectSpaHelpers));
    }
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.ok && request.method === "GET") {
      const headers = new Headers(assetResponse.headers);
      const contentType = headers.get("content-type") || "";
      const isHtml = contentType.includes("text/html") || url.pathname === "/" || url.pathname.endsWith(".html");
      if (!headers.has("Cache-Control") && /\.[a-f0-9]{8,}\.(js|css|woff2?)$/i.test(url.pathname)) {
        headers.set("Cache-Control", "public, max-age=31536000, immutable");
      } else if (!headers.has("Cache-Control") && isHtml) {
        headers.set("Cache-Control", "no-cache");
      }
      let body = assetResponse.body;
      if (isHtml) {
        body = injectSpaHelpers(await assetResponse.text());
      }
      return wrap(new Response(body, { status: assetResponse.status, headers }), { noStore: false });
    }
    return wrap(assetResponse, { noStore: false });
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
