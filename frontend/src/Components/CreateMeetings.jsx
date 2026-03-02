import { useEffect, useState } from "react";
import NavBar from "./NavBar";
import { useNavigate } from "react-router-dom";
import { CalendarDaysIcon, VideoCameraIcon } from "@heroicons/react/24/outline";

const CreateMeetingModal = () => {
    const userid = sessionStorage.getItem("user_id");
    const role = sessionStorage.getItem("role")

    const navigate = useNavigate()
    const [isOpen, setIsOpen] = useState(false);
    const [users, setUsers] = useState([]);
    const [attendees, setAttendees] = useState([]);
    const [apiError, setApiError] = useState("");
    const [localTime, setLocalTime] = useState("")

    const [meetingDetails, setMeetingDetails] = useState({
        title: "",
        description: "",
        start_time: "",
        duration: "30",
        timezone: "Asia/Kolkata",
        host_id: userid,
        type: 2
    });

    console.log(meetingDetails)
    console.log(localTime)

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await fetch("http://127.0.0.1:8000/get-users", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userid }),
                });

                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.detail || "Failed to fetch users");
                }

                const data = await res.json();
                setUsers(data);
            } catch (err) {
                setApiError(err.message);
            }
        };

        fetchUsers();
    }, [userid]);

    const availableUsers = users.filter(
        user => !attendees.some(a => a.userid === user.userid)
    );

    const handleChange = (e) => {

        if(e.target.name === "start_time"){

            setLocalTime(e.target.value)
            const formattedIsoString = e.target.value + 'Z';

            setMeetingDetails({
                ...meetingDetails,
                [e.target.name]: formattedIsoString,
            });
            return
        }

        setMeetingDetails({
            ...meetingDetails,
            [e.target.name]: e.target.value,
        });
    };

    const handleAddAttendee = (e) => {
        const id = Number(e.target.value);
        if (!id) return;

        const user = users.find(u => u.userid === id);
        if (user) setAttendees(prev => [...prev, user]);

        e.target.value = "";
    };

    const handleRemoveAttendee = (id) => {
        setAttendees(prev => prev.filter(u => u.userid !== id));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            ...meetingDetails,
            attendees: attendees.map(a => a.userid),
        };

        try {
            const res = await fetch("http://127.0.0.1:8000/users/me/meetings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            console.log(payload)

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "Failed to create meeting");
            }
            const data = await res.json();
            console.log(data)
            setAttendees([]);
            setApiError();
            setMeetingDetails([])
            alert("Meeting scheduled successfully");
            setIsOpen(false);
        } catch (err) {
            setApiError(err.message);
        }
    };

    return (
        <>
            <NavBar />
            <div className="min-h-screen flex flex-col items-center justify-center gap-10 bg-slate-100 pt-25 pb-10">
                <div className="flex flex-row items-center justify-center gap-25">
                    {role === "Admin" && (
                        <ActionCard
                            title="Schedule Meeting"
                            description="Create meetings, invite participants"
                            icon={<CalendarDaysIcon className="h-10 w-10 text-blue-600" />}
                            onClick={() => setIsOpen(true)}
                        />
                    )}
                    <ActionCard
                        title="View Meetings"
                        description="View upcoming and past meetings"
                        icon={<VideoCameraIcon className="h-10 w-10 text-green-600" />}
                        onClick={() => navigate("/upcoming-meeting")}
                    />
                </div>
            </div>
            {isOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white w-full max-w-lg rounded-xl shadow-xl p-6">
                        <h2 className="text-xl font-bold mb-4 text-blue-600">
                            Schedule Meeting
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4">

                            <input
                                type="text"
                                name="title"
                                placeholder="Meeting Title"
                                value={meetingDetails.title}
                                onChange={handleChange}
                                required
                                className="w-full border rounded-lg px-3 py-2"
                            />

                            <textarea
                                name="description"
                                placeholder="Description"
                                value={meetingDetails.description}
                                onChange={handleChange}
                                className="w-full border rounded-lg px-3 py-2"
                            />

                            <div className="flex gap-3">
                                <input
                                    type="datetime-local"
                                    name="start_time"
                                    value={localTime}
                                    onChange={handleChange}
                                    required
                                    className="w-full border rounded-lg px-3 py-2"
                                />
                            </div>

                            <select
                                name="duration"
                                value={meetingDetails.duration}
                                onChange={handleChange}
                                className="w-full border rounded-lg px-3 py-2"
                            >
                                <option value="15">15 mins</option>
                                <option value="30">30 mins</option>
                                <option value="45">45 mins</option>
                                <option value="60">60 mins</option>
                            </select>

                            <div>
                                <label className="text-sm font-medium">
                                    Invite Participants
                                </label>

                                <div className="flex flex-wrap gap-2 my-2">
                                    {attendees.map(user => (
                                        <div
                                            key={user.userid}
                                            className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full flex items-center gap-2 text-sm"
                                        >
                                            {user.name}
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveAttendee(user.userid)}
                                                className="font-bold hover:text-red-600"
                                            >
                                                X
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <select
                                    onChange={handleAddAttendee}
                                    className="w-full border rounded-lg px-3 py-2"
                                >
                                    <option value="" className="text-gray-500">Select users</option>
                                    {availableUsers.map(user => (
                                        <option key={user.userid} value={user.userid}>
                                            {user.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {apiError && (
                                <p className="text-red-600 text-sm text-center">
                                    {apiError}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsOpen(false) }
                                    className="px-4 py-2 rounded-lg border"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold"
                                >
                                    Schedule
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

const ActionCard = ({ title, description, icon, onClick }) => (
    <div
        onClick={onClick}
        className="bg-white rounded-2xl shadow-md cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all border border-gray-200 aspect-square flex items-center justify-center p-6"
    >
        <div className="flex flex-col items-center text-center gap-3">
            <div className="bg-slate-100 p-4 rounded-xl">
                {icon}
            </div>

            <h3 className="font-semibold text-slate-800">
                {title}
            </h3>

            <p className="text-sm text-slate-500">
                {description}
            </p>
        </div>
    </div>
);



export default CreateMeetingModal;