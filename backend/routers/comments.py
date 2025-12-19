from fastapi import APIRouter
from typing import Optional
from dateutil.parser import isoparse
from models import Comment
from utils import load_commentfile, COMMENTS_DB
import json

router = APIRouter(prefix="/comment", tags=["Comments"])

@router.post("/upload")
def upload_comment(new_comment: Comment):
    comments = load_commentfile()
    user_id = new_comment.user.id
    comment_dict = new_comment.model_dump()
    comment_dict['date'] = comment_dict['date'].isoformat()

    if user_id not in comments:
        comments[user_id] = []
    comments[user_id].append(comment_dict)

    with open(COMMENTS_DB, "w", encoding="utf-8") as file:
        json.dump(comments, file, ensure_ascii=False, indent=2)

    return {
        "message": "Comment uploaded successfully",
        "user_name": new_comment.user.name,
        "user_id": user_id,
        "comment_count": len(comments[user_id])
    }

@router.get("/getall")
def get_all_comment(page: int = 1, size: int = 10):
    comments = load_commentfile()
    results = [comment for comment_list in comments.values() for comment in comment_list]
    results.sort(key=lambda x: isoparse(x["date"]).replace(tzinfo=None), reverse=True)

    start = (page - 1) * size
    end = start + size
    paged_results = results[start:end]

    return {
        "total": len(results),
        "page": page,
        "size": size,
        "results": paged_results
    }

@router.get("/search")
def search_comment(
    user_id: Optional[str] = None,
    user_name: Optional[str] = None,
    musical: Optional[str] = None,
    text: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None
):
    comments = load_commentfile()
    results = []
    for comment_list in comments.values():
        for comment in comment_list:
            match = True
            if user_id and comment["user"]["id"] != user_id: match = False
            if user_name and comment["user"]["name"] != user_name: match = False
            if musical and comment["musical"] != musical: match = False
            if text and text not in comment["content"]: match = False
            
            comment_date_str = comment["date"][:10]
            if start_date and comment_date_str < start_date: match = False
            if end_date and comment_date_str > end_date: match = False
            
            if match:
                results.append(comment)
                
    results.sort(key=lambda x: isoparse(x["date"]).replace(tzinfo=None), reverse=True)
    return results