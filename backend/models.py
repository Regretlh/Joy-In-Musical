from pydantic import BaseModel, field_validator
from typing import List, Dict, Any
from datetime import datetime

class UserComment(BaseModel):
    name: str
    id: str

class Comment(BaseModel):
    user: UserComment
    content: str
    musical: str
    date: datetime

class UserCreateRequest(BaseModel):
    email: str
    phone_number: str
    password: str
    username: str

    @field_validator('email')
    def email_must_be_valid(cls, v):
        if '@' not in v:
            raise ValueError('must be a valid email address')
        return v

class UserLoginRequest(BaseModel):
    account: str
    password: str

class EditUserData(BaseModel):
    email: str
    phone_number: str
    username: str

class User(BaseModel):
    id: str
    email: str
    phone_number: str
    password: str
    username: str
    comments: List[Dict[str, Any]] = []