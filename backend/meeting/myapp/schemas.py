from pydantic import BaseModel, EmailStr
from typing import List

class Create_User_Cred(BaseModel):
    name: str
    emailid: str
    password: str
    roleid: int

class Login_Cred(BaseModel):
    emailid: str
    password: str

class User_Id(BaseModel):
    userid: int

class Schedule_Meeting_Details(BaseModel):
    title: str
    description: str
    start_time: str
    duration:  int
    timezone: str
    host_id: int
    type: int
    attendees: List[int]

class UserUpdate(BaseModel):
    name: str
    emailid: str
    password: str

class EmailSchema(BaseModel):
   emailid: EmailStr

class New_Password(BaseModel):
    password: str