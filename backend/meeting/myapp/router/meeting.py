import http.client
from fastapi import APIRouter, Depends, HTTPException, status
from myapp import database, models, schemas, zoom
from sqlalchemy.orm import Session
import json

router = APIRouter()

@router.post("/users/me/meetings")
async def create_meeting(details: schemas.Schedule_Meeting_Details, token: Session = Depends(zoom.generate_access_token), db: Session = Depends(database.get_db)):

    try:
        new_meeting = models.Meetings(
            title = details.title,
            description = details.description,
            start_time = details.start_time,
            duration = details.duration,
            host_id = details.host_id
        )

        db.add(new_meeting)
        db.flush()

        meeting_attendees = [
            models.Attendees(
                meeting_id = new_meeting.id,
                attendee_id = uid
            )
            for uid in details.attendees
        ]

        db.add_all(meeting_attendees)
        db.flush()

        conn = http.client.HTTPSConnection("api.zoom.us")

        payload = {"topic": details.title,
                        "type": details.type,
                        "start_time": details.start_time,
                        "duration": details.duration,
                        "timezone": details.timezone,
                        "agenda": "test",
                        "settings": {"host_video": "true",
                                    "participant_video": "true",
                                    "join_before_host": "False",
                                    "mute_upon_entry": "true",
                                    "watermark": "true",
                                    "audio": "voip",
                                    }
                    }
        
        json_payload = json.dumps(payload)

        headers = {
            'Content-Type': "application/json",
            'Authorization': f"Bearer {token}"
        }

        conn.request("POST", "/v2/users/alan.biju@mwttech.com/meetings", json_payload, headers)

        res = conn.getresponse()
        data = res.read()

        response_json = json.loads(data.decode("utf-8"))
        join_url = response_json.get("join_url")
        start_url = response_json.get("start_url")

        meeting_details = models.Meeting_Details(
            meeting_id = new_meeting.id,
            join_url = join_url,
            start_url = start_url
        )

        db.add(meeting_details)
        db.flush()


        db.commit()
        db.refresh(new_meeting)
        db.refresh(meeting_details)
        return {"message": "Meeting Scheduled Successfully"}
    
    except:
        db.rollback()
        raise