export default function MeetingDetailsModal({ meeting, onClose, userid }) {
    if (!meeting) return null

    const attendees = meeting.attendees || []

    const formatDateTime = (isoString) => {
        const date = new Date(isoString);
        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-lg">

                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-semibold">{meeting.title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        ✕
                    </button>
                </div>

                <div className="mb-5">
                    <h4 className="mb-1 text-sm font-medium text-gray-600">Description</h4>
                    <p className="text-sm text-gray-800">
                        {meeting.description || "No description provided."}
                    </p>
                </div>

                <div className="mb-5">
                    <h4 className="mb-1 text-sm font-medium text-gray-600">Scheduled at</h4>
                    <p className="text-sm text-gray-800">
                        {formatDateTime(meeting.start_time)}
                    </p>
                </div>

                <div>
                    <h4 className="mb-2 text-sm font-medium text-gray-600">
                        Attendees: {attendees.length}
                    </h4>

                    <ul className="space-y-2">
                        {attendees.map(attendee => (
                            <li
                                key={attendee.id}
                                className="flex flex-col items-start justify-between rounded-md bg-gray-50 px-3 py-2 text-sm"
                            >
                                <span>{attendee.name}</span>
                                <span className="text-gray-500">{attendee.emailid}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mt-6 flex justify-end">
                    {meeting.host_id === Number(userid) ? (
                        <a
                            href={meeting.start_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
                        >
                            Start Meeting
                        </a>
                    )   :   (
                        <a
                            href={meeting.join_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                            Join Meeting
                        </a>
                    )
                }
                </div>

            </div>
        </div>
    )
}
  