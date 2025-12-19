
import requests
import random
import time
from datetime import datetime
from typing import List, Dict, Any


USER_AGENTS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
    '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 '
    '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 '
    'Firefox/125.0',
]

# 席别代码 → 中文名称映射
SEAT_TYPE_MAP = {
    "9": "商务座",
    "M": "一等座",
    "O": "二等座",
    "4": "软卧",
    "3": "硬卧",
    "1": "硬座",
    "W": "无座"
}


def get_random_headers() -> Dict[str, str]:
    """
    构建请求头，随机选择一个 User-Agent。
    """
    return {
        'Content-Type': 'application/json',
        'User-Agent': random.choice(USER_AGENTS),
        'Origin': 'https://www.ly.com',
        'Host': 'www.ly.com',
    }

def get_station_codes(dep_name: str, arr_name: str, retries: int = 3) -> List[str]:
    url = "https://www.ly.com/trainbffapi/getCodeByStationName"
    payload = {"names": [dep_name, arr_name], "pid": 1}
    for _ in range(retries):
        resp = requests.post(url, json=payload, headers=get_random_headers(), timeout=5)
        if resp.status_code == 200:
            js = resp.json()
            if js.get("code") == 200 and isinstance(js.get("data"), list):
                return js["data"]
        time.sleep(0.5)
    raise RuntimeError(f"获取站码失败: {dep_name} / {arr_name}")

def query_trains(dep: str, arr: str, date: str, retries: int = 3) -> List[Dict[str, Any]]:

    dep_code, arr_code = get_station_codes(dep, arr)
    time.sleep(0.3) 

    url = "https://www.ly.com/trainsearchbffapi/trainSearch"
    payload = {
        "depStation": dep_code,
        "arrStation": arr_code,
        "depDate": date,
        "type": "ADULT",
        "traceId": str(int(datetime.now().timestamp() * 1000)),
        "pid": 1
    }

    for _ in range(retries):
        resp = requests.post(url, json=payload, headers=get_random_headers(), timeout=5)
        if resp.status_code == 200:
            js = resp.json()
            if js.get("success") and "trains" in js.get("data", {}):
                trains = js["data"]["trains"]
                result = []
                for t in trains:
                    seat_list = []
                    for s in t.get("trainAvs", []):
                        code = s.get("seatClassCode", "")
                        seat_list.append({
                            "type": SEAT_TYPE_MAP.get(code, code),
                            "price": s.get("price", 0.0),
                            "left": s.get("num", 0)
                        })
                    result.append({
                        "train_code": t.get("trainCode", ""),
                        "depart_time": t.get("depTime", ""),
                        "dep_station": t.get("depStationName", ""),
                        "arr_station": t.get("arrStationName", ""),
                        "arrive_time": t.get("arrTime", ""),
                        "duration": t.get("runTime", ""),
                        "seats": seat_list
                    })
                return result
        time.sleep(0.5)

    raise RuntimeError(f"查询车次失败: {dep} -> {arr} @ {date}")


if __name__ == "__main__":
    import argparse, pprint

    parser = argparse.ArgumentParser(description="测试同程火车票查询 client")
    parser.add_argument("--dep",   required=True, help="出发城市或车站")
    parser.add_argument("--arr",   required=True, help="到达城市或车站")
    parser.add_argument("--date",  required=True, help="出发日期 YYYY-MM-DD")
    args = parser.parse_args()

    try:
        trains = query_trains(args.dep, args.arr, args.date)
        print(f"\n{args.dep} -> {args.arr} | {args.date} 共 {len(trains)} 趟")
        pprint.pprint(trains[:5], width=120)
    except Exception as e:
        print("查询失败：", e)
