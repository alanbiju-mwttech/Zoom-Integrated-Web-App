from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, aliased
from myapp import database, models, schemas
from typing import cast

router = APIRouter()

@router.get('/admin/user/{user_id}/view')
def view_request(user_id: int, db: Session = Depends(database.get_db)):
    
    users = (
        db.query(
            models.User.userid,
            models.User.name,
            models.User.emailid,
            models.User.password,
            models.User.roleid,
            models.Role.role.label("role")
        )
        .join(models.Role, models.Role.roleid == models.User.roleid)
        .filter(models.User.userid == user_id)
        .all()
    )
    
    result = []
    for u in users:
        result.append({
            "userid": u.userid,
            "name": u.name,
            "emailid": u.emailid,
            "password": u.password,
            "role": u.role
        })

    return result

@router.put('/admin/update-user/{user_id}')
def update_user(user_id: int, user_update: schemas.UserUpdate, db: Session = Depends(database.get_db)):
    
    user = db.query(models.User).filter(models.User.userid == user_id).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    update_data = user_update.dict(exclude_unset=True)

    for field, value in update_data.items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)

    return {"message" : "User Updated successfully.."}