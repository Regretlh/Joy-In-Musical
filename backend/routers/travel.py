from fastapi import APIRouter, Query, HTTPException
from datetime import date
from typing import Optional
import traceback

from utils import (
    haversine_km, get_city_code, geocode_place, 
    get_transit_plan_v3, fetch_theatre_location
)
from train_ticket_client import query_trains 

router = APIRouter(tags=["Travel Routing"])

@router.get("/crosscity")
def api_crosscity(
    from_city: str = Query(..., description="Departure city"),
    to_city: str = Query(..., description="Arrival city"),
    theatre_id: str = Query(..., description="Theatre ID or name"),
    date: str = Query(..., description="Travel date (YYYY-MM-DD)"),
    start_time: str = Query("00:00", description="Earliest departure time (HH:MM)"),
    end_time: str = Query("23:59", description="Latest departure time (HH:MM)")
):
    try:

        elng, elat = fetch_theatre_location(theatre_id)
        all_trains = query_trains(from_city, to_city, date)
        if not all_trains:
            return {"message": "No train services found for the given route and date."}
        stations = {}
        for t in all_trains:
            stations.setdefault(t["arr_station"], []).append(t)
        city_code = get_city_code(to_city)
        station_evaluations = []
        for station_name in stations.keys():
            try:
                slng, slat = geocode_place(station_name, to_city)
                plan, duration_sec = get_transit_plan_v3(slng, slat, elng, elat, city_code, date, "12:00")
                dist_km = haversine_km(slng, slat, elng, elat)
                if plan and duration_sec >= 0:
                    duration_min = duration_sec // 60 if duration_sec else 0
                    station_evaluations.append({
                        'station': station_name,
                        'duration_sec': duration_sec,
                        'duration_min': duration_min,
                        'plan': plan,
                        "dist_km": dist_km
                    })
                else:
                    print(f"No valid transit plan found for station: {station_name}")
                    
            except Exception as e:
                print(f"Error evaluating station {station_name}: {e}")
                continue
        if not station_evaluations:
            raise HTTPException(status_code=404, detail="Could not find any transit solution from any station to theatre")
        valid = [ev for ev in station_evaluations if ev["duration_sec"] is not None]
        if valid:
            best_evaluation = min(valid, key=lambda x: x["duration_sec"] if x["duration_sec"] > 0 else float('inf'))
        else:
            best_evaluation = min(station_evaluations, key=lambda x: x["dist_km"])
           
        best_station = best_evaluation['station']
        best_plan = best_evaluation['plan']
        best_duration_min = best_evaluation['duration_min']
        
        candidates = [
            t for t in stations.get(best_station, []) 
            if start_time <= t["depart_time"] <= end_time
        ]
        for t in candidates:
            try:
                h, m = map(int, t["duration"].split(":"))
                t["_run_min"] = h * 60 + m
                t["_min_price"] = min(s["price"] for s in t["seats"]) if t["seats"] else 0
            except (ValueError, KeyError) as e:
                print(f"Error processing train {t.get('train_code', 'unknown')}: {e}")
                t["_run_min"] = 999999
                t["_min_price"] = 999999
        valid_candidates = [t for t in candidates if t.get("_run_min", 999999) < 999999]
        fastest = sorted(valid_candidates, key=lambda x: x["_run_min"])[:5]
        cheapest = sorted(valid_candidates, key=lambda x: x["_min_price"])[:5]
        return {
            "best_station": best_station,
            "fastest_trains": fastest,
            "cheapest_trains": cheapest,
            "transit_plan": best_plan,
            "station_travel_min": best_duration_min,
            "debug_info": {
                "total_stations_evaluated": len(station_evaluations),
                "best_duration_sec": best_evaluation['duration_sec'],
                "all_evaluations": [
                    {"station": ev["station"], "duration_min": ev["duration_min"]} 
                    for ev in sorted(station_evaluations, key=lambda x: x['duration_sec'] if x['duration_sec'] is not None else float('inf'))
                ]
            }
        }
        
    except HTTPException as e:
        raise e
    except Exception as e:
        print(f"Unexpected error in crosscity endpoint: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"An internal server error occurred: {e}")

@router.get("/innercity_commute")
def api_innercity_commute(
    city: str = Query(..., description="City name"),
    from_place: str = Query(..., description="Starting location"),
    to_theatre: str = Query(..., description="Destination theatre name or ID")
):
    try:
        slng, slat = geocode_place(from_place, city)
        try:
            elng, elat = fetch_theatre_location(to_theatre)
        except HTTPException:
            elng, elat = geocode_place(to_theatre, city)

        city_code = get_city_code(city)

        date_str = date.today().strftime("%Y-%m-%d")
        time_str = "12:00"
        plan, sec = get_transit_plan_v3(
            slng, slat,
            elng, elat,
            city_code,       
            date_str, time_str
        )

        if not plan:
            return {"message": "No suitable commute plan found."}

        return {
            "from": from_place,
            "to": to_theatre,
            "plan": plan,
            "duration_min": sec // 60 if sec else None
        }

    except HTTPException:
        raise                
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal error: {e}")