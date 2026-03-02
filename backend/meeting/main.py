from myapp import database, models
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from myapp.router import login, meeting, users, getMeetings, admin, resetPassword

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(login.router)
app.include_router(meeting.router)
app.include_router(users.router)
app.include_router(getMeetings.router)
app.include_router(admin.router)
app.include_router(resetPassword.router)