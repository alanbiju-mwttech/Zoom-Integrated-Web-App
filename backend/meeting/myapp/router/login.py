from fastapi import APIRouter, Depends, HTTPException, status
from myapp import database, models, schemas
from sqlalchemy.orm import Session

router = APIRouter()

@router.post("/add-user")
def add_user(details: schemas.Create_User_Cred, db: Session = Depends(database.get_db)):

    new_user = models.User(
        name = details.name,
        emailid = details.emailid,
        password = details.password,
        roleid = details.roleid
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    role = db.query(models.Role).filter(models.Role.roleid == new_user.roleid).first() 

    return {"userid": new_user.userid, "role": role.role, "isLoggedIn": True} # type: ignore

@router.post('/login')
def login(login_details: schemas.Login_Cred, db: Session = Depends(database.get_db)):

    user = db.query(models.User).filter(models.User.emailid == login_details.emailid, models.User.password == login_details.password).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Wrong username or password')

    role = db.query(models.Role).filter(models.Role.roleid == user.roleid).first()
    
    if user and role:
        return {"userid": user.userid, "role": role.role, "isLoggedIn": True}

@router.get("/get-roles")
def get_roles(db: Session = Depends(database.get_db)):
    roles = db.query(models.Role).all()

    return roles