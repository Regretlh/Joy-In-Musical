import json
import requests
from math import radians, sin, cos, sqrt, asin
from typing import List, Dict, Any, Tuple
from fastapi import HTTPException

USERS_DB = "users.json"
COMMENTS_DB = "comments.json"

#-----------------------------------------------------------
AMAP_KEY = ""     #Your_Amap_api_key_here
#-----------------------------------------------------------

def load_userfile() -> List[Dict[str, Any]]:
    try:
        with open(USERS_DB, "r", encoding="utf-8") as file:
            return json.load(file)
    except (FileNotFoundError, json.JSONDecodeError):
        return []

def write_userfile(data: List[Dict[str, Any]]):
    with open(USERS_DB, "w", encoding="utf-8") as file:
        json.dump(data, file, ensure_ascii=False, indent=2)

def load_commentfile() -> Dict[str, Any]:
    try:
        with open(COMMENTS_DB, "r", encoding="utf-8") as file:
            return json.load(file)
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def haversine_km(lng1, lat1, lng2, lat2):
    lng1, lat1, lng2, lat2 = map(radians, [lng1, lat1, lng2, lat2])
    dlng = lng2 - lng1
    dlat = lat2 - lat1
    a = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlng / 2) ** 2
    c = 2 * asin(sqrt(a))
    return 6371 * c


def get_city_code(city_name: str) -> str:
    url = "https://restapi.amap.com/v3/geocode/geo"
    params = {"key": AMAP_KEY, "address": city_name}
    try:
        j = requests.get(url, params=params, timeout=5).json()
        if not j.get("geocodes"):
            raise HTTPException(status_code=404, detail=f"Gaode could not find adcode for '{city_name}'")
        return j["geocodes"][0]["adcode"]
    except requests.RequestException as e:
        raise HTTPException(status_code=503, detail=f"Gaode API request failed: {e}")

def geocode_place(name: str, city: str) -> Tuple[float, float]:
    pois = []
    keyword_candidates = [
        f"{name} 站",
        name
    ]
    for kw in keyword_candidates:
        try:
            params = {
                "key": AMAP_KEY,
                "keywords": kw,
                "city": city,
                "offset": 5,       
                "page": 1,
                "extensions": "all"
            }
            resp = requests.get("https://restapi.amap.com/v3/place/text", params=params, timeout=5)
            resp.raise_for_status()
            data = resp.json()
            pois = data.get("pois", [])

            if pois:
                for p in pois:
                    pname = p.get("name", "")
                    ptype = p.get("type", "")  
                    if ("火车站" in pname) or ("铁路客运" in ptype):
                        lng, lat = p["location"].split(",")
                        return float(lng), float(lat)
                

                first = pois[0]
                lng, lat = first["location"].split(",")
                return float(lng), float(lat)

        except requests.RequestException as e:
            continue
    raise HTTPException(status_code=404, detail=f"未能定位'{name}'（城市：{city}）")

def get_transit_plan_v3(slng: float, slat: float, elng: float, elat: float, city_code: str, date_str: str, time_str: str) -> Tuple[List[Any], int]:
    url = "https://restapi.amap.com/v3/direction/transit/integrated"
    params = {
        "key": AMAP_KEY,
        "origin": f"{slng:.6f},{slat:.6f}",
        "destination": f"{elng:.6f},{elat:.6f}",
        "city": city_code,
        "extensions": "all",
        "date": date_str,
        "time": time_str,
        "output": "JSON",
    }
    try:
        resp = requests.get(url, params=params, timeout=10)
        resp.raise_for_status()
        data = resp.json()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"高德 v3 公交规划请求失败: {e}")

    if data.get("status") != "1":
        msg = data.get("info", "Unknown error")
        raise HTTPException(status_code=404, detail=f"高德 v3 没有找到换乘方案: {msg}")

    route = data.get("route", {})
    transits = route.get("transits", [])
    if not transits:
        raise HTTPException(status_code=404, detail="高德 v3 返回 transits 为空")

    best_transit = transits[0]
    segments = best_transit.get("segments", [])
    try:
        duration_sec = int(best_transit.get("duration", 0))
    except (ValueError, TypeError) as e:
        duration_sec = 0
    if not segments:
        return [], duration_sec

    return segments, duration_sec

def fetch_theatre_location(tid_or_name: str) -> Tuple[float, float]:
    try:
        theatres_resp = requests.get("https://y.saoju.net/yyj/api/theatre/", timeout=5)
        theatres_resp.raise_for_status()
        theatres = theatres_resp.json()

        theatre = None
        try:
            pk = int(tid_or_name)
            theatre = next((t for t in theatres if t.get("pk") == pk), None)
        except ValueError:
            theatre = next((t for t in theatres if tid_or_name in t.get("fields", {}).get("name", "")), None)

        if not theatre:
            raise HTTPException(status_code=404, detail=f"Theatre '{tid_or_name}' not found")

        loc_id = theatre["fields"]["location"]
        locs_resp = requests.get("https://y.saoju.net/yyj/api/location/", timeout=5)
        locs_resp.raise_for_status()
        locs = locs_resp.json()

        loc = next((l for l in locs if l.get("pk") == loc_id), None)
        if not loc:
            raise HTTPException(status_code=404, detail=f"Location with id={loc_id} not found")

        f = loc["fields"]
        return f["longitude"], f["latitude"]
    except requests.RequestException as e:
        raise HTTPException(status_code=503, detail=f"Theatre/Location service unavailable: {e}")
    except (ValueError, KeyError) as e:
         raise HTTPException(status_code=500, detail=f"Invalid format from theatre/location service: {e}")