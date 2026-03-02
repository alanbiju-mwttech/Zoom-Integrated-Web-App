import http.client
from fastapi import APIRouter, Depends, HTTPException, status
from myapp import database, models, schemas, zoom
from sqlalchemy.orm import Session
import json
from sqlalchemy import exc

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

        payload = {
            "topic": details.title,
            "type": details.type,
            "start_time": details.start_time,
            "duration": details.duration,
            "timezone": details.timezone,
            "agenda": "test",
            "settings": {
                "host_video": True,
                "participant_video": True,
                "join_before_host": False,
                "mute_upon_entry": True,
                "audio": "voip",
                "approval_type": 0,
                "registration_type": 1,
                "meeting_authentication": True,
                "registrants_confirmation_email": True
            }
        }
        
        json_payload = json.dumps(payload)

        headers = {
            'Content-Type': "application/json",
            'Authorization': f"Bearer {token}"
        }

        try:
            conn.request("POST", f"/v2/users/alan.biju@mwttech.com/meetings", json_payload, headers)
            res = conn.getresponse()
            data = res.read()

            if res.status >= 400:
                raise Exception(f"Zoom API Error {res.status}: {data.decode('utf-8')}")

            try:
                response_json = json.loads(data.decode("utf-8"))
            except json.JSONDecodeError as je:
                raise Exception(f"Failed to parse Zoom response: {str(je)}")

            join_url = response_json.get("join_url")
            start_url = response_json.get("start_url")

            try:
                meeting_details = models.Meeting_Details(
                    meeting_id=new_meeting.id,
                    join_url=join_url,
                    start_url=start_url
                )
                db.add(meeting_details)
                db.flush()
                db.commit()
                
                db.refresh(new_meeting)
                db.refresh(meeting_details)
                
                return {"message": "Meeting Scheduled Successfully"}

            except exc.SQLAlchemyError as db_err:
                db.rollback()
                print(f"Database error: {db_err}")
                raise Exception("Database transaction failed. Meeting not saved.")

        except http.client.HTTPException as net_err:
            print(f"Network/Connection error: {net_err}")
            return {"error": "Connection to Zoom failed", "details": str(net_err)}
        
    except Exception as e:
        print(f"Unexpected error: {e}")
        return {"error": "Internal Server Error", "details": str(e)}
    
    except:
        db.rollback()
        raise