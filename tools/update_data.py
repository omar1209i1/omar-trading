"""Daily data job for Omar Trading (runs on GitHub Actions).

Writes:
  data/hist/<TICKER>.json  5 years of daily closes: {"t": [days since 1970-01-01], "c": [close]}
  data/fund.json           per ticker: debt, cash + short-term investments, shares, last/previous close,
                           receivables, inventory, interest income, revenue (Sharia, zakat, purification, heatmap)
                           and the last dividends [[day, amount], ...] (dividend calendar)
  data/q.json              latest fund (ETF) prices; `--quotes` refreshes only this file during market hours
Also writes history for the index funds SPY, QQQ, DIA and GLD (benchmark and home-page fallback).
Source: Yahoo Finance public chart and fundamentals endpoints.
"""
import json, os, re, sys, time, urllib.parse, urllib.request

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
    q = {}
    for t in funds():
        try:
            m = get(f"https://query1.finance.yahoo.com/v8/finance/chart/{t}?range=1d&interval=5m")["chart"]["result"][0]["meta"]
            q[t] = [m["regularMarketPrice"], m.get("chartPreviousClose") or m.get("previousClose"), m.get("regularMarketTime")]
        except Exception as e:
            print("FAILED", t, e, file=sys.stderr)
        time.sleep(0.2)
    if len(q) < len(funds()) // 2:
        sys.exit(f"only {len(q)} fund quotes, keeping old file")
    json.dump({"updated": int(time.time()), "q": q}, open(os.path.join(ROOT, "data", "q.json"), "w"), separators=(",", ":"))
    print("fund quotes", len(q))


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


def fund(t):
    d = get(f"https://query1.finance.yahoo.com/ws/fundamentals-timeseries/v1/finance/timeseries/{ysym(t)}"
            f"?type={TY}&period1=1600000000&period2=1900000000")
    o = {r["meta"]["type"][0]: r.get(r["meta"]["type"][0]) for r in d["timeseries"]["result"]}
    pick = lambda k: latest(o.get("quarterly" + k)) or latest(o.get("annual" + k))
    sh = pick("OrdinarySharesNumber")
    if t == "BRK.B" and sh and sh < 1e8:
        sh *= 1500  # class A count -> B equivalents
    return {"debt": pick("TotalDebt"), "cash": pick("CashCashEquivalentsAndShortTermInvestments"), "shares": sh,
            "rec": pick("AccountsReceivable"), "inv": pick("Inventory"),
            "intr": latest(o.get("annualInterestIncome")), "rev": latest(o.get("annualOperatingRevenue")),
            "ni": latest(o.get("annualNetIncome"))}


def main():
    if "--quotes" in sys.argv:
        return quotes()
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
    quotes()


if __name__ == "__main__":
    main()
