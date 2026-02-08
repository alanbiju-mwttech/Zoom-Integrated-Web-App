from fastapi import APIRouter, Depends, HTTPException, status
from myapp import database, models, schemas
from sqlalchemy.orm import Session

router = APIRouter()

@router.post('/get-users')
def get_users(userid: schemas.User_Id, db: Session = Depends(database.get_db)):
    user = db.query(models.User.userid, models.User.name).filter(models.User.userid != userid.userid).all()

    return [{"userid": row.userid, "name": row.name} for row in user]