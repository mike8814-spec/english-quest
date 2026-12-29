// question_generator.js — 米菇(國三) & 阿珠(小四) 五科 5,000 題動態題庫產生器
(function () {
  const TARGET_PER_SUBJECT = 5000;

  // 簡易可重現亂數（確保每題 ID 對應固定題目，隔日冷卻才精準）
  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function shuffleWithRng(rng, arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------- 1. 數學（國三 / 小四） ----------
  function genJhsMath(idx) {
    const rng = seededRandom(100000 + idx);
    const mode = idx % 4;
    if (mode === 0) {
      // 一元一次 / 線性方程式
      const a = 2 + Math.floor(rng() * 8);
      const x = -10 + Math.floor(rng() * 21);
      const b = -15 + Math.floor(rng() * 31);
      const c = a * x + b;
      const wrong = shuffleWithRng(rng, [x + 1, x - 1, x + 2, -x || x + 3]).slice(0, 3);
      const opts = shuffleWithRng(rng, [String(x), ...wrong.map(String)]);
      return {
        id: `jhs9-math-${idx}`,
        topic: '一元一次方程式',
        q: `若 ${a}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${c}，則 x = ？`,
        opts,
        ans: opts.indexOf(String(x)),
        explain: `${a}x = ${c} ${b >= 0 ? '-' : '+'} ${Math.abs(b)} = ${c - b}，故 x = ${x}。`
      };
    }
    if (mode === 1) {
      // 科學記號運算
      const m = (1 + Math.floor(rng() * 80)) / 10;
      const n = -6 + Math.floor(rng() * 13);
      const val = `${m} × 10^${n}`;
      const opts = shuffleWithRng(rng, [
        val,
        `${m} × 10^${n + 1}`,
        `${m} × 10^${n - 1}`,
        `${(m * 10).toFixed(1)} × 10^${n}`
      ]);
      return {
        id: `jhs9-math-${idx}`,
        topic: '科學記號',
        q: `下列哪一個數的科學記號表示法與「${(m * Math.pow(10, n)).toPrecision(3)}」最接近？`,
        opts,
        ans: opts.indexOf(val),
        explain: `標準科學記號格式為 1 ≤ a < 10，故答案為 ${val}。`
      };
    }
    if (mode === 2) {
      // 畢氏定理
      const triples = [[3,4,5],[5,12,13],[8,15,17],[7,24,25],[9,40,41]];
      const [s1, s2, h] = pick(rng, triples);
      const k = 1 + Math.floor(rng() * 5);
      const a = s1 * k, b = s2 * k, c = h * k;
      const opts = shuffleWithRng(rng, [String(c), String(c + 2), String(Math.abs(c - 3) || 4), String(a + b)]);
      return {
        id: `jhs9-math-${idx}`,
        topic: '畢氏定理',
        q: `直角三角形兩股長分別為 ${a} 與 ${b}，則斜邊長為何？`,
        opts,
        ans: opts.indexOf(String(c)),
        explain: `√(${a}² + ${b}²) = √(${a * a + b * b}) = ${c}。`
      };
    }
    // 二次函數頂點
    const h = -5 + Math.floor(rng() * 11);
    const k = -10 + Math.floor(rng() * 21);
    const a = pick(rng, [-3, -2, -1, 1, 2, 3]);
    const dir = a > 0 ? '向上' : '向下';
    const ansText = `(${h}, ${k})，${dir}`;
    const opts = shuffleWithRng(rng, [
      ansText,
      `(${-h}, ${k})，${dir}`,
      `(${h}, ${k})，${a > 0 ? '向下' : '向上'}`,
      `(${-h}, ${-k})，${a > 0 ? '向下' : '向上'}`
    ]);
    return {
      id: `jhs9-math-${idx}`,
      topic: '二次函數',
      q: `二次函數 y = ${a}(x ${h >= 0 ? '-' : '+'} ${Math.abs(h)})² ${k >= 0 ? '+' : '-'} ${Math.abs(k)} 的頂點座標與開口方向為？`,
      opts,
      ans: opts.indexOf(ansText),
      explain: `頂點式 y = a(x - h)² + k 的頂點為 (h, k)，a=${a} 故開口${dir}。`
    };
  }

  function genElem4Math(idx) {
    const rng = seededRandom(200000 + idx);
    const mode = idx % 4;
    if (mode === 0) {
      const a = 12 + Math.floor(rng() * 88);
      const b = 2 + Math.floor(rng() * 9);
      const ans = a * b;
      const opts = shuffleWithRng(rng, [String(ans), String(ans + b), String(ans - a), String(ans + 10)]);
      return {
        id: `e4-math-${idx}`,
        topic: '乘除計算',
        q: `${a} × ${b} = ？`,
        opts,
        ans: opts.indexOf(String(ans)),
        explain: `${a} × ${b} = ${ans}。`
      };
    }
    if (mode === 1) {
      const s = 4 + Math.floor(rng() * 25);
      const ans = s * 4;
      const opts = shuffleWithRng(rng, [String(ans), String(s * 2), String(s * s), String(ans + 4)]);
      return {
        id: `e4-math-${idx}`,
        topic: '周長計算',
        q: `邊長 ${s} 公分的正方形，周長是多少公分？`,
        opts,
        ans: opts.indexOf(String(ans)),
        explain: `正方形周長＝邊長 × 4＝${s} × 4＝${ans} 公分。`
      };
    }
    if (mode === 2) {
      const h = 1 + Math.floor(rng() * 5);
      const m = 5 + Math.floor(rng() * 50);
      const ans = h * 60 + m;
      const opts = shuffleWithRng(rng, [String(ans), String(h * 100 + m), String(ans - 10), String(ans + 60)]);
      return {
        id: `e4-math-${idx}`,
        topic: '時間換算',
        q: `${h} 小時 ${m} 分鐘等於幾分鐘？`,
        opts,
        ans: opts.indexOf(String(ans)),
        explain: `${h} × 60 + ${m} = ${ans} 分鐘。`
      };
    }
    const den = pick(rng, [4, 5, 6, 8, 10, 12]);
    const n1 = 1 + Math.floor(rng() * (den - 2));
    const n2 = 1 + Math.floor(rng() * (den - n1));
    const ans = `${n1 + n2}/${den}`;
    const opts = shuffleWithRng(rng, [ans, `${n1 + n2}/${den * 2}`, `${Math.max(1, n1 + n2 - 1)}/${den}`, `${n1 + n2 + 1}/${den}`]);
    return {
      id: `e4-math-${idx}`,
      topic: '同分母分數加法',
      q: `${n1}/${den} + ${n2}/${den} = ？`,
      opts,
      ans: opts.indexOf(ans),
      explain: `同分母相加，分母不變（${den}），分子相加 ${n1} + ${n2} = ${n1 + n2}。`
    };
  }

  // ---------- 2. 其他四科：以「基礎題庫 + 變體包裝」產生 5,000 個獨立 ID ----------
  function expandFromSeedBank(seedList, prefix, idx) {
    const base = seedList[idx % seedList.length];
    const rng = seededRandom(prefix.length * 10000 + idx);
    const opts = shuffleWithRng(rng, base.opts);
    const correctText = base.opts[base.ans];
    return {
      id: `${prefix}-${idx}`,
      topic: base.topic,
      q: base.q,
      opts,
      ans: opts.indexOf(correctText),
      explain: base.explain
    };
  }

  function getQuestionByIndex(profileKey, subjectKey, idx) {
    const isBro = profileKey === 'bro';
    if (subjectKey === 'math') {
      return isBro ? genElem4Math(idx) : genJhsMath(idx);
    }
    const banks = isBro ? window.RIVALS_ELEM4_QUESTION_BANKS : window.RIVALS_JHS9_QUESTION_BANKS;
    const list = (banks && banks[subjectKey]) || [];
    if (!list.length) return null;
    return expandFromSeedBank(list, `${isBro ? 'e4' : 'jhs9'}-${subjectKey}`, idx);
  }

  // 對外 API：從 5,000 題範圍內隨機抽題（自動排除今日鎖定錯題）
  window.getDynamicQuestions = function (profileKey, subjectKey, count = 5, cooldownSet = new Set()) {
    const picked = [];
    const usedIdx = new Set();
    let tries = 0;

    while (picked.length < count && tries < count * 40) {
      tries += 1;
      const idx = Math.floor(Math.random() * TARGET_PER_SUBJECT);
      if (usedIdx.has(idx)) continue;
      usedIdx.add(idx);

      const q = getQuestionByIndex(profileKey, subjectKey, idx);
      if (!q) break;
      if (cooldownSet.has(`subj:${q.id}`)) continue;
      picked.push(q);
    }

    return {
      items: picked,
      totalPool: TARGET_PER_SUBJECT,
      blockedCount: [...cooldownSet].filter((k) =>
        k.startsWith(`subj:${profileKey === 'bro' ? 'e4' : 'jhs9'}-${subjectKey}-`)
      ).length
    };
  };
})();
