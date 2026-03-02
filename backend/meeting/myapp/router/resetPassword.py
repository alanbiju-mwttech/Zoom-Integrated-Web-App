from fastapi import APIRouter, Depends
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType, NameEmail
from sqlalchemy.orm import Session
from starlette.responses import JSONResponse
from ..config import settings
from typing import List
from myapp import database, models, schemas, oauth2

router = APIRouter()

conf = ConnectionConfig(
    MAIL_USERNAME= settings.mail_username,
    MAIL_PASSWORD= settings.mail_password, # type: ignore
    MAIL_FROM= settings.mail_from,
    MAIL_PORT= 587,
    MAIL_SERVER= "smtp.gmail.com",
    MAIL_STARTTLS= True,
    MAIL_SSL_TLS= False,
    USE_CREDENTIALS= True,
    VALIDATE_CERTS= True
)

@router.post("/send_password_reset_link")
async def send_mail(email: schemas.EmailSchema, db: Session = Depends(database.get_db)):

    try:
        user = db.query(models.User).filter(models.User.emailid == email.emailid).first()

        if not user:
            return JSONResponse(status_code=200, content={"message": "email has been sent"})
        
        token = oauth2.create_token(emailid=email.emailid)

        url = f"http://localhost:3000/reset-password/{token}"

        template = f"""
        <html>
        <body>
        

        <p>Hi !!!
        <br>Here is the link to reset your password
        <br><a href={url}>{url}</a>
        </p>

        </body>
        </html>"""

        message = MessageSchema(
            subject= "Password-Reset Link",
            recipients= [NameEmail(name="", email=email.emailid)],
            body= template,
            subtype= MessageType.html
        )

        fm = FastMail(conf)
        await fm.send_message(message)

        return JSONResponse(status_code=200, content={"message": "email has been sent"})

    except:
        print("askmdlkamsd")

    
@router.post("/reset_password/{token}")
def reset_password(new_password: schemas.New_Password, token: str, db: Session = Depends(database.get_db)):
    try:
        emailid = oauth2.get_current_user(token)
        user = db.query(models.User).filter(models.User.emailid == emailid).first()

        if not user:
            raise

        user.password = new_password.password # type: ignore

        db.commit()
        db.refresh(user)

        return JSONResponse(status_code=200, content={"message": "Password updated successfully..."})

    
    except:
        raise