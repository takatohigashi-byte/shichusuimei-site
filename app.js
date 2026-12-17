/* 画面処理（バックエンドなし）。計算は shichu.js、文章は texts.js */
(function () {
  var T = window.SHICHU_TEXTS, S = window.Shichu;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var today = new Date();
  var todayStr = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' + ('0' + today.getDate()).slice(-2);
  if ($('target')) $('target').value = todayStr;
  if ($('notime')) $('notime').addEventListener('change', function () { $('time').disabled = this.checked; });
  if ($('aNotime')) $('aNotime').addEventListener('change', function () { $('aTime').disabled = this.checked; });
  if ($('bNotime')) $('bNotime').addEventListener('change', function () { $('bTime').disabled = this.checked; });
  if (/(?:^|[?&])debug=1(?:&|$)/.test(location.search || '') && $('debugSettings')) $('debugSettings').hidden = false;

  function ymd(s) {
 s=String(s||'').trim().replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248);});
 if(/^\d{8}$/.test(s))s=s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('生年月日は8けた（例：19870617）または1987-06-17の形で入力してください');
 var a=s.split('-').map(Number),dt=new Date(Date.UTC(a[0],a[1]-1,a[2]));
 if(dt.getUTCFullYear()!==a[0]||dt.getUTCMonth()!==a[1]-1||dt.getUTCDate()!==a[2])throw Error('実在する日付を入力してください');
 return {y:a[0],m:a[1],d:a[2]};
 }
  function fmtD(o) { return o.y + '年' + o.m + '月' + o.d + '日'; }
  function tsuText(star) { var o = T.tsuhen[star]; return o ? o.text : ''; }
  function tsuKaku(star) { var o = T.tsuhen[star]; return o ? o.kaku : ''; }
  function tsuUn(star) { var o = T.tsuhen[star]; return o ? o.un : ''; }
  function junText(j) { var o = T.juniun[j]; return o ? '（' + o.stage + '）' + o.text : ''; }
  function junUn(j) { var o = T.juniun[j]; return o ? o.un : ''; }
  var termMotifs = new Map([
    ['比肩', 'star-hiken'], ['劫財', 'star-gozai'], ['食神', 'star-shokushin'],
    ['傷官', 'star-shokan'], ['偏財', 'star-henzai'], ['正財', 'star-seizai'],
    ['偏官', 'star-henkan'], ['正官', 'star-seikan'], ['印綬', 'star-inju'],
    ['偏印', 'star-henin'], ['敗財', 'star-haizai'], ['長生', 'junmotif-chosei'],
    ['沐浴', 'junmotif-mokuyoku'], ['冠帯', 'junmotif-kantai'], ['建禄', 'junmotif-kenroku'],
    ['帝旺', 'junmotif-teiou'], ['衰', 'junmotif-sui'], ['病', 'junmotif-byo'],
    ['死', 'junmotif-shi'], ['墓', 'junmotif-bo'], ['絶', 'junmotif-zetsu'],
    ['胎', 'junmotif-tai'], ['養', 'junmotif-yo'],
    ['甲', 'kan-kinoe'], ['乙', 'kan-kinoto'], ['丙', 'kan-hinoe'],
    ['丁', 'kan-hinoto'], ['戊', 'kan-tsuchinoe'], ['己', 'kan-tsuchinoto'],
    ['庚', 'kan-kanoe'], ['辛', 'kan-kanoto'], ['壬', 'kan-mizunoe'],
    ['癸', 'kan-mizunoto'],
    ['子', 'shi-ne'], ['丑', 'shi-ushi'], ['寅', 'shi-tora'],
    ['卯', 'shi-u'], ['辰', 'shi-tatsu'], ['巳', 'shi-mi'],
    ['午', 'shi-uma'], ['未', 'shi-hitsuji'], ['申', 'shi-saru'],
    ['酉', 'shi-tori'], ['戌', 'shi-inu'], ['亥', 'shi-i'],
    ['木', 'gogyo-moku'], ['火', 'gogyo-ka'], ['土', 'gogyo-do'],
    ['金', 'gogyo-kin'], ['水', 'gogyo-sui'], ['相生', 'gogyo-sosei'],
    ['相剋', 'gogyo-sokoku'],
    ['干合', 'go-kango'], ['支合', 'go-shigo'], ['半会', 'go-hankai'],
    ['三合局', 'go-sangokyoku'], ['三局', 'go-sangokyoku'], ['冲', 'go-chu'],
    ['刑', 'go-kei'], ['害', 'go-gai'], ['破', 'go-ha'],
    ['天戦地冲', 'go-tensen'],
    ['命式', 'term-meishiki'], ['日干', 'term-nikkan'], ['大運', 'term-daiun'],
    ['流年', 'term-ryunen'], ['流月', 'term-ryugetsu'], ['蔵干', 'term-zokan'],
    ['納音', 'term-nayin'], ['空亡', 'term-kubo'], ['月令', 'term-getsurei'],
    ['天乙貴人', 'term-tenitsu'], ['天徳貴人', 'term-tentoku'], ['天徳合', 'term-tentokugo'],
    ['命宮', 'term-meiku'], ['節入り', 'term-setsuiri'], ['蔵干判定日数', 'term-zokandays'],
    ['元命', 'term-genmei'], ['格局', 'term-kakkyoku'], ['羊刃', 'term-yojin'],
    ['七殺', 'star-henkan'],
    ['海中金', 'nayin-01'], ['爐中火', 'nayin-02'], ['大林木', 'nayin-03'],
    ['路傍土', 'nayin-04'], ['剣鋒金', 'nayin-05'], ['山頭火', 'nayin-06'],
    ['澗下水', 'nayin-07'], ['城頭土', 'nayin-08'], ['白鑞金', 'nayin-09'],
    ['楊柳木', 'nayin-10'], ['泉中水', 'nayin-11'], ['屋上土', 'nayin-12'],
    ['霹靂火', 'nayin-13'], ['松柏木', 'nayin-14'], ['長流水', 'nayin-15'],
    ['沙中金', 'nayin-16'], ['山下火', 'nayin-17'], ['平地木', 'nayin-18'],
    ['壁上土', 'nayin-19'], ['金箔金', 'nayin-20'], ['覆燈火', 'nayin-21'],
    ['天河水', 'nayin-22'], ['大駅土', 'nayin-23'], ['釵釧金', 'nayin-24'],
    ['桑柘木', 'nayin-25'], ['大渓水', 'nayin-26'], ['沙中土', 'nayin-27'],
    ['天上火', 'nayin-28'], ['石榴木', 'nayin-29'], ['大海水', 'nayin-30'],
  ]);
  function illustImg(name, cls) {
    var motif = termMotifs.get(name);
    var artwork = motif
      ? '<img src="img/' + motif + '.webp" alt="' + esc(name) + '" loading="lazy">'
      : window.ILLUST && window.ILLUST[name];
    if (!artwork) return '';
    if (cls === 'gogyo-illust') return '<span class="' + cls + '" aria-hidden="true">' + artwork + '</span>';
    if (motif) {
      artwork = '<a class="term-fig-link" href="zukan.html#t-' + encodeURIComponent(name) +
        '" aria-label="' + esc(name) + '">' + artwork + '</a>';
    }
    return '<figure class="' + (cls || 'jun-illust') + ' term-fig">' + artwork + '<figcaption>' + esc(name) + '</figcaption></figure>';
  }
  function junImg(j, cls) { return illustImg(j, cls); }

  function splitSentences(s) {
    s = String(s || '').trim();
    if (!s) return [];
    return s.split(/(?<=。)/).map(function (t) { return t.trim(); }).filter(Boolean);
  }
  function firstSentence(s) {
    var a = splitSentences(s);
    return a.length ? a[0] : String(s || '').trim();
  }
  // 鑑定文のダブり防止：render() ごとに、すでに出した文を記録する。
  var seenSentences = new Set();
  function resetSeenSentences() { seenSentences = new Set(); }
  function dedupSentences(s) {
    return splitSentences(s).filter(function (t) {
      if (seenSentences.has(t)) return false;
      seenSentences.add(t);
      return true;
    });
  }
  function markSeen(s) {
    splitSentences(s).forEach(function (t) { seenSentences.add(t); });
    return s;
  }
  function dedupParas(s) {
    return dedupSentences(s).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
  }
  // 生かし方のダブり防止：同じ文は2回目以降出さない。
  var seenIkashi = new Set();
  function resetSeenIkashi() { seenIkashi = new Set(); }
  function ikashiHtml(text) {
    if (!text || seenIkashi.has(text)) return '';
    seenIkashi.add(text);
    return '<p class="ikashi"><b>生かし方：</b>' + esc(text) + '</p>';
  }
  // 五行バランスの表示（案B：個数＋やさしい言葉）。内部の点数判定は変えない。
  function gogyoCountPhrase(score) {
    if (score === 0) return 'いまは見えていない星です';
    if (score === 1) return 'ひとつあります';
    if (score === 1.5) return 'ひとつあり、合でめぐっている分があります';
    if (score === 2) return '2つあります';
    if (score === 2.5) return '2つあり、合でめぐっている分があります';
    if (score > 0 && score < 1) return '合でめぐっている分があります';
    if (score % 1 !== 0) return 'たくさんあり、合でめぐっている分があります';
    return 'たくさんあります';
  }
  function gogyoCountText(group, score) {
    var t = (T.gogyoCountText && T.gogyoCountText[group]) || null;
    if (!t) return '';
    if (score > 0 && score < 1) return T.gogyoCountHalfNote || '';
    var base = score === 0 ? t.none : score >= 3 ? t.many : score >= 2 ? t.few : t.one;
    if (score % 1 !== 0 && score !== 0) base += T.gogyoCountHalfNote || '';
    return base;
  }
  function parasHtml(s) {
    return splitSentences(s).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
  }
  function periodDetailBody(r, item, kind, reading) {
    var stem = item.stemStar;
    var group = STAR_GROUP[stem];
    var span = PERIOD_SPANS[kind];
    var count = r.groups[group].count;
    var level = groupLevel(count);
    var energy = T.juniunEnergy[item.juniun];
    var copy = T.periodReading;
    var values = { stem: stem, group: group, n: count, span: span };
    var intro = '';
    var care = '';
    if (level === 'few') {
      var previous = reading.groups[group];
      if (previous) {
        values.prevSpan = previous.span;
        values.prevStem = previous.stem;
        values.short = T.todayShort.star[stem].short;
        intro = fillReading(previous.stem === stem ? copy.same : copy.other, values) + copy.difference[kind];
      } else {
        intro = fillReading(copy.intro[group], values);
      }
      reading.groups[group] = { span: kind === 'daiun' ? '大運' : span, stem: stem };
    } else {
      var direction = T.adviceDirection[group][level].replace('{star}', group).replace('{n}', count);
      var sentences = splitSentences(direction);
      if (level === 'zero') intro = sentences[0];
      if (level === 'many' && energy !== 'low') care = sentences[1];
    }

    Object.assign(values, copy.direction[group]);
    var advice;
    if (energy === 'low') {
      advice = splitSentences(fillReading(copy.low, values)).map(function (sentence, index) {
        if (index !== 2) return '<p>' + esc(sentence) + '</p>';
        var previousAdvice = reading.lowActions[group];
        if (previousAdvice) return '<p><a href="#' + previousAdvice + '">おすすめの過ごし方</a></p>';
        var id = 'period-low-' + kind;
        reading.lowActions[group] = id;
        return '<p id="' + id + '">' + esc(sentence) + '</p>';
      }).join('');
    } else {
      advice = parasHtml(fillReading(copy[energy], values) + copy.action[group][kind]);
      if (energy === 'high') care += copy.highCare;
    }

    var spanWord = kind === 'daiun' ? 'この時期' : span;
    function dw(value) { return value.replace(/この時期/g, spanWord); }
    var extraIllust = kind === 'daiun' ? illustImg(item.name.charAt(1), 'jun-illust sub') : illustImg(stem);
    var starIntro = level === 'few' || energy === 'low' ? '' : (dedupSentences(tsuUn(stem))[0] || '');
    var balanceText = periodBalanceText(r, stem);
    var stageIntro = T.juniunStageIntro[item.juniun];
    if (energy === 'low') {
      stageIntro = splitSentences(stageIntro)[0];
      if (level === 'many') balanceText = splitSentences(balanceText).slice(0, 2).join('');
    }
    var careHtml = splitSentences(care).filter(function (sentence) {
      if (reading.care.has(sentence)) return false;
      reading.care.add(sentence);
      return true;
    }).map(function (sentence) { return '<p>' + esc(sentence) + '</p>'; }).join('');
    return junImg(item.juniun) + extraIllust +
      '<h4>どんな' + (kind === 'day' ? '日' : '時期') + '？</h4><p>' + spanWord + 'の干支は' +
      kanshiYomi(item.name) + '、星は' + ty(stem) + 'です。' + esc(dw(starIntro)) + '</p>' +
      '<h4>あなたのバランスへの効き</h4><p>' + esc(dw(balanceText)) + '</p>' +
      '<h4>十二運の読み</h4>' + parasHtml(dw(stageIntro)) +
      (energy === 'low' ? '' : parasHtml(dw(junUn(item.juniun)))) +
      '<h4 id="period-advice-' + kind + '">おすすめの過ごし方</h4>' + parasHtml(dw(intro)) + advice +
      (careHtml ? '<h4>気をつけること</h4>' + careHtml : '');
  }
  function todayLucky(r, stem) {
    var points = natalGogyoPoints(r);
    var min = Math.min.apply(null, S.ELEMS.map(function (e) { return points[e]; }));
    var least = S.ELEMS.filter(function (e) { return points[e] === min; });
    // 同点のときも同じ人には同じ五行を選ぶ。基準日より前の生まれにも対応。
    var birth = S.serial(r.input.y, r.input.m, r.input.d);
    var offset = function (n) { return ((birth % n) + n) % n; };
    var weak = least[offset(least.length)];
    var elem = S.STEM_ELEM[stem];
    var lucky = T.todayShort.lucky;
    var pairs = lucky.pairs[weak];
    // 日干は各五行の陽・陰の順。同じ五行が続く日も別の組にする。
    var dayIndex = S.ELEMS.indexOf(elem) * 2 + S.STEMS.indexOf(stem) % 2;
    // 同じ五行が少ない人の間でも、誕生年と生年月日の通算日で候補をずらす。
    var pair = pairs[(dayIndex + r.input.y + offset(pairs.length)) % pairs.length];
    return {
      color: pair[0], item: pair[1],
      reason: lucky.day[elem] + 'あなたは' + weak + 'の気が少なめなので、' + pair[0] + 'を身近な小物に取り入れてみませんか。'
    };
  }
  function todayShortCard(r) {
    var day = r.current && r.current.ryujitsu;
    if (!day) return '';
    var short = T.todayShort;
    var starName = day.stemStar;
    var star = short.star[starName];
    var un = short.un[day.juniun];
    var group = STAR_GROUP[starName];
    var count = r.groups[group].count;
    var low = T.juniunEnergy[day.juniun] === 'low';
    var few = groupLevel(count) === 'few';
    var lucky = todayLucky(r, day.name.charAt(0));
    var effect;
    if (count === 0) {
      effect = short.fill[group].replace(/\{star\}/g, starName);
    } else if (count >= 3) {
      effect = short.plenty.replace(/\{group\}/g, group).replace(/\{star\}/g, starName);
    } else {
      effect = short.normal.replace(/\{group\}/g, group).replace(/\{star\}/g, starName);
    }
    // デザインは案C（白ガラス＋星イラスト主役、東さん決定 2026-12-06）。十神と十二運の両方を明示し、「詳しくは」はボタンにする
    var stageFirst = splitSentences(T.juniunStageIntro[day.juniun])[0] || '';
    var JUN_ROMAJI = { '長生': 'chosei', '沐浴': 'mokuyoku', '冠帯': 'kantai', '建禄': 'kenroku', '帝旺': 'teiou', '衰': 'sui', '病': 'byo', '死': 'shi', '墓': 'bo', '絶': 'zetsu', '胎': 'tai', '養': 'yo' };
    // 星の絵はモチーフで表す（東さん決定 2026-12-06：ぱっと見で分かりやすい）
    var STAR_IMG = { '比肩': 'hiken', '劫財': 'gozai', '食神': 'shokushin', '傷官': 'shokan', '偏財': 'henzai', '正財': 'seizai', '偏官': 'henkan', '正官': 'seikan', '印綬': 'inju', '偏印': 'henin', '敗財': 'haizai' };
    return '<section class="card today-hero" id="today-card"><h2>今日のあなた</h2>' +
      '<div class="today-hero-illust"><img class="today-star-img" src="img/star-' + (STAR_IMG[starName] || 'henzai') + '.webp" alt="' + esc(starName) + 'のイラスト"></div>' +
      '<div class="today-hero-name">' + esc(starName) + '<span class="today-hero-yomi">（' + esc(T.termYomi[starName]) + '）</span></div>' +
      '<p>今日は「' + esc(starName) + '」という、' +
      esc(star.short + '星の日。' + (few ? '' : effect)) + '</p>' +
      '<div class="today-jun-row"><img class="today-jun-img" src="img/junmotif-' + (JUN_ROMAJI[day.juniun] || 'zetsu') + '.webp" alt="' + esc(day.juniun) + 'のイラスト"><p>' + esc(stageFirst + (low || few ? '' : un.tone + '、' + un.end)) + '</p></div>' +
      (low ? '<p>' + esc(T.periodReading.lowToday) + '</p>' : few ? '' : '<p>' + esc(star.action) + '</p>') +
      '<div class="today-lucky"><span class="today-lucky-badge">今日の星の色：' + esc(lucky.color) + '</span>' +
      '<span class="today-lucky-badge">今日の星のアイテム：' + esc(lucky.item) + '</span></div>' +
      '<p>' + esc(lucky.reason) + '</p>' +
      '<a class="today-detail-btn" href="#today-detail">詳しい今日の運勢はこちら</a></section>';
  }
  var BRANCH_BODY_STEM = { 子: '壬', 丑: '己', 寅: '甲', 卯: '乙', 辰: '戊', 巳: '丁', 午: '丙', 未: '己', 申: '庚', 酉: '辛', 戌: '戊', 亥: '癸' };
  function mod60app(x) { var m = ((x % 60) + 60) % 60; return m === 0 ? 60 : m; }
  function daiunTo100(r, fromAge, toAge) {
    var info = r.daiunInfo, mon = r.pillars && r.pillars.month;
    if (!info || !mon) return r.daiun || [];
    var un = info.un, forward = info.forward, D = r.dayIdx, M = mon.idx;
    var out = [], k = fromAge == null ? 0 : Math.max(0, Math.floor((fromAge - 1) / un));
    var end = toAge == null ? Math.min(30, Math.ceil(100 / un)) : Math.ceil(toAge / un);
    for (; k < end; k++) {
      if (r.daiun[k]) {
        out.push(r.daiun[k]);
        continue;
      }
      var di = mod60app(forward ? M + k : M - k);
      var dk = S.kanshi(di);
      out.push({
        from: k * un + 1, to: (k + 1) * un, idx: di, name: dk,
        stemStar: S.tsuhen(D, dk.charAt(0)),
        juniun: S.juniun(D, dk.charAt(1)),
        branchStar: S.tsuhen(D, BRANCH_BODY_STEM[dk.charAt(1)])
      });
    }
    return out;
  }
  function orderedGogyoGroups(groups) {
    return Object.keys(groups).sort(function (a, b) {
      return GEL.indexOf(groups[a].elem) - GEL.indexOf(groups[b].elem);
    });
  }
  var gogyoGroupLabel = T.gogyoGroupLabel;
  function addGogyoRelationPoints(points, natal, luck, breakdown) {
    var items = natal.concat(luck);
    var relations = S.relations(items);
    var natalLabels = new Set(natal.map(function (item) { return item.label; }));
    function counts(labels) {
      if (!luck.length) return true;
      if (!labels || !labels.length) return false;
      var natalCount = labels.filter(function (label) { return natalLabels.has(label); }).length;
      return natalCount < labels.length;
    }
    function add(elem, kind, count) {
      points[elem] += count * 1.5;
      if (breakdown && count) breakdown[elem][kind] = (breakdown[elem][kind] || 0) + count;
    }
    ['kangou', 'shigou'].forEach(function (kind) {
      relations[kind].forEach(function (relation) {
        if (counts(parsePairLabels(relation))) add(relElemOf(relation), kind, 1);
      });
    });
    // relations は支の種類でまとめるため、該当する柱の組み合わせを数える。
    ['hankai', 'sankyoku'].forEach(function (kind) {
      relations[kind].forEach(function (relation) {
        var branches = relation.split('（')[0].split('');
        var combinations = branches.reduce(function (pairs, branch) {
          var matches = items.filter(function (item) { return S.kanshi(item.idx)[1] === branch; });
          return pairs.flatMap(function (labels) {
            return matches.map(function (item) { return labels.concat(item.label); });
          });
        }, [[]]);
        add(relElemOf(relation), kind, combinations.filter(counts).length);
      });
    });
  }
  function natalGogyoPoints(r, breakdown) {
    var points = Object.assign({}, r.gogyo);
    addGogyoRelationPoints(points, S.natalItems(r), [], breakdown);
    return points;
  }
  function currentGogyoPoints(r, natalPoints, breakdown, periodPoints) {
    var points = Object.assign({}, natalPoints);
    if (!r.current) return points;
    var luck = [];
    [['大運', r.current.daiun], ['流年', r.current.ryunen]].forEach(function (entry) {
      var star = entry[1];
      if (!star) return;
      var name = S.kanshi(star.idx);
      var stem = S.STEM_ELEM[name[0]], branch = S.BRANCH_ELEM[name[1]];
      points[stem]++;
      points[branch]++;
      if (periodPoints) {
        periodPoints[stem]++;
        periodPoints[branch]++;
      }
      luck.push({ label: entry[0], idx: star.idx });
    });
    if (luck.length) addGogyoRelationPoints(points, S.natalItems(r), luck, breakdown);
    return points;
  }
  function individualGogyoLevels(r, points) {
    var levels = {};
    orderedGogyoGroups(r.groups).forEach(function (group) {
      var score = points[r.groups[group].elem];
      if (score === 0) levels[group] = 'support';
      if (score >= 3) levels[group] = 'balance';
    });
    return levels;
  }
  function individualGogyoSummary(r) {
    var levels = individualGogyoLevels(r, natalGogyoPoints(r));
    var support = Object.keys(levels).filter(function (g) { return levels[g] === 'support'; }).length;
    var balance = Object.keys(levels).filter(function (g) { return levels[g] === 'balance'; }).length;
    if (!support && !balance) return '生まれ持ったバランスには大きな偏りがありません。';
    var parts = [];
    if (support) parts.push('いまは見えていない星が' + support + 'つ');
    if (balance) parts.push('たくさんある星が' + balance + 'つ');
    return markSeen('五行のバランスでは、' + parts.join('、') + 'あります。詳しくは下の「五行のバランス」を見てください。');
  }
  function gogyoSummaryLine(r, forCompat) {
    if (!forCompat) return individualGogyoSummary(r);
    var g = r.gogyo, E = ['木', '火', '土', '金', '水'];
    var P = T.gogyoPlain || {};
    var balance = T.elemManyFew(g, E), many = balance.many, zero = balance.few;
    function shortG(e) { return (P.glossShort && P.glossShort[e]) || (P.gloss && P.gloss[e]) || ''; }
    var s = '';
    if (many.length >= 2) {
      s = many[0] + 'と' + many[1] + 'の気（' + shortG(many[0]) + 'と' + shortG(many[1]) + '）が多め。';
    } else if (many.length === 1) {
      s = many[0] + 'の気（' + shortG(many[0]) + '）が多め。';
    }
    if (zero.length) {
      s += zero.map(function (x) { return x + 'の気（' + shortG(x) + '）'; }).join('・') + 'は少なめです。';
    } else {
      s += '五行の気がひととおりそろっていて、バランスのとりやすい命式です。';
    }
    return s;
  }
  function summaryHtml(r) {
    var nk = T.nikkan[r.dayStem] || { img: '', text: '' };
    var yearLine = '生年月日を基準に、今年の流れを見られます。';
    if (r.current && r.current.ryunen) {
      var yearSents = splitSentences(tsuUn(r.current.ryunen.stemStar));
      yearLine = yearSents.length > 1 ? yearSents[1] : firstSentence(tsuUn(r.current.ryunen.stemStar));
      markSeen(yearLine);
    }
    var title = r.displayName ? esc(r.displayName) + 'さんの鑑定' : 'あなたはこういう人';
    return '<section class="card summary" id="guide-summary"><h2>' + title + '</h2><div class="sum-lines">' +
      '<div class="sum-item"><span class="lbl">' + ty('日干') + '＝あなた</span><p>' + kanYomi(r.dayStem) + '（' + esc(nk.img) + '）</p></div>' +
      '<div class="sum-item"><span class="lbl">' + ty('五行') + 'の特徴</span><p>' + esc(gogyoSummaryLine(r)) + '</p></div>' +
      '<div class="sum-item"><span class="lbl">今年のひとこと</span><p>' + esc(yearLine) + '</p></div>' +
      '</div><a class="actions tekishoku-link" href="#guide-tekishoku">適職診断を見る <span aria-hidden="true">↓</span></a></section>';
  }
  function ryunenYear(r) {
    var t = r.input.target;
    return S.serial(t.y, t.m, t.d) < S.setsuPoint(t.y, 2, r.mode) ? t.y - 1 : t.y;
  }
  function currentForRyunenYear(r, year, currentYear) {
    // 6月1日はその年の立春後。
    return year === currentYear ? r.current :
      S.compute(Object.assign({}, r.input, { target: { y: year, m: 6, d: 1 } })).current;
  }
  function fortuneTimeline(bands, birthYear, year, kubouStart, pinLines) {
    var first = Math.min(year, bands.length ? birthYear + bands[0].from - 1 : year - 10);
    var last = Math.max(year + 14, bands.length ? birthYear + bands[bands.length - 1].to : year + 14);
    var step = 25, margin = 33, width = (last - first) * step + margin * 2;
    var x = function (y) { return margin + (y - first) * step; };
    var now = x(year + 0.5);
    var palette = ['#f4dff1', '#dceceb', '#ffedce', '#e5e4fa', '#eaf0d9'];
    var rects = '', labels = '', cycles = '';
    bands.forEach(function (d) {
      var start = birthYear + d.from - 1, end = birthYear + d.to;
      var active = start <= year && year < end;
      var fill = active ? '#ffd7e4' : palette[Math.floor((d.from - 1) / (d.to - d.from + 1)) % palette.length];
      rects += `<rect x="${x(start) + 1}" y="103" width="${x(end) - x(start) - 2}" height="73" rx="10" fill="${fill}" stroke="${active ? '#c9537b' : '#e6cdd6'}"/>`;
      labels += `<text x="${x((start + end) / 2)}" y="126" font-size="17" font-weight="bold">${esc(d.name)}</text>
        <text x="${x((start + end) / 2)}" y="147" font-size="13">${esc(d.stemStar)}</text>
        <text x="${x((start + end) / 2)}" y="166" font-size="12">${d.from}〜${d.to}歳</text>`;
    });
    for (var k = kubouStart + Math.floor((first - kubouStart) / 12) * 12; k < last; k += 12) {
      var left = Math.max(first, k), right = Math.min(last, k + 12);
      var middle = x((left + right) / 2);
      cycles += `<path d="M${x(left)},96 Q${middle},63 ${x(right)},96" fill="none" stroke="#df9eb2" stroke-width="1.5"/>`;
      if (right - left >= 6) labels += `<text x="${middle}" y="73" font-size="12" fill="#835464" stroke="#fff5f3" stroke-width="4" stroke-linejoin="round" paint-order="stroke">12年のひと回り</text>`;
      if (k + 2 <= first) continue;
      var end = Math.min(last, k + 2);
      var center = x((left + end) / 2);
      rects += `<rect x="${x(left)}" y="98" width="${x(end) - x(left)}" height="85" rx="5" fill="#77727e" opacity=".23"/>`;
      labels += `<text x="${center}" y="198" font-size="13" font-weight="bold">空亡</text>
        <text x="${center}" y="215" font-size="11">${left}${end - left === 2 ? '・' + (left + 1) : ''}</text>`;
    }
    var axis = `<path d="M${x(first)},229 H${x(last)}" stroke="#c8a8b4"/>`;
    for (var y = first; y < last; y++) {
      if (y !== first && (y % 5 !== 0 || y - first < 3)) continue;
      axis += `<path d="M${x(y)},225 v8" stroke="#c8a8b4"/><text x="${x(y)}" y="248" font-size="12">${y}年</text>`;
    }
    var pinLeft = Math.max(100, Math.min(width - 100, now));
    return `<div class="fortune-scroll" role="region" tabindex="0" aria-label="大運の年表（横にスクロールできます）">
      <svg class="fortune-timeline" role="img" aria-label="${esc(pinLines.join('、'))}" width="${width}" height="258" viewBox="0 0 ${width} 258" style="--fortune-width:${width}px" text-anchor="middle" fill="#624752">
        ${cycles}${rects}
        <path d="M${now},55 V110 M${now},170 V226" fill="none" stroke="#c24470" stroke-width="2"/>
        ${labels}${axis}
        <text x="${pinLeft}" y="16" font-size="14" font-weight="bold" fill="#9d345c">${esc(pinLines[0])}</text>
        <text x="${pinLeft}" y="34" font-size="12" fill="#9d345c">${esc(pinLines[1])}</text>
        <circle class="fortune-pin" cx="${now}" cy="53" r="13" fill="#be416c"/>
        <text x="${now}" y="58" font-size="13" font-weight="bold" fill="#fff">今</text>
      </svg></div>`;
  }
  function fortuneClock(year, branch, kubou) {
    var first = year - S.BRANCHES.indexOf(branch);
    var fills = { depart: '#f8d0de', challenge: '#fddcc4', focus: '#f9e6b8', growth: '#d8f3ec', inherit: '#e4d7f6', release: '#d9d5dc' };
    var point = function (radius, angle) {
      return [145 + radius * Math.cos(angle), 145 + radius * Math.sin(angle)];
    };
    var h = `<svg class="fortune-clock" viewBox="0 0 290 290" role="img" aria-label="12年の時計。今は${year}年の${branch}、空亡の地支は${kubou}" text-anchor="middle" dominant-baseline="central" fill="#624752">`;
    Array.from(S.BRANCHES).forEach(function (b, i) {
      var angle = i * Math.PI / 6 - Math.PI / 2, a = angle - Math.PI / 12, z = angle + Math.PI / 12;
      var active = b === branch;
      var phase = fortunePhaseAt(fortuneCycleOffset(b, kubou));
      var fill = active ? '#be416c' : (fills[phase.style] || '#fae0e8');
      var inner = 46, outer = 105;
      var label = point(75, angle), date = point(123, angle);
      h += `<path d="M${point(inner, a)} L${point(outer, a)} A${outer},${outer} 0 0 1 ${point(outer, z)}
        L${point(inner, z)} A${inner},${inner} 0 0 0 ${point(inner, a)} Z"
        fill="${fill}" stroke="${active ? '#9d345c' : '#fffaf7'}" stroke-width="${active ? 4 : 2}"/>
        <text x="${label[0]}" y="${label[1]}" font-size="18" font-weight="bold" fill="${active ? '#fff' : '#624752'}">${b}</text>
        <text x="${date[0]}" y="${date[1]}" font-size="11" ${active ? 'font-weight="bold" fill="#9d345c"' : ''}>${first + i}</text>`;
    });
    return h + `<text x="145" y="137" font-size="17" font-weight="bold">${year}年</text>
      <text x="145" y="157" font-size="13">${branch}年</text></svg>`;
  }
  var fortunePhaseTexts = {
    '旅立ち': ['学んだことを手に、自分の足で歩き出す2年です。まだ形は見えなくても大丈夫。人の声より自分の感覚を信じて、「次は何を大事にするか」を決めていきます。', '「これからやってみたいこと」を一つ書き出して、今週できる小さな一歩を決めてみてください。'],
    '挑戦と広がり': ['いろいろな流れがやってきて、あれこれ試してみる2年です。うまくいくかより、気になったことに手を出してみることが、次の時期の手がかりになります。', '気になる誘いや場所があれば、まず一度だけ試してみてください。やってみた感想を短くメモしておくと、あとで選ぶときの手がかりになります。'],
    '選択と集中': ['試してきたものの中から「これ」と決めて、人・物・お金を注ぎこむ2年です。広げることより、しぼって育てることを意識してみてください。', '続けたいことを一つ選び、そのために使う時間や予算を先に決めてみてください。ほかのことは、少しお休みしても大丈夫です。'],
    '成長と成果': ['注いできたものが大きく伸びて、外からも声がかかる2年です。成果が見えやすいぶん忙しくなるので、ひとりで抱えこまず、まわりと分け合っていきましょう。', '新しく引き受ける前に、今の予定に入るかを一度確かめてみてください。任せられることは、早めにまわりに頼んでみましょう。'],
    '整理と継承': ['伸びがひと段落して、やってきたことを振り返る2年です。体験を整理して言葉にし、人に教えたり渡したりすることで、それが次の人の力になります。', 'うまくいったやり方を、人に伝わる言葉でまとめてみてください。仲間や後輩に話してみると、自分の学びもはっきりします。'],
    '手放しと新たな学び': ['12年の巡りの区切りの2年です。これまでの成果を味わいながら、次に持っていくものと、ここで終わりにするものを選びます。自分から押すより、人にゆだねたほうがうまく運びやすい時期です。そのぶん、次の12年に使える新しいことを学んでおきましょう。', '終わりにしてよいことを一つ決めて、空いた時間で前から気になっていた分野を学んでみてください。迷うときは、信頼できる人の考えを聞いてみましょう。']
  };
  function fortunePhaseAt(offset) {
    if (!window.Hoshi || !window.Hoshi.phaseForOffset) {
      throw new Error('星の巡りの計算を読み込めませんでした');
    }
    return window.Hoshi.phaseForOffset(offset);
  }
  function fortunePhaseGuide(start, year, current) {
    var phases = window.Hoshi.phases;
    var blocks = phases.map(function (phase) {
      var first = start + phase.from;
      var years = Array.from({ length: phase.length }, function (_, i) {
        var y = first + i;
        return `<span title="${y}年"${y === year ? ' aria-current="date"' : ''}>${y === year ? '今' : ''}</span>`;
      }).join('');
      var active = phase.name === current.name;
      return `<li class="${esc(phase.style)} span-${phase.length}"${active ? ' aria-current="true"' : ''}>
        <strong>${esc(phase.name)}</strong><span class="fortune-phase-range">${first}–${first + phase.length - 1}</span>
        <div class="fortune-phase-track cols-${phase.length}">${years}</div></li>`;
    }).join('');
    var explanations = phases.map(function (phase) {
      var texts = fortunePhaseTexts[phase.name] || ['', ''];
      var active = phase.name === current.name;
      return `<div${active ? ' class="fortune-phase-active"' : ''}><dt>${esc(phase.name)}</dt>
        <dd>${esc(texts[0])}${active ? esc(texts[1]) : ''}</dd></div>`;
    }).join('');
    return `<p class="note fortune-preface">空亡を区切りにした12年を一つのサイクルとして、四柱推命の十神の流れに当てはめて読むのは、このサイトならではの読み方です。この巡りにうまく乗ると、らせん階段を上るように、人生を一段ずつ登っていけると考えています。参考にしてみてください。</p><p class="fortune-story">物語は「旅立ち」から始まります。自分の足で歩き出し、「挑戦と広がり」であれこれ試し、「選択と集中」でこれと決めたものに力を注ぎ、「成長と成果」で大きく伸びて、「整理と継承」で体験を人に渡します。そして空亡の「手放しと新たな学び」で次に持っていくものを選び、また新しい12年へと旅立っていきます。</p><ol class="fortune-phases" aria-label="今年を含む12年の流れ" role="list">${blocks}</ol>
      <dl class="fortune-phase-guide">${explanations}</dl>`;
  }
  function fortuneCycleOffset(branch, kubou) {
    return (S.BRANCHES.indexOf(branch) - S.BRANCHES.indexOf(kubou.charAt(0)) - 2 + 24) % 12;
  }
  function yearKubou(kanshi) {
    return ['戌亥', '申酉', '午未', '辰巳', '寅卯', '子丑'][Math.floor((S.kanshiIndex(kanshi) - 1) / 10)];
  }
  function fortuneRyunen(r, year) {
    var cards = '';
    for (var y = year - 3; y <= year + 6; y++) {
      var c = currentForRyunenYear(r, y, year), star = c.ryunen;
      var offset = fortuneCycleOffset(star.name.charAt(1), r.kubou);
      var phase = fortunePhaseAt(offset);
      var ryunenText = (T.ryunenJuniun && T.ryunenJuniun[star.juniun]) || '';
      // 年ごとのカードも「十神（バランスへの効き）→十二運」の順で書く（東さん指摘 2026-12-06：十二運だけになっていた）
      var yBalance = periodBalanceText(r, star.stemStar).replace(/この時期/g, 'この1年');
      // 十二運も名前と段階を文の中で明示する（東さん 2026-12-06：明示すると鑑定への信頼が増す）
      var yStage = (T.juniunStageIntro && T.juniunStageIntro[star.juniun]) || '';
      // 段落を分けて、詰まって見えないようにする（東さん指摘 2026-12-06）
      var yParas = [yBalance, yStage, ryunenText].filter(function (s) { return !!s; });
      ryunenText = yParas.map(function (s) { return '<p class="fortune-ryunen-text">' + esc(s) + '</p>'; }).join('');
      cards += `<li class="fortune-ryunen-card"${y === year ? ' aria-current="date"' : ''}>
        <div class="fortune-ryunen-date"><strong>${y}年</strong>${y === year ? '<span>今年</span>' : ''}</div>
        <div class="fortune-ryunen-pillar"><strong>${esc(star.name)}</strong><span>${c.age >= 1 ? '数え' + c.age + '歳' : '生年より前'}</span></div>
        <div class="fortune-ryunen-stars"><strong>${ty(star.stemStar)}</strong><span>年支 ${ty(star.branchStar)}</span></div>
        <div class="fortune-ryunen-details"><span>大運 ${c.age >= 1 && c.daiun ? esc(c.daiun.name) : '—'}</span>
          <span>年の空亡: ${yearKubou(star.name)}</span></div>
        <div class="fortune-ryunen-tags">
          <span class="fortune-ryunen-phase" data-phase="${esc(phase.style)}">${esc(phase.name)}</span>
          ${phase.kubou ? '<span class="fortune-ryunen-kubou">空亡</span>' : ''}
        </div>
        <div class="fortune-ryunen-illusts">
          ${junImg(star.juniun, 'fortune-ryunen-thumb')}${illustImg(star.stemStar, 'fortune-ryunen-thumb')}
        </div>
        ${ryunenText}
      </li>`;
    }
    return `<section id="guide-fortune-ryunen" aria-labelledby="fortune-ryunen-title">
      <h3 id="fortune-ryunen-title">年ごとの${ty('流年')}</h3>
      <p class="note">流年は、1年ごとにめぐってくる星です。星は12年のサイクルでひと巡りし、その起点になるのが空亡の2年です。年ごとのカードには、その年にめぐってくる星（通変星と十二運）と、その星の活かし方を書いています。読み方は、めぐってくる星を、あなたの生まれ持ちのバランスに足して見ること。その年に強まる星を知って、活かす過ごし方を選ぶのが、12年の流れの楽しみ方です。</p>
      <ol class="fortune-ryunen-list" role="list">${cards}</ol>
    </section>`;
  }
  function fortuneHtml(r) {
    var c = r.current, info = r.daiunInfo;
    var year = ryunenYear(r), birthYear = year - c.age + 1;
    var branch = c.ryunen.name.charAt(1);
    var offset = fortuneCycleOffset(branch, r.kubou);
    var cycleStart = year - offset;
    var kubouStart = offset >= 10 ? cycleStart + 10 : cycleStart - 2;
    var phase = fortunePhaseAt(offset);
    var phaseYear = offset - phase.from + 1;
    var nextPhase = fortunePhaseAt((phase.from + phase.length) % 12);
    var nextYear = cycleStart + phase.from + phase.length;
    var phaseText = phase.name + 'の' + phaseYear + '年目';
    var span = function (start, end) { return '<span class="fortune-years">' + start + '〜' + end + '年</span>'; };
    var current = c.age >= 1 && c.daiun;
    var bands = info && c.age + 14 >= 1 ? daiunTo100(r, c.age - 10, c.age + 14) : [];
    var next = bands.find(function (d) { return current ? d.from === current.to + 1 : d.from === 1; });
    var step = current ? c.age - current.from + 1 : 0;
    var number = current ? (current.from - 1) / info.un + 1 : 0;
    var pinLines = [year + '年' + (c.age >= 1 ? '（数え' + c.age + '歳）' : ''), current ?
      number + '番目の大運・' + step + '年目' : c.age < 1 ? '生年より前' : '大運の表示なし'];
    var name = r.displayName ? esc(r.displayName) + 'さん' : 'あなた';
    var h = `<section class="card" id="guide-fortune"><h2>運勢</h2>
      <figure class="fortune-figure">
        <figcaption>${name}の大運と12年サイクル</figcaption>
        <p class="fortune-note">${info ? '大運は' + info.un + '年ごと。' : ''}年と数え歳は立春で切り替わります。</p>
        ${fortuneTimeline(bands, birthYear, year, kubouStart, pinLines)}
        <p class="fortune-scroll-hint fortune-note">年表は左右にスクロールできます。</p>
        <div class="fortune-cycle">
          <div class="fortune-wheel"><h3>12年の時計</h3>${fortuneClock(year, branch, r.kubou)}</div>
          <ul class="fortune-legend">
            <li><i class="fortune-pink"></i>今年</li>
            <li><i class="phase-depart"></i>旅立ち</li>
            <li><i class="phase-challenge"></i>挑戦と広がり</li>
            <li><i class="phase-focus"></i>選択と集中</li>
            <li><i class="phase-growth"></i>成長と成果</li>
            <li><i class="phase-inherit"></i>整理と継承</li>
            <li><i class="phase-release"></i>手放しと新たな学び（空亡）</li>
          </ul>
        </div>
      </figure>
      <p class="hoshi-bar"><a class="hoshi-btn" href="hoshi.html">✦ 星の巡りを見る</a></p>
      <div class="fortune-reading"><div><h3>今の大運</h3>
        <p>${current ? '<strong>' + esc(current.name + '・' + current.stemStar + '・' + step + '年目') + '</strong>（' +
          span(birthYear + current.from - 1, birthYear + current.to - 1) + '）' : pinLines[1]}</p>
        ${next ? '<p>' + (current ? '次の大運' : '最初の大運') + ' <strong>' + esc(next.name) + '</strong> は ' + (birthYear + next.from - 1) + '年から。</p>' : ''}
      </div><div><h3>12年サイクル</h3>
        <p><strong>${esc(phaseText)}</strong>。${nextYear}年から${esc(nextPhase.name)}。</p>
        ${fortunePhaseGuide(cycleStart, year, phase)}
        <p>${offset >= 10 ? '今の空亡' : '前回の空亡'}は${span(kubouStart, kubouStart + 1)}。次は${span(kubouStart + 12, kubouStart + 13)}。</p>
      </div></div>
      ${fortuneRyunen(r, year)}
    </section>`;
    return h;
  }
  function periodTable(head, rows, r, id) {
    var h = '<div class="stars-wrap"><table class="stars"' + (id ? ' id="' + id + '"' : '') +
      '><tr><th>' + head + '</th><th>' + ty('干支') + '</th><th>' + ty('通変星') + '</th><th>' + ty('十二運') + '</th><th>' + ty('地支') + '<br>' + ty('通変星') + '</th></tr>';
    var hasKubou = false;
    rows.forEach(function (row) {
      var d = row.star;
      var kubou = r.kubou && r.kubou.indexOf(d.name.charAt(1)) >= 0;
      if (kubou) hasKubou = true;
      h += '<tr' + (row.current ? ' class="cur" aria-current="true"' : '') + '><td>' + row.label +
        '</td><td>' + kanshiYomi(d.name) + (kubou ? '<span class="kubou-mark">空亡</span>' : '') + '</td><td>' +
        tyCell(d.stemStar) + '</td><td>' + tyCell(d.juniun) + '</td><td>' + tyCell(d.branchStar) + '</td></tr>';
    });
    h += '</table></div>';
    if (hasKubou) h += '<p class="note">空亡のめぐりのときは、ひと息ついて、自分のペースを大切にすると、次の時期に力を出しやすくなります。</p>';
    return h;
  }
  function ryunenTable(r) {
    var first = ryunenYear(r), rows = [];
    for (var y = first; y < first + 12; y++) {
      var current = y === first;
      var c = currentForRyunenYear(r, y, first);
      rows.push({ label: y + '年<br>（数え' + c.age + '歳）', star: c.ryunen, current: current });
    }
    return '<div class="unki-table" id="guide-ryunen"><h3>' + ty('流年') + 'のながれ</h3>' +
      '<p class="note">流年は立春で切り替わります。色のついた行が、鑑定する日を含む流年です。</p>' +
      periodTable('年<br>（数え歳）', rows, r, 'ryunen-table') + '</div>';
  }
  function unkiHeading(kind, item, r) {
    var ks = item ? kanshiYomi(item.name) : '';
    if (kind === 'daiun') {
      return 'この10年（' + ty('大運') + '）';
    }
    var tg = r.input && r.input.target;
    if (kind === 'year') return '今年（' + (tg ? ryunenYear(r) + '年' : '') + (ks ? '・' + ks : '') + '）';
    if (kind === 'month') return '今月' + (tg ? '（' + tg.m + '月' : '（') + (ks ? (tg ? '・' : '') + ks : '') + '）';
    if (kind === 'day') return '今日' + (tg ? '（' + tg.d + '日' : '（') + (ks ? (tg ? '・' : '') + ks : '') + '）';
    return '';
  }

  var SHENG_NEXT = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
  function balanceKeyFor(elem, dayElem, count) {
    if (count === 0) return 'zero';
    if (count >= 3) return 'many';
    if (elem === dayElem) return 'same';
    if (SHENG_NEXT[elem] === dayElem) return 'feed';
    if (SHENG_NEXT[dayElem] === elem) return 'born';
    return 'angle';
  }
  // 通変星→十神グループの対応（敗財は劫財と同じく比劫）。時期の鑑定の組み立て用。
  var STAR_GROUP = { 比肩: '比劫', 劫財: '比劫', 敗財: '比劫', 食神: '食傷', 傷官: '食傷', 偏財: '財星', 正財: '財星', 偏官: '官星', 正官: '官星', 偏印: '印星', 印綬: '印星' };
  function groupLevel(count) { return count === 0 ? 'zero' : count >= 3 ? 'many' : 'few'; }
  var PERIOD_SPANS = { daiun: 'この10年のあいだ', year: '今年', month: '今月', day: '今日' };
  function fillReading(template, values) {
    return template.replace(/\{(\w+)\}/g, function (_, key) { return values[key]; });
  }
  function periodBalanceText(r, stem) {
    var group = STAR_GROUP[stem];
    var count = r.groups[group].count;
    return T.periodBalanceStar[group][groupLevel(count)].replace('{star}', stem).replace('{n}', count);
  }
  function groupBalance(r) {
    var groups = Object.keys(T.personalEssence.groups);
    var max = groups.reduce(function (best, group) {
      return r.groups[group].count > r.groups[best].count ? group : best;
    });
    return {
      many: r.groups[max].count >= 3 ? max : null,
      zero: groups.find(function (name) { return r.groups[name].count === 0; })
    };
  }
  function personalEssence(r, balance) {
    var copy = T.personalEssence;
    var group = balance.many || balance.zero;
    if (!group) return copy.even;
    var n = r.groups[group].count;
    var level = n === 0 ? 'zero' : 'many';
    return fillReading(copy[level], { group: group, n: n, meaning: copy.groups[group].meaning, habit: copy.groups[group][level] });
  }
  var KE_PAIRS = [['木', '土'], ['土', '水'], ['水', '火'], ['火', '金'], ['金', '木']];
  function isShengAdj(a, b) { return SHENG_NEXT[a] === b || SHENG_NEXT[b] === a; }
  function gogyoBalanceItems(r, points, levels) {
    var groups = r.groups;
    return orderedGogyoGroups(groups).map(function (group) {
      var label = gogyoGroupLabel(groups, group);
      var score = points[groups[group].elem];
      return {
        title: label + 'は、' + gogyoCountPhrase(score),
        text: gogyoCountText(group, score),
        elem: groups[group].elem
      };
    });
  }

  function gogyoAdvice(g) {
    var E = ['木', '火', '土', '金', '水'], mx = Math.max.apply(null, E.map(function (e) { return g[e]; }));
    var many = E.filter(function (e) { return g[e] >= 3; }); if (!many.length) many = E.filter(function (e) { return g[e] === mx; }).slice(0, 1);
    var out = many.map(function (e) { return [e + 'がたっぷり', T.gogyoAdvice[e].many]; });
    E.filter(function (e) { return g[e] === 0; }).forEach(function (e) { out.push([e + 'をとり入れる', T.gogyoAdvice[e].few]); });
    return out;
  }
  function nikkanHtml(o) {
    var s = '<p class="lead">' + esc(o.text) + '</p>';
    Object.keys(o.secs || {}).forEach(function (k) { s += '<h4>' + esc(k) + '</h4>' + parasHtml(o.secs[k]); });
    return s;
  }
  function readInput(prefix, person) {
    prefix = prefix || '';
    var birthId = prefix ? prefix + 'Birth' : 'birth';
    var timeId = prefix ? prefix + 'Time' : 'time';
    var notimeId = prefix ? prefix + 'Notime' : 'notime';
    var genderId = prefix ? prefix + 'Gender' : 'gender';
    var b = ymd(person ? person.birth : $(birthId).value);
    if (!b.y || b.y < 1901 || b.y > 2099) throw new Error('生年月日は1901〜2099年で入力してください');
    var hour = null, minute = 0;
    var time = person ? person.time : (!$(notimeId).checked && $(timeId).value);
    if (time) { var t = time.split(':').map(Number); hour = t[0]; minute = t[1]; }
    var gender = person ? person.gender : $(genderId).value;
    var mode = $('mode') ? $('mode').value : 'precise';
    var zokanMode = $('zokanMode') ? $('zokanMode').value : 'since';
    var target = !prefix && $('target');
    if (target && target.validity.badInput) throw new Error('鑑定する日を日付で入力してください。');
    var tg = (target && target.value) ? ymd(target.value) : { y: today.getFullYear(), m: today.getMonth() + 1, d: today.getDate() };
    if (target && S.serial(tg.y, tg.m, tg.d) < S.serial(b.y, b.m, b.d)) {
      throw new Error('鑑定する日は、生年月日より前にできません。生年月日以降の日付を入れてください。');
    }
    return { y: b.y, m: b.m, d: b.d, hour: hour, minute: minute, gender: gender, mode: mode, zokanMode: zokanMode, target: tg };
  }

  function hasSetsuiriTimeNote(input) {
    if (input.mode !== 'precise' || (input.hour != null && input.hour !== '')) return false;
    var day = Math.floor(S.serial(input.y, input.m, input.d));
    for (var y = input.y - 1; y <= input.y + 1; y++) {
      for (var m = 1; m <= 12; m++) {
        var t = S.setsuPoint(y, m, input.mode);
        if (t > day && Math.floor(t) === day) return true;
      }
    }
    return false;
  }

  function setsuiriTimeNoteHtml(id, names) {
    return '<p id="' + id + '" class="note setsuiri-time-note">' +
      (names ? '<strong>' + esc(names) + '：</strong>' : '') +
      'この日は季節の変わり目のため、生まれた時間によって結果が変わることがあります。時間がわかれば入れてみてください。</p>';
  }

  var GEL = ['木', '火', '土', '金', '水'];
  var GCOL = { 木: '#9fdcc0', 火: '#f7a3bf', 土: '#f5cf94', 金: '#eedc8c', 水: '#a8cdf2' };

  var REL_NAMES = { kangou: '干合', shigou: '支合', hankai: '半会', sankyoku: '三合局', chuu: '冲', tensen: '天戦地冲', kei: '刑', gai: '害', ha: '破' };
  // 組み合わせカード完成版（2026-12-01）の差し込み言葉
  var COMBO_PILLAR = {
    '日': { full: '日柱（あなた自身とパートナー）', field: 'あなた自身やパートナーとのこと' },
    '月': { full: '月柱（仕事・社会）', field: '仕事や社会での役割' },
    '年': { full: '年柱（ご先祖から受け継いだもの）', field: '家のことや受け継いだもの' },
    '時': { full: '時柱（子どもと晩年）', field: '子どもやこれから先のこと' }
  };
  var KA_NATURE = {
    木: '人を思いやるやさしさと、物事をすくすく伸ばしていく力',
    火: 'まわりを明るくする朗らかさと、礼儀正しさ、頭の回転の速さ',
    土: '誠実さと、こつこつ積み上げたものを実らせる力',
    金: '変えるべきものを思い切って変える決断力と、筋を通す勇気',
    水: '深く考える知恵と、まわりをうるおすやわらかさ'
  };
  var KYOKU_NATURE = {
    水: '深い知恵と、目に見えないものを感じとる感性',
    木: '自分もまわりの人も伸ばしていく、育てる力',
    火: '人を惹きつける華やかさと、芸術的なセンス',
    金: 'お金や成果を、しっかり形にして残す力'
  };
  function rolePhrase(lab) {
    var r = T.pillarRole && T.pillarRole[lab];
    if (!r) return lab;
    if (lab === '大運' || lab === '流年' || lab === '流月' || lab === '流日') return lab + '（' + r + '）';
    return lab + '柱（' + r + '）';
  }
  function parsePairLabels(s) {
    var m = String(s).match(/^([時日月年]|大運|流年|流月|流日)・([時日月年]|大運|流年|流月|流日)/);
    if (m) return [m[1], m[2]];
    var m2 = String(s).match(/\(([^)]+)\)－[^(]*\(([^)]+)\)/);
    return m2 ? [m2[1], m2[2]] : null;
  }
  function selfPairLine(kind, item) {
    var labs = parsePairLabels(item);
    if (!labs) return '';
    var a = rolePhrase(labs[0]), b = rolePhrase(labs[1]);
    var elem = (String(item).match(/→([木火土金水])/) || String(item).match(/（([木火土金水])局/) || [])[1];
    if (kind === 'kangou') return a + 'の天干と、' + b + 'の天干が干合し' + (elem ? '、' + elem + 'の気へととけ合います。' : 'ます。') + 'ふたつの分野の持ち味が混ざり、新しい流れを生みやすいサインです。';
    if (kind === 'shigou') return a + 'の地支と、' + b + 'の地支が支合し' + (elem ? '、' + elem + 'の気へととけ合います。' : 'ます。') + '生活のリズムがつながり、その分野どうしが支え合いやすいでしょう。';
    if (kind === 'chuu') return a + 'の地支と、' + b + 'の地支が冲です。ふたつの分野のペースが刺激し合い、動きが出やすいめぐりです。間合いを取ると、その刺激が前進の力に変わります。';
    if (kind === 'tensen') return a + 'と' + b + 'に、天戦地冲が見られます。変化の波がやや大きめに訪れやすい組み合わせなので、自分のペースと休みを大切にすると、成長のきっかけにしやすいでしょう。';
    if (kind === 'kei') return a + 'と' + b + 'に刑があります。自分の中のちがう分野の癖やこだわりが見えやすいサイン。ゆるやかに整えると、学びとして活きていきます。';
    if (kind === 'gai') return a + 'と' + b + 'に害があります。感じ方がすこしすれやすい組み合わせです。急がず気持ちを確かめると、安心が深まります。';
    if (kind === 'ha') return a + 'と' + b + 'に破があります。流れが切り替わりやすいめぐりなので、習慣や役割の見直しがしやすい時期です。';
    return '';
  }
  function relPairNotes(rel, skip) {
    skip = skip || {};
    var elemTx = T.gouElemSelf || T.gouElem || {};
    var s = '', seen = {};
    Object.keys(REL_NAMES).forEach(function (k) {
      if (!(rel[k] && rel[k].length)) return;
      rel[k].forEach(function (x) {
        if (skip[k] && skip[k].indexOf(x) >= 0) return;
        var line = selfPairLine(k, x);
        if (line) s += '<p>' + esc(line) + '</p>';
      });
      if (k === 'kangou' || k === 'shigou' || k === 'hankai' || k === 'sankyoku') {
        rel[k].forEach(function (x) {
          if (skip[k] && skip[k].indexOf(x) >= 0) return;
          var m = String(x).match(/→([木火土金水])/) || String(x).match(/（([木火土金水])局/);
          if (m && elemTx[m[1]] && !seen[m[1]]) { seen[m[1]] = 1; s += '<p>' + esc(elemTx[m[1]]) + '</p>'; }
        });
      }
    });
    return s;
  }
  function yomiOf(ch) { return (T.yomi && T.yomi[ch]) || ''; }
  function kanYomi(ch) {
    var y = yomiOf(ch);
    if (!ch) return '—';
    if (!y) return esc(ch);
    var ys = y.length >= 5 ? ' ky-long' : (y.length >= 4 ? ' ky-mid' : '');
    return '<a class="kan-yomi' + ys + '" href="#t-' + encodeURIComponent(ch) + '" title="' + esc(ch) + '（' + esc(y) + '）"><span class="ky-k">' + esc(ch) + '</span><span class="ky-y">' + esc(y) + '</span></a>';
  }
  function kanshiYomi(name) {
    if (!name) return '—';
    var html = '';
    for (var i = 0; i < name.length; i++) html += kanYomi(name.charAt(i));
    return '<span class="kanshi-yomi">' + html + '</span>';
  }

  var _termKeys = null;
  function termKeys() {
    if (_termKeys) return _termKeys;
    var a = Object.keys(T.termYomi || {}), b = Object.keys(T.nayinYomi || {});
    _termKeys = a.concat(b).sort(function (x, y) { return y.length - x.length; });
    return _termKeys;
  }
  function termOf(kanji) { return (T.termYomi && T.termYomi[kanji]) || (T.nayinYomi && T.nayinYomi[kanji]) || ''; }
  function ty(term, entry, href) {
    var y = termOf(term) || termOf(entry);
    if (!term) return '';
    if (!y) return esc(term);
    var nayin = !!(T.nayinYomi && T.nayinYomi[term]);
    var cls = 'term-yomi' + (nayin ? ' ty-nayin' : '') + (y.length >= 6 ? ' ty-long' : y.length >= 4 ? ' ty-mid' : '');
    return '<a class="' + cls + '" href="' + (href || '#t-' + encodeURIComponent(entry || term)) + '" title="' + esc(term) + '（' + esc(y) + '）"><span class="ty-k">' + esc(term) + '</span><span class="ty-y">' + esc(y) + '</span></a>';
  }
  function tyWrap(s) {
    s = String(s == null ? '' : s);
    if (!s) return '';
    if (T.termYomi && T.termYomi[s]) return ty(s);
    var keys = termKeys(), out = '', i = 0;
    while (i < s.length) {
      var hit = null;
      for (var k = 0; k < keys.length; k++) {
        if (s.indexOf(keys[k], i) === i) { hit = keys[k]; break; }
      }
      if (hit) { out += ty(hit); i += hit.length; }
      else { out += esc(s.charAt(i)); i++; }
    }
    return out;
  }
  function tyCell(s) {
    if (s == null || s === '') return '—';
    return (T.termYomi && T.termYomi[s]) ? ty(s) : tyWrap(s);
  }
  function meishikiTable(r, nayinHref) {
    var P = r.pillars, cols = ['hour', 'day', 'month', 'year'], lab = { hour: '時柱', day: '日柱', month: '月柱', year: '年柱' };
    function row(name, f, cls) {
      return '<tr><th>' + name + '</th>' + cols.map(function (c) { var p = P[c]; return '<td class="' + (cls || '') + (c === 'day' ? ' day' : '') + '">' + (p ? f(p, c) : '—') + '</td>'; }).join('') + '</tr>';
    }
    var h = '<table class="meishiki"><tr><th></th>' + cols.map(function (c) { return '<th>' + ty(lab[c]) + '</th>'; }).join('') + '</tr>';
    h += row(qText('tenkan', '天干'), function (p) { return kanYomi(p.stem); }, 'big');
    h += row(qText('chishi', '地支'), function (p) { return kanYomi(p.branch); }, 'big');
    h += row(ty('天干') + '<br>' + ty('通変星') + qTip('tsuhen', '通変星'), function (p) {
      var s = p.stemStar;
      if (s === '（日主）' || s === '日主') return '<span class="cell-unit meishiki-star">' + ty('日主') + '</span>';
      return '<span class="cell-unit meishiki-star">' + tyCell(s) + '</span>';
    });
    h += row(qText('juniun', '十二運'), function (p) { return '<span class="cell-unit">' + tyCell(p.juniun) + '</span>'; });
    h += row(qText('zokan', '蔵干'), function (p) { return '<span class="cell-stack">' + kanYomi(p.zokan) + '<span class="cell-unit meishiki-star">' + tyCell(p.zokanStar) + '</span></span>'; });
    h += row(qText('nayin', '納音'), function (p, c) {
      var name = c === 'day' && nayinHref ? ty(r.nayinDay, null, nayinHref) : tyCell(p.nayin);
      return '<span class="cell-unit">' + name + '</span>';
    });
    h += '</table><p class="meishiki-kubou">' + ty('空亡', '空亡') + '　' + kanshiYomi(r.kubou) + '</p>';
    return h;
  }
  function pointRow(label, value) {
    return '<div class="point-label">' + label + '</div><div>' + value + '</div>';
  }
  function pointDates(r) {
    return pointRow(ty('節入り'), '<span class="point-date">' + esc(r.setsu.prevName) + ' ' + fmtD(r.setsu.prevDate) +
      '</span> ／ <span class="point-date">次 ' + esc(r.setsu.nextName) + ' ' + fmtD(r.setsu.nextDate) + '</span>') +
      pointRow(ty('蔵干判定日数'), r.zokanDays + '日');
  }
  function pointsKv(r) {
    var mk = r.meikyu ? kanshiYomi(r.meikyu.name) + '（' + tyCell(r.meikyu.stemStar) + '・' + tyCell(r.meikyu.juniun) + '）' : '— （時刻が必要）';
    var h = '<div class="kv points-kv">' +
      pointRow(ty('日干'), kanYomi(r.dayStem) + '（' + esc(T.nikkan[r.dayStem].img) + '）') +
      pointRow(ty('月令'), ty(r.getsurei.name, '月令')) +
      pointRow(ty('空亡'), kanshiYomi(r.kubou)) +
      pointRow(ty('天乙貴人'), kanshiYomi(r.tenotsu)) +
      pointRow(ty('天徳貴人'), kanshiYomi(r.tentoku.charAt(0))) +
      pointRow(ty('天徳合'), kanshiYomi(r.tentoku.charAt(1))) +
      pointRow(ty('羊刃'), kanshiYomi(r.youjin)) +
      pointRow(ty('納音（日柱）', '納音'), tyCell(r.nayinDay)) +
      pointRow(ty('命宮'), mk) + pointDates(r);
    Object.keys(CALM_RELATIONS).forEach(function (key) {
      var pairs = r.relations[key].map(function (item) { return natalPairSource(r, item); });
      if (pairs.length) h += pointRow(ty(REL_NAMES[key]), esc(pairs.join('、')));
    });
    return h + '</div>';
  }


  var guideOn = false, tourStep = 0, tourDismissed = false, lastK = null, lastA = null, openTipId = null;
  var TIPS = {
    meishiki: { t: '命式', b: '生まれたときの四つの柱を、一枚の表にしたものです。時・日・月・年の組み合わせが、あなたのリズムを教えてくれます。' },
    tenkan: { t: '天干', b: '十種類の「天のきぶん」です（甲・乙・丙・丁・戊・己・庚・辛・壬・癸）。柱の上の文字で、その柱の方向や雰囲気を見ます。' },
    chishi: { t: '地支', b: '十二種類の「地のリズム」です（子・丑・寅・卯・辰・巳・午・未・申・酉・戌・亥）。柱の下の文字で、暮らしのペースに近いサインを見ます。' },
    tsuhen: { t: '通変星', b: '日干から見た、それぞれの天干の役割の名前です。良い悪いではなく、「力の使い方」をわかりやすい言葉で示してくれます。' },
    juniun: { t: '十二運', b: 'その柱のエネルギーが、めばえ・盛り・ひとやすみなど、どの段階にいるかを十二の目安で見たものです。調子の波を知る手がかりです。' },
    zokan: { t: '蔵干', b: '地支の中に隠れている天干です。表に出にくい、内側の気配を見るときに使います。' },
    nayin: { t: '納音', b: 'この柱の雰囲気を、ひとつの質感や音色で表した呼び名です。日々のあなたらしさに、そっと色を添えます。' },
    nikkan: { t: '日干', b: '日柱の天干で、あなたのまんなかの気質です。五行図では、いちばん上の比劫のバッジが、あなたの日干の五行です。' },
    gogyo: { t: '五行', b: '木・火・土・金・水の五つの気です。どれが多い・少ないが欠点なのではなく、今ある力の活かし方と、とり入れると伸びるヒントです。' },
    marks: { t: '五行図の見方', b: '内側から、命式の干支、命式の合、大運・流年、時期の合の順に、色を重ねています。濃い紫の線は、生まれ持った分の合計です。外側のピンクは、いまの時期に加わった分です。下のバーは、同じ4つの内訳を点数で表しています。' },
    daiun: { t: '大運', b: 'およそ十年ごとのテーマです。今の時期に、どんな力を活かしやすいかを見る目安になります。' },
    ryunen: { t: '流年', b: '今年一年の流れです。今年の過ごし方を整えるときの、やさしいヒントになります。' },
    ryugetsu: { t: '月運', b: '今月の小さな流れです。日々の調子を整えるときの参考になります。' },
    gou: { t: '合', b: '気と気が出会って、新しいリズムが生まれやすい関係です。力を合わせたり、役割を分けたりすると活きやすいでしょう。' },
    chuu: { t: '冲', b: 'おたがいのペースがはっきり見えやすい関係です。こわい意味ではなく、間合いを取ると、その刺激が前進の力に変わります。' },
    aisho: { t: '相性', b: 'ふたりの命式を並べて、日干を中心に「どう活かし合えるか」を見るものです。決まった答えを出すものではありません。' },
    dayrel: { t: '日干の関係', b: 'おふたりのまんなかの気どうしの流れです。同じ五行（比和）、育て合う流れ（相生）、引きしめる流れ（相剋）などがあります。' },
    hiwa: { t: '比和', b: '同じ五行どうし。感じ方や大切にしたいことが響き合いやすい組み合わせです。似ているからこそ、ちがいを楽しむと新鮮です。' },
    shosei: { t: '相生', b: '一方の気が、もう一方を育てる流れです。後押しと受けとめが自然に生まれやすいでしょう。' },
    shokoku: { t: '相剋', b: '一方の気が、もう一方を引きしめる流れです。ぶつかりというより、磨いて伸びるきっかけにもなります。' }
  };
  var TIPS_SELF = {
    gou: { t: '合', b: '合は、あなたの柱どうし、または大運・流年とその柱が結び合う流れです。干合はふたつの天干、支合はふたつの地支が、ひとつの五行へととけ合います。年柱はご先祖から受け継いだもの、月柱は仕事・社会、日柱はあなた自身とパートナー、時柱は子どもと晩年です。' },
    kangou: { t: '干合', b: '命式のなかのふたつの天干が結び合い、ひとつの五行へととけ合う流れです。その柱があらわす分野（年＝ご先祖から受け継いだもの、月＝仕事・社会、日＝あなた自身とパートナー、時＝子どもと晩年）の持ち味が混ざります。大運や流年との干合は、その時期の気が柱と結び合うサインです。' },
    shigou: { t: '支合', b: '命式のなかのふたつの地支が寄り添い、ひとつの五行へととけ合う流れです。生活のリズムがつながり、その分野どうしが支え合いやすいでしょう。大運や流年との支合は、その時期のリズムが柱となじむめぐりです。' },
    hankai: { t: '半会', b: '同じ五行の三合局のうち、ふたつの地支がそろっている状態です。同じ方向のテーマが半分ずつ芽生えているサイン。学びや習慣で足りない一角を補うと、まとまりやすくなります。' },
    sankyoku: { t: '三合局', b: '同じ方向の地支が三つそろい、ひとつの五行に力が集まりやすいめぐりです。命式や大運・流年を含めたときに見られると、そのテーマが生活のなかでまとまりやすくなります。' },
    chuu: { t: '冲', b: '命式のなかのふたつの地支が向かい合い、刺激が生まれやすい流れです。こわい意味ではなく、ふたつの分野のペースが動き出すサイン。大運や流年との冲は、その時期に変化の波が来やすいめぐりです。' },
    tensen: { t: '天戦地冲', b: '天干と地支の両方で冲に近い刺激が重なる組み合わせです。命式や大運・流年のなかで見られると、変化の波がやや大きめに訪れやすいでしょう。自分のペースと休みを大切にすると、成長のきっかけにしやすいでしょう。' },
    kei: { t: '刑', b: '命式のなかの地支どうしで、癖やこだわりが出やすい組み合わせです。自分の中の異なる分野が、互いのやり方を映し出しやすいサイン。ゆるやかに整えると、学びとして活きていきます。' },
    gai: { t: '害', b: '感じ方のすれが生まれやすい地支の組み合わせです。ふたつの分野の気持ちが、すこし食い違いやすいサイン。急がず自分の気持ちを確かめると、安心が深まります。' },
    ha: { t: '破', b: 'これまでの流れが切り替わりやすい地支の組み合わせです。命式や大運・流年のなかで見られると、習慣や役割の見直しがしやすい時期です。' },
    daiun: { t: '大運', b: 'およそ十年ごとのテーマで、いまの命式に重なる「時期の気」です。柱と合していると、その分野と時期の気が結び合います。今の時期に、どんな力を活かしやすいかを見る目安です。' },
    ryunen: { t: '流年', b: '今年一年の流れで、命式に重なる今年の気です。柱と合していると、その分野と今年のリズムが結び合います。今年の過ごし方を整えるときのヒントになります。' },
    ryugetsu: { t: '月運', b: '今月の小さな流れで、命式に重なる今月の気です。日々の調子を整えるときの参考になります。' },
    anata: { t: '「あなた」のラベル', b: 'レーダーの「あなた」に当たるのは、いちばん上の比劫のバッジです。あなたの日干の五行、つまりまんなかの気が置かれています。' }
  };
  function tipOf(id) {
    var aisho = $('panel-aisho') && $('panel-aisho').classList.contains('on');
    if (!aisho && TIPS_SELF[id]) return TIPS_SELF[id];
    return TIPS[id];
  }
  function qTip(id, label) {
    if (!guideOn || !tipOf(id)) return '';
    return '<button type="button" class="qbtn" data-tip="' + id + '" aria-label="' + esc(label || tipOf(id).t) + 'の説明">？</button>';
  }
  function qText(id, text) { return ty(text) + qTip(id, text); }
  function closeTip() {
    var pop = $('qpop'); if (!pop) return;
    pop.hidden = true; pop.innerHTML = ''; openTipId = null;
  }
  function showTip(id, btn) {
    var tip = tipOf(id), pop = $('qpop');
    if (!tip || !pop) return;
    if (openTipId === id) { closeTip(); return; }
    openTipId = id;
    pop.innerHTML = '<b>' + esc(tip.t) + '</b><p>' + esc(tip.b) + '</p>';
    pop.hidden = false;
    var r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    var left = Math.max(8, Math.min(vw - pw - 8, r.left + r.width / 2 - pw / 2));
    var top = r.bottom + 8;
    if (top + ph > vh - 12) top = Math.max(8, r.top - ph - 8);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }
  function tourStepsK(r) {
    var day = r && r.pillars && r.pillars.day, stem = r ? r.dayStem : '', img = stem && T.nikkan[stem] ? T.nikkan[stem].img : '';
    return [
      { tg: null, title: 'はじめてガイド', body: '結果の見方を、いっしょにひととおり歩きます。むずかしい言葉のそばにある「？」を押すと、いつでも短い説明が出ます。' },
      { tg: 'guide-summary', title: 'まずはここから', body: 'いちばん上に、日干（あなた）、五行の特徴、今年のひとことをまとめました。鑑定で出てくる命式は、あなたという人の取扱説明書。大運や流年は、人生の天気予報のようなものです。まずはこの3行だけ読んでも大丈夫です。' + (stem ? 'いまの日干は「' + stem + '」（' + img + '）です。' : '') },
      { tg: 'guide-meishiki', title: 'これが命式です', body: '時・日・月・年の四つの柱が並んでいます。日の柱が、あなたのまんなかです。占い師さんから表をもらえなくても、ここで自分の命式を確認できます。' + (day ? 'いまの日柱は「' + day.name + '」です。' : '') },
      { tg: 'guide-honmei', title: 'あなたの本質（日干）', body: 'いつの時期も変わらない、あなたの芯がここにあります。未来を縛るものではなく、今ある力の地図です。' },
      { tg: 'guide-month', title: '人生の中心（月の柱）', body: '月の柱は、成年期（働き盛り）を見る、命式のなかでもいちばん大切に見られる、人生の中心です。天の通変星と、地の蔵干の深みをあわせて読みます。' },
      { tg: 'guide-stages', title: '人生の時期', body: '年・月・日・時の柱を、人生の流れの目安として並べています。若いころ、成年期（働き盛り）、人生を通じての自分、晩年、という読み方です。年齢の数字では区切りません。' },
      { tg: 'guide-rels', title: '命式の中の結びつき', body: '干合は天のきぶんどうし、支合は地のリズムどうしが手をつなぐ流れです。こわい意味ではなく、分野が混ざったり支え合ったりするサインとして読みます。' },
      { tg: 'guide-gogyo', title: '五行のバランス', body: '結びつきも含めて見た、五つの気のバランスです。いちばん上はあなたの日干の五行。レーダーが外へ広がっているところほど、その気が多めです。「ない」ことは欠点ではなく、人・暮らし・時期で補うと伸びるヒントです。' },
      { tg: 'guide-unki', title: '大運・今年・今月', body: '大運は数年〜十年ごとの大きなテーマ、流年は今年、月運は今月、流日は今日の流れです。見出しごとに短く読めるようにしてあります。' },
      { tg: null, title: 'ガイドはここまで', body: 'お疲れさまでした。あとは「？」をタップすると、言葉の意味をすぐ確認できます。あなたのペースで読んでみてください。' }
    ];
  }
  function tourStepsA(rA, rB, na, nb) {
    na = na || 'あなた'; nb = nb || 'お相手';
    var sa = rA ? rA.dayStem : '', sb = rB ? rB.dayStem : '';
    return [
      { tg: null, title: '相性の見方', body: 'ふたりの命式を並べて、「どう活かし合えるか」を見ます。決まった点数や良い悪いを出すものではありません。' },
      { tg: 'guide-a-sum', title: 'まずはまとめから', body: 'いちばん上に、おふたりの日干と関係の要点をまとめました。まずはそこから読んでみてください。' },
      { tg: 'guide-a-mei', title: 'ふたりの命式', body: na + 'と' + nb + 'の四つの柱を並べています。占い師さんから表をもらえなくても、ここでおふたりの命式を確認できます。' },
      { tg: 'guide-a-gogyo', title: '五行のバランス', body: '図と棒グラフに続いて、比劫から印星へと進み、比劫に戻る流れから、ふたりがどこで補い合えるかを見ます。' },
      { tg: 'guide-a-read', title: '相性の鑑定', body: '日干を中心に、お互いのエネルギーをどう生かすかを書いた文章です。相手を変えるより、自分の力の使い方を整えることが鍵です。' },
      { tg: 'guide-a-day', title: '日干の関係', body: 'おふたりのまんなかの気どうしの流れです。' + (sa && sb ? na + 'は「' + sa + '」、' + nb + 'は「' + sb + '」。' : '') + '比和・相生・相剋は、育て合い方のちがいを示す言葉です。' },
      { tg: 'guide-a-rels', title: 'ふたりの結びつき', body: '柱どうしの干合や支合、冲などを見ます。合は新しい流れ、冲はペースのちがいが見えやすいサインです。' },
      { tg: null, title: 'ガイドはここまで', body: '「？」からも、言葉の意味をすぐ確認できます。ふたりらしい調和のヒントとして、ゆるく読んでみてください。' }
    ];
  }
  function currentSteps() {
    var aisho = $('panel-aisho') && $('panel-aisho').classList.contains('on');
    return aisho ? tourStepsA(lastA && lastA.rA, lastA && lastA.rB, lastA && lastA.na, lastA && lastA.nb) : tourStepsK(lastK);
  }
  function clearHighlight() {
    var nodes = document.querySelectorAll('.guide-hl');
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.remove('guide-hl');
  }
  function updateTour() {
    var box = $('tour');
    if (!box) return;
    if (!guideOn || tourDismissed) { box.hidden = true; clearHighlight(); return; }
    var steps = currentSteps();
    if (tourStep < 0) tourStep = 0;
    if (tourStep > steps.length - 1) tourStep = steps.length - 1;
    var s = steps[tourStep];
    box.hidden = false;
    box.innerHTML = '<div class="tour-top"><b>' + esc(s.title) + '</b><span class="num">' + (tourStep + 1) + ' / ' + steps.length + '</span><button type="button" class="tour-x" id="tourClose" aria-label="ツアーを閉じる">×</button></div><p>' + esc(s.body) + '</p><div class="tour-nav"><button type="button" class="prev" id="tourPrev"' + (tourStep === 0 ? ' disabled' : '') + '>戻る</button><button type="button" class="next" id="tourNext">' + (tourStep === steps.length - 1 ? 'おわり' : '次へ') + '</button></div>';
    clearHighlight();
    if (s.tg) {
      var el = document.getElementById(s.tg);
      if (el) {
        var det = el.closest ? el.closest('details') : null;
        if (det) det.open = true;
        el.classList.add('guide-hl');
        try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { el.scrollIntoView(); }
      }
    }
  }
  function setGuide(on) {
    guideOn = !!on;
    tourDismissed = false;
    if (on) tourStep = 0;
    document.body.classList.toggle('guide-on', guideOn);
    var btn = $('guideToggle');
    if (btn) { btn.classList.toggle('on', guideOn); btn.setAttribute('aria-pressed', guideOn ? 'true' : 'false'); }
    closeTip();
    if (lastK) render(lastK);
    if (lastA) renderCompat(lastA.rA, lastA.rB, lastA.na, lastA.nb, lastA.relation);
    updateTour();
  }

  function gogyoPlain() { return T.gogyoPlain || {}; }
  function elemGloss(e, short) {
    var P = gogyoPlain();
    var g = short ? (P.glossShort || P.gloss) : (P.gloss || {});
    return g[e] || '';
  }
  function elemPhrase(e, withGloss, short) {
    var g = withGloss ? elemGloss(e, short) : '';
    return e + 'の気' + (g ? '（' + g + '）' : '');
  }
  function fillHints(e) {
    var P = gogyoPlain();
    var parts = [];
    if (P.people && P.people[e]) parts.push(P.people[e]);
    if (P.life && P.life[e]) parts.push(P.life[e]);
    if (P.time && P.time[e]) parts.push(P.time[e]);
    return parts;
  }
  function subElemToken(text, token, e) {
    var phrase = elemPhrase(e, true);
    var re1 = new RegExp(token + 'の気', 'g');
    var re2 = new RegExp(token, 'g');
    return String(text).replace(re1, phrase).replace(re2, phrase);
  }

  var ZOKAN_LAYERS = {
    子: [{ k: '本気', stem: '癸' }],
    丑: [{ k: '余気', stem: '癸' }, { k: '中気', stem: '辛' }, { k: '本気', stem: '己' }],
    寅: [{ k: '余気', stem: '戊' }, { k: '中気', stem: '丙' }, { k: '本気', stem: '甲' }],
    卯: [{ k: '本気', stem: '乙' }],
    辰: [{ k: '余気', stem: '乙' }, { k: '中気', stem: '癸' }, { k: '本気', stem: '戊' }],
    巳: [{ k: '余気', stem: '戊' }, { k: '中気', stem: '庚' }, { k: '本気', stem: '丙' }],
    午: [{ k: '中気', stem: '己' }, { k: '本気', stem: '丁' }],
    未: [{ k: '余気', stem: '丁' }, { k: '中気', stem: '乙' }, { k: '本気', stem: '己' }],
    申: [{ k: '余気', stem: '戊' }, { k: '中気', stem: '壬' }, { k: '本気', stem: '庚' }],
    酉: [{ k: '本気', stem: '辛' }],
    戌: [{ k: '余気', stem: '辛' }, { k: '中気', stem: '丁' }, { k: '本気', stem: '戊' }],
    亥: [{ k: '中気', stem: '甲' }, { k: '本気', stem: '壬' }]
  };

  function starSoft(star) {
    if (!star || star === '（日主）' || star === '日主') return ty('日主');
    return tyCell(star);
  }
  function pillarStarHtml(star) {
    return starSoft(star) + '（' + esc(T.pillarStars[star][0]) + '）';
  }

  function pillarAction(p, key, variant) {
    var leads = {
      year: '学校や家で興味を持ったことに取り組むなら',
      month: '仕事で迷ったら',
      day: '毎日の暮らしでは',
      hour: '趣味や地域の活動では'
    };
    var lead = variant === 'kakkyoku' ? '仕事では' : leads[key];
    var copy = T.pillarActions[key === 'day' ? p.zokanStar : p.stemStar];
    var check = key === 'month' ? '『' + T.pillarStars[p.zokanStar][2] + '』を目安に、' : '';
    return lead + '、' + copy.reason + 'ので、' + check + T.pillarStages[p.juniun][1] + '、' + copy[key] + '。';
  }

  function zokanLayersHtml(pillar, r) {
    if (!pillar) return '';
    var layers = ZOKAN_LAYERS[pillar.branch] || [];
    var active = pillar.zokan;
    var h = '<p class="note">' + esc(T.zokanIntro || '') + '</p>';
    h += '<ul class="zokan-layers">';
    layers.forEach(function (ly) {
      var on = ly.stem === active;
      var st = S.tsuhen(r.pillars.day.idx, ly.stem);
      h += '<li class="' + (on ? 'on' : '') + '"><b>' + ty(ly.k) + '</b>　' + kanYomi(ly.stem) + '（' + starSoft(st) + '）';
      if (on) h += '　<span class="now">いま表に出ている蔵干</span>';
      h += '</li>';
    });
    h += '</ul>';
    if (active && layers.every(function (ly) { return ly.stem !== active; })) {
      h += '<p>いま表に出ている蔵干は、' + kanYomi(active) + '（' + starSoft(pillar.zokanStar) + '）です。</p>';
    }
    return h;
  }

  function monthCoreHtml(r) {
    var mon = r.pillars.month;
    var h = '<section class="card text featured" id="guide-month"><h2>人生の中心（' + ty('月柱') + '）</h2>';
    h += '<p class="note">' + esc(T.monthCoreIntro || '') + '</p>';
    h += '<h3>' + ty('月柱') + 'の天干の' + ty('通変星') + '（' + starSoft(mon.stemStar) + '）</h3>';
    h += illustImg(mon.stemStar);
    h += parasHtml(tsuText(mon.stemStar));
    h += '<h3>社会で育てていく持ち味（' + ty('格局') + '：' + tyWrap(r.kakkyoku) + '）</h3>';
    h += illustImg(r.genmei);
    h += '<p>仕事や人と関わるとき、あなたの持ち味はこんなふうに生きてきます。</p>';
    h += parasHtml(tsuKaku(r.genmei));
    if (mon.juniun) {
      h += '<h3>' + ty('十二運') + 'の現れ方（' + tyCell(mon.juniun) + '）</h3>';
      h += junImg(mon.juniun);
      if (['死', '墓', '絶', '病'].indexOf(mon.juniun) >= 0) {
        h += '<p class="note">この名前は、怖い出来事を意味するものではありません。今のあなたに、どんな力が働きやすいかを示す言葉です。</p>';
      }
      h += parasHtml(junText(mon.juniun));
    }
    // 同じ行動は直後の「次の一歩」にまとめる。
    var action = pillarAction(mon, 'month', 'kakkyoku');
    if (!action.endsWith(T.tekishoku.step[STAR_GROUP[mon.stemStar]])) h += ikashiHtml(action);
    return h + '</section>';
  }

  function tekishokuHtml(r, balance) {
    var copy = T.tekishoku;
    var star = r.pillars.month.stemStar;
    var group = STAR_GROUP[star];
    var many = balance.many, zero = balance.zero;
    var values = { star: star, many: many, zero: zero, n: many && r.groups[many].count };
    var h = '<section class="card text" id="guide-tekishoku"><h2>' + esc(copy.title) + '</h2>';
    h += '<p class="note">' + esc(markSeen(copy.intro)) + '</p>';
    h += '<p>' + esc(fillReading(copy.style[group], values)) + '</p>';
    h += '<p>' + esc(fillReading(copy.starLead, values) + copy.stars[star] +
      (many === group ? copy.emphasis : '')) + '</p>';
    if (copy.supplement[star]) h += '<p>' + esc(copy.supplement[star]) + '</p>';

    function paragraph(text) {
      var body = dedupSentences(text).join('');
      return body ? '<p>' + esc(body) + '</p>' : '';
    }
    if (many && many !== group) h += paragraph(fillReading(copy.manyLead, values) + copy.many[many]);
    if (zero) h += paragraph(fillReading(copy.zeroLead, values) + copy.zero[zero]);
    if (!many && !zero) h += paragraph(copy.even);
    h += '<h3>' + esc(copy.stepTitle) + '</h3><p>' + esc(copy.step[group]) + '</p>';
    h += paragraph(copy.closing);
    return h + '<!-- tekishoku-learning-slot: 今は空。学びの紹介を足すときはここだけ --></section>';
  }

  function dayStageBody(p, elements) {
    var features = T.nicchu[p.name];
    var romanceHeadings = ['好きになり方', '恋人といるときのあなた', '合う相手', '気をつけたいこととひと工夫'];
    var romance = T.dayRomance[p.name].map(function (paragraph, i) {
      return '<h5>' + romanceHeadings[i] + '</h5><p>' + esc(paragraph) + '</p>';
    }).join('');
    var stage = T.pillarStages[p.juniun];
    return '<h4>特徴</h4><p class="stage-signs">' + elements + esc(splitSentences(features).slice(0, 2).join('')) +
      '内側では、蔵干の' + pillarStarHtml(p.zokanStar) + 'が持ち味を支えます。</p>' +
      '<div class="stage-romance"><h4>恋愛</h4>' + romance + '</div>' +
      '<h4>十二運</h4><p class="stage-signs">' + tyCell(p.juniun) + 'は、' + esc(stage[0]) +
      'です。' + esc(stage[2]) + '</p>';
  }

  // 各時間帯の中央付近にある十二支の時刻を使う。
  var HOUR_BANDS = [
    { label: '朝', range: '5〜11時', hour: 8 },
    { label: '昼', range: '11〜15時', hour: 12 },
    { label: '夕方', range: '15〜19時', hour: 16 },
    { label: '夜', range: '19時〜翌5時', hour: 22 }
  ];
  function hourBandChoices(selected) {
    var labels = HOUR_BANDS.map(function (band) { return band.label; }).concat('分からない');
    return '<div class="hour-band-options">' + labels.map(function (label, index) {
      return '<button type="button" data-hour-band="' + index + '" aria-pressed="' +
        (selected === index) + '">' + esc(label) + '</button>';
    }).join('') + '</div><p class="note">' + esc(T.lifeStages.hourBandHint) + '</p>';
  }

  function pillarStageCard(r, key) {
    var stg = (T.lifeStages || {})[key] || {};
    var p = r.pillars[key];
    var h = '<article class="stage-card" id="stage-' + key + '">';
    h += '<h3>' + esc(stg.title || '') + '<span class="age">' + esc(stg.age || '') + '</span></h3>';
    if (!p) {
      var band = HOUR_BANDS[r.hourBand];
      if (!band) {
        var notice = r.hourBand === HOUR_BANDS.length ? T.lifeStages.hourBandUnknown : T.lifeStages.noHour;
        return h + '<p>' + esc(notice) + '</p>' + hourBandChoices(r.hourBand) + '</article>';
      }
      var values = { band: band.label, range: band.range, hourStar: r.approximateHour.stemStar };
      return h + '<p class="note">' + esc(fillReading(T.lifeStages.hourBandNote, values)) + '</p>' +
        '<p class="stage-signs">' + ty('時柱') + ' ' + kanshiYomi(r.approximateHour.name) + '</p>' +
        '<p>' + esc(fillReading(T.lifeStages.hourBandReading, values)) + '</p>' +
        hourBandChoices(r.hourBand) + '</article>';
    }
    var elements = kanshiYomi(p.name) + '（' + esc(p.stemElem + 'と' + p.branchElem) + '）。';
    var SEE = { year: ['若いころ', '年柱'], month: ['成年期', '月柱'], day: ['人生を通じて、あなた自身は', '日柱'], hour: ['晩年', '時柱'] }[key];
    if (SEE) h += '<p class="stage-signs">' + SEE[0] + (key === 'day' ? '' : 'は') + ty(SEE[1]) + 'に現れてきます。</p>';
    if (key === 'day') {
      h += dayStageBody(p, elements);
    } else {
      var traits = T.pillarTraits;
      var body = stg.body.replace('{stem}', traits.stem[p.stem]).replace('{branch}', traits.branch[p.branch]);
      h += '<h4>特徴</h4><p class="stage-signs">' + elements + esc(body);
      if (p.stemStar === p.zokanStar) {
        h += pillarStarHtml(p.stemStar) + 'の持ち味が、外にも内にも表れやすいでしょう。';
      } else {
        h += '表に出やすい' + pillarStarHtml(p.stemStar) + 'を、内側から' + pillarStarHtml(p.zokanStar) + 'が支えます。';
      }
      h += '</p><p class="stage-signs">十二運の' + tyCell(p.juniun) + 'は、' +
        esc(T.pillarStages[p.juniun][0]) + 'です。</p>';
    }
    // 月柱の行動文は格局の節に表示済み。
    if (key !== 'month') h += ikashiHtml(pillarAction(p, key));
    h += '</article>';
    return h;
  }

  function stagesHtml(r) {
    var L = T.lifeStages || {};
    var h = '<section class="card text" id="guide-stages"><h2>人生の時期</h2>';
    h += '<p class="note">' + esc(L.note || '') + '</p>';
    h += '<div class="stage-list">';
    h += pillarStageCard(r, 'day');
    h += pillarStageCard(r, 'year');
    h += pillarStageCard(r, 'month');
    h += pillarStageCard(r, 'hour');
    h += '</div></section>';
    return h;
  }

  var CALM_RELATIONS = { chuu: true, kei: true, gai: true, ha: true, tensen: true };
  function natalPairSource(r, item) {
    var columns = { 時: 'hour', 日: 'day', 月: 'month', 年: 'year' };
    var labels = parsePairLabels(item);
    return labels ? labels.map(function (label) {
      return label + '柱の' + r.pillars[columns[label]].branch;
    }).join('と') : item;
  }
  function chartWordsOf(r) {
    var words = new Map();
    function add(name, source) {
      if (!words.has(name)) words.set(name, []);
      words.get(name).push(source);
    }
    if (r.kubou) add('空亡', '命式のポイント（' + r.kubou + '）');
    var columns = { year: '年柱', month: '月柱', day: '日柱', hour: '時柱' };
    Object.keys(columns).forEach(function (c) {
      var p = r.pillars[c], label = columns[c];
      if (!p) return;
      if (['死', '墓', '絶', '病'].indexOf(p.juniun) >= 0) add(p.juniun, label + 'の十二運');
      [['天干通変星', p.stemStar], ['蔵干', p.zokanStar]].forEach(function (row) {
        if (['傷官', '敗財', '劫財', '偏官'].indexOf(row[1]) >= 0) add(row[1], label + 'の' + row[0]);
      });
      if (p.branch === r.youjin) add('羊刃', '命式のポイント（' + label + 'の' + p.branch + '）');
    });
    Object.keys(CALM_RELATIONS).forEach(function (key) {
      r.relations[key].forEach(function (item) { add(REL_NAMES[key], natalPairSource(r, item)); });
    });
    return words;
  }
  function calmByName(name) {
    var list = T.calmWords || [];
    for (var i = 0; i < list.length; i++) if (list[i].name === name) return list[i];
    return null;
  }
  function calmLabel(name) {
    return name === '偏官' ? '偏官（七殺）' : name;
  }
  function chipRowHtml(words) {
    var h = '<p class="chip-label">あなたの命式にある言葉</p><ul class="calm-words">';
    words.forEach(function (sources, name) {
      h += '<li><button type="button" class="calm-chip" data-calm="' + esc(name) + '">' +
        esc(calmLabel(name)) + '</button><span class="calm-sources">' + sources.map(function (source, i) {
          return '<span>' + esc(source) + (i < sources.length - 1 ? '、' : '') + '</span>';
        }).join('') + '</span></li>';
    });
    return h + '</ul><div class="calm-panel" hidden></div>';
  }
  function calmSectionHtml(r) {
    var h = '<section class="card" id="guide-calm">';
    h += '<h2>こわい言葉を言われたら</h2>';
    h += '<p class="note">命式に出てくる言葉には、段階や役割を表す名前があります。気になる言葉を押すと、やさしい意味を読めます。</p>';
    h += chipRowHtml(chartWordsOf(r));
    h += '<p class="note">ほかの言葉は<a href="#sec-calm">用語ずかんの「こわい言葉を言われたら」</a>から探せます。</p>';
    return h + '</section>';
  }
  function reassureHtml() {
    return '<p class="reassure">' + esc(T.reassure || '') + '</p>';
  }
  function openCalm(name, btn) {
    var c = calmByName(name);
    var section = btn.closest('#guide-calm');
    var panel = section && section.querySelector('.calm-panel');
    if (!panel) return;
    if (!c) { panel.hidden = true; return; }
    var href = '#' + (c.z || ('t-' + c.name));
    panel.hidden = false;
    panel.innerHTML = '<p><b>' + esc(calmLabel(c.name)) + '</b>　' + esc(c.blurb) + '</p><p>' + esc(c.why) + '</p><p class="note"><a href="' + href + '">用語ずかんで見る</a></p>';
  }

  function periodRelMap(r, label, star) {
    var empty = {};
    Object.keys(REL_NAMES).forEach(function (k) { empty[k] = []; });
    if (!star || star.idx == null) return empty;
    var all = S.relations(S.natalItems(r).concat([{ label: label, idx: star.idx }]));
    var natal = r.relations || {};
    var out = {};
    Object.keys(REL_NAMES).forEach(function (k) {
      out[k] = (all[k] || []).filter(function (x) { return !((natal[k] || []).indexOf(x) >= 0); });
    });
    return out;
  }
  function relElemOf(item) {
    var m = String(item).match(/→([木火土金水])/) || String(item).match(/（([木火土金水])局/);
    return m ? m[1] : '';
  }
  function timingCard(kind, elem, pillars, periodTitle, names, r, stemStar, periodKind) {
    // 組み合わせカード完成版（2026-12-01）：合の4種は完成版の見出し・本文・過ごし方で出す
    if (['kangou', 'shigou', 'hankai', 'sankyoku'].indexOf(kind) >= 0) {
      var period = names.short || periodTitle;
      var fulls = pillars.map(function (l) { return (COMBO_PILLAR[l] || {}).full || (l + '柱'); });
      var fields = pillars.map(function (l) { return (COMBO_PILLAR[l] || {}).field || ''; });
      var balanceText = periodBalanceText(r, stemStar);
      var elemGroup = Object.keys(r.groups).find(function (group) { return r.groups[group].elem === elem; });
      var starForce = elem + 'の気は、あなたにとって' + elemGroup + 'の星の力です。その星が強まる時期です。';
      var headF = elemGroup ? period + 'は、' + elem + 'の気が表す' + elemGroup + 'の星が強まる' : '';
      var bodyF = '', monthGuide = '';
      if (!elem || !KA_NATURE[elem]) {
        bodyF = periodTitle + 'が、' + (pillars.map(function (l) { return l + '柱'; }).join('・') || '命式') + 'と結びつき（' + REL_NAMES[kind] + '）、新しい流れが生まれやすい時期です。';
      } else if (kind === 'kangou' || kind === 'shigou') {
        var kanshiF = kind === 'kangou' ? names.pStem + '（' + yomiOf(names.pStem) + '）' : names.pBranch + '（' + yomiOf(names.pBranch) + '）';
        var bashoF = kind === 'kangou' ? '心の向きをあらわす天干' : '暮らしをあらわす地支';
        var arawareF = kind === 'kangou' ? '気持ちや考え方' : '住まいやお金、体調など、暮らしの具体的なところ';
        bodyF = period + 'めぐってくる' + kanshiF + 'が、' + fulls.join('・') + 'の' + bashoF + 'と' + REL_NAMES[kind] + 'します。' + starForce + 'その星の持ち味は、' + KA_NATURE[elem] + '。特に' + fields.join('・') + 'で、その力を使う場面が増えていきます。' + arawareF + 'に、うれしい変化を感じやすいでしょう。';
      } else if (kind === 'hankai') {
        var trioH = ((S.SANGOU || []).filter(function (row) { return row[3] === elem; })[0] || []).slice(0, 3);
        var presentH = String(names.gou || '').split('・');
        var ketsuH = trioH.filter(function (b) { return presentH.indexOf(b) < 0; })[0] || '';
        var ketsuHY = ketsuH ? ketsuH + '（' + yomiOf(ketsuH) + '）' : '';
        if ((periodKind === 'year' || periodKind === 'month') && BRANCH_MONTHS[ketsuH]) {
          monthGuide = '<p>' + esc(fillReading(T.milestones.halfMeetingMonth, {
            branch: ketsuH, month: BRANCH_MONTHS[ketsuH], field: fields.filter(Boolean).join('・')
          })) + '</p>';
        }
        bodyF = period + 'めぐってくる' + names.pBranch + '（' + yomiOf(names.pBranch) + '）が、' + (fulls[0] || '') + 'の暮らしをあらわす地支と半会し、' + elem + '局をつくる3つの十二支のうち2つがそろう時期です。' + starForce + '足りないもうひとつ（' + ketsuHY + '）を引き寄せようとする動きが起こるので、新しい出会いや誘いから、その星の持ち味である' + KYOKU_NATURE[elem] + 'が引き出されやすくなります。' + (fields[0] || '') + 'にかかわる誘いや相談が来たら、まずは話を聞いてみてください。';
      } else if (kind === 'sankyoku') {
        bodyF = period + 'めぐってくる' + names.pBranch + '（' + yomiOf(names.pBranch) + '）によって、' + fulls.join('と') + 'の暮らしをあらわす地支が、' + names.san + 'の三合局になり、' + elem + '局が完成する時期です。' + starForce + '結びつきとしてはいちばん強く、その星の持ち味である' + KYOKU_NATURE[elem] + 'が大きくまとまって表に出てきます。' + fields.join('と') + 'で、これまで積み重ねてきたことがひとつの形になりやすいでしょう。いちばん大事にしたいことをひとつ決めて、そこに力を集めてください。';
      }
      return '<article class="rel-card">' + (headF ? '<h5>' + esc(headF) + '</h5>' : '') +
        '<p>' + esc(bodyF + balanceText) + '</p>' +
        '<p class="ikashi"><b>過ごし方：</b><a href="#period-advice-' + periodKind + '">おすすめの過ごし方</a></p></article>' + monthGuide;
    }
    var elemNatures = {
      木: '木の気は、伸びる力・やさしさの気です。木が空に向かって枝を伸ばすように、この気がめぐる時期は、新しいことに向かって少しずつ育っていく力が働きます。関心の向くことがいくつも出てくるので、その中から育てたい一本を選んで根を張らせると、枝ぶりのよい木に育っていきます。',
      火: '火の気は、情熱・明るさの気です。火が灯りをともして周りを照らすように、この気がめぐる時期は、自分の関心や熱意が人に伝わり、場が明るく動き出す力が働きます。気持ちが先に勢いよく動くぶん、まわりのペースを聞きながら進めると、その熱が一緒に取り組む力に変わっていきます。',
      土: '土の気は、安定・めんどう見の気です。土が作物を支えて育てるように、この気がめぐる時期は、足もとを固めて、続けたいことを根づかせていく力が働きます。慣れたやり方という安定した土台があるので、そこに新しい取り組みを一つ足すと、土台ごと豊かに育っていきます。',
      金: '金の気は、決断力・けじめの気です。金属が不要な部分を削って形を整えるように、この気がめぐる時期は、必要なものを見きわめて、区切りをつけていく力が働きます。きっぱり決める力が高まるので、決めたあとに一息ついて気持ちをゆるめる時間も添えると、すっきりした気分で次へ進めます。',
      水: '水の気は、落ち着き・柔軟さ・知恵の気です。水が器に合わせて形を変えるように、この気がめぐる時期は、寄せては返す波のような状況の変化に合わせて考え方を変えていく力が働きます。じっくり考えを深められる時期なので、そこに外からの知恵を合わせると、視野が広がって、より良い選び方が見つかります。'
    };
    var elemActions = {
      木: '気になっていたことを一つ選び、入門の本を開いてみましょう。入り口がはっきりすると、伸ばしたい方向が見えてきて、無理のない一歩を続けやすくなります。',
      火: '一緒に取り組む人に、自分が面白いと思った点を一つ伝えてみてください。熱意が言葉になって届くと、相手も同じ景色を思い描きやすくなり、協力の輪が自然に広がっていきます。',
      土: '続けたい予定を一つ選び、曜日と時間を決めておきましょう。迷う場面が減って、その予定が暮らしのリズムに根づき、安心して積み重ねていけるようになります。',
      金: '抱えている用事を並べ、先に終えるものを一つ決めてみてください。優先順位がはっきりすると、気持ちの重さがほどけて、次に進む力がわいてきます。',
      水: '状況が変わったら、詳しい人に話を聞いて、次の手を考えてみましょう。外からの知恵が入ると、自分の考えだけでは見えなかった選び方が見えてきて、次の一手が決めやすくなります。'
    };
    var relActions = {
      kangou: 'それぞれの案から良いところを一つずつ選び、小さな試作品にしてみましょう。形にして見比べると、合わさったときの良さが分かり、無理のない形で進めやすくなります。二つが混ざって生まれた新しい波に、うまく乗っていけます。',
      shigou: '一緒に過ごす人と、次に会う日や時間を相談してみてください。先の約束があると、お互いの安心感が増して、ゆっくり関係を深めていきやすくなります。寄り添うおだやかな波に身をまかせるような過ごし方です。',
      hankai: '共通の関心がある人に、おすすめを一つ聞いてみましょう。同じ方向を向く人の経験にふれると、自分ひとりでは出会えなかった選択肢が増えて、動き出しやすくなります。同じ方向へ集まる波に、気持ちよく乗っていけます。',
      sankyoku: '一緒に進めたいことを一つ選び、それぞれの役割を話してみましょう。得意なことを持ち寄ると、力が重なって、ひとりでは難しいことも形にしやすくなります。大きくまとまった波に、みんなで一緒に乗っていけます。',
      chuu: '予定がぶつかったら、先に動かせる日時を一つずつ出してみてください。動かせる余地が見えると、変化を落ち着いて受けとめられて、新しい段取りに切りかえやすくなります。動き出した流れに乗って、前から試したかった段取りを取り入れる好機にもなります。',
      kei: '譲りにくいことがあれば、大切にしたい理由を一行書いてみましょう。自分の本音が言葉になると、どこまで譲れるかが見えてきて、気持ちの折り合いをつけやすくなります。自分の軸がはっきりするので、これからの選択に自信をもてるようになります。',
      gai: '話がかみ合わないと感じたら、相手の意図を一度聞き返してみてください。気持ちを確かめ合うと、小さなずれが早めにほぐれて、安心して話せる関係に近づきます。聞き返す習慣が身につくと、これからの会話もずっとなめらかになります。',
      ha: '続けづらくなった手順を一つ選び、次に試すやり方を考えてみましょう。やり方を見直すと、今の自分に合った形に組み替わり、また気楽に続けられるようになります。組み替わっていく波に合わせて、乗り方を変えていく感覚です。',
      tensen: '予定を変える前に、今週中にすませておきたい用事を一つ確認しましょう。足もとが整うと、変化の波が来ても慌てずにすみ、新しい流れへ落ち着いて踏み出せます。大きな流れだからこそ、その勢いに乗って遠くまで進めます。'
    };
    var bodyTemplates = {
      kangou: '{時期}の{期間の干}（{期間の干読み}）は、あなたの{柱}の{相手の干}（{相手の干読み}）と手をつなぎます（干合）。干合とは、相性のよい二つの天の気（十干）が結びつくことで、結びつくと二つが混ざり合い、{五行}の気が生まれます。{バランスの一言}{気の働き}',
      shigou: '{時期}の{期間の支}（{期間の支読み}）は、あなたの{柱}の{相手の支}（{相手の支読み}）と手をつなぎます（支合）。支合とは、相性のよい二つの地の気（十二支）が寄り添う組み合わせで、寄り添うと二つが混ざり合い、{五行}の気が生まれます。{バランスの一言}{気の働き}',
      hankai: '{時期}の{期間の支}（{期間の支読み}）は、あなたの{柱}の{相手の支}（{相手の支読み}）と気をそろえます（半会）。半会とは、三つそろうと一つの方向にまとまる十二支のうち、二つが先にそろった形です。{合の支}の二つがそろうと、{五行}の方向へ気が集まっていきます。{バランスの一言}{気の働き}',
      sankyoku: '{時期}の{期間の支}（{期間の支読み}）が、あなたの{柱}の{相手の支}（{相手の支読み}）とそろい、{三支}の三つの気が集まります（三合局）。三合局とは、同じ方向に向かう三つの十二支がそろって、一つにまとまる形です。三つの気が一つにまとまると、{五行}の気が大きくひとかたまりになってめぐります。{バランスの一言}{気の働き}',
      chuu: '{時期}の{期間の支}（{期間の支読み}）は、あなたの{柱}の{相手の支}（{相手の支読み}）と向かい合います（冲）。冲とは、正反対の位置にある二つの十二支が向かい合う形です。向かい合う二つの気は、おたがいを刺激し合うので、じっとしていたものが動き出し、新しい動きや変化が生まれる力になります。今の暮らしを見直して、新しい形を選ぶ絶好のきっかけとして、この動きを活かしてみましょう。',
      kei: '{時期}の{期間の支}（{期間の支読み}）は、あなたの{柱}の{相手の支}（{相手の支読み}）と「刑」（けい）という形になります。刑とは、十二支どうしの組み合わせの一つで、こだわりとこだわりが向かい合う形のことです。どちらも自分にとって大事なものなので、心の中で本当に大切にしたいことが浮かび上がってきます。それを見つめ直すと、自分の軸がはっきりして、これからの選び方に活かせます。',
      gai: '{時期}の{期間の支}（{期間の支読み}）は、あなたの{柱}の{相手の支}（{相手の支読み}）と「害」（がい）という形になります。害とは、十二支どうしの組み合わせの一つで、気持ちが少しずれて伝わりやすい形のことです。受けとり方の違いに気づきやすい時期なので、お互いの思いを確かめ合うと、これまでより深く理解し合うきっかけになります。',
      ha: '{時期}の{期間の支}（{期間の支読み}）は、あなたの{柱}の{相手の支}（{相手の支読み}）と「破」（は）という形になります。破とは、十二支どうしの組み合わせの一つで、今の形がいったんほどけて、新しい形に組み替わる形のことです。慣れたやり方を今の自分に合う形へ組み替えやすい時期で、次の形へ進む準備が整ってきたしるしです。思いきって新しいやり方を試してみましょう。',
      tensen: '{時期}の{期間の干支}は、あなたの{柱}の{相手の干支}と、天（干）でも地（支）でも向かい合います（天戦地冲）。天は十干、地は十二支のことで、天戦地冲とは、その両方が向かい合う形です。上も下も同時に動くので、大きな変化の流れがめぐる時期です。大きく動くぶん、暮らしや考え方を一度整え直して、新しい流れに乗り換える大きなきっかけとして活かせます。'
    };
    var balanceLines = {
      zero: '命式に無い{五行}の気が、巡ってくる時期です。これまで無かった分、あなたの中に新しい力をそっと足してくれます。',
      many: 'もともと命式に{五行}の気を多くもっているあなたに、その気がさらにめぐってきます。持ち前の力が勢いづくので、良い方向へ活かしていきましょう。',
      same: '{五行}の気は、あなた自身と同じ{自分の五行}の気です。自分の軸をしっかり支えてくれて、あなたらしさが一段と強まる時期になります。',
      feed: '{五行}の気は{自分の五行}の気を育てるので、{自分の五行}の気をもつあなた自身を養い、支えてくれます。心強い味方がそばに来てくれるような時期です。',
      born: '{五行}の気は、あなたの{自分の五行}の気から生まれる気です。あなたの力が外へ広がり、形になって届いていく方向に働きます。',
      angle: '{五行}の気は、{自分の五行}の気をもつあなたに、少し違う角度から働きかけてくれます。新しい視点やけじめをもたらして、自分の形を整えるきっかけになります。'
    };
    var balanceLine = '';
    if (elem && Object.prototype.hasOwnProperty.call(elemNatures, elem)) {
      var dayElem = S.STEM_ELEM[r.dayStem] || '';
      var balanceKey = balanceKeyFor(elem, dayElem, (r.gogyo && r.gogyo[elem]) || 0);
      balanceLine = (balanceLines[balanceKey] || '')
        .replace(/\{五行\}/g, elem)
        .replace(/\{自分の五行\}/g, dayElem);
    }
    var pillarLabels = pillars.map(function (label) { return label + '柱'; }).join('・');
    var values = {
      時期: names.short || periodTitle,
      期間の干: names.pStem,
      期間の干読み: yomiOf(names.pStem),
      相手の干: names.nStem,
      相手の干読み: yomiOf(names.nStem),
      期間の支: names.pBranch,
      期間の支読み: yomiOf(names.pBranch),
      相手の支: names.nBranch,
      相手の支読み: names.nBranch.split('・').map(yomiOf).join('・'),
      柱: pillarLabels || '命式',
      五行: elem,
      バランスの一言: balanceLine,
      気の働き: elemNatures[elem] || '',
      合の支: names.gou,
      三支: names.san,
      期間の干支: names.pKanshi,
      相手の干支: names.nKanshi
    };
    var body = (bodyTemplates[kind] || '{本文}').replace(/\{([^{}]+)\}/g, function (placeholder, key) {
      if (key === '五行' || key === '気の働き' || key === 'バランスの一言') return values[key];
      return values[key] || placeholder;
    });
    if (/[{}]|undefined/.test(body)) {
      var who = pillarLabels || 'あなた';
      var relName = REL_NAMES[kind];
      body = periodTitle + 'が、' + who + 'と結びつき（' + relName + '）、' +
        (elem ? elemPhrase(elem, true) + 'がめぐりやすい時期。' : '新しい流れが生まれやすい時期。');
    }
    var live = elem && elemActions[elem] ? elemActions[elem] : relActions[kind] || '';
    return '<article class="rel-card"><p>' + esc(body) + '</p>' +
      (live ? '<p class="ikashi"><b>過ごし方：</b>' + esc(live) + '</p>' : '') + '</article>';
  }
  function periodNotesHtml(r, label, star, period) {
    var h = '';
    if (star.stemStar === '偏官') {
      h += '<p class="note">' + esc(T.periodNotes.shichisatsu.replace('{時期}', period)) + '</p>';
    }
    if (periodRelMap(r, label, star).gai.length) {
      h += '<p class="note">' + esc(T.periodNotes.rokugai.replace('{時期}', period)) + '</p>';
    }
    return h;
  }

  function luckRelHtml(r, label, star, periodTitle, periodKind) {
    function buildNames(k, items, r, label, star, periodTitle) {
      var short = periodTitle.match(/^(今年|今月|この10年)/);
      var names = {
        short: short ? short[0] : periodTitle,
        pStem: '', nStem: '', pBranch: '', nBranch: '',
        pKanshi: '', nKanshi: '', gou: '', san: ''
      };
      var item = items[0] || '';
      var match;
      if (k === 'kangou') {
        match = item.match(/（(.)(.)→/);
        if (match) {
          names.nStem = match[1];
          names.pStem = match[2];
        }
      } else if (k === 'shigou' || k === 'chuu') {
        match = item.match(/（(.)(.)(?:→[木火土金水])?）/);
        if (match) {
          names.nBranch = match[1];
          names.pBranch = match[2];
        }
      } else if (k === 'kei' || k === 'gai' || k === 'ha') {
        var natal = item.match(/^(.)\(/);
        var period = item.match(/－(.)\(/);
        if (natal) names.nBranch = natal[1];
        if (period) names.pBranch = period[1];
      } else if (k === 'tensen') {
        match = item.match(/（(.+?)・(.+?)）/);
        if (match) {
          names.nKanshi = match[1];
          names.pKanshi = match[2];
        }
      } else if (k === 'hankai' || k === 'sankyoku') {
        var count = k === 'hankai' ? 2 : 3;
        var branches = item.split('（')[0].split('');
        if (branches.length === count) {
          names.pBranch = S.kanshi(star.idx)[1];
          var natalBranches = branches.slice();
          var periodIndex = natalBranches.indexOf(names.pBranch);
          if (periodIndex >= 0) {
            natalBranches.splice(periodIndex, 1);
            names.nBranch = natalBranches.join('・');
          }
          if (k === 'hankai') names.gou = branches.join('・');
          else names.san = branches.join('・');
        }
      }
      return names;
    }

    var rel = periodRelMap(r, label, star);
    var soft = ['kangou', 'shigou', 'hankai', 'sankyoku'];
    var h = '';
    var anySoft = soft.some(function (k) { return rel[k] && rel[k].length; });
    if (!anySoft) return '';
    h += '<h4>' + esc(periodTitle) + 'とあなた</h4>';
    soft.forEach(function (k) {
      var byElement = new Map();
      (rel[k] || []).forEach(function (item) {
        var elem = relElemOf(item);
        if (!byElement.has(elem)) byElement.set(elem, { pillars: [], items: [] });
        var group = byElement.get(elem);
        group.items.push(item);
        var labels = parsePairLabels(item) || [];
        labels.forEach(function (name) {
          if (name !== label && group.pillars.indexOf(name) < 0) group.pillars.push(name);
        });
      });
      byElement.forEach(function (group, elem) {
        var names = buildNames(k, group.items, r, label, star, periodTitle);
        var pillars = group.pillars;
        var branches = names.gou || names.san;
        if (!pillars.length && branches) {
          var matchingBranches = branches.split('・');
          pillars = S.natalItems(r).filter(function (item) {
            return matchingBranches.indexOf(S.kanshi(item.idx)[1]) >= 0;
          }).map(function (item) { return item.label; });
        }
        h += timingCard(k, elem, pillars, periodTitle, names, r, star.stemStar, periodKind);
      });
    });
    return h;
  }

  function chapterHead(n, title) {
    return '<p class="ch-label">' + n + '. ' + esc(title) + '</p>';
  }
  var BRANCH_MONTHS = { 子: 12, 丑: 1, 寅: 2, 卯: 3, 辰: 4, 巳: 5, 午: 6, 未: 7, 申: 8, 酉: 9, 戌: 10, 亥: 11 };
  function nextBranchYear(r, branch) {
    if (!r.current || !r.current.ryunen) return null;
    // 鑑定日の流年を基準に、今日の暦年より後の最初の年を求める。
    var firstYear = today.getFullYear() + 1;
    var firstBranch = S.kanshi(mod60app(r.current.ryunen.idx + firstYear - ryunenYear(r)))[1];
    var gap = S.BRANCHES.indexOf(branch) - S.BRANCHES.indexOf(firstBranch);
    return firstYear + (gap + 12) % 12;
  }
  function natalRelsHtml(r) {
    var h = '<section class="card" id="guide-rels"><h2>あなたの持ち味が重なるところ</h2><p>上の「人生の中心（月柱）」で見た月の柱と、日の柱を、今度は組み合わせて見ます。書かれていることを今の暮らしと照らし合わせ、しっくりくる部分だけを使ってください。</p>';
    var rel = r.relations || {}, n = 0;
    var titles = { kangou: '大切にしたい2つの思いが、手を結んでいる（干合）', shigou: '暮らしの土台どうしが、しっかり結びついている（支合）', hankai: 'あとひとつそろえば、大きな力にまとまる（半会）', sankyoku: '3つの柱の力が、ひとつにまとまる（三合局）', chuu: '正反対のふたつが、向かい合っている（冲）', kei: 'がんばりどころに、負担がたまりやすい（刑）', gai: '小さなずれが、積み重なりやすい（害）', ha: '決まりかけたことが、途中で形を変えやすい（破）', tensen: '心も暮らしも、大きく動きやすい（天戦地冲）' };
    var pillarOf = { '時': r.pillars.hour, '日': r.pillars.day, '月': r.pillars.month, '年': r.pillars.year };
    function hasStar(labs, star) {
      return labs.some(function (l) {
        var p = pillarOf[l];
        return !!p && (p.stemStar === star || p.zokanStar === star);
      });
    }
    function labsOf(x) {
      var labs = parsePairLabels(x);
      if (labs) return labs;
      // 半会・三合局は支だけの表記なので、支から命式の柱を引く
      var bs = String(x).split('（')[0].split('');
      var items = S.natalItems(r);
      return bs.map(function (b) {
        for (var i = 0; i < items.length; i++) if (S.kanshi(items[i].idx)[1] === b) return items[i].label;
        return '';
      }).filter(function (l) { return !!l; });
    }
    function comboText(k, x, labs) {
      var A = COMBO_PILLAR[labs[0]] || { full: (labs[0] || '') + '柱', field: '' };
      var B = COMBO_PILLAR[labs[1]] || { full: (labs[1] || '') + '柱', field: '' };
      var C = COMBO_PILLAR[labs[2]] || { full: (labs[2] || '') + '柱', field: '' };
      var elem = relElemOf(x);
      var extra = [];
      var nichigetsu = labs.indexOf('日') >= 0 && labs.indexOf('月') >= 0;
      var body = '';
      if (k === 'kangou') {
        body = 'あなたの命式では、心の向きをあらわす天干が、' + A.full + 'と' + B.full + 'で干合しています。本来なら反発し合うはずの2つが、引き合って結ばれている形です。' + A.field + 'に向ける思いと、' + B.field + 'に向ける思いが、心の深いところでつながっています。どちらか一方をあきらめるより、両方がかなう道を自然に探せるので、まわりからは「筋の通った人」と見られやすいでしょう。結ばれたことで' + elem + 'の気が生まれ、' + KA_NATURE[elem] + 'が、あなたの持ち味に加わります。';
        if (labs.indexOf('日') >= 0) extra.push('日柱は、あなた自身とパートナーをあらわす場所です。ここが干合で結ばれていると、気持ちの通い合うパートナーとのご縁に恵まれやすく、支え合える関係を築いていけるでしょう。');
      } else if (k === 'shigou') {
        body = 'あなたの命式では、住まいやお金、毎日の習慣など、暮らしをあらわす地支が、' + A.full + 'と' + B.full + 'で支合しています。' + A.field + 'と' + B.field + 'が、実際の暮らしの中で支え合いやすい形です。片方で得たお金や経験、人とのつながりが、気づくともう片方で役に立っている、という流れが起こりやすいでしょう。派手さはなくても長く続く、おだやかな結びつきです。結びついて生まれた' + elem + 'の気が、' + KA_NATURE[elem] + 'を、毎日の中にそっと添えてくれます。';
        if (nichigetsu) extra.push('日柱と月柱の地支が支合していると、パートナーとの仲はおだやかに保たれやすいでしょう。仕事と家庭の歩調がそろい、帰る場所があることが、外でがんばる力になります。');
      } else if (k === 'hankai') {
        var trio = ((S.SANGOU || []).filter(function (row) { return row[3] === elem; })[0] || []).slice(0, 3);
        var present = String(x).split('（')[0].split('');
        var ketsu = trio.filter(function (b) { return present.indexOf(b) < 0; })[0] || '';
        var ketsuY = ketsu ? ketsu + '（' + yomiOf(ketsu) + '）' : '';
        body = 'あなたの命式では、暮らしをあらわす地支が、' + A.full + 'と' + B.full + 'で半会しています。' + elem + '局をつくる3つの十二支のうち2つがそろい、足りないもうひとつ（' + ketsuY + '）を引き寄せようとしている形です。自分ひとりで完結させるより、まわりの人やめぐってくる時期から力を受け取ったときに、ぐっと伸びる人です。';
        if (BRANCH_MONTHS[ketsu]) {
          var year = nextBranchYear(r, ketsu);
          body += fillReading(year ? T.milestones.halfMeeting : T.milestones.halfMeetingMonth, {
            branch: ketsu,
            nature: KYOKU_NATURE[elem],
            year: year,
            month: BRANCH_MONTHS[ketsu],
            field: [A.field, B.field].filter(Boolean).join('・')
          });
        }
        if (nichigetsu) extra.push('日柱と月柱の地支が半会していると、パートナーと暮らしのペースや感覚がなじみやすい形です。家の中で、ひとりで落ち着ける場所を1か所決めておくと、安心して過ごしやすくなります。');
      } else if (k === 'sankyoku') {
        var trioS = ((S.SANGOU || []).filter(function (row) { return row[3] === elem; })[0] || []).slice(0, 3);
        body = 'あなたの命式では、暮らしをあらわす地支が' + A.full + '・' + B.full + '・' + C.full + 'でそろい、' + trioS.join('・') + 'の三合局（' + elem + '局）をつくっています。結びつく組み合わせの中でいちばん強い形で、3つの柱の力がひとつの方向に集まっています。' + KYOKU_NATURE[elem] + 'が、あなたのいちばんの持ち味として、人生のいろいろな場面でくり返し顔を出します。仕事でも家のことでも、気づくといつも同じような役割をまかされている、ということが多いかもしれません。迷ったときは、この持ち味を生かせるほうを選ぶと、力がまっすぐ通ります。';
      } else if (k === 'chuu') {
        body = 'あなたの命式では、暮らしをあらわす地支が、' + A.full + 'と' + B.full + 'で冲になっています。生まれた十二支が、ちょうど正反対の位置にある組み合わせです。' + A.field + 'に求めるものと、' + B.field + 'に求めるものが反対を向きやすく、人生の節目ごとに、どちらかを選ぶ場面が訪れやすいでしょう。そのぶん、あなたには、ひとつの場所にとどまらず、環境を変えて自分で道を切りひらく行動力があります。迷ったときは、どちらの願いも紙に書き出してから決めると、選んだあとに後悔しにくくなります。';
        if (nichigetsu) extra.push('日柱と月柱が冲になっていると、パートナーとの間で意見の違いが表に出やすくなります。仕事に打ちこみたい気持ちと、家庭や自分の時間を大切にしたい気持ちの間で、揺れることもあるでしょう。結婚や同居を考えるときは、ゆずれない暮らし方を先に言葉にしておくと、自分らしい選択がしやすくなります。');
        if (hasStar(labs, '傷官')) extra.push('傷官は、感性や表現力をあらわす星で、この組み合わせの影響を受けやすい星です。言いたいことがうまく伝わらない、言葉が強く出てしまうと感じる時期は、無理に押し通さず、文章や作品など形に残る方法で気持ちを出すと落ち着きます。');
        if (hasStar(labs, '正官')) extra.push('正官は、責任感や仕事での信用をあらわす星で、この組み合わせの影響を受けやすい星です。立場や役割が急に変わりそうなときは、ひとりで抱えこまず、早めに相談できる人をつくっておくと、落ち着いて次の役目に向かえます。');
      } else if (k === 'kei') {
        body = 'あなたの命式では、暮らしをあらわす地支が、' + A.full + 'と' + B.full + 'で刑になっています。気にかけておきたい組み合わせのひとつで、無理が重なったところに負担が出やすい形です。' + A.field + 'でも' + B.field + 'でも、「私がやらなきゃ」と抱えこみ、気づいたときには疲れがたまっている、ということが起こりやすいでしょう。同じところで何度かつまずくなら、それは力不足ではなく、やり方を見直す合図です。人に任せる、休む日を先に決めておくなど、自分なりのがんばり方の型を持っておけば、そのまじめさは、まわりから頼られる力として生きてきます。';
        if (hasStar(labs, '傷官')) extra.push('傷官は、感性や表現力をあらわす星で、刑の影響を受けやすい星です。こだわりが強くなって自分を追いつめそうなときは、完成度を少し下げてでも、いったん手を離すと感性が戻ってきます。');
        if (hasStar(labs, '正官')) extra.push('正官は、責任感や仕事での信用をあらわす星で、刑の影響を受けやすい星です。責任ある役目が重なったときこそ、引き受ける量を自分で決めておくと、信用を守りながら長く続けられます。');
      } else if (k === 'gai') {
        body = 'あなたの命式では、暮らしをあらわす地支が、' + A.full + 'と' + B.full + 'で害になっています。大きくぶつかる組み合わせではなく、少しずつ噛み合わなさが出やすい形です。' + A.field + 'でも' + B.field + 'でも、「伝えたつもり」「わかってもらえたはず」が、気づかないうちに少しずつずれていくことが起こりやすいでしょう。ひとつひとつは小さくても、放っておくともやもやが残るので、「気のせいかな」と思ったときこそ早めに確かめるのがコツです。細かな違和感に気づける感度の高さは、人や物事の小さな変化をいち早くとらえる、あなたならではの持ち味でもあります。';
        if (hasStar(labs, '正官')) extra.push('正官は、責任感や仕事での信用をあらわす星で、害の影響を受けやすい星です。仕事の頼まれごとは、内容と期限を一度言葉にして確かめておくと、信用がゆらぎません。');
      } else if (k === 'ha') {
        body = 'あなたの命式では、暮らしをあらわす地支が、' + A.full + 'と' + B.full + 'で破になっています。大きく動く組み合わせではありませんが、できあがりかけた形に、小さなひびが入りやすい形です。' + A.field + '、または' + B.field + 'にかかわる予定や約束が、順調に見えていても途中で変わることがあります。そんなときでも、あなたには、すぐに立て直しの案を出せる柔軟さがあります。予定を立てるときに「うまくいかなかったらこうする」をひとつ用意しておくと、変更をむしろ見直しのチャンスに変えられます。';
        if (hasStar(labs, '正官')) extra.push('正官は、責任感や仕事での信用をあらわす星で、破の影響を受けやすい星です。任された計画が途中で変わっても、変更をていねいに伝えなおすことで、かえって信頼が深まります。');
      } else if (k === 'tensen') {
        body = 'あなたの命式では、' + A.full + 'と' + B.full + 'が天戦地冲になっています。心の向きをあらわす天干どうしが反発し合い、暮らしをあらわす地支どうしも正反対の位置にある、動きがいちばん大きい組み合わせです。' + A.field + 'に向かう気持ちと、' + B.field + 'に向かう気持ちが、心の面でも暮らしの面でも反対方向に引っぱり合うので、決めきれずに迷う時期と、一気に環境が変わる時期が交互にやってきやすいでしょう。そのぶん、変化をくぐり抜けるたびに考えが深まり、同じように悩む人の気持ちがわかる、厚みのある人になっていきます。大きな決断は急がず、信頼できる人に話を聞いてもらってから選ぶと、変化を良い方向に使えます。';
        if (nichigetsu) extra.push('日柱と月柱が天戦地冲になっていると、パートナーとの考え方の違いが、気持ちの面にも暮らしの面にも出やすくなります。大事なことを決める前に、自分がゆずれないことと、ゆずってもいいことを分けておくと、納得のいく答えにたどり着けます。');
        if (hasStar(labs, '傷官')) extra.push('傷官は、感性や表現力をあらわす星で、この組み合わせの影響を受けやすい星です。気持ちが大きく揺れて言葉が強く出そうなときは、すぐに口にせず、日記や作品など形に残る方法で外に出すと、その感性がそのまま生きてきます。');
        if (hasStar(labs, '正官')) extra.push('正官は、責任感や仕事での信用をあらわす星で、この組み合わせの影響を受けやすい星です。立場や役割が大きく変わりそうなときは、これまでの仕事の実績や記録を整理しておくと、新しい場所でも信用を築き直しやすくなります。');
      }
      return { body: body, extra: extra };
    }
    Object.keys(REL_NAMES).forEach(function (k) {
      (rel[k] || []).forEach(function (x) {
        n++;
        var labs = labsOf(x);
        var t = comboText(k, x, labs);
        h += '<article class="rel-card"><h3>' + esc(titles[k]) + '</h3><p>' + esc(t.body) + '</p>';
        t.extra.forEach(function (e) { h += '<p>' + esc(e) + '</p>'; });
        h += '<details class="more inner"><summary>対応する言葉と組み合わせを読む</summary><p>' + esc(x) + '</p><p>' + ty(REL_NAMES[k], REL_NAMES[k]) + 'を用語ずかんで読む</p></details></article>';
      });
    });
    if (!n) h += '<p>あなたの命式には、柱どうしの目立った組み合わせはありません。それぞれの柱が、ほかに引っぱられずに、そのままの持ち味で働く形です。足りないものがあるという意味ではありません。上で見たひとつひとつの持ち味から、使いやすいものを選んで生かしてください。</p>';
    return h + '</section>';
  }

  function starCombosHtml(r) {
    var year = r.pillars.year.stemStar;
    var month = r.pillars.month.stemStar;
    var stars = [year, month];
    if (r.pillars.hour) stars.push(r.pillars.hour.stemStar);
    var counts = {};
    stars.forEach(function (star) {
      if (star === '敗財') star = '劫財';
      counts[star] = (counts[star] || 0) + 1;
    });
    var officers = (counts['偏官'] || 0) + (counts['正官'] || 0);
    var hasWealth = counts['偏財'] || counts['正財'];
    var hasShokan = counts['傷官'];
    var hasShokushin = counts['食神'];
    var hasKariShokan = (hasShokushin || 0) + (hasShokan || 0) >= 2;
    var hasToushoku = hasShokushin && counts['偏印'];
    var points = natalGogyoPoints(r);
    var hasKaShokan = hasKariShokan && points[r.groups['食傷'].elem] >= 4;
    var hasToushokuKaijo = hasToushoku && (hasWealth || points[r.groups['財星'].elem] >= 3);
    var matches = {
      hikenikki: year === '比肩' && month === '比肩',
      goutatsu: counts['劫財'] && hasShokushin,
      'kansatsu-konzatsu': (counts['比肩'] || counts['劫財']) && officers,
      karishokan: hasKariShokan && !hasKaShokan,
      kashokan: hasKaShokan,
      'shokan-seizai': hasShokan && hasWealth,
      toushoku: hasToushoku && !hasToushokuKaijo,
      'toushoku-kaijo': hasToushokuKaijo,
      'inju-shokan': hasShokan && (counts['印綬'] || counts['偏印']),
      kansatsu: officers >= 2
    };
    var combos = T.starCombos;
    var items = combos.items.filter(function (item) { return matches[item.id]; });
    if (!items.length) return '';

    var h = '<section class="card text"><h2>星の組み合わせ</h2><p class="note">' + esc(combos.intro) + '</p>';
    items.forEach(function (item) {
      h += '<h3>' + ty(item.name) + '（' + esc(item.yomi) + '）</h3>';
      h += '<p class="note">' + esc(item.form).replace(/\n/g, '<br>') + '</p>';
      item.reading.forEach(function (p) { h += '<p>' + esc(p) + '</p>'; });
      h += '<h4>活かし方</h4>';
      item.ikashi.forEach(function (p) { h += '<p>' + esc(p) + '</p>'; });
    });
    return h + '</section>';
  }

  function cycleGuideHtml(groups) {
    var order = Object.keys(groups);
    var guide = 'いちばん上のバッジが日干の五行で、比劫に当たります。相生の流れは ' +
      order.concat(order[0]).join(' → ') + ' とめぐります。レーダーの広がりと下のバーが、それぞれの五行の量を表します。';
    var cycle = '比劫の自分を貫く力やこだわりが、食傷の思いや才能を表現する力につながります。' +
      '表現は財星のお金のやりくりや人とのつながりに広がり、官星の責任・役割・ルールにつながります。' +
      '役割から得た気づきを印星で学びとして受け取り、考えたことをまた自分の軸に戻します。';
    return '<p class="note">' + esc(T.labelIndividualGogyoGroups(groups, guide)) + '</p>' +
      '<p>' + esc(T.labelIndividualGogyoGroups(groups, cycle)) + '</p>';
  }

  function gogyoAdjustmentHtml(groups, levels) {
    var starsByGroup = {
      '比劫': ['比肩', '劫財'],
      '食傷': ['食神', '傷官'],
      '財星': ['偏財', '正財'],
      '官星': ['偏官', '正官'],
      '印星': ['偏印', '印綬']
    };
    var items = Object.keys(levels).map(function (group) {
      var level = levels[group];
      return {
        stars: starsByGroup[group],
        title: gogyoGroupLabel(groups, group) + 'の力を' + (level === 'support' ? '補う' : '整える'),
        advice: T.individualGogyoAdvice(groups, group, level)
      };
    });
    var body = items.map(function (item) {
      var figures = item.stars.map(function (star) { return illustImg(star); }).join('');
      return '<div><div class="gogyo-adjustment-stars">' + figures + '</div>' +
        '<p><strong>' + esc(item.title) + '</strong><br>' + esc(item.advice) + '</p></div>';
    }).join('') || '<p>' + esc(T.individualGogyoGuide.natalBalanced) + '</p>';
    return '<div id="individual-gogyo-adjustment"><h3>五行の整え方</h3>' + body + '</div>';
  }

  function currentGogyoHtml(r) {
    var points = currentGogyoPoints(r, natalGogyoPoints(r));
    var maxPoints = Math.max.apply(null, Object.values(points));
    var strong = '', zero = '';
    var items = Object.keys(r.groups).map(function (group) {
      var score = points[r.groups[group].elem];
      if (score === maxPoints && score >= 3) {
        strong += dedupParas(T.labelIndividualGogyoGroups(r.groups, T.currentGogyoMeaning.strong[group]));
      }
      if (score === 0) {
        zero += dedupParas(T.labelIndividualGogyoGroups(r.groups, T.currentGogyoMeaning.zero[group]));
      }
      return gogyoGroupLabel(r.groups, group) + '：' + gogyoCountPhrase(score);
    });
    return '<div class="unki-block" id="current-gogyo-points"><h3>' + esc(T.individualGogyoGuide.currentTitle) + '</h3><p>' +
      esc(items.join('、')) + '</p>' + strong + zero + '</div>';
  }

  var GOGYO_RADAR_LAYERS = [
    { label: '命式の干支', fill: '#e9d9fa', stroke: '#b39acd' },
    { label: '命式の合', fill: '#bea0df', stroke: '#8967a7' },
    { label: '大運・流年', fill: '#f9c3dd', stroke: '#c985aa' },
    { label: '時期の合', fill: '#df83b0', stroke: '#a85a87' }
  ];
  function gogyoRadarRows(r) {
    var natalDetails = {}, periodDetails = {}, periodPoints = {};
    Object.keys(r.gogyo).forEach(function (elem) {
      natalDetails[elem] = {};
      periodDetails[elem] = {};
      periodPoints[elem] = 0;
    });
    var natal = natalGogyoPoints(r, natalDetails);
    var current = currentGogyoPoints(r, natal, periodDetails, periodPoints);
    return ['比劫', '食傷', '財星', '官星', '印星'].map(function (group) {
      var elem = r.groups[group].elem;
      return {
        group: group, elem: elem, total: current[elem], natal: natal[elem],
        layers: [r.gogyo[elem], natal[elem] - r.gogyo[elem], periodPoints[elem], current[elem] - natal[elem] - periodPoints[elem]],
        details: [natalDetails[elem], periodDetails[elem]]
      };
    });
  }

  function gogyoRadarChart(rows, max, sid) {
    var markerGenerating = sid + '-radar-generating';
    var markerOvercoming = sid + '-radar-overcoming';
    var natalStroke = '#523469';
    function point(index, ratio) {
      var angle = index * 2 * Math.PI / rows.length;
      return (180 + 104 * ratio * Math.sin(angle)).toFixed(2) + ',' +
        (304 - 104 * ratio * Math.cos(angle)).toFixed(2);
    }
    function marker(id, color) {
      return '<marker id="' + id + '" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto" markerUnits="userSpaceOnUse">' +
        '<path d="M2 1 5 3.5 2 6" fill="none" stroke="' + color + '" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/></marker>';
    }
    var s = '<svg class="gogyo" viewBox="16 108 328 418" role="img" aria-label="五行のバランスのレーダーチャート">' +
      '<defs>' + marker(markerGenerating, '#edccda') + marker(markerOvercoming, '#d7c2e8') + '</defs>' +
      '<rect x="16.5" y="108.5" width="327" height="417" rx="16" fill="#fff" stroke="#eee3f2"/>' +
      '<g font-size="13" font-weight="500" fill="#645373">';
    GOGYO_RADAR_LAYERS.forEach(function (layer, i) {
      var x = i % 2 ? 184 : 40;
      var y = i < 2 ? 123 : 143;
      s += '<rect x="' + x + '" y="' + y + '" width="16" height="10" rx="2" fill="' + layer.fill + '"/>' +
        '<text x="' + (x + 22) + '" y="' + (y + 9) + '">' + layer.label + '</text>';
    });
    s += '</g><g fill="#645373" font-size="12">' +
      '<path d="M40 169H56" stroke="' + natalStroke + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<text x="62" y="173">濃い紫の線＝生まれ持ちの合計</text></g>' +
      '<g fill="#645373" font-size="10.6">' +
      '<path d="M27 189H39H43" stroke="#f3dbe6" stroke-width="0.8" marker-mid="url(#' + markerGenerating + ')"/>' +
      '<text x="47" y="193">外周の矢印＝相生（生む向き）</text>' +
      '<path d="M196 189H206H210" stroke="#c5afd5" stroke-width="0.8" marker-mid="url(#' + markerOvercoming + ')"/>' +
      '<text x="214" y="193">星の線＝相剋（剋す向き）</text></g>' +
      '<g transform="translate(0 62)"><g fill="none" stroke="#e7ddec" stroke-linejoin="round">';
    rows.forEach(function (row, i) { s += '<path d="M180,304 L' + point(i, 1) + '"/>'; });
    for (var ring = 1; ring <= 5; ring++) {
      s += '<polygon points="' + rows.map(function (row, i) { return point(i, ring / 5); }).join(' ') + '"/>';
    }
    s += '</g><g fill="none" stroke="#f3dbe6" stroke-width="0.8" stroke-linecap="round" marker-mid="url(#' + markerGenerating + ')">' +
      '<path d="M193.42 202.33 261.67 251.92 272.55 259.82"/>' +
      '<path d="M280.84 285.34 254.77 365.58 250.61 378.37"/>' +
      '<path d="M228.90 394.14 144.54 394.14 131.10 394.14"/>' +
      '<path d="M109.39 378.37 83.32 298.13 79.16 285.34"/>' +
      '<path d="M87.45 259.82 155.70 210.24 166.58 202.33"/></g>';
    function layerPoints(index) {
      return rows.map(function (row, i) {
        var sum = row.layers.slice(0, index + 1).reduce(function (total, score) { return total + score; }, 0);
        return point(i, sum / max);
      }).join(' ');
    }
    for (var i = GOGYO_RADAR_LAYERS.length - 1; i >= 0; i--) {
      var layer = GOGYO_RADAR_LAYERS[i];
      s += '<polygon points="' + layerPoints(i) + '" fill="' + layer.fill + '" stroke="' + layer.stroke + '" stroke-width="1.1" stroke-linejoin="round"/>';
    }
    s += '<polygon points="' + layerPoints(1) + '" fill="none" stroke="' + natalStroke + '" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<g fill="none" stroke="#c5afd5" stroke-width="0.8" marker-mid="url(#' + markerOvercoming + ')">' +
      '<path d="M180 205 229.46 357.24 238.19 384.1"/>' +
      '<path d="M238.19 384.1 108.67 290 85.81 273.4"/>' +
      '<path d="M85.81 273.4 245.93 273.4 274.19 273.4"/>' +
      '<path d="M274.19 273.4 144.67 367.5 121.81 384.1"/>' +
      '<path d="M121.81 384.1 171.27 231.87 180 205"/></g>' +
      '<g fill="#4a3b47" text-anchor="middle">';
    var elemLabels = [[180, 157], [314, 276], [241.13, 428], [118.87, 428], [46, 276]];
    rows.forEach(function (row, i) {
      var badge = i === 0 ? '180,187' : point(i, 1);
      s += '<g transform="translate(' + badge + ')"><circle r="23" fill="' + GCOL[row.elem] + '"/>' +
        '<text y="5" font-size="15" font-weight="700">' + row.group + '</text></g>' +
        '<text x="' + elemLabels[i][0] + '" y="' + elemLabels[i][1] + '" font-size="13" font-weight="500">' + row.elem + '</text>';
    });
    return s + '</g></g></svg>';
  }

  function gogyoRadarBar(row, max) {
    var status = row.total >= 3 ? ['整えどき', '#d97b8f'] :
      row.total >= 2 ? ['ちょうどいい', '#6fa287'] :
      row.total > 0 ? ['もう少し足したい', '#7d9fc4'] : ['補いどき', '#5b84b8'];
    var summary = [];
    var bar = row.layers.map(function (score, i) {
      if (!score) return '';
      var layer = GOGYO_RADAR_LAYERS[i];
      summary.push(layer.label + ' ' + score + '点');
      return '<span style="width:' + (100 * score / max) + '%;background:' + layer.fill + '"></span>';
    }).join('');
    if (row.natal > 0 && row.natal < row.total) {
      bar += '<span class="gogyo-radar-divider" style="left:' + (100 * row.natal / max) + '%"></span>';
    }
    var details = row.details.map(function (counts) {
      return ['kangou', 'shigou', 'hankai', 'sankyoku'].filter(function (kind) {
        return counts[kind];
      }).map(function (kind) {
        return REL_NAMES[kind] + counts[kind] + '組 ' + (counts[kind] * 1.5) + '点';
      }).join('／');
    });
    if (details[0] && details[1]) details = ['命式の合 ' + details[0], '時期の合 ' + details[1]];
    var detail = details.filter(Boolean).join('／');
    return '<div class="gogyo-radar-row"><div class="gogyo-radar-barline">' +
      '<strong>' + row.group + ' <small>' + row.elem + '</small></strong>' +
      '<div class="gogyo-radar-track" aria-hidden="true">' + bar + '</div>' +
      '<div class="gogyo-radar-status"><strong>' + row.total + '点</strong><br><span style="color:' + status[1] + '">' + status[0] + '</span></div></div>' +
      (summary.length ? '<p>' + summary.join('／') + '</p>' : '') +
      (detail ? '<p class="gogyo-radar-detail">（' + detail + '）</p>' : '') + '</div>';
  }

  function gogyoRadarHtml(r, sid) {
    var rows = gogyoRadarRows(r);
    var max = Math.max(10, Math.max.apply(null, rows.map(function (row) { return row.total; })));
    var ticks = '';
    for (var i = 0; i <= 5; i++) {
      ticks += '<span style="left:' + (i * 20) + '%">' + (max * i / 5) + '</span>';
    }
    return '<div class="gogyo-radar">' + gogyoRadarChart(rows, max, sid) +
      '<div class="gogyo-radar-breakdown"><h3>点数の内訳</h3>' +
      '<div class="gogyo-radar-barline" aria-hidden="true"><div class="gogyo-radar-scale">' + ticks + '</div></div>' +
      rows.map(function (row) { return gogyoRadarBar(row, max); }).join('') + '</div></div>';
  }

  function gogyoSectionHtml(r, sid) {
    sid = sid || 'g1';
    var h = '<section class="card text" id="guide-gogyo"><h2>' + ty('五行') + 'のバランス' + qTip('gogyo', '五行') + qTip('marks', '図の見方') + qTip('anata', 'あなた') + '</h2>';
    h += '<p class="lead">組み合わせも含めて見ると、あなたの五行はこんなバランスです。</p>';
    h += gogyoRadarHtml(r, sid);
    h += '<div id="individual-cycle"><h3>あなたの相生の循環</h3>';
    h += cycleGuideHtml(r.groups);
    h += '</div>';
    var points = natalGogyoPoints(r);
    var levels = individualGogyoLevels(r, points);
    h += '<p class="note">五行のバランスは、命式の天干と地支を1つ1点、合う組を1組1.5点として数えます。大運と流年も1点ずつ加え、合う組はすべて数えます。合は2つの柱が結びついて生まれる働きなので、1つの星より強く見ています。図の4つの層と、下のバーは、この数え方の内訳です。</p>';
    h += '<p class="note">見えていない星の補い方は、ひとつではありません。その星を持つ人と付き合うことも、その一つで、いちばん簡単な補い方です。</p>';
    h += '<p class="note">多すぎる星を整えるときも同じです。その星を抑える星を持つ人と付き合うと、偏りがやわらぎやすくなります。</p>';
    h += gogyoAdjustmentHtml(r.groups, levels);
    var bal = gogyoBalanceItems(r, points, levels);
    h+='<details class="more inner"><summary>もっと読む</summary>';
    h+=bal.map(function(a){return '<h4>'+illustImg(a.elem, 'gogyo-illust')+tyWrap(a.title)+'</h4>'+dedupParas(a.text);}).join('');
    h+='<p class="note">図の内側の2層（命式の干支・命式の合）は、生まれ持った五行の数です。濃い紫の線は、その合計の輪郭です。</p></details>';
    h+='<h3>今の流れ</h3><p>図の外側のピンクの層は、この10年（大運）と今年（流年）、その時期の合が加わって増えた分です。生まれ持った数が増減したわけではなく、いまの時期に力を出しやすい五行が見えているだけです。下の「大運・今年・今月」で、いま試したいことを一つ選んでみましょう。</p></section>';
    return h;
  }


  function isiOSLike() {
    var ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function setSaveStatus(msg) {
    var el = $('saveChartStatus');
    if (el) el.textContent = msg || '';
  }
  function saveBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    if (isiOSLike()) {
      try { window.open(url, '_blank'); } catch (e1) {}
      setSaveStatus('保存を開始しました。iPhone/iPadでは、開いたページから共有→「ファイルに保存」が使えます。');
    } else {
      setSaveStatus('保存を開始しました。保存先をご確認ください。');
    }
    setTimeout(function () {
      URL.revokeObjectURL(url);
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 20000);
  }
  function captureElement(el, opt) {
    if (typeof html2canvas !== 'function') return Promise.reject(new Error('画像ライブラリを読み込めませんでした'));
    var options = Object.assign({
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
      imageTimeout: 0,
      ignoreElements: function (node) {
        if (!node || !node.classList) return false;
        if (node.classList.contains('actions')) return true;
        if (node.id === 'saveChartStatus') return true;
        if (node.classList.contains('qpop') || node.id === 'qpop' || node.id === 'tour') return true;
        return false;
      }
    }, opt || {});
    if (options.onclone) {
      options.onclone = options.onclone.bind(null, options);
    }
    return html2canvas(el, options);
  }
  function canvasToPngBlob(canvas) {
    return new Promise(function (resolve, reject) {
      if (canvas.toBlob) {
        canvas.toBlob(function (b) { b ? resolve(b) : reject(new Error('画像を作れませんでした')); }, 'image/png');
      } else {
        try {
          var data = canvas.toDataURL('image/png');
          var bin = atob(data.split(',')[1]);
          var arr = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          resolve(new Blob([arr], { type: 'image/png' }));
        } catch (e) { reject(e); }
      }
    });
  }
  function saveChartImage() {
    var el = $('meishiki-capture') || document.querySelector('#guide-meishiki table.meishiki');
    if (!el) { setSaveStatus('命式の表が見つかりません。先に鑑定してください。'); return; }
    setSaveStatus('画像を準備しています…');
    captureElement(el, { backgroundColor: '#ffffff' }).then(function (canvas) {
      return canvasToPngBlob(canvas).then(function (blob) { saveBlob(blob, '四柱推命_命式.png'); });
    }).catch(function (err) { setSaveStatus('画像の保存に失敗しました: ' + (err && err.message ? err.message : err)); });
  }
  function pdfBreaks(root, pageHeight) {
    var origin = root.getBoundingClientRect().top;
    var breaks = [];
    // カードの境目で改ページし、収まらないカードは中の段落や小見出しの境目で分ける。
    function collect(parent) {
      var blocks = Array.from(parent.children).filter(function (child) {
        return child.getBoundingClientRect().height > 0;
      });
      blocks.forEach(function (child, i) {
        var rect = child.getBoundingClientRect();
        var previous = blocks[i - 1];
        if (previous && !previous.matches('h2,h3,h4,.ch-label,summary')) {
          var bottom = previous.getBoundingClientRect().bottom;
          if (bottom <= rect.top) breaks.push((bottom + rect.top) / 2 - origin);
        }
        if (child.classList.contains('chapter') || rect.height > pageHeight) collect(child);
      });
    }
    collect(root);
    return breaks.sort(function (a, b) { return a - b; });
  }
  function saveChartPdf() {
    var el = $('out');
    if (!el || !el.querySelector('table.meishiki')) { setSaveStatus('鑑定結果がまだありません。先に鑑定してください。'); return; }
    var JsPDF = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
    if (typeof html2canvas !== 'function' || !JsPDF) { setSaveStatus('PDFライブラリを読み込めませんでした'); return; }
    setSaveStatus('PDFを準備しています…');
    var width = 820, scale = 2, maxWindowHeight = 2400;
    Promise.resolve().then(function () {
      var pdf = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
      var margin = 10;
      var usableW = pdf.internal.pageSize.getWidth() - margin * 2;
      var usableH = pdf.internal.pageSize.getHeight() - margin * 2;
      var pageCanvasH = Math.floor(width * scale * usableH / usableW);
      var sourceSvg = el.querySelector('svg.gogyo');
      var art = sourceSvg && sourceSvg.cloneNode(true);
      var breaks, totalHeight;
      var windowStart = 0, windowEnd = 0, nextBreak = 0;
      var slice = document.createElement('canvas');
      slice.width = width * scale;

      function chooseWindowEnd() {
        var limit = Math.min(windowStart + maxWindowHeight * scale, totalHeight);
        if (limit === totalHeight) return limit;
        var end = windowStart;
        for (var i = nextBreak; i < breaks.length && breaks[i] <= limit; i++) {
          if (breaks[i] > windowStart) end = breaks[i];
        }
        return end > windowStart ? end : limit;
      }

      function prepareClone(options, doc, root) {
        root.style.width = width + 'px';
        root.style.display = 'flow-root';
        root.querySelectorAll('button,.guide-hl').forEach(function (node) {
          if (node.matches('button')) node.remove();
          else node.classList.remove('guide-hl');
        });
        root.querySelectorAll('details:not([open]) > :not(summary)').forEach(function (node) {
          node.remove();
        });
        var svg = root.querySelector('svg.gogyo');
        if (svg && art) {
          // SVG に画面上の位置や寸法がインライン化される前の図を使う。
          art.setAttribute('width', '360');
          art.setAttribute('height', '350');
          art.setAttribute('font-family', doc.defaultView.getComputedStyle(svg).fontFamily);
          var img = doc.createElement('img');
          img.width = 360;
          img.height = 350;
          img.alt = svg.getAttribute('aria-label');
          img.style.cssText = 'display:block;margin:0 auto';
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(art));
          svg.replaceWith(img);
        }
        if (!breaks) {
          breaks = pdfBreaks(root, pageCanvasH / scale).map(function (y) { return Math.round(y * scale); });
          totalHeight = Math.ceil(root.getBoundingClientRect().height) * scale;
        }
        // html2canvas は onclone の後で撮影範囲を読み取る。
        windowEnd = chooseWindowEnd();
        options.height = (windowEnd - windowStart) / scale;
      }

      function captureWindow() {
        return captureElement(el, {
          backgroundColor: '#fff7fa',
          width: width,
          height: maxWindowHeight,
          y: windowStart / scale,
          windowWidth: width + 36,
          scale: scale,
          onclone: prepareClone
        }).then(function (canvas) {
          var y = 0;
          try {
            while (y < canvas.height) {
              var end = y;
              var limit = y + pageCanvasH;
              while (nextBreak < breaks.length && breaks[nextBreak] - windowStart <= Math.min(limit, canvas.height)) {
                end = Math.max(end, breaks[nextBreak++] - windowStart);
              }
              if (canvas.height <= limit) end = canvas.height;
              if (end <= y) throw new Error('この表示をページに収められませんでした。「印刷する」から保存してください。');
              slice.height = end - y;
              slice.getContext('2d').drawImage(canvas, 0, y, canvas.width, slice.height, 0, 0, slice.width, slice.height);
              if (windowStart || y) pdf.addPage();
              pdf.addImage(slice.toDataURL('image/jpeg', 0.92), 'JPEG', margin, margin, usableW, slice.height * usableW / slice.width);
              y = end;
            }
          } finally {
            canvas.width = canvas.height = 0;
            slice.height = 0;
          }
          windowStart = windowEnd;
          if (windowStart < totalHeight) return captureWindow();
          saveBlob(pdf.output('blob'), '四柱推命_鑑定結果.pdf');
        });
      }

      return captureWindow();
    }).catch(function (err) { setSaveStatus('PDFの保存に失敗しました: ' + (err && err.message ? err.message : err)); });
  }
  function printChart() { window.print(); }
  function render(r) {
    var h = '';
    var nayinText = T.nayin[r.nayinDay];
    var nayinId = 'guide-nayin';
    lastK = r;
    resetSeenSentences();
    resetSeenIkashi();
    h += '<div class="chapter" id="ch-intro">';
    h += reassureHtml();
    h += todayShortCard(r);
    h += summaryHtml(r);
    if (hasSetsuiriTimeNote(r.input)) h += setsuiriTimeNoteHtml('setsuiri-time-note');
    h += '</div>';

    h += '<div class="chapter" id="ch1">' + chapterHead('1', '基本の命式と、あなたのなりたち');
    h += '<section class="card" id="guide-meishiki"><h2>' + ty('命式') + qTip('meishiki', '命式') + '</h2>';
    h += '<div id="meishiki-capture" class="meishiki-capture">';
    h += '<p class="note lead-mei">これがあなたの命式です。保存しておくと、いつでも見返せます。</p>';
    h += meishikiTable(r, nayinText ? '#' + nayinId : '');
    h += '</div>';
    h += '<div class="actions"><button type="button" id="saveChartImage">命式を画像で保存</button><button type="button" id="saveChartPdf">鑑定結果をPDFで保存</button><button type="button" id="printChart">印刷する</button></div><p id="saveChartStatus" role="status"></p>';
    h += '<p class="note">' + (nayinText ? '日柱の納音をタップすると、「あなたの納音」に移動します。ほかの用語は、漢字をタップすると用語ずかんで説明を見られます。' : '漢字をタップすると、用語ずかんでやさしい説明を見られます。') + '「死」「絶」「墓」や「傷官」などは、段階や役割の名前で、人生の出来事を決める言葉ではありません。</p>';
    h += '</section>';

    h += '<section class="card text featured" id="guide-honmei"><h2>' + ty('本命') + 'の鑑定</h2>';
    h += '<h3>あなたの本質（' + ty('日干') + '：' + kanYomi(r.dayStem) + '＝' + esc(T.nikkan[r.dayStem].img) + '）</h3>';
    h += illustImg(r.dayStem);
    h += '<p class="note">いつの時期も変わらない、あなたの芯がここにあります。</p>';
    h += nikkanHtml(T.nikkan[r.dayStem]);
    var balance = groupBalance(r);
    h += '<p>' + esc(markSeen(personalEssence(r, balance))) + '</p>';
    if (nayinText) {
      h += '<h3 id="' + nayinId + '">あなたの納音</h3>';
      h += '<p class="note">' + esc(T.nayinIntro) + '</p>';
      h += '<h4>' + esc(r.nayinDay) + '（' + esc(T.nayinYomi[r.nayinDay]) + '）</h4>';
      h += '<p>' + esc(nayinText) + '</p>';
    }
    h += '</section>';

    h += monthCoreHtml(r);
    h += tekishokuHtml(r, balance);
    h += stagesHtml(r);
    h += calmSectionHtml(r);
    h += '</div>';

    h += '<div class="chapter" id="ch2">' + chapterHead('2', 'あなたの中の組み合わせ');
    h += natalRelsHtml(r);
    h += starCombosHtml(r);
    h += gogyoSectionHtml(r, 'g1');
    h += '</div>';

    if (r.daiunInfo || r.current) {
      h += '<div class="chapter" id="ch3">' + chapterHead('3', 'この10年・今年・今月');
      h += '<section class="card text">';
      if (r.daiunInfo) {
        var list = daiunTo100(r);
        var cur = r.current;
        h += '<div class="unki-table"><h3>' + ty('大運') + 'のながれ（およそ100歳まで）</h3>';
        if (r.daiunInfo.replaced) h += '<p class="note">節入りまでの日数から求めた値が範囲外のため、10年運としています。</p>';
        h += '<p class="note">数え歳は、生まれたときを1歳と数える、占いでよく使う年齢です。大運の区切りは人によって6〜10年ほど。色のついた行が、いまの大運です。</p>';
        var rows = list.map(function (d) {
          return { label: d.from + '〜' + d.to + '歳', star: d, current: cur && cur.daiun && cur.daiun.from === d.from };
        });
        h += periodTable('年齢<br>（数え）', rows, r) + '</div>';
      }
      if (r.current) {
        var c = r.current;
        h += ryunenTable(r);
        var lines = [['大運', c.daiun], ['今年（流年）', c.ryunen], ['今月', c.ryugetsu], ['今日', c.ryujitsu]];
        h += '<div class="unki-table"><h3>いまの運の一覧</h3><div class="stars-wrap"><table class="stars"><tr><th></th><th>' + ty('干支') + '</th><th>' + ty('通変星') + '</th><th>' + ty('十二運') + '</th><th>' + ty('地支') + '<br>' + ty('通変星') + '</th></tr>';
        lines.forEach(function (l) { if (l[1]) h += '<tr><th>' + tyWrap(l[0]) + '</th><td>' + kanshiYomi(l[1].name) + '</td><td>' + tyCell(l[1].stemStar) + '</td><td>' + tyCell(l[1].juniun) + '</td><td>' + tyCell(l[1].branchStar) + '</td></tr>'; });
        h += '</table></div></div>';
      }
      h += '</section>';
      if (r.current) {
        h += '<section class="card text" id="guide-unki"><h2>' + ty('大運') + qTip('daiun', '大運') + '・今年・今月</h2>';
        h += currentGogyoHtml(r);
        var reading = { groups: {}, lowActions: {}, care: new Set() };
        if (c.daiun) {
          h += '<div class="unki-block"><h3>' + unkiHeading('daiun', c.daiun, r) + qTip('daiun', '大運') + '</h3><p class="note">' + (c.daiun.from ? '数え' + c.daiun.from + '〜' + c.daiun.to + '歳' : '') + (c.daiun.name ? '・' + kanshiYomi(c.daiun.name) : '') + (c.daiun.stemStar ? '・' + tyCell(c.daiun.stemStar) : '') + '</p>' + periodDetailBody(r, c.daiun, 'daiun', reading);
          h += periodNotesHtml(r, '大運', c.daiun, 'この10年');
          h += luckRelHtml(r, '大運', c.daiun, 'この10年（大運' + (c.daiun.name ? ' ' + c.daiun.name : '') + '）', 'daiun');
          var nextAge = c.daiun.to + 1;
          var next = daiunTo100(r, nextAge, nextAge)[0];
          if (next) {
            h += '<p>' + esc(fillReading(T.milestones.nextDaiun, {
              year: ryunenYear(r) + next.from - c.age, nextStem: next.stemStar
            })) + '</p>';
          }
          h += '</div>';
        }
        if (c.ryunen) {
          h += '<div class="unki-block"><h3>' + unkiHeading('year', c.ryunen, r) + qTip('ryunen', '流年') + '</h3>' + periodDetailBody(r, c.ryunen, 'year', reading);
          h += periodNotesHtml(r, '流年', c.ryunen, '今年');
          h += luckRelHtml(r, '流年', c.ryunen, '今年（' + ryunenYear(r) + (c.ryunen.name ? ' ' + c.ryunen.name : '') + '）', 'year');
          h += '</div>';
        }
        if (c.ryugetsu) {
          h += '<div class="unki-block"><h3>' + unkiHeading('month', c.ryugetsu, r) + qTip('ryugetsu', '月運') + '</h3>' + periodDetailBody(r, c.ryugetsu, 'month', reading);
          h += periodNotesHtml(r, '流月', c.ryugetsu, '今月');
          h += luckRelHtml(r, '流月', c.ryugetsu, '今月', 'month');
          h += '</div>';
        }
        if (c.ryujitsu) {
          h += '<div class="unki-block" id="today-detail"><h3>' + unkiHeading('day', c.ryujitsu, r) + '</h3>' +
            periodDetailBody(r, c.ryujitsu, 'day', reading) + '</div>';
        }
        h += '</section>';
        h += fortuneHtml(r);
      }
      h += '</div>';
    }

    h += '<section class="card"><p class="note">四柱推命は、昔から使われてきた統計学の一種で、人生の天気予報のようなものです。雨が降ったら、傘をさす。晴れた日は、外で活動する。天気予報と同じように、外れることもあるでしょう。ただ、上手に生活に取り入れると、毎日を少し過ごしやすくするヒントになります。ぜひ活用してみてください。</p></section>';
    h += '<details class="more" id="guide-detail"><summary>命式のポイントを見る</summary>';
    h += '<section class="card" id="guide-points"><h2>' + ty('命式') + 'のポイント</h2>' + pointsKv(r) + '</section>';
    h += '</details>';

    $('out').innerHTML = h;
    var pin = $('out').querySelector('.fortune-pin');
    if (pin) {
      var timeline = pin.closest('svg'), scroll = timeline.parentElement;
      scroll.scrollLeft = pin.cx.baseVal.value * timeline.clientWidth / timeline.viewBox.baseVal.width - scroll.clientWidth / 2;
    }
    if ($('saveChartImage')) $('saveChartImage').onclick = function () { saveChartImage(); };
    if ($('saveChartPdf')) $('saveChartPdf').onclick = function () { saveChartPdf(); };
    if ($('printChart')) $('printChart').onclick = function () { printChart(); };
    if (guideOn) updateTour();
  }

  function gogyoCompare(a, b, na, nb) {
    var max = Math.max.apply(null, GEL.map(function (e) { return Math.max(a[e], b[e]); }));
    function bar(n) {
      return '<span class="cmp-value"><span class="cmp-track" aria-hidden="true"><span class="b" style="width:' +
        (n / max * 100) + '%"></span></span><span>' + n + '</span></span>';
    }
    var h = '<div class="cmp"><div class="row cmp-head"><span></span><b>' + esc(na) + '</b><b>' + esc(nb) + '</b></div>';
    GEL.forEach(function (e) {
      h += '<div class="row"><b>' + e + '</b>' + bar(a[e]) + bar(b[e]) + '</div>';
    });
    return h + '</div>';
  }

  function compatRelDetails(item, nameA, nameB) {
    // compat の固定ラベルを読んでから氏名を入れる。
    var pair = item.match(/^Aの([時日月年])・Bの([時日月年])（(.+)）$/);
    if (!pair) {
      var branches = item.match(/^(.+)\(Aの([時日月年])\)－(.+)\(Bの([時日月年])\)$/);
      if (!branches) return item.replace(/（(.+)）$/, '・$1');
      pair = [item, branches[2], branches[4], branches[1] + branches[3]];
    }
    var detail = pair[3].replace(/→([木火土金水])$/, '・$1の合');
    return detail + '、' + nameA + 'の' + pair[1] + '柱と' + nameB + 'の' + pair[2] + '柱';
  }

  function compatRelsHtml(rel, nameA, nameB) {
    var html = '', links = [];
    Object.keys(REL_NAMES).forEach(function (key) {
      var matches = rel[key];
      if (!matches.length) return;
      var kind = REL_NAMES[key];
      var details = matches.map(function (item) { return compatRelDetails(item, nameA, nameB); });
      var intro = nameA + 'と' + nameB + 'の間には、' + kind + '（' + details.join('／') + '）があります。';
      var elems = S.ELEMS.filter(function (elem) {
        return matches.some(function (item) { return item.includes('→' + elem + '）') || item.includes('（' + elem + '局'); });
      });
      html += '<article class="rel-card"><p><strong>' + esc(intro) + '</strong></p><p>' + esc(T.gouAdvice[key]) + '</p>';
      elems.forEach(function (elem) { html += '<p>' + esc(T.gouElem[elem]) + '</p>'; });
      html += '</article>';
      links.push('<a href="#t-' + encodeURIComponent(kind) + '">' + esc(kind) + '</a>');
    });
    if (!html) {
      return '<p>' + esc(nameA + 'と' + nameB + 'の柱どうしには、ここで見る特別な組み合わせは見られませんでした。おふたりの心地よいペースは、日々のやりとりの中で見つけていけます。') + '</p>';
    }
    return html + '<p class="note">用語ずかんで読む　' + links.join('・') + '</p>';
  }

  function elementRelation(a, b) {
    if (a === b) return { kind: '比和', direction: '同じ五行', fromA: true };
    var grows = isShengAdj(a, b);
    var fromA = grows ? SHENG_NEXT[a] === b : KE_PAIRS.some(function (pair) {
      return pair[0] === a && pair[1] === b;
    });
    return {
      kind: grows ? '相生' : '相剋',
      direction: (fromA ? a : b) + (grows ? '生' : '剋') + (fromA ? b : a),
      fromA: fromA
    };
  }

  function strongElementPairs(a, b) {
    function entries(person) {
      return Object.keys(person.chart.groups).map(function (group) {
        var entry = person.chart.groups[group];
        return { person: person, group: group, elem: entry.elem, count: entry.count };
      }).filter(function (entry) { return entry.count >= 2; });
    }
    var pairs = [], right = entries(b);
    entries(a).forEach(function (x) {
      right.forEach(function (y) {
        var rel = elementRelation(x.elem, y.elem);
        pairs.push({
          kind: rel.kind,
          label: rel.kind + '（' + rel.direction + '）',
          from: rel.fromA ? x : y,
          to: rel.fromA ? y : x,
          weight: x.count + y.count
        });
      });
    });
    return pairs.sort(function (x, y) { return y.weight - x.weight; });
  }

  function renderCompat(rA, rB, nameA, nameB, relation) {
    nameA = nameA || 'あなた'; nameB = nameB || 'お相手';
    resetSeenSentences();
    resetSeenIkashi();
    lastA = { rA: rA, rB: rB, na: nameA, nb: nameB, relation: relation };
    var c = S.compat(rA, rB, 'A', 'B');
    var dr = c.dayRel;
    var dayDirection = elementRelation(dr.elemA, dr.elemB).direction;
    var dayDetail = dayDirection + (dr.kind === '比和' ? '' : '・' + dr.dir);
    var imgA = T.nikkan[rA.dayStem] ? T.nikkan[rA.dayStem].img : rA.dayStem;
    var imgB = T.nikkan[rB.dayStem] ? T.nikkan[rB.dayStem].img : rB.dayStem;
    var a = { chart: rA, name: nameA, stars: T.starsByGroup(rA, S) };
    var b = { chart: rB, name: nameB, stars: T.starsByGroup(rB, S) };
    var reading = T.compatReading(c, a, b, relation, S);
    var joins = ['kangou', 'shigou', 'hankai', 'sankyoku'].filter(function (key) { return c.between[key].length; });
    var tensions = ['chuu', 'kei', 'gai'].filter(function (key) { return c.between[key] && c.between[key].length; });
    var tensionNames = tensions.map(function (key) { return REL_NAMES[key]; }).join('・');
    var oneLine;
    if (joins.length) {
      oneLine = 'おふたりの命式には、' + joins.map(function (key) { return REL_NAMES[key]; }).join('・') + 'が見られます。力を合わせるときに、自然とつながりやすい組み合わせです。';
      if (tensions.length) {
        oneLine += '一方で、' + tensionNames + 'も見られます。刺激や考え方の違いが、お互いの新しい気づきになることもあります。';
      }
    } else if (tensions.length) {
      oneLine = '目立つ合は少なめで、' + tensionNames + 'が見られます。違いがあるからこそ刺激し合える組み合わせで、個性を保ったまま、ちょうどよい距離で歩ける関係と見ることもできます。';
    } else {
      oneLine = '目立つ合は少なめです。個性を保ったまま、ちょうどよい距離で歩ける組み合わせと見ることもできます。';
    }
    // 見出しを含む要約全体で調整し、強みの場面は必ず残す。
    function compatSummaryHtml(scenes) {
      var h = '';
      h += '<section class="card summary" id="guide-a-sum"><h2>ふたりの相性</h2><div class="sum-lines">';
      h += '<div class="sum-item"><span class="lbl">' + ty('日干') + 'の関係</span><p>' + esc(nameA) + 'は' + kanYomi(rA.dayStem) + '（' + esc(imgA) + '）、' + esc(nameB) + 'は' + kanYomi(rB.dayStem) + '（' + esc(imgB) + '）。' + tyCell(dr.kind) + '（' + esc(dayDetail) + '）です。</p></div>';
      h += '<div class="sum-item"><span class="lbl">おたがいの星</span><p>' + esc(reading.stars + scenes.stars) + '</p></div>';
      h += '<div class="sum-item"><span class="lbl">五行の特徴</span><p>' + esc(nameA) + 'は' + esc(gogyoSummaryLine(rA, true)) + '　' + esc(nameB) + 'は' + esc(gogyoSummaryLine(rB, true)) + '</p></div>';
      h += '<div class="sum-item"><span class="lbl">ふたりの強み</span><p>' + esc(reading.strength) + '</p></div>';
      h += '<div class="sum-item"><span class="lbl">違いの活かし方</span><p>' + esc(reading.difference + scenes.difference) + '</p></div>';
      h += '<div class="sum-item"><span class="lbl">関係別の見どころ</span><p>' + esc(reading.focus + scenes.focus) + '</p></div>';
      h += '<div class="sum-item"><span class="lbl">ひとこと</span><p>' + esc(oneLine + reading.core) + '</p></div>';
      h += '</div></section>';
      return h;
    }
    var scenes = Object.assign({}, reading.scenes);
    var h = compatSummaryHtml(scenes);
    ['focus', 'difference', 'stars'].some(function (key) {
      var text = h.replace(/<[^>]*>/g, '').replace(/&(amp|lt|gt|quot);/g, ' ');
      if (Array.from(text).length <= 850) return true;
      if (scenes[key]) {
        scenes[key] = '';
        h = compatSummaryHtml(scenes);
      }
      return false;
    });

    var setsuiriNames = [];
    if (hasSetsuiriTimeNote(rA.input)) setsuiriNames.push(nameA === 'あなた' ? nameA : 'あなた（' + nameA + '）');
    if (hasSetsuiriTimeNote(rB.input)) setsuiriNames.push(nameB === 'お相手' ? nameB : 'お相手（' + nameB + '）');
    if (setsuiriNames.length) h += setsuiriTimeNoteHtml('setsuiri-time-note-aisho', setsuiriNames.join('・'));

    h += '<div class="two" id="guide-a-mei">';
    h += '<p class="note lead-mei" style="flex-basis:100%">これがおふたりの命式です。保存しておくと、いつでも見返せます。</p>';
    h += '<section class="card"><h2>' + esc(nameA) + 'の' + ty('命式') + qTip('meishiki', '命式') + '</h2>' + meishikiTable(rA) +
      '<p class="note">漢字をタップすると、用語ずかんでやさしい説明を見られます。</p></section>';
    h += '<section class="card"><h2>' + esc(nameB) + 'の' + ty('命式') + '</h2>' + meishikiTable(rB) +
      '<p class="note">漢字をタップすると、用語ずかんでやさしい説明を見られます。</p></section>';
    h += '</div>';

    h += '<section class="card" id="guide-a-gogyo"><h2>' + ty('五行') + 'のバランス比較' + qTip('gogyo', '五行') + qTip('marks', '図の見方') + '</h2>';
    h += '<div class="gogyo-comparison"><div class="two text">' +
      '<div><h3>' + esc(nameA) + '</h3>' + gogyoRadarHtml(rA, 'ga') + '</div>' +
      '<div><h3>' + esc(nameB) + '</h3>' + gogyoRadarHtml(rB, 'gb') + '</div></div>';
    h += gogyoCompare(c.gogyoA, c.gogyoB, nameA, nameB) + '</div>';
    h += '<div id="aisho-cycle-reading"><h3>ふたりで回す相生の循環</h3>';
    var pairs = strongElementPairs(a, b);
    var cycle = T.compatCycleReading(a, b, pairs.find(function (pair) { return pair.kind === '相生'; }), relation);
    h += '<div class="gogyo-reading" id="aisho-cycle-summary"><p>' + esc(cycle.summary) + '</p></div>';
    cycle.rows.forEach(function (reading) {
      h += '<p><strong>' + esc(reading.group) + '</strong><br><span class="note">' + esc(reading.counts) + '</span><br>' + esc(reading.detail) + '</p>';
    });
    var opposing = pairs.filter(function (pair) { return pair.kind === '相剋'; });
    var tension = opposing.find(function (pair) { return pair.to.count >= 3; }) || opposing[0];
    if (tension) h += '<h4>お互いを高めるひと工夫</h4><p id="aisho-star-reading">' + esc(T.starCompatReading(tension)) + '</p>';
    h += '</div>' + cycleGuideHtml(rA.groups);
    h += '<div id="aisho-element-reading"><h3>五行ごとの内訳</h3>';
    T.gogyoCompatReading(rA, rB, nameA, nameB, S.ELEMS).forEach(function (reading) {
      h += '<p><strong>' + esc(reading.elem) + '</strong>　' + esc(reading.counts);
      if (reading.detail) h += '<br>' + esc(reading.detail);
      h += '</p>';
    });
    h += '</div>';
    h += '</section>';

    h += '<section class="card text" id="guide-a-read"><h2>相性の鑑定' + qTip('aisho', '相性') + '</h2>';
    reading.sections.forEach(function (section) {
      h += '<h4>' + esc(section.title) + '</h4>';
      section.paragraphs.forEach(function (p) { h += '<p>' + esc(p) + '</p>'; });
    });
    h += '</section>';

    h += '<section class="card" id="guide-a-day"><h2>' + ty('日干') + 'の関係' + qTip('dayrel', '日干の関係') + qTip('hiwa', '比和') + ' ' + ty('比和') + qTip('shosei', '相生') + ' ' + ty('相生') + qTip('shokoku', '相剋') + ' ' + ty('相剋') + '</h2>';
    h += '<p>' + esc(nameA) + '：' + esc(rA.dayStem) + '（' + esc(imgA) + '・' + esc(dr.elemA) + '）　／　' +
      esc(nameB) + '：' + esc(rB.dayStem) + '（' + esc(imgB) + '・' + esc(dr.elemB) + '）</p>';
    h += '<p><b>' + tyCell(dr.kind) + '</b>（' + esc(dayDetail) + '）' + (dr.kangou ? '　' + ty('日干') + 'の' + ty('干合') + '（' + kanshiYomi(rA.dayStem + rB.dayStem) + '→' + esc(dr.kangou) + '）' : '') +
      (c.dayShigou ? '　日支の' + ty('支合') + '→' + esc(c.dayShigou) : '') +
      (c.dayChuu ? '　日支の' + ty('冲') + '（' + esc(c.dayChuu) + '）' : '') + '</p></section>';

    h += '<section class="card" id="guide-a-rels"><h2>ふたりの結びつき</h2>';
    h += '<p>合（ごう）と冲（ちゅう）は、ふたりの命式をかけ合わせたときに出てくる、気と気の結びつきです。合は手をつなぐ関係で、自然と歩調が合い、力を合わせやすいところ。冲は向かい合う関係で、刺激し合い、お互いを動かすきっかけになるところです。</p>';
    h += compatRelsHtml(c.between, nameA, nameB);
    h += '</section>';

    h += '<details class="more" id="guide-a-detail"><summary>命式のポイントを見る</summary>';
    h += '<div class="two" id="guide-a-points">';
    h += '<section class="card"><h2>' + esc(nameA) + 'の' + ty('命式') + 'のポイント</h2>' + pointsKv(rA) + '</section>';
    h += '<section class="card"><h2>' + esc(nameB) + 'の' + ty('命式') + 'のポイント</h2>' + pointsKv(rB) + '</section>';
    h += '</div></details>';

    $('outA').innerHTML = h;
    if (guideOn) updateTour();
  }

  // 適職診断の専用ページでは、通常鑑定の初期化や入力の保存を行わない。
  var jobForm = document.querySelector('#tekishoku-form');
  if (jobForm) {
    var jobResult = $('job-result');
    function clearJobResult() {
      jobResult.hidden = true;
      $('out').innerHTML = '';
      $('err').textContent = '';
    }
    jobForm.addEventListener('input', clearJobResult);
    jobForm.addEventListener('submit', function (event) {
      event.preventDefault();
      clearJobResult();
      try {
        var result = S.compute(readInput(''));
        resetSeenSentences();
        $('out').innerHTML = tekishokuHtml(result, groupBalance(result));
        jobResult.hidden = false;
        jobResult.focus();
        jobResult.scrollIntoView({ block: 'start' });
      } catch (err) {
        $('err').textContent = err.message;
      }
    });
    return;
  }

  var initialKanteiHtml = $('empty-kantei').outerHTML;
  var initialAishoHtml = $('empty-aisho').outerHTML;
  function emptyKanteiHtml() {
    return initialKanteiHtml;
  }
  function showInputError(isAisho, message) {
    if (isAisho) {
      lastA = null;
      $('outA').innerHTML = initialAishoHtml;
    } else {
      lastK = null;
      $('out').innerHTML = emptyKanteiHtml();
    }
    $(isAisho ? 'errA' : 'err').textContent = message;
    closeTip();
    if (guideOn) updateTour();
  }
  var TIME_HINT = '生まれた時間がわかれば入れてください。わからないときは「時間がわからない」を選んでください。';
  function missingTime(prefix, who) {
    var timeId = prefix ? prefix + 'Time' : 'time';
    var notimeId = prefix ? prefix + 'Notime' : 'notime';
    if ($(notimeId) && !$(notimeId).checked && $(timeId) && !$(timeId).value) {
      return (who ? who + 'の' : '') + TIME_HINT;
    }
    return '';
  }
  function saveLastInput(input) {
    try {
      var unknown = input.hour == null || input.hour === '';
      localStorage.setItem('shichu_last_input', JSON.stringify({
        y: input.y, m: input.m, d: input.d,
        hour: unknown ? null : input.hour,
        minute: unknown ? null : input.minute,
        gender: input.gender
      }));
    } catch (err) {}
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function restoreLastInput() {
    var raw = null;
    try { raw = localStorage.getItem('shichu_last_input'); } catch (err) {}
    if (!raw) return;
    var v = null;
    try { v = JSON.parse(raw); } catch (err) {}
    if (!v || !v.y || !v.m || !v.d) return;
    $('birth').value = v.y + '-' + pad2(v.m) + '-' + pad2(v.d);
    if (v.hour == null) {
      $('notime').checked = true; $('time').disabled = true; $('time').value = '';
    } else {
      $('notime').checked = false; $('time').disabled = false;
      $('time').value = pad2(v.hour) + ':' + pad2(v.minute || 0);
    }
    if (v.gender === '男' || v.gender === '女') $('gender').value = v.gender;
    if ($('savedNote')) $('savedNote').hidden = false;
  }
  function forgetSavedInput() {
    try { localStorage.removeItem('shichu_last_input'); } catch (err) {}
    $('birth').value = ''; $('time').value = '';
    $('notime').checked = false; $('time').disabled = false;
    if ($('savedNote')) $('savedNote').hidden = true;
  }
  function initFamilyRegistry() {
    var key = 'shichu_family_v1';
    var form = $('familyForm'), picker = $('familyPicker'), list = $('familyList');
    var status = $('familyStatus');
    function readPeople() {
      var raw = localStorage.getItem(key);
      var people = raw === null ? [] : JSON.parse(raw);
      if (!Array.isArray(people) || !people.every(function (p) {
        return p && typeof p.name === 'string' && p.name.trim() && p.name.length <= 20 &&
          typeof p.birth === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.birth) &&
          ymd(p.birth).y >= 1901 && p.birth <= todayStr &&
          typeof p.time === 'string' && /^(?:([01]\d|2[0-3]):[0-5]\d)?$/.test(p.time) &&
          (p.gender === '女' || p.gender === '男');
      })) throw Error();
      return people;
    }
    function update(change) {
      try {
        var people = readPeople();
        if (change) {
          change(people);
          if (people.length) localStorage.setItem(key, JSON.stringify(people));
          else localStorage.removeItem(key);
        }
        status.textContent = '';
        draw(people);
        return true;
      } catch (err) {
        status.textContent = '登録情報を読み書きできませんでした。ブラウザの保存設定や空き容量をご確認ください。';
        return false;
      }
    }
    function draw(people) {
      list.replaceChildren();
      picker.replaceChildren(new Option('登録した家族・友達から選ぶ', ''));
      picker.hidden = !people.length;
      people.forEach(function (person, i) {
        var row = document.createElement('li');
        var open = document.createElement('button'), remove = document.createElement('button');
        open.type = remove.type = 'button';
        open.textContent = person.name;
        var info = document.createElement('small');
        info.textContent = fmtD(ymd(person.birth)) + '　鑑定を見る ›';
        open.appendChild(info);
        open.onclick = function () { run(null, person); };
        remove.textContent = '削除';
        remove.setAttribute('aria-label', person.name + 'の登録を削除');
        remove.onclick = function () {
          if (!window.confirm(person.name + 'の登録を削除しますか？')) return;
          update(function (current) {
            // 別のタブで一覧が変わったときに、別人を消さない。
            if (JSON.stringify(current[i]) === JSON.stringify(person)) current.splice(i, 1);
          });
        };
        row.append(open, remove);
        list.appendChild(row);
        picker.add(new Option(person.name + '（' + person.birth + '）', String(i)));
      });
      picker.onchange = function () {
        var person = people[this.value];
        if (!person) return;
        $('bName').value = person.name;
        $('bBirth').value = person.birth;
        $('bTime').value = person.time;
        $('bNotime').checked = $('bTime').disabled = !person.time;
        $('bGender').value = person.gender;
        this.value = '';
      };
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var name = $('familyName').value.trim();
      if (!name) { status.textContent = '名前を入力してください。'; return; }
      var b;
      try { b = ymd($('familyBirth').value); }
      catch (err) { status.textContent = err.message; return; }
      var birth = b.y + '-' + pad2(b.m) + '-' + pad2(b.d);
      if (b.y < 1901 || birth > todayStr) {
        status.textContent = '生年月日は1901年から今日までの日付で入力してください。';
        return;
      }
      if (update(function (people) {
        people.push({ name: name, birth: birth, time: $('familyTime').value, gender: $('familyGender').value });
      })) {
        form.reset();
        $('familyEditor').open = false;
        status.textContent = '登録しました。名前をタップすると鑑定が開きます。';
      }
    });
    window.addEventListener('storage', function (event) {
      if (event.key === key || event.key === null) update();
    });
    update();
  }
  if (document.querySelector('#familyRegistry')) initFamilyRegistry();

  function run(e, person) {
    if (e) e.preventDefault();
    var msg = !person && missingTime('', '');
    if (msg) { showInputError(false, msg); return; }
    $('err').textContent = '';
    try {
      var input = readInput('', person);
      var result = S.compute(input);
      result.displayName = person ? person.name : $('birthName').value.trim();
      if (!person) {
        saveLastInput(input);
        if ($('savedNote')) $('savedNote').hidden = false;
      }
      render(result);
      // フォームからの鑑定だけを数え、撮影用の自動実行や再描画は除く。
      if (e && typeof gtag === 'function') {
        gtag('event', 'kantei_submit');
        if ($('out').querySelector('#today-card')) gtag('event', 'today_card_view');
      }
      if ($('out')) try { $('out').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) {}
    } catch (err) { showInputError(false, 'エラー: ' + err.message); }
  }
  function runAisho(e) {
    if (e) e.preventDefault();
    var msg = missingTime('a', 'あなた') || missingTime('b', 'お相手');
    if (msg) { showInputError(true, msg); return; }
    $('errA').textContent = '';
    try {
      var rA = S.compute(readInput('a')), rB = S.compute(readInput('b'));
      var na = ($('aName').value || '').trim() || 'あなた';
      var nb = ($('bName').value || '').trim() || 'お相手';
      renderCompat(rA, rB, na, nb, $('aRelation').value);
      if (e && typeof gtag === 'function') gtag('event', 'aisho_submit');
      if ($('outA')) try { $('outA').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) {}
    } catch (err) { showInputError(true, 'エラー: ' + err.message); }
  }

  function showTab(name) {
    var k = name === 'aisho';
    $('tab-kantei').classList.toggle('on', !k);
    $('tab-aisho').classList.toggle('on', k);
    $('panel-kantei').classList.toggle('on', !k);
    $('panel-aisho').classList.toggle('on', k);
    if ($('lead')) $('lead').textContent = k ? 'ふたりの生年月日を入れて、関係の活かし方を見てみましょう' : '生年月日を入れて、自分らしさと今の過ごし方を考えてみましょう';
  }
  function afterTab() { closeTip(); tourStep = 0; tourDismissed = false; if (guideOn) updateTour(); }
  var _showTab = showTab;
  showTab = function (name) { _showTab(name); afterTab(); };
  $('tab-kantei').addEventListener('click', function () { showTab('kantei'); });
  $('tab-aisho').addEventListener('click', function () { showTab('aisho'); });
  $('f').addEventListener('submit', run);
  $('fa').addEventListener('submit', runAisho);
  $('out').addEventListener('click', function (ev) {
    var button = ev.target.closest && ev.target.closest('button[data-hour-band]');
    if (!button || !lastK || lastK.pillars.hour) return;
    var selected = Number(button.getAttribute('data-hour-band'));
    var band = HOUR_BANDS[selected];
    lastK.approximateHour = band ? S.compute(Object.assign({}, lastK.input, { hour: band.hour })).pillars.hour : null;
    lastK.hourBand = selected;
    render(lastK);
    var selectedButton = $('out').querySelector('button[data-hour-band="' + selected + '"]');
    if (selectedButton) selectedButton.focus();
  });
  if ($('guideToggle')) $('guideToggle').addEventListener('click', function () { setGuide(!guideOn); });
  document.addEventListener('click', function (ev) {
    var calmBtn = ev.target.closest && ev.target.closest('.calm-chip[data-calm]');
    if (calmBtn) { ev.preventDefault(); openCalm(calmBtn.getAttribute('data-calm'), calmBtn); return; }
    var btn = ev.target.closest && ev.target.closest('.qbtn');
    if (btn && btn.getAttribute('data-tip')) { ev.preventDefault(); showTip(btn.getAttribute('data-tip'), btn); return; }
    if (ev.target.id === 'tourClose') { tourDismissed = true; updateTour(); return; }
    if (ev.target.id === 'tourPrev') { tourStep = Math.max(0, tourStep - 1); updateTour(); return; }
    if (ev.target.id === 'tourNext') {
      var n = currentSteps().length;
      if (tourStep >= n - 1) { tourDismissed = true; updateTour(); } else { tourStep += 1; updateTour(); }
      return;
    }
    if (!ev.target.closest || !ev.target.closest('.qpop')) closeTip();
  });
  restoreLastInput();
  if ($('forgetInput')) $('forgetInput').addEventListener('click', forgetSavedInput);
  var q = (location.search || '').replace(/^\?/, '');
  if (q.indexOf('shot=kantei') >= 0) {
    $('birth').value = '1985-09-18'; $('time').value = '12:00'; $('gender').value = '女'; $('notime').checked = false; $('time').disabled = false;
    showTab('kantei'); run();
  } else if (q.indexOf('shot=aisho') >= 0) {
    $('aBirth').value = '1985-09-18'; $('aTime').value = '12:00'; $('aGender').value = '女'; $('aNotime').checked = false; $('aTime').disabled = false;
    $('bBirth').value = '1992-04-14'; $('bTime').value = '12:00'; $('bGender').value = '男'; $('bNotime').checked = false; $('bTime').disabled = false;
    showTab('aisho'); runAisho();
  }
  if (q.indexOf('guide=1') >= 0) {
    setGuide(true);
    var gs = q.match(/tour=(\d+)/);
    if (gs) { tourStep = Math.max(0, parseInt(gs[1], 10) || 0); tourDismissed = false; updateTour(); }
  }

  function zukanHashOf(href) {
    if (!href) return '';
    if (href === 'zukan.html' || href === './zukan.html') return '#zukan-root';
    var m = String(href).match(/^(?:zukan\.html)?(#[^#]*)$/);
    return m ? m[1] : '';
  }
  function isZukanHash(hash) {
    var id = decodeURIComponent(String(hash || '').replace(/^#/, ''));
    if (!id) return false;
    if (id === 'zukan-root' || id === 'zukan') return true;
    return /^(t-|sec-|d-)/.test(id);
  }
  function scrollZukanTo(root, target) {
    if (!target || !root.contains(target)) { root.scrollTop = 0; return; }
    var rr = root.getBoundingClientRect();
    var tr = target.getBoundingClientRect();
    if (tr.width === 0 && tr.height === 0) return;
    var bar = root.querySelector('.zukan-toolbar');
    var nav = root.querySelector('.navwrap');
    var extra = (bar ? bar.getBoundingClientRect().height : 0) + (nav ? nav.getBoundingClientRect().height : 0) + 8;
    var y = tr.top - rr.top + root.scrollTop - extra;
    root.scrollTop = Math.max(0, y);
  }
  function openZukan(hash) {
    var root = $('zukan-root');
    if (!root) return;
    closeTip();
    root.classList.add('is-open');
    document.body.classList.add('zukan-open');
    var id = decodeURIComponent(String(hash || '#zukan-root').replace(/^#/, '')) || 'zukan-root';
    var target = (id && id !== 'zukan-root' && id !== 'zukan') ? document.getElementById(id) : null;
    if (target && root.contains(target) && /^(t-|d-)/.test(id) && typeof gtag === 'function') {
      gtag('event', 'zukan_open');
    }
    var go = function () {
      if (!root.classList.contains('is-open')) return;
      if (target && root.contains(target)) scrollZukanTo(root, target);
      else root.scrollTop = 0;
    };
    requestAnimationFrame(function () { requestAnimationFrame(go); });
    [50, 150, 350, 700, 1200].forEach(function (ms) { setTimeout(go, ms); });
    root.querySelectorAll('img').forEach(function (img) { img.addEventListener('load', go); });
    if (root._zukanRO) { try { root._zukanRO.disconnect(); } catch (e3) {} }
    if (typeof ResizeObserver === 'function') {
      root._zukanRO = new ResizeObserver(function () { go(); });
      root._zukanRO.observe(root.querySelector('.zukan-inner') || root);
    }
    var closeBtn = $('zukanClose');
    if (closeBtn) try { closeBtn.focus(); } catch (e2) {}
  }
  function closeZukan() {
    var root = $('zukan-root');
    if (!root) return;
    if (root._zukanRO) { try { root._zukanRO.disconnect(); } catch (e0) {} root._zukanRO = null; }
    root.classList.remove('is-open');
    document.body.classList.remove('zukan-open');
    if (isZukanHash(location.hash)) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    }
  }
  document.addEventListener('click', function (ev) {
    var closeEl = ev.target.closest && ev.target.closest('#zukanClose, .zukan-close, .zukan-close-link');
    if (closeEl) { ev.preventDefault(); closeZukan(); return; }
    var a = ev.target.closest && ev.target.closest('a');
    if (!a || a.classList.contains('term-fig-link')) return;
    var href = a.getAttribute('href') || '';
    var hash = zukanHashOf(href);
    if (href.indexOf('zukan.html') === 0 || isZukanHash(hash)) {
      ev.preventDefault();
      openZukan(hash || '#zukan-root');
    }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && $('zukan-root') && $('zukan-root').classList.contains('is-open')) closeZukan();
  });
  if (isZukanHash(location.hash)) openZukan(location.hash);
})();
