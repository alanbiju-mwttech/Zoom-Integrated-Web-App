from fastapi import APIRouter, Depends, HTTPException, status
from myapp import database, models, schemas
from sqlalchemy.orm import Session
from sqlalchemy import or_

router = APIRouter()

@router.get('/meetings/{userid}')
def get_meetings(userid: int, db: Session = Depends(database.get_db)):

    meetings = (
        db.query(models.Meetings, models.Meeting_Details)
        .join(models.Attendees, models.Attendees.meeting_id == models.Meetings.id)
        .join(models.Meeting_Details, models.Meeting_Details.meeting_id == models.Meetings.id)
        .filter(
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

        attendees_query = (
            db.query(models.User.name, models.User.emailid)
            .join(models.Attendees, models.Attendees.attendee_id == models.User.userid)
            .filter(models.Attendees.meeting_id == meeting.id)
            .all()
        )

        attendees = [
            {
                "name": name,
                "email": email
            }
            for name, email in attendees_query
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