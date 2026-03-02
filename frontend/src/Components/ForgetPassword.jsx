import { useState } from "react";
import { useNavigate } from "react-router-dom";

const ForgetPassword = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        emailid: "",
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const send_reset_link = async () => {
        try {
            console.log(formData)
            const response = await fetch("http://127.0.0.1:8000/send_password_reset_link", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Login failed");
            }
            navigate("/");

        } catch (error) {
            console.error(error)
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        send_reset_link();
    };  

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
            <div className="w-full max-w-sm bg-white rounded-xl shadow-xl p-8">
                <h2 className="text-2xl font-bold text-center mb-6 text-blue-600">
                    Reset Passeord
                </h2>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Email Id
                        </label>
                        <input
                            type="email"
                            name="emailid"
                            value={formData.emailid}
                            onChange={handleChange}
                            placeholder="email id"
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white font-bold py-2 shadow-md rounded-xl transition mt-2"
                    >
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ForgetPassword;