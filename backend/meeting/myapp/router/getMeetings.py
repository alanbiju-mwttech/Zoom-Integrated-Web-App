from fastapi import APIRouter, Depends, HTTPException, status
from myapp import database, models, schemas
from sqlalchemy.orm import Session
from sqlalchemy import cast, TIMESTAMP, or_, extract
from datetime import datetime

router = APIRouter()

@router.get('/meetings/{userid}')
def get_meetings(userid: int, db: Session = Depends(database.get_db)):

    current_month = datetime.now().month

    meetings = (
        db.query(models.Meetings, models.Meeting_Details)
        .join(models.Attendees, models.Attendees.meeting_id == models.Meetings.id)
        .join(models.Meeting_Details, models.Meeting_Details.meeting_id == models.Meetings.id)
        .filter(
            extract('month', cast(models.Meetings.start_time, TIMESTAMP)) == current_month,
            or_(
                models.Attendees.attendee_id == userid,
                models.Meetings.host_id == userid
            )
        )
        .distinct(models.Meetings.id)
        .all()
    )

    response = []

    for meeting, meeting_details in meetings:

        host_details = (
            db.query(models.User.userid, models.User.name, models.User.emailid)
            .filter(models.User.userid == meeting.host_id)
            .first()
        )

        attendees_query = (
            db.query(models.User.userid, models.User.name, models.User.emailid)
            .join(models.Attendees, models.Attendees.attendee_id == models.User.userid)
            .filter(models.Attendees.meeting_id == meeting.id)
            .all()
        )

        attendees = [
            {
                "userid": userid,
                "name": name,
                "email": emailid
            }
            for userid, name, emailid in ([host_details] if host_details else []) + attendees_query
        ]

        response.append({
            "id": meeting.id,
            "title": meeting.title,
            "description": meeting.description,
            "start_time": meeting.start_time,
            "duration": meeting.duration,
            "host_id" : meeting.host_id,
            "join_url": meeting_details.join_url,
            "start_url": meeting_details.start_url,
            "attendees": attendees
        })

    return response