import uuid
from fastapi import APIRouter, HTTPException
from models import User, UserCreateRequest, UserLoginRequest, EditUserData
from utils import load_userfile, write_userfile, load_commentfile

router = APIRouter(tags=["Authentication"])

@router.post("/register", status_code=201)
def create_user(user_req: UserCreateRequest):
    users = load_userfile()
    if any(u["email"] == user_req.email for u in users):
        raise HTTPException(status_code=400, detail="Email already registered")
    if any(u["phone_number"] == user_req.phone_number for u in users):
        raise HTTPException(status_code=400, detail="Phone number already registered")

    new_user = User(
        id=str(uuid.uuid4()),
        email=user_req.email,
        phone_number=user_req.phone_number,
        password=user_req.password,
        username=user_req.username
    )
    users.append(new_user.model_dump())
    write_userfile(users)
    return {"message": "Registration successful", "user_id": new_user.id}

@router.post("/login")
def user_login(req: UserLoginRequest):
    users = load_userfile()
    user = next((u for u in users if u["email"] == req.account or u["phone_number"] == req.account), None)
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user["password"] != req.password:
        raise HTTPException(status_code=401, detail="Incorrect password")

    return {"success": True, "user_id": user["id"]}

@router.get("/userinfo")
def get_userinfo(userid: str):
    users = load_userfile()
    user = next((u for u in users if u["id"] == userid), None)
    if user: return user
    raise HTTPException(status_code=404, detail="User not found")

@router.put("/userinfo/update")
def update_user(userid: str, new_user_data: EditUserData):
    users = load_userfile()
    user_found = False
    for user in users:
        if user["id"] == userid:
            user["email"] = new_user_data.email
            user["phone_number"] = new_user_data.phone_number
            user["username"] = new_user_data.username
            user_found = True
            break
    if not user_found:
        raise HTTPException(status_code=404, detail="User not found")
    write_userfile(users)
    return {"message": "User information updated successfully", "user": new_user_data}

@router.get("/userinfo/getcomments")
def get_user_comments(userid: str):
    comments_data = load_commentfile()
    user_comments = comments_data.get(userid, [])
    simplified_comments = [
        {
            "username": comment["user"]["name"],
            "musical": comment["musical"],
            "content": comment["content"],
            "date": comment["date"][:10]
        }
        for comment in user_comments
    ]
    return {"comments": simplified_comments}