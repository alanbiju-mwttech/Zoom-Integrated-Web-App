import { useEffect, useState } from "react"
import NavBar from "./NavBar"
import MeetingDetailsModal from "./MeetingDetailModal"

const UpcomingMeetings = () => {

    const [selectedMeeting, setSelectedMeeting] = useState([])
    const [meetings, setMeetings] = useState([])

    const userid = sessionStorage.getItem("user_id")

    useEffect(()=>{
        const userid = sessionStorage.getItem("user_id")
        const get_meetings = async() => {
            try {
                const res = await fetch(`http://127.0.0.1:8000/meetings/${userid}`,{
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json"
                    }
                })
                if (!res.ok) {
                    const errorData = await res.json();
                    throw new Error(errorData.detail || "Login failed");
                }
                const data = await res.json();
                console.log(data)
                setMeetings(data)
            } catch (error) {
                console.error(error)
            }
        }

        get_meetings()
    },[])

    const isPast = (date) => {
        const checkDate = new Date(date);
        const now = new Date();

        return checkDate < now;
    };      

    return(
        <>
            <NavBar />
            <div className="space-y-4 pt-25 px-30 min-h-screen pb-5">
                {meetings.map((meeting) => (
                    <div
                        key={meeting.id}
                        className="flex items-center justify-between rounded-xl border bg-white p-5 shadow-sm"
                    >
                        <div>
                            <h3 className="text-lg font-semibold">{meeting.title}</h3>
                            <p className="text-sm text-gray-500">
                                {new Date(meeting.start_time).toLocaleString()} • {meeting.duration} mins
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setSelectedMeeting(meeting)}
                                className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                            >
                                View Details
                            </button>

                            {meeting.host_id === Number(userid) ? (
                                    <a
                                        href={meeting.start_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ pointerEvents: isPast(meeting.start_time) ? 'none' : "auto" }}
                                        aria-disabled={isPast(meeting.start_time)}
                                        className={`rounded-lg px-4 py-2 text-sm font-medium 
                                            ${isPast(meeting.start_time)
                                                ?   "bg-gray-200 text-gray-400 cursor-not-allowed"
                                                :   "bg-purple-600 text-white hover:bg-purple-700 cursor-pointer"
                                            }
                                            `}
                                    >
                                        Start
                                    </a>
                                )   :   (
                                    <a
                                        href={meeting.join_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ pointerEvents: isPast(meeting.start_time) ? 'none' : "auto" }}
                                        aria-disabled={isPast(meeting.start_time)}
                                        className={`rounded-lg px-4 py-2 text-sm font-medium 
                                            ${isPast(meeting.start_time)
                                                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                                : "bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                                            }
                                        `}>
                                        Join
                                    </a>
                                )}
                                
                        </div>
                    </div>
                ))}

                {selectedMeeting.length !== 0 && (
                    <MeetingDetailsModal
                        meeting={selectedMeeting}
                        onClose={() => setSelectedMeeting([])}
                        userid={userid}
                    />
                )}
            </div>
        </>
    )
}

export default UpcomingMeetings