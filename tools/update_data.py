"""Daily data job for Omar Trading (runs on GitHub Actions).

Writes:
  data/hist/<TICKER>.json  5 years of daily closes: {"t": [days since 1970-01-01], "c": [close]}
  data/fund.json           per ticker: debt, cash + short-term investments, shares, last/previous close,
                           receivables, inventory, interest income, revenue (Sharia, zakat, purification, heatmap)
                           and the last dividends [[day, amount], ...] (dividend calendar)
  data/q.json              latest fund (ETF) prices; `--quotes` refreshes only this file during market hours
  data/scan.json           per company price metrics for the stock hunter (returns, distance from the 52-week high,
                           moving averages, volatility, a small sparkline); `--scan` rebuilds it from the files above
Also writes history for the index funds SPY, QQQ, DIA and GLD (benchmark and home-page fallback).
Source: Yahoo Finance public chart and fundamentals endpoints.
"""
import json, math, os, re, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = {"User-Agent": "Mozilla/5.0"}
TY = ("annualTotalDebt,quarterlyTotalDebt,annualCashCashEquivalentsAndShortTermInvestments,"
      "quarterlyCashCashEquivalentsAndShortTermInvestments,annualOrdinarySharesNumber,quarterlyOrdinarySharesNumber,"
      "annualAccountsReceivable,quarterlyAccountsReceivable,annualInventory,quarterlyInventory,"
      "annualInterestIncome,annualOperatingRevenue,annualNetIncome")


def get(url):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return json.loads(r.read())
        except Exception as e:
            print("retry", url, e, file=sys.stderr)
            time.sleep(2 ** i + 1)
    raise RuntimeError(url)


def tickers():
    src = open(os.path.join(ROOT, "companies.js"), encoding="utf8").read()
    return list(dict.fromkeys(re.findall(r"\['([A-Z.]+)','", src)))


def funds():
    src = open(os.path.join(ROOT, "companies.js"), encoding="utf8").read()
    return re.findall(r"\b([A-Z]{2,5}): \['", src[src.index("const FUNDS"):src.index("const CO")])


def quotes():
    """Latest price and previous close for every company and fund (Yahoo spark, 20 symbols per call)."""
    q, syms = {}, tickers() + funds()
    back = {ysym(t): t for t in syms}
    for i in range(0, len(syms), 20):
        part = [ysym(t) for t in syms[i:i + 20]]
        try:
            res = get("https://query1.finance.yahoo.com/v7/finance/spark?symbols=" + ",".join(part) +
                      "&range=1d&interval=5m&includePrePost=true")["spark"]["result"]
            for r in res:
                z = (r.get("response") or [{}])[0]
                m = z.get("meta") or {}
                t, c, rt = back.get(r["symbol"]), m.get("regularMarketPrice"), m.get("regularMarketTime") or 0
                pc = m.get("previousClose") or m.get("chartPreviousClose")
                if not (t and c and pc):
                    continue
                q[t] = [c, pc, rt]
                # last pre-market / after-hours trade, if it came after the regular session's last price
                ts = z.get("timestamp") or []
                cl = ((z.get("indicators") or {}).get("quote") or [{}])[0].get("close") or []
                ext = [(a, b) for a, b in zip(ts, cl) if b and a > rt + 60]
                if ext:
                    q[t] += [round(ext[-1][1], 4), ext[-1][0]]
        except Exception as e:
            print("FAILED", part[:3], e, file=sys.stderr)
        time.sleep(0.3)
    if len(q) < len(syms) // 2:
        sys.exit(f"only {len(q)} quotes, keeping old file")
    json.dump({"updated": int(time.time()), "q": q}, open(os.path.join(ROOT, "data", "q.json"), "w"), separators=(",", ":"))
    print("quotes", len(q), "of", len(syms))


BENCH = {"SPY": "SPY", "QQQ": "QQQ", "DIA": "DIA", "GLD": "GLD"}


def ysym(t):
    return t.replace(".", "-")


def hist(t):
    y = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(ysym(t))}?range=5y&interval=1d&events=div")["chart"]["result"][0]
    ts, cl = y["timestamp"], y["indicators"]["quote"][0]["close"]
    pts = [(a // 86400, round(c, 2)) for a, c in zip(ts, cl) if c is not None]
    divs = sorted((d["date"] // 86400, round(d["amount"], 4)) for d in (y.get("events") or {}).get("dividends", {}).values())
    return {"t": [p[0] for p in pts], "c": [p[1] for p in pts]}, [list(d) for d in divs[-8:]]


def latest(series):
    vals = [x for x in (series or []) if x]
    return max(vals, key=lambda x: x["asOfDate"])["reportedValue"]["raw"] if vals else None


def nth(series, k):
    vals = sorted((x for x in (series or []) if x), key=lambda x: x["asOfDate"], reverse=True)
    return vals[k]["reportedValue"]["raw"] if len(vals) > k else None


# ordinary shares represented by one US-listed ADS (Yahoo reports ordinary share counts)
ADS = {"BABA": 8, "JD": 2, "PDD": 4, "BIDU": 8, "NTES": 5, "TME": 2, "LI": 2, "HSBC": 5, "BHP": 2, "PBR": 2,
       "TSM": 5, "TM": 10, "HMC": 3, "SNY": 0.5, "GSK": 2, "SHEL": 2, "BP": 6, "DEO": 4, "HLN": 2, "EMBJ": 4}
FX = {"USD": 1.0}


def fx(cur):
    """USD per one unit of the reporting currency, from Yahoo's FX chart."""
    if cur not in FX:
        r = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{cur}USD=X?range=5d&interval=1d")["chart"]["result"][0]
        FX[cur] = r["meta"]["regularMarketPrice"]
    return FX[cur]


def fund(t):
    d = get(f"https://query1.finance.yahoo.com/ws/fundamentals-timeseries/v1/finance/timeseries/{ysym(t)}"
            f"?type={TY}&period1=1600000000&period2=1900000000")
    o = {r["meta"]["type"][0]: r.get(r["meta"]["type"][0]) for r in d["timeseries"]["result"]}
    pick = lambda k: latest(o.get("quarterly" + k)) or latest(o.get("annual" + k))
    cur = next((x.get("currencyCode") for v in o.values() for x in (v or []) if x and x.get("currencyCode")), "USD")
    rate = fx(cur)
    sh = pick("OrdinarySharesNumber")
    if sh and t in ADS:
        sh /= ADS[t]
    if t == "BRK.B" and sh and sh < 1e8:
        sh *= 1500  # class A count -> B equivalents
    m = lambda v: v * rate if v is not None else None
    out = {"debt": pick("TotalDebt"), "cash": pick("CashCashEquivalentsAndShortTermInvestments"), "shares": sh,
            "rec": pick("AccountsReceivable"), "inv": pick("Inventory"),
            "intr": latest(o.get("annualInterestIncome")), "rev": latest(o.get("annualOperatingRevenue")),
            "ni": latest(o.get("annualNetIncome")),
            "rev1": nth(o.get("annualOperatingRevenue"), 1), "ni1": nth(o.get("annualNetIncome"), 1)}
    for k in ("debt", "cash", "rec", "inv", "intr", "rev", "ni", "rev1", "ni1"):
        out[k] = m(out[k])
    if cur != "USD":
        out["fx"] = cur
    return out


def scan():
    """Price metrics for every company, computed from data/hist (no network)."""
    out = {}
    for t in tickers():
        try:
            h = json.load(open(os.path.join(ROOT, "data", "hist", t + ".json")))
        except Exception:
            continue
        c = h["c"]
        if len(c) < 60:
            continue
        p = c[-1]
        ret = lambda n: round((p / c[-1 - n] - 1) * 100, 1) if len(c) > n else None
        y = c[-252:]
        hi, lo = max(y), min(y)
        ma = lambda n: sum(c[-n:]) / n if len(c) >= n else None
        m50, m200 = ma(50), ma(200)
        lr = [math.log(c[i] / c[i - 1]) for i in range(max(1, len(c) - 126), len(c)) if c[i - 1] > 0 and c[i] > 0]
        mu = sum(lr) / len(lr)
        vol = math.sqrt(sum((x - mu) ** 2 for x in lr) / max(1, len(lr) - 1)) * math.sqrt(252) * 100
        sp = c[-126:][::4][-31:] + [p]
        a, b = min(sp), max(sp)
        out[t] = [p, ret(21), ret(63), ret(126), ret(252), round((1 - p / hi) * 100, 1), round((p / lo - 1) * 100, 1),
                  round((p / m200 - 1) * 100, 1) if m200 else None, round((p / m50 - 1) * 100, 1) if m50 else None,
                  1 if m50 and m200 and m50 > m200 else 0, round(vol, 1),
                  [round((v - a) / (b - a) * 99) if b > a else 50 for v in sp]]
    keys = ["p", "r1m", "r3m", "r6m", "r1y", "off", "up", "a200", "a50", "gx", "vol", "sp"]
    json.dump({"updated": time.strftime("%Y-%m-%d", time.gmtime()), "k": keys, "d": out},
              open(os.path.join(ROOT, "data", "scan.json"), "w"), separators=(",", ":"))
    print("scan", len(out))


def main():
    if "--quotes" in sys.argv:
        return quotes()
    if "--scan" in sys.argv:
        return scan()
    for name, t in BENCH.items():
        try:
            h, _ = hist(t)
            json.dump(h, open(os.path.join(ROOT, "data", "hist", name + ".json"), "w"), separators=(",", ":"))
        except Exception as e:
            print("FAILED", t, e, file=sys.stderr)
    fnd, ok, bad = {}, 0, []
    for t in tickers():
        try:
            h, divs = hist(t)
            with open(os.path.join(ROOT, "data", "hist", t + ".json"), "w") as f:
                json.dump(h, f, separators=(",", ":"))
            fnd[t] = fund(t)
            fnd[t].update(close=h["c"][-1], prev=h["c"][-2], day=h["t"][-1], divs=divs)
            ok += 1
        except Exception as e:
            bad.append(t)
            print("FAILED", t, e, file=sys.stderr)
        time.sleep(0.4)
    for t in funds():   # index funds: price history and dividends only (no balance sheet)
        try:
            h, divs = hist(t)
            json.dump(h, open(os.path.join(ROOT, "data", "hist", t + ".json"), "w"), separators=(",", ":"))
            fnd[t] = {"etf": 1, "close": h["c"][-1], "prev": h["c"][-2], "day": h["t"][-1], "divs": divs}
        except Exception as e:
            bad.append(t)
            print("FAILED", t, e, file=sys.stderr)
        time.sleep(0.4)
    if ok < 50:
        sys.exit(f"only {ok} tickers fetched, keeping old data")
    old = {}
    p = os.path.join(ROOT, "data", "fund.json")
    if os.path.exists(p):
        old = json.load(open(p)).get("f", {})
    for t in bad:
        if t in old:
            fnd[t] = old[t]
    json.dump({"updated": time.strftime("%Y-%m-%d", time.gmtime()), "f": fnd}, open(p, "w"), separators=(",", ":"))
    print(f"ok {ok}, failed {len(bad)}: {bad}")
    scan()
    quotes()


if __name__ == "__main__":
    main()
