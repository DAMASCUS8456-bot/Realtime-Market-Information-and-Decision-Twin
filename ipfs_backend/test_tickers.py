import yfinance as yf
tickers = ['^KSE100', 'KSE100.KA', '^KSE', '^KSE100.KA']
for t in tickers:
    try:
        data = yf.download(t, period='5d', progress=False)
        if not data.empty:
            print(f"Ticker {t} works! Latest close: {data.iloc[-1]['Close']}")
        else:
            print(f"Ticker {t} returned empty data.")
    except Exception as e:
        print(f"Ticker {t} failed: {e}")
