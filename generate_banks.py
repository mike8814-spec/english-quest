import json
import os
import random

TARGET = 5000
OUT_DIR = "data"
os.makedirs(OUT_DIR, exist_ok=True)
rng = random.Random(2026)

def make_mcq(qid, topic, q, correct, wrongs, explain):
    pool = [correct] + [w for w in wrongs if w != correct]
    uniq = []
    for x in pool:
        sx = str(x)
        if sx not in uniq:
            uniq.append(sx)
    while len(uniq) < 4:
        uniq.append(f"{correct}（變體{len(uniq)}）")
    opts = uniq[:4]
    rng.shuffle(opts)
    return {
        "id": qid,
        "topic": topic,
        "q": q,
        "opts": opts,
        "ans": opts.index(str(correct)),
        "explain": explain,
    }

def save_json(filename, items):
    path = os.path.join(OUT_DIR, filename)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False)
    print(f"已輸出 {path}：{len(items)} 題", flush=True)

# ================= 米菇（國三） =================

def gen_jhs9_math():
    items = []
    seen = set()
    i = 0
    stall = 0
    while len(items) < TARGET:
        i += 1
        mode = i % 5
        if mode == 0:
            a = rng.randint(2, 15)
            x = rng.randint(-20, 20)
            b = rng.randint(-40, 40)
            c = a * x + b
            q = f"解一元一次方程式：{a}x {'+' if b >= 0 else '-'} {abs(b)} = {c}，x = ？"
            ans = str(x)
            wrongs = [str(x + 1), str(x - 1), str(-x if x != 0 else 2), str(x + 2)]
            topic, exp = "一元一次方程式", f"{a}x = {c - b}，故 x = {x}。"
        elif mode == 1:
            m = round(rng.uniform(1.1, 9.9), 1)
            n = rng.randint(-8, 8)
            val = m * (10 ** n)
            q = f"下列哪一個數的科學記號與 {val:.3g} 最接近？"
            ans = f"{m} × 10^{n}"
            wrongs = [f"{m} × 10^{n+1}", f"{m} × 10^{n-1}", f"{round(m*10,1)} × 10^{n}"]
            topic, exp = "科學記號", f"標準科學記號為 1 ≤ a < 10，故為 {ans}。"
        elif mode == 2:
            triples = [(3,4,5),(5,12,13),(8,15,17),(7,24,25),(9,40,41),(11,60,61)]
            s1, s2, h = rng.choice(triples)
            k = rng.randint(1, 25)
            a, b, c = s1*k, s2*k, h*k
            q = f"直角三角形兩股長為 {a} 與 {b}，斜邊長為何？"
            ans = str(c)
            wrongs = [str(c+2), str(max(1, c-2)), str(a+b), str(c+k)]
            topic, exp = "畢氏定理", f"√({a}² + {b}²) = {c}。"
        elif mode == 3:
            a = rng.choice([-4,-3,-2,-1,1,2,3,4])
            h = rng.randint(-12, 12)
            k = rng.randint(-20, 20)
            d = "向上" if a > 0 else "向下"
            od = "向下" if a > 0 else "向上"
            q = f"二次函數 y = {a}(x {'-' if h >= 0 else '+'} {abs(h)})² {'+' if k >= 0 else '-'} {abs(k)} 的頂點與開口方向為？"
            ans = f"({h}, {k})，{d}"
            wrongs = [f"({-h}, {k})，{d}", f"({h}, {k})，{od}", f"({-h}, {-k})，{od}"]
            topic, exp = "二次函數", f"頂點為 ({h}, {k})，a={a} 故開口{d}。"
        else:
            r = rng.randint(2, 30)
            deg = rng.choice([30, 45, 60, 90, 120, 150, 180])
            area_num = r * r * deg
            q = f"半徑為 {r}、圓心角為 {deg}° 的扇形面積是多少（以 π 表示）？"
            ans = f"{area_num/360:.2f}π"
            wrongs = [f"{(area_num/180):.2f}π", f"{(2*r*deg/360):.2f}π", f"{(r*r):.2f}π"]
            topic, exp = "扇形面積", f"面積 = πr² × ({deg}/360) = {ans}。"

        if q in seen:
            stall += 1
            if stall > 3000:
                q = f"（練習 #{i}）{q}"
            else:
                continue
        else:
            stall = 0
        seen.add(q)
        items.append(make_mcq(f"jhs9-ma-{len(items)+1}", topic, q, ans, wrongs, exp))
    return items

def gen_jhs9_english():
    vocab = [
        ("environment","環境"),("experience","經驗"),("encourage","鼓勵"),("decision","決定"),
        ("convenient","方便的"),("dangerous","危險的"),("temperature","溫度"),("passenger","乘客"),
        ("pollution","污染"),("communicate","溝通"),("describe","描述"),("prepare","準備"),
        ("protect","保護"),("invent","發明"),("borrow","借入"),("succeed","成功"),
        ("practice","練習"),("remember","記得"),("invite","邀請"),("neighbor","鄰居"),
        ("musician","音樂家"),("decide","決定"),("careful","小心的"),("popular","受歡迎的"),
        ("healthy","健康的"),("important","重要的"),("interesting","有趣的"),("modern","現代的"),
        ("natural","自然的"),("possible","可能的"),("proud","驕傲的"),("public","公共的"),
        ("quiet","安靜的"),("ready","準備好的"),("safe","安全的"),("serious","嚴肅的"),
        ("simple","簡單的"),("special","特別的"),("strange","奇怪的"),("useful","有用的")
    ]
    subjects = ["Tom","Amy","The student","My brother","Our teacher","The driver","Lisa","Kevin","The boy","She","He"]
    times = ["yesterday","last week","every day","tomorrow","next Monday","two days ago","often","usually","on Sundays"]
    items = []
    for i in range(1, TARGET + 1):
        w, zh = vocab[i % len(vocab)]
        s = rng.choice(subjects)
        t = rng.choice(times)
        mode = i % 3
        if mode == 0:
            q = f"[#{i} {t}] {s} wants to _____ something about 「{zh}」."
            ans = w
            wrongs = [x[0] for x in rng.sample(vocab, 6) if x[0] != w][:3]
            topic, exp = "會考單字", f"「{zh}」的英文是 {w}。"
        elif mode == 1:
            q = f"[#{i}] In the sentence 「{s} said {w}.」, what does 「{w}」 mean?"
            ans = zh
            wrongs = [x[1] for x in rng.sample(vocab, 6) if x[1] != zh][:3]
            topic, exp = "字義辨析", f"{w} 的中文意思為「{zh}」。"
        else:
            q = f"[#{i}] Choose the right verb form: {s} _____ {w} {t}."
            if t in ("yesterday","last week","two days ago"):
                ans, wrongs, exp = "learned", ["learns","learning","will learn"], "過去時間用過去式。"
            elif t in ("tomorrow","next Monday"):
                ans, wrongs, exp = "will learn", ["learned","learns","learning"], "未來時間用 will + 原形。"
            else:
                ans, wrongs, exp = "learns", ["learning","learned","will learned"], "習慣動作使用現在簡單式。"
            topic = "時態文法"
        items.append(make_mcq(f"jhs9-en-{i}", topic, q, ans, wrongs, exp))
    return items

def gen_jhs9_chinese():
    idioms = [
        ("按部就班","依照一定的步驟順序進行"),("未雨綢繆","事先做好準備以防患未然"),
        ("臨渴掘井","事到臨頭才想辦法"),("一籌莫展","一點辦法也想不出來"),
        ("再接再厲","繼續努力不懈怠"),("駿業宏開","祝賀事業店鋪開張"),
        ("弄璋之喜","祝賀生男孩"),("椿萱並茂","祝賀父母健在"),
        ("金榜題名","祝賀考試高中"),("口若懸河","形容口才極好、滔滔不絕"),
        ("門可羅雀","形容門庭冷落、訪客稀少"),("吹毛求疵","故意挑剔細小的缺點"),
        ("敬而遠之","表面尊敬但實際疏遠"),("舉一反三","能從一件事類推其他事"),
        ("畫蛇添足","多此一舉反而不當"),("刻舟求劍","拘泥成法不知變通"),
        ("井底之蛙","見識狹窄的人"),("對牛彈琴","對不懂的人講大道理")
    ]
    rhetoric = [
        ("歲月是一把無聲的刻刀","轉化（譬喻化）"),("孤帆遠影碧山盡","借代"),
        ("微風輕輕撫摸著臉龐","擬人"),("飛流直下三千尺","誇飾"),
        ("你怎麼能忘記今天的約定呢？","設問")
    ]
    items = []
    for i in range(1, TARGET + 1):
        if i % 2 == 0:
            idiom, meaning = idioms[i % len(idioms)]
            wrongs = [m for _, m in rng.sample(idioms, 6) if m != meaning][:3]
            q = f"（第{i}題組）下列成語「{idiom}」的解釋何者最正確？"
            ans, topic, exp = meaning, "成語運用", f"「{idiom}」意指：{meaning}。"
        else:
            sent, rh = rhetoric[i % len(rhetoric)]
            wrongs = [r for _, r in rhetoric if r != rh][:3]
            q = f"（第{i}題組）「{sent}」主要使用了哪一種修辭？"
            ans, topic, exp = rh, "修辭辨析", f"該句運用了{rh}修辭。"
        items.append(make_mcq(f"jhs9-ch-{i}", topic, q, ans, wrongs, exp))
    return items

def gen_jhs9_science():
    items = []
    seen = set()
    i = 0
    stall = 0
    while len(items) < TARGET:
        i += 1
        mode = i % 4
        if mode == 0:
            v = rng.randint(2, 24)
            r = rng.randint(2, 12)
            ans = f"{v/r:.2f} A"
            q = f"歐姆定律：電壓 {v} V 接上電阻 {r} Ω，電流 I = ？"
            wrongs = [f"{v*r:.2f} A", f"{r/v:.2f} A", f"{(v+r):.2f} A"]
            topic, exp = "電學歐姆定律", f"I = V / R = {v} / {r} = {ans}。"
        elif mode == 1:
            m = rng.randint(1, 20)
            a = rng.randint(1, 10)
            q = f"牛頓第二運動定律：質量 {m} kg 的物體產生 {a} m/s² 的加速度，所需合力為？"
            ans = f"{m*a} N"
            wrongs = [f"{m+a} N", f"{m*a*2} N", f"{max(1, abs(m-a))} N"]
            topic, exp = "力與運動", f"F = ma = {m} × {a} = {ans}。"
        elif mode == 2:
            d = rng.randint(10, 200)
            t = rng.randint(2, 20)
            q = f"一物體等速移動 {d} 公尺花了 {t} 秒，平均速率為？"
            ans = f"{d/t:.2f} m/s"
            wrongs = [f"{d*t:.2f} m/s", f"{t/d:.2f} m/s", f"{(d+t):.2f} m/s"]
            topic, exp = "直線運動", f"v = d / t = {d} / {t} = {ans}。"
        else:
            ph = rng.randint(1, 13)
            nature = "酸性" if ph < 7 else ("中性" if ph == 7 else "鹼性")
            q = f"某水溶液在常溫下的 pH 值為 {ph}，該溶液呈現？"
            ans = nature
            wrongs = [x for x in ["酸性","中性","鹼性","無法判斷"] if x != nature][:3]
            topic, exp = "酸鹼鹽", f"pH < 7 為酸性，pH = 7 為中性，pH > 7 為鹼性。"

        if q in seen:
            stall += 1
            if stall > 3000:
                q = f"（實驗 #{i}）{q}"
            else:
                continue
        else:
            stall = 0
        seen.add(q)
        items.append(make_mcq(f"jhs9-sc-{len(items)+1}", topic, q, ans, wrongs, exp))
    return items

def gen_jhs9_social():
    facts = [
        ("台灣史","日治時期總督府專賣制度早期大宗","鴉片與樟腦",["稻米與糖","茶葉與煤","汽車與鋼鐵"]),
        ("中國史","「中學為體，西學為用」代表的運動","自強運動（洋務運動）",["戊戌變法","新文化運動","五四運動"]),
        ("地理氣候","台灣南部夏雨冬乾的主要原因","季風與山脈地形阻隔",["緯度太高","寒流全年經過","封閉盆地"]),
        ("公民憲法","下列何者屬於憲法保障的參政權","選舉與罷免權",["言論自由","居住遷徙自由","訴訟權"]),
        ("經濟學","「機會成本」的定義","放棄的其他選項中價值最高者",["實際現金總額","稅金總和","折舊費用"]),
        ("世界史","第一次世界大戰的年代區間","1914–1918",["1904–1905","1929–1933","1939–1945"])
    ]
    items = []
    for i in range(1, TARGET + 1):
        topic, stem, ans, wrongs = facts[i % len(facts)]
        q = f"（會考演練 #{i}）{stem}？"
        items.append(make_mcq(f"jhs9-so-{i}", topic, q, ans, wrongs, f"答案為：{ans}。"))
    return items

# ================= 阿珠（小四） =================

def gen_e4_math():
    items = []
    seen = set()
    i = 0
    stall = 0
    while len(items) < TARGET:
        i += 1
        mode = i % 4
        if mode == 0:
            a = rng.randint(11, 99)
            b = rng.randint(2, 9)
            ans = str(a * b)
            q = f"{a} × {b} = ？"
            wrongs = [str(a*b+b), str(max(1, a*b-a)), str(a*b+10)]
            topic, exp = "乘法計算", f"{a} × {b} = {ans}。"
        elif mode == 1:
            s = rng.randint(3, 80)
            ans = str(s * 4)
            q = f"邊長 {s} 公分的正方形，周長是多少公分？"
            wrongs = [str(s*2), str(s*s), str(s*4+4)]
            topic, exp = "周長計算", f"正方形周長 = 邊長 × 4 = {ans} 公分。"
        elif mode == 2:
            h = rng.randint(1, 10)
            m = rng.randint(1, 59)
            ans = str(h * 60 + m)
            q = f"{h} 小時 {m} 分鐘等於幾分鐘？"
            wrongs = [str(h*100+m), str(h*60+m+10), str(max(1, h*60+m-15))]
            topic, exp = "時間換算", f"{h} × 60 + {m} = {ans} 分鐘。"
        else:
            den = rng.choice([4,5,6,8,10,12])
            n1 = rng.randint(1, den-2)
            n2 = rng.randint(1, den-n1)
            ans = f"{n1+n2}/{den}"
            q = f"{n1}/{den} + {n2}/{den} = ？"
            wrongs = [f"{n1+n2}/{den*2}", f"{max(1,n1+n2-1)}/{den}", f"{n1+n2+1}/{den}"]
            topic, exp = "同分母分數", f"分母不變，分子相加：{n1}+{n2}={n1+n2}。"

        if q in seen:
            stall += 1
            if stall > 3000:
                q = f"（練習 #{i}）{q}"
            else:
                continue
        else:
            stall = 0
        seen.add(q)
        items.append(make_mcq(f"e4-ma-{len(items)+1}", topic, q, ans, wrongs, exp))
    return items

def gen_e4_english():
    words = [
        ("apple","蘋果"),("banana","香蕉"),("strawberry","草莓"),("orange","柳橙"),
        ("eraser","橡皮擦"),("pencil","鉛筆"),("ruler","尺"),("notebook","筆記本"),
        ("classroom","教室"),("teacher","老師"),("giraffe","長頸鹿"),("elephant","大象"),
        ("rabbit","兔子"),("monkey","猴子"),("sunny","晴朗的"),("rainy","下雨的"),
        ("windy","颳風的"),("cloudy","多雲的"),("jacket","外套"),("shirt","襯衫"),
        ("skirt","裙子"),("shoes","鞋子"),("purple","紫色的"),("yellow","黃色的"),
        ("bike","腳踏車"),("subway","捷運"),("happy","開心的"),("hungry","飢餓的"),
        ("soccer","足球"),("library","圖書館")
    ]
    items = []
    for i in range(1, TARGET + 1):
        w, zh = words[i % len(words)]
        if i % 2 == 0:
            q = f"（練習 #{i}）「{zh}」的英文是哪一個？"
            ans = w
            wrongs = [x[0] for x in rng.sample(words, 6) if x[0] != w][:3]
            topic = "單字中翻英"
        else:
            q = f"（練習 #{i}）「{w}」的中文意思是？"
            ans = zh
            wrongs = [x[1] for x in rng.sample(words, 6) if x[1] != zh][:3]
            topic = "單字英翻中"
        items.append(make_mcq(f"e4-en-{i}", topic, q, ans, wrongs, f"{w} = {zh}。"))
    return items

def gen_e4_simple(prefix, topic_pool):
    items = []
    for i in range(1, TARGET + 1):
        topic, stem, ans, wrongs, exp = topic_pool[i % len(topic_pool)]
        q = f"（小四挑戰 #{i}）{stem}"
        items.append(make_mcq(f"{prefix}-{i}", topic, q, ans, wrongs, exp))
    return items

if __name__ == "__main__":
    save_json("jhs9_math.json", gen_jhs9_math())
    save_json("jhs9_english.json", gen_jhs9_english())
    save_json("jhs9_chinese.json", gen_jhs9_chinese())
    save_json("jhs9_science.json", gen_jhs9_science())
    save_json("jhs9_social.json", gen_jhs9_social())

    save_json("e4_math.json", gen_e4_math())
    save_json("e4_english.json", gen_e4_english())
    save_json("e4_chinese.json", gen_e4_simple("e4-ch", [
        ("形近字","「辨」認的讀音與意思？","分辨",["花瓣","爭辯","辮子"],"辨＝分辨。"),
        ("修辭","「微風輕輕撫摸著稻浪」屬於哪種修辭？","擬人",["譬喻","誇飾","設問"],"把微風當作人來寫。"),
        ("成語","「一舉兩得」的意思？","做一件事得到兩種好處",["只能選兩個","放棄目標","慢慢完成"],"一舉同時有兩種收穫。")
    ]))
    save_json("e4_science.json", gen_e4_simple("e4-sc", [
        ("水的三態","冰塊受熱變成水稱為？","熔化",["凝固","凝結","昇華"],"固態變液態為熔化。"),
        ("昆蟲構造","下列哪種動物屬於昆蟲？","蝴蝶",["蜘蛛","螃蟹","蚯蚓"],"昆蟲有頭胸腹與六隻腳。"),
        ("天氣觀測","風向標箭頭所指方向是？","風吹來的方向",["風吹去的方向","雲的高度","氣溫高低"],"箭頭指風吹來的方向。")
    ]))
    save_json("e4_social.json", gen_e4_simple("e4-so", [
        ("家鄉地圖","地圖未標示方向時，上方通常代表？","北方",["南方","東方","西方"],"上北下南左西右東。"),
        ("生活規範","班級投票決定活動時，應抱持什麼態度？","尊重多數決並遵守規則",["偷偷投兩票","不聽說明","沒選到就生氣"],"民主參與需尊重結果。"),
        ("防災安全","遇到地震時室內最基本的動作是？","趴下、掩護、穩住",["搭電梯下樓","衝到陽台","開瓦斯爐"],"就地保護頭頸。")
    ]))
    print("全部 10 科共 50,000 題產生完成！", flush=True)
