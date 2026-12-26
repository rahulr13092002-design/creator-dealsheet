import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const code = html.match(/<script id="metrics">([\s\S]*?)<\/script>/)[1];
const m = new Function(code + ";return {parseNumber,parsePosts,median,analyse,toCSV,fromCSV,committed};")();

test("reads short and Indian number formats", () => {
  assert.equal(m.parseNumber("48.5k"), 48500);
  assert.equal(m.parseNumber("1.2L"), 120000);
  assert.equal(m.parseNumber("1,20,000"), 120000);
  assert.equal(m.parseNumber("2cr"), 20000000);
  assert.equal(m.parseNumber("0.5"), 0.5);
  assert.ok(Number.isNaN(m.parseNumber("-5")));
  assert.ok(Number.isNaN(m.parseNumber("lots")));
});

test("reads posts and rejects unclear lines", () => {
  assert.deepEqual(m.parsePosts("2100 64 31k\n\n1850, 41"), [
    { likes: 2100, comments: 64, views: 31000 },
    { likes: 1850, comments: 41, views: null },
  ]);
  assert.deepEqual(m.parsePosts("5400,120,90000")[0], { likes: 5400, comments: 120, views: 90000 });
  assert.throws(() => m.parsePosts("5,400"), /spaces/);
  assert.throws(() => m.parsePosts("100 5\n200"), /Line 2/);
});

test("uses the median, so one viral post does not inflate the rate", () => {
  const posts = [100, 100, 100, 100, 100, 5000].map((likes) => ({ likes, comments: 0, views: 1000 }));
  const r = m.analyse({ followers: 1000, posts, fee: 500, count: 2, target: 0.5 });
  assert.equal(r.rate, 10);
  assert.equal(r.perView, 0.25);
  assert.equal(r.perEngagement, 2.5);
  assert.equal(r.maxFee, 1000);
  assert.deepEqual(r.spikes, [false, false, false, false, false, true]);
});

test("handles missing views and zero engagement", () => {
  const r = m.analyse({ followers: 1000, posts: [{ likes: 0, comments: 0, views: null }], fee: 500 });
  assert.equal(r.rate, 0);
  assert.equal(r.perView, null);
  assert.equal(r.perEngagement, null);
  assert.equal(r.per100, null);
});

test("CSV survives a round trip and neutralises formulas", () => {
  const deal = { handle: '=a,"b"', followers: 1000, rate: 2.5, views: null, fee: 500, currency: "AED", count: 1, perView: null, perEngagement: 0.2, status: "Live", due: "2027-01-05" };
  const csv = m.toCSV([deal]);
  assert.match(csv, /'=a/);
  assert.deepEqual(m.fromCSV("\uFEFF" + csv), [deal]);
  assert.throws(() => m.fromCSV("name\nx"), /handle/);
});

test("budget counts only committed deals in the chosen currency", () => {
  const deals = [
    { fee: 100, currency: "INR", status: "Confirmed" },
    { fee: 200, currency: "INR", status: "Negotiating" },
    { fee: 300, currency: "USD", status: "Paid" },
  ];
  assert.equal(m.committed(deals, "INR"), 100);
});
