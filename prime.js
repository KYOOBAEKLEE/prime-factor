// 소인수분해·최대공약수·최소공배수 — 확인일 2026-12-08. 수학 규칙이라 해마다 바뀌지 않는다.
// 입력은 2 이상 1조(10^12) 이하 자연수. 1조 이하라 나눗셈은 100만까지만 시도하면 되고 Number로 정확하다.
var MAX = 1e12;
function ok(n) { return Number.isInteger(n) && n >= 1 && n <= MAX; }

// 72 → [[2,3],[3,2]]
function factor(n) {
  var f = [];
  for (var p = 2; p * p <= n; p += (p === 2 ? 1 : 2)) {
    if (n % p === 0) { var e = 0; while (n % p === 0) { n /= p; e++; } f.push([p, e]); }
  }
  if (n > 1) f.push([n, 1]);
  return f;
}
// 나눗셈 풀이: 72 → [[2,72],[2,36],[2,18],[3,9],[3,3]], 마지막 몫 1
function divSteps(n) {
  var s = [];
  factor(n).forEach(function (pe) { for (var i = 0; i < pe[1]; i++) { s.push([pe[0], n]); n /= pe[0]; } });
  return s;
}
function isPrime(n) { return n >= 2 && factor(n).length === 1 && factor(n)[0][1] === 1; }
// 약수 개수·합, 목록(개수가 limit 넘으면 목록 생략)
function divisorInfo(n, limit) {
  var f = factor(n), cnt = 1, sum = 1, list = [1];
  f.forEach(function (pe) {
    cnt *= pe[1] + 1; sum *= (Math.pow(pe[0], pe[1] + 1) - 1) / (pe[0] - 1);
    if (list) { var nx = []; list.forEach(function (d) { for (var i = 0, m = d; i <= pe[1]; i++, m *= pe[0]) nx.push(m); }); list = nx.length > (limit || 2000) ? null : nx; }
  });
  if (list) list.sort(function (a, b) { return a - b; });
  return { count: cnt, sum: sum, list: list }; // 약수 합은 1조 이하면 2^53 안쪽(최대 약 4.4조)
}
// 곱하거나 나눠서 제곱수가 되는 가장 작은 자연수 = 지수가 홀수인 소인수의 곱
function squareMaker(n) {
  var k = 1; factor(n).forEach(function (pe) { if (pe[1] % 2) k *= pe[0]; });
  return { k: k, times: Math.sqrt(n / k) * k, div: Math.sqrt(n / k) }; // n×k = (times)², n÷k = (div)²
}
function gcd2(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
function gcd(arr) { return arr.reduce(gcd2); }
// 최소공배수는 1조를 훌쩍 넘을 수 있어 BigInt로
function lcm(arr) { return arr.reduce(function (l, x) { var b = BigInt(x); return l / gcdB(l, b) * b; }, 1n); }
function gcdB(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

// 교과서식 "공약수로 나누기". mode 'gcd': 모든 수를 나누는 소수로만, 'lcm': 두 수 이상을 나누는 소수로 나누고 안 나뉘는 수는 그대로 내린다.
// 반환 rows: [[나눈 소수, [나누기 전 수들]] ...], last: 마지막 줄 수들
function ladder(arr, mode) {
  var cur = arr.slice(), rows = [];
  for (;;) {
    var cand = null;
    cur.forEach(function (x) { factor(x).forEach(function (pe) {
      var hit = cur.filter(function (y) { return y % pe[0] === 0; }).length;
      if ((mode === 'gcd' ? hit === cur.length : hit >= 2) && (cand === null || pe[0] < cand)) cand = pe[0];
    }); });
    if (cand === null) break;
    rows.push([cand, cur.slice()]);
    cur = cur.map(function (y) { return y % cand === 0 ? y / cand : y; });
  }
  return { rows: rows, last: cur };
}
// 2³ × 3² 표기
var SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function pow(p, e) { return p.toLocaleString('en-US') + (e > 1 ? String(e).split('').map(function (d) { return SUP[d]; }).join('') : ''); }
function fmt(f) { return f.map(function (pe) { return pow(pe[0], pe[1]); }).join(' × '); }

if (typeof module !== 'undefined') module.exports = { factor: factor, divSteps: divSteps, isPrime: isPrime, divisorInfo: divisorInfo, squareMaker: squareMaker, gcd: gcd, lcm: lcm, ladder: ladder, fmt: fmt, ok: ok };

if (typeof require !== 'undefined' && require.main === module) {
  var a = require('assert');
  // 본문·교과서 예시
  a.strictEqual(fmt(factor(72)), '2³ × 3²');
  a.strictEqual(fmt(factor(360)), '2³ × 3² × 5');
  a.deepStrictEqual([divisorInfo(360).count, divisorInfo(360).sum], [24, 1170]);
  a.deepStrictEqual(divisorInfo(12).list, [1, 2, 3, 4, 6, 12]);
  a.deepStrictEqual(divSteps(72), [[2, 72], [2, 36], [2, 18], [3, 9], [3, 3]]);
  a.strictEqual(gcd([12, 18]), 6); a.strictEqual(lcm([12, 18]), 36n);
  a.strictEqual(gcd([24, 36, 60]), 12); a.strictEqual(lcm([24, 36, 60]), 360n);
  a.strictEqual(gcd([18, 24, 30]), 6); a.strictEqual(lcm([18, 24, 30]), 360n);
  a.deepStrictEqual(squareMaker(72), { k: 2, times: 12, div: 6 }); // 72×2=144=12², 72÷2=36=6²
  a.deepStrictEqual(squareMaker(180), { k: 5, times: 30, div: 6 });
  a.ok(isPrime(999999999989)); a.ok(!isPrime(1)); a.ok(isPrime(2)); a.ok(!isPrime(999999999999));
  a.strictEqual(fmt(factor(1e12)), '2¹² × 5¹²'); a.strictEqual(divisorInfo(1e12).count, 169);
  a.strictEqual(lcm([999999999989, 999999999959]), 999999999989n * 999999999959n);
  a.ok(!ok(0) && !ok(1.5) && !ok(1e12 + 1) && ok(1e12));
  // 전수 대조: 2~5000
  for (var n = 2; n <= 5000; n++) {
    var f = factor(n), prod = 1;
    f.forEach(function (pe) { a.ok(pe[0] === 2 || pe[0] % 2); for (var d = 2; d * d <= pe[0]; d++) a.ok(pe[0] % d); prod *= Math.pow(pe[0], pe[1]); });
    a.strictEqual(prod, n);
    var ds = []; for (var d = 1; d <= n; d++) if (n % d === 0) ds.push(d);
    var info = divisorInfo(n);
    a.deepStrictEqual(info.list, ds); a.strictEqual(info.count, ds.length); a.strictEqual(info.sum, ds.reduce(function (x, y) { return x + y; }));
    var sm = squareMaker(n); a.strictEqual(sm.times * sm.times, n * sm.k); a.strictEqual(sm.div * sm.div, n / sm.k);
    for (var k = 1; k < sm.k; k++) a.ok(!Number.isInteger(Math.sqrt(n * k))); // 더 작은 수로는 제곱수 안 됨
  }
  // 무작위 2~4개 수: 정의(전수)와 나눗셈 표 결과 대조
  for (var t = 0; t < 3000; t++) {
    var m = 2 + (t % 3), arr = [];
    for (var i = 0; i < m; i++) arr.push(2 + Math.floor(Math.random() * 600));
    var g = 1; for (var d2 = 1; d2 <= 600; d2++) if (arr.every(function (x) { return x % d2 === 0; })) g = d2;
    // 최소공배수 정의: 모든 수의 배수이고, 어느 소인수로 한 번 더 나눠도 공배수가 아니다(=가장 작다)
    var L = Number(lcm(arr));
    a.ok(arr.every(function (x) { return L % x === 0; }));
    factor(L).forEach(function (pe) { a.ok(!arr.every(function (x) { return (L / pe[0]) % x === 0; })); });
    a.strictEqual(gcd(arr), g); a.strictEqual(BigInt(arr.reduce(function (x, y) { return x * y; })) % lcm(arr), 0n);
    var lg = ladder(arr, 'gcd'); a.strictEqual(lg.rows.reduce(function (x, r) { return x * r[0]; }, 1), g);
    var ll = ladder(arr, 'lcm'); a.strictEqual(ll.rows.reduce(function (x, r) { return x * r[0]; }, 1) * ll.last.reduce(function (x, y) { return x * y; }, 1), L);
  }
  console.log('ok 소인수분해·최대공약수·최소공배수 검증 통과');
}
