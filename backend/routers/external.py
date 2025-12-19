from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from datetime import datetime, timedelta
import httpx
import requests

router = APIRouter(tags=["External API"])

SCHEDULE_BASE_URL = "https://y.saoju.net/yyj/api/search_day/"
CITY_API_URL = "https://y.saoju.net/yyj/api/city/"

@router.get("/api/schedule")
async def get_schedule(date: str, city: Optional[str] = None):
    params = {"date": date}
    if city:
        params["city"] = city
    async with httpx.AsyncClient(follow_redirects=True) as client:
        try:
            resp = await client.get(SCHEDULE_BASE_URL, params=params)
            resp.raise_for_status()
            return resp.json()
        except httpx.RequestError as e:
            raise HTTPException(status_code=503, detail=f"Error fetching schedule: {e}")

@router.get("/schedule/search")
def show_schedule(start_date: str, end_date: str, city: str = None, theatre: str = None, musical: str = None):
    def date_range(start, end):
        start_dt = datetime.strptime(start, "%Y-%m-%d")
        end_dt = datetime.strptime(end, "%Y-%m-%d")
        delta = end_dt - start_dt
        return [(start_dt + timedelta(days=i)).strftime("%Y-%m-%d") for i in range(delta.days + 1)]

    all_results = []
    for date in date_range(start_date, end_date):
        url = f"https://y.saoju.net/yyj/api/search_day/?date={date}"
        try:
            response = requests.get(url)
            response.raise_for_status()
            data = response.json()
            for show in data.get("show_list", []):
                if ((not city or show.get("city") == city) and
                    (not theatre or show.get("theatre") == theatre) and
                    (not musical or show.get("musical") == musical)):
                    show["date"] = date 
                    all_results.append(show)
        except requests.RequestException as e:
            print(f"请求 {date} 失败: {e}")
            continue
    return all_results

@router.get("/api/city")
def get_city_data():
    try:
        resp = requests.get(CITY_API_URL)
        resp.raise_for_status()
        data = resp.json()
        return [
            {"pk": item.get("pk"), "name": item.get("fields", {}).get("name"), "seq": item.get("fields", {}).get("seq")}
            for item in data
        ]
    except requests.RequestException as e:
        raise HTTPException(status_code=503, detail=f"Could not fetch city data: {e}")
    except Exception:
        raise HTTPException(status_code=500, detail="Invalid format from city data service")