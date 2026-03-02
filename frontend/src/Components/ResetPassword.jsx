import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const ResetPassword = () => {
    const navigate = useNavigate();
    const { token } = useParams()

    const [apiError, setApiError] = useState("");
    const [formData, setFormData] = useState({
        password: "",
        confirm_password: ""
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const reset_password = async () => {
        try {
            console.log(formData)
            const response = await fetch(`http://127.0.0.1:8000/reset_password/${token}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({"password": formData.password}),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || "Login failed");
            }
            navigate("/");

        } catch (error) {
            setApiError(error.message);
        }
    };

    const handleSubmit = (e) => {

        if (formData.password !== formData.confirm_password) {
            alert("Passwords do not match!");
            return;
        }

        e.preventDefault();
        reset_password();
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
            <div className="w-full max-w-sm bg-white rounded-xl shadow-xl p-8">
                <h2 className="text-2xl font-bold text-center mb-6 text-blue-600">
                    Enter new Password
                </h2>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            New Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter the new password"
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">
                            Confirm New Password
                        </label>
                        <input
                            type="password"
                            name="confirm_password"
                            value={formData.confirm_password}
                            onChange={handleChange}
                            placeholder="Confirm new password"
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {apiError && (
                        <p className="text-sm text-center text-red-600">
                            {apiError}
                        </p>
                    )}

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

export default ResetPassword;